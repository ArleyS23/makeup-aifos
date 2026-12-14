# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Pedidos, ventas e inventario en Supabase

1. Configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en `.env`.
2. Ejecuta en orden `supabase/migrations/20261211160000_orders_inventory.sql`, `supabase/migrations/20261211163300_image_storage.sql` y `supabase/migrations/20261213220500_order_item_snapshots.sql` en el SQL Editor del proyecto Supabase. Crean las tablas/RPC de pedidos e inventario, el bucket público `imagenes-aifos`, políticas RLS que limitan la carga de imágenes a administradores autorizados y snapshots de nombre, marca, precio e imagen por producto vendido.
3. Crea o invita la cuenta administradora en Supabase Auth y autoriza su correo en el allowlist:

   ```sql
   insert into public.admin_users (email)
   values (lower('admin@example.com'))
   on conflict (email) do nothing;
   ```

El RPC público `procesar_venta_web` calcula el total desde los precios actuales, valida y descuenta existencias dentro de la misma transacción, y guarda el pedido y sus movimientos. Las ventas manuales, cancelaciones, ajustes de inventario y subidas de imágenes requieren una sesión cuyo correo esté en `admin_users`. La migración reemplaza las políticas RLS existentes de `productos`, `configuracion`, `pedidos` y `movimientos_inventario` por las políticas del flujo Makeup Aifos. Las imágenes heredadas guardadas como Base64 no se usan como URL; vuelve a subirlas desde el panel para almacenarlas en Storage.
