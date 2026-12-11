begin;

alter table public.productos
  add column if not exists marca text,
  add column if not exists categoria text,
  add column if not exists precio numeric(12, 2),
  add column if not exists precio_unidad_total numeric(12, 2),
  add column if not exists ahorro numeric(12, 2),
  add column if not exists descripcion text,
  add column if not exists items jsonb,
  add column if not exists stock integer not null default 0,
  add column if not exists imagen text;
update public.productos set stock = 0 where stock is null;
alter table public.productos alter column stock set default 0;
alter table public.productos alter column stock set not null;

create table if not exists public.pedidos (
  id uuid primary key default gen_random_uuid(),
  creado_en timestamptz not null default now(),
  cliente_nombre text not null,
  cliente_telefono text not null,
  cliente_ciudad text not null,
  cliente_direccion text not null,
  metodo_pago text not null,
  canal text not null,
  items jsonb not null default '[]'::jsonb,
  total numeric(12, 2) not null default 0 check (total >= 0),
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'pagado_entregado', 'cancelado'))
);

create table if not exists public.movimientos_inventario (
  id bigint generated always as identity primary key,
  creado_en timestamptz not null default now(),
  producto_id text not null,
  producto_nombre text not null,
  tipo text not null check (tipo in ('entrada', 'venta', 'salida', 'creacion', 'devolucion')),
  cantidad integer not null check (cantidad >= 0),
  stock_anterior integer not null check (stock_anterior >= 0),
  stock_nuevo integer not null check (stock_nuevo >= 0),
  motivo text not null,
  pedido_id uuid references public.pedidos(id) on delete set null
);

create index if not exists pedidos_creado_en_idx on public.pedidos (creado_en desc);
create index if not exists pedidos_estado_idx on public.pedidos (estado);
create index if not exists movimientos_creado_en_idx on public.movimientos_inventario (creado_en desc);
create index if not exists movimientos_producto_id_idx on public.movimientos_inventario (producto_id);

create table if not exists public.admin_users (
  email text primary key check (email = lower(email))
);

alter table public.admin_users enable row level security;

create or replace function public.is_aifos_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.admin_users
    where email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_aifos_admin() from public, anon;
grant execute on function public.is_aifos_admin() to authenticated;

do $$
declare
  v_table text;
  v_policy record;
begin
  foreach v_table in array array['productos', 'configuracion', 'pedidos', 'movimientos_inventario']
  loop
    for v_policy in
      select policyname
      from pg_policies
      where schemaname = 'public' and tablename = v_table
    loop
      execute format('drop policy %I on public.%I', v_policy.policyname, v_table);
    end loop;
  end loop;
end;
$$;

alter table public.productos enable row level security;
alter table public.configuracion enable row level security;
alter table public.pedidos enable row level security;
alter table public.movimientos_inventario enable row level security;

create policy productos_public_read on public.productos
  for select to anon, authenticated using (true);
create policy productos_admin_update on public.productos
  for update to authenticated using (public.is_aifos_admin())
  with check (public.is_aifos_admin());

create policy configuracion_public_read on public.configuracion
  for select to anon, authenticated using (true);
create policy configuracion_admin_insert on public.configuracion
  for insert to authenticated with check (public.is_aifos_admin());
create policy configuracion_admin_update on public.configuracion
  for update to authenticated using (public.is_aifos_admin())
  with check (public.is_aifos_admin());

create policy pedidos_admin_read on public.pedidos
  for select to authenticated using (public.is_aifos_admin());
create policy movimientos_admin_read on public.movimientos_inventario
  for select to authenticated using (public.is_aifos_admin());

revoke all on table public.productos, public.configuracion,
  public.pedidos, public.movimientos_inventario from public, anon, authenticated;
grant select on public.productos, public.configuracion to anon, authenticated;
grant update (nombre, marca, categoria, precio, precio_unidad_total, ahorro, descripcion, items, imagen)
  on public.productos to authenticated;
