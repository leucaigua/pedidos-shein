-- Read-only: run in Supabase SQL Editor. Every result should be true.
SELECT check_name, passed
FROM (VALUES
  ('profile_rls_enabled', (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.perfiles'::regclass)),
  ('customer_cannot_update_role', NOT has_column_privilege('authenticated', 'public.perfiles', 'rol', 'UPDATE')),
  ('customer_cannot_insert_role', NOT has_column_privilege('authenticated', 'public.perfiles', 'rol', 'INSERT')),
  ('customer_cannot_update_owner', NOT has_column_privilege('authenticated', 'public.perfiles', 'id', 'UPDATE')),
  ('customer_can_update_name', has_column_privilege('authenticated', 'public.perfiles', 'nombre', 'UPDATE')),
  ('customer_can_update_phone', has_column_privilege('authenticated', 'public.perfiles', 'telefono', 'UPDATE')),
  ('customer_can_read_profile', has_table_privilege('authenticated', 'public.perfiles', 'SELECT')),
  ('public_cannot_update_role', NOT has_column_privilege('anon', 'public.perfiles', 'rol', 'UPDATE')),
  ('public_cannot_insert_role', NOT has_column_privilege('anon', 'public.perfiles', 'rol', 'INSERT')),
  ('customer_cannot_execute_order_rpc', NOT has_function_privilege('authenticated', 'public.crear_pedido_seguro(jsonb,text)', 'EXECUTE')),
  ('public_cannot_execute_order_rpc', NOT has_function_privilege('anon', 'public.crear_pedido_seguro(jsonb,text)', 'EXECUTE')),
  ('server_can_execute_order_rpc', has_function_privilege('service_role', 'public.crear_pedido_seguro(jsonb,text)', 'EXECUTE')),
  ('order_rpc_uses_caller_permissions', (SELECT NOT prosecdef FROM pg_proc WHERE oid = 'public.crear_pedido_seguro(jsonb,text)'::regprocedure)),
  ('server_can_create_orders', has_table_privilege('service_role', 'public.pedidos', 'INSERT')),
  ('server_can_update_coupons', has_table_privilege('service_role', 'public.cupones', 'UPDATE'))
) AS checks(check_name, passed);

-- Inspect these alongside the column permissions above.
SELECT policyname, cmd, roles, qual, with_check
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'perfiles'
ORDER BY policyname;
