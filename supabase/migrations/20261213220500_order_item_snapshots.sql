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
  v_image text;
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
    select producto.stock, producto.precio, producto.nombre, producto.marca, producto.imagen
    into v_stock, v_price, v_name, v_brand, v_image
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
      'id', v_item.producto_id,
      'producto_id', v_item.producto_id,
      'nombre', v_name,
      'marca', coalesce(v_brand, ''),
      'imagen', coalesce(nullif(v_image, ''), '/logo.png'),
      'precio', v_price,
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