grant insert, update on public.configuracion to authenticated;
grant select on public.pedidos, public.movimientos_inventario to authenticated;
create or replace function public._procesar_venta(
  p_cliente_nombre text,
  p_cliente_telefono text,
  p_cliente_ciudad text,
  p_cliente_direccion text,
  p_metodo_pago text,
  p_items jsonb,
  p_total numeric,
  p_canal text,
  p_requiere_admin boolean
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order_id uuid := gen_random_uuid();
  v_item record;
  v_stock integer;
  v_stock_after integer;
  v_price numeric(12, 2);
  v_name text;
  v_brand text;
  v_total numeric(12, 2) := 0;
  v_order_items jsonb := '[]'::jsonb;
begin
  if p_requiere_admin and not public.is_aifos_admin() then
    raise exception 'Se requiere una cuenta administradora.' using errcode = '42501';
  end if;
  if nullif(trim(p_cliente_nombre), '') is null
    or nullif(trim(p_metodo_pago), '') is null then
    raise exception 'El nombre del cliente y el método de pago son obligatorios.';
  end if;
  if not p_requiere_admin and (
    nullif(trim(p_cliente_telefono), '') is null
    or nullif(trim(p_cliente_ciudad), '') is null
    or nullif(trim(p_cliente_direccion), '') is null
  ) then
    raise exception 'Completa el teléfono, la ciudad y la dirección de entrega.';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'El pedido debe incluir al menos un producto.';
  end if;
  if jsonb_array_length(p_items) = 0 then
    raise exception 'El pedido debe incluir al menos un producto.';
  end if;
  if exists (
    select 1
    from jsonb_array_elements(p_items) as entry(value)
    where jsonb_typeof(entry.value) <> 'object'
      or coalesce(entry.value ->> 'producto_id', '') = ''
      or coalesce(entry.value ->> 'cantidad', '') !~ '^[1-9][0-9]*$'
  ) then
    raise exception 'El detalle del pedido contiene productos o cantidades inválidos.';
  end if;

  insert into public.pedidos (
    id, cliente_nombre, cliente_telefono, cliente_ciudad, cliente_direccion,
    metodo_pago, canal, items, total, estado
  ) values (
    v_order_id, trim(p_cliente_nombre), coalesce(trim(p_cliente_telefono), ''),
    coalesce(trim(p_cliente_ciudad), ''), coalesce(trim(p_cliente_direccion), ''),
    trim(p_metodo_pago), p_canal, '[]'::jsonb, 0, 'pendiente'
  );

  for v_item in
    select entry.value ->> 'producto_id' as producto_id,
      sum((entry.value ->> 'cantidad')::integer)::integer as cantidad
    from jsonb_array_elements(p_items) as entry(value)
    group by entry.value ->> 'producto_id'
    order by entry.value ->> 'producto_id'
  loop
    select producto.stock, producto.precio, producto.nombre, producto.marca
    into v_stock, v_price, v_name, v_brand
    from public.productos as producto
    where producto.id::text = v_item.producto_id
    for update;

    if not found then
      raise exception 'El producto % ya no está disponible.', v_item.producto_id;
    end if;
    if v_price is null or v_price < 0 or v_name is null then
      raise exception 'El producto % tiene información de precio o nombre inválida.', v_item.producto_id;
    end if;
    if v_stock < v_item.cantidad then
      raise exception 'Stock insuficiente para "%": quedan % unidades.', v_name, v_stock;
    end if;

    v_stock_after := v_stock - v_item.cantidad;
    update public.productos
      set stock = v_stock_after
      where id::text = v_item.producto_id;

    v_total := v_total + (v_price * v_item.cantidad);
    v_order_items := v_order_items || jsonb_build_array(jsonb_build_object(
      'producto_id', v_item.producto_id,
      'nombre', v_name,
      'marca', v_brand,
      'precio_unitario', v_price,
      'cantidad', v_item.cantidad,
      'subtotal', v_price * v_item.cantidad
    ));

    insert into public.movimientos_inventario (
      producto_id, producto_nombre, tipo, cantidad, stock_anterior, stock_nuevo, motivo, pedido_id
    ) values (
      v_item.producto_id, v_name, 'venta', v_item.cantidad, v_stock, v_stock_after,
      case when p_canal = 'Tienda Web' then 'Pedido web ' else 'Venta directa ' end || v_order_id::text,
      v_order_id
    );
  end loop;

  if p_total is null or round(p_total, 2) <> round(v_total, 2) then
    raise exception 'El total enviado no coincide con los precios actuales. Total correcto: %.', v_total;
  end if;

  update public.pedidos
    set items = v_order_items, total = v_total
    where id = v_order_id;
  return v_order_id;
end;
$$;

revoke all on function public._procesar_venta(text, text, text, text, text, jsonb, numeric, text, boolean)
  from public, anon, authenticated;

create or replace function public.procesar_venta_web(
  p_cliente_nombre text,
  p_cliente_telefono text,
  p_cliente_ciudad text,
  p_cliente_direccion text,
  p_metodo_pago text,
  p_items jsonb,
  p_total numeric
)
returns uuid
language sql
security definer
set search_path = public, pg_temp
as $$
  select public._procesar_venta(
    p_cliente_nombre, p_cliente_telefono, p_cliente_ciudad, p_cliente_direccion,
    p_metodo_pago, p_items, p_total, 'Tienda Web', false
  );
$$;

create or replace function public.procesar_venta_manual(
  p_cliente_nombre text,
  p_cliente_telefono text,
  p_cliente_ciudad text,
  p_cliente_direccion text,
  p_metodo_pago text,
  p_items jsonb,
  p_total numeric
)
returns uuid
language sql
security definer
set search_path = public, pg_temp
as $$
  select public._procesar_venta(
    p_cliente_nombre, p_cliente_telefono, p_cliente_ciudad, p_cliente_direccion,
    p_metodo_pago, p_items, p_total, 'Venta Directa', true
  );
$$;

revoke all on function public.procesar_venta_web(text, text, text, text, text, jsonb, numeric) from public;
revoke all on function public.procesar_venta_manual(text, text, text, text, text, jsonb, numeric) from public, anon;
grant execute on function public.procesar_venta_web(text, text, text, text, text, jsonb, numeric) to anon, authenticated;
grant execute on function public.procesar_venta_manual(text, text, text, text, text, jsonb, numeric) to authenticated;

create or replace function public.registrar_movimiento_inventario(
  p_producto_id text,
  p_tipo text,
  p_cantidad integer,
  p_motivo text
)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_stock integer;
  v_stock_after integer;
  v_name text;
begin
  if not public.is_aifos_admin() then
    raise exception 'Se requiere una cuenta administradora.' using errcode = '42501';
  end if;
  if p_tipo is null or p_tipo not in ('entrada', 'salida') or p_cantidad is null or p_cantidad <= 0
    or nullif(trim(p_motivo), '') is null then
    raise exception 'Tipo, cantidad y motivo son obligatorios.';
  end if;

  select stock, nombre into v_stock, v_name
  from public.productos
  where id::text = p_producto_id
  for update;
  if not found then raise exception 'Producto no encontrado.'; end if;

  v_stock_after := case when p_tipo = 'entrada' then v_stock + p_cantidad else v_stock - p_cantidad end;
  if v_stock_after < 0 then raise exception 'La salida supera el stock disponible (%).', v_stock; end if;

  update public.productos set stock = v_stock_after where id::text = p_producto_id;
  insert into public.movimientos_inventario (
    producto_id, producto_nombre, tipo, cantidad, stock_anterior, stock_nuevo, motivo
  ) values (
    p_producto_id, v_name, p_tipo, p_cantidad, v_stock, v_stock_after, trim(p_motivo)
  );
  return v_stock_after;
end;
$$;

create or replace function public.crear_producto_con_stock(p_producto jsonb)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_id text;
  v_name text;
  v_stock integer;
begin
  if not public.is_aifos_admin() then
    raise exception 'Se requiere una cuenta administradora.' using errcode = '42501';
  end if;
  if p_producto is null or coalesce(p_producto ->> 'id', '') = ''
    or coalesce(p_producto ->> 'nombre', '') = ''
    or coalesce(p_producto ->> 'marca', '') = ''
    or coalesce(p_producto ->> 'categoria', '') = '' then
    raise exception 'Los datos del producto están incompletos.';
  end if;
  v_id := p_producto ->> 'id';
  v_name := p_producto ->> 'nombre';
  v_stock := coalesce((p_producto ->> 'stock')::integer, 0);
  if v_stock < 0 then raise exception 'El stock inicial no puede ser negativo.'; end if;

  insert into public.productos (
    id, nombre, marca, categoria, precio, precio_unidad_total, ahorro,
    descripcion, items, stock, imagen
  ) values (
    v_id, v_name, p_producto ->> 'marca', p_producto ->> 'categoria',
    (p_producto ->> 'precio')::numeric,
    nullif(p_producto ->> 'precio_unidad_total', '')::numeric,
    nullif(p_producto ->> 'ahorro', '')::numeric,
    coalesce(p_producto ->> 'descripcion', ''),
    coalesce(p_producto -> 'items', '[]'::jsonb),
    v_stock,
    nullif(p_producto ->> 'imagen', '')
  );

  insert into public.movimientos_inventario (
    producto_id, producto_nombre, tipo, cantidad, stock_anterior, stock_nuevo, motivo
  ) values (v_id, v_name, 'creacion', v_stock, 0, v_stock, 'Creación de producto y stock inicial');
  return v_id;
end;
$$;

create or replace function public.actualizar_estado_pedido(p_pedido_id uuid, p_estado text)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_pedido public.pedidos%rowtype;
  v_item jsonb;
  v_product_id text;
  v_quantity integer;
  v_stock integer;
  v_stock_after integer;
  v_name text;
begin
  if not public.is_aifos_admin() then
    raise exception 'Se requiere una cuenta administradora.' using errcode = '42501';
  end if;
  if p_estado is null or p_estado not in ('pendiente', 'pagado_entregado', 'cancelado') then
    raise exception 'Estado de pedido inválido.';
  end if;

  select * into v_pedido from public.pedidos where id = p_pedido_id for update;
  if not found then raise exception 'Pedido no encontrado.'; end if;
  if v_pedido.estado = 'cancelado' and p_estado <> 'cancelado' then
    raise exception 'Un pedido cancelado no se puede reactivar.';
  end if;
  if v_pedido.estado <> 'cancelado' and p_estado = 'cancelado' then
    for v_item in select value from jsonb_array_elements(v_pedido.items)
    loop
      v_product_id := v_item ->> 'producto_id';
      v_quantity := (v_item ->> 'cantidad')::integer;
      select stock, nombre into v_stock, v_name
      from public.productos where id::text = v_product_id for update;
      if not found then
        raise exception 'No se puede devolver el stock: el producto % ya no existe.', v_product_id;
      end if;
      v_stock_after := v_stock + v_quantity;
      update public.productos set stock = v_stock_after where id::text = v_product_id;
      insert into public.movimientos_inventario (
        producto_id, producto_nombre, tipo, cantidad, stock_anterior, stock_nuevo, motivo, pedido_id
      ) values (
        v_product_id, v_name, 'entrada', v_quantity, v_stock, v_stock_after,
        'Devolución por cancelación del pedido ' || p_pedido_id::text, p_pedido_id
      );
    end loop;
  end if;
  update public.pedidos set estado = p_estado where id = p_pedido_id;
  return p_pedido_id;
end;
$$;

create or replace function public.eliminar_producto(p_producto_id text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_aifos_admin() then
    raise exception 'Se requiere una cuenta administradora.' using errcode = '42501';
  end if;
  if exists (
    select 1 from public.pedidos
    where estado <> 'cancelado'
      and items @> jsonb_build_array(jsonb_build_object('producto_id', p_producto_id))
  ) then
    raise exception 'No se puede eliminar un producto incluido en un pedido activo.';
  end if;
  delete from public.productos where id::text = p_producto_id;
end;
$$;

revoke all on function public.registrar_movimiento_inventario(text, text, integer, text) from public, anon;
revoke all on function public.crear_producto_con_stock(jsonb) from public, anon;
revoke all on function public.actualizar_estado_pedido(uuid, text) from public, anon;
revoke all on function public.eliminar_producto(text) from public, anon;
grant execute on function public.registrar_movimiento_inventario(text, text, integer, text) to authenticated;
grant execute on function public.crear_producto_con_stock(jsonb) to authenticated;
grant execute on function public.actualizar_estado_pedido(uuid, text) to authenticated;
grant execute on function public.eliminar_producto(text) to authenticated;

commit;
