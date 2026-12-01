-- Apply before deploying the matching order API. Safe to run again.
BEGIN;

-- RLS controls rows; column grants prevent clients from assigning their role.
REVOKE INSERT, UPDATE ON public.perfiles FROM PUBLIC, anon, authenticated;
REVOKE INSERT (id, nombre, telefono, email, rol, created_at),
       UPDATE (id, nombre, telefono, email, rol, created_at)
  ON public.perfiles FROM PUBLIC, anon, authenticated;
GRANT INSERT (id, nombre, telefono, email) ON public.perfiles TO authenticated;
GRANT UPDATE (nombre, telefono, email) ON public.perfiles TO authenticated;
GRANT SELECT ON public.perfiles TO authenticated;
GRANT ALL ON public.perfiles TO service_role;
DROP POLICY IF EXISTS "perfil propio insert" ON public.perfiles;
CREATE POLICY "perfil propio insert" ON public.perfiles FOR INSERT
  WITH CHECK (auth.uid() = id AND rol = 'cliente');

-- Coupon row locks serialize concurrent redemptions. Inserting the order and
-- consuming the coupon share one transaction: any failure rolls both back.
CREATE OR REPLACE FUNCTION public.crear_pedido_seguro(p_pedido jsonb, p_codigo_cupon text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_cupon public.cupones%ROWTYPE;
  v_pedido public.pedidos%ROWTYPE;
  v_base numeric;
  v_descuento numeric := 0;
BEGIN
  v_base := (p_pedido->>'subtotal')::numeric + (p_pedido->>'costo_envio')::numeric
    + (p_pedido->>'costo_proteccion')::numeric + (p_pedido->>'comision')::numeric;
  IF v_base IS NULL OR v_base < 0 OR v_base > 99999999 THEN
    RAISE EXCEPTION 'Total no válido';
  END IF;
  IF NULLIF(trim(p_codigo_cupon), '') IS NOT NULL THEN
    SELECT * INTO v_cupon FROM public.cupones
      WHERE codigo = upper(trim(p_codigo_cupon)) FOR UPDATE;
    IF NOT FOUND OR v_cupon.usado IS DISTINCT FROM false
      OR v_cupon.descuento_pct IS NULL OR v_cupon.descuento_pct < 0 OR v_cupon.descuento_pct > 100 THEN
      RAISE EXCEPTION 'El cupón no es válido o ya fue utilizado.';
    END IF;
    v_descuento := round(v_base * v_cupon.descuento_pct / 100, 2);
  END IF;

  INSERT INTO public.pedidos (
    codigo, estado, cliente_nombre, cliente_cedula, cliente_telefono,
    cliente_estado, cliente_direccion, nota_cliente, metodo_pago,
    subtotal, costo_envio, costo_proteccion, comision, descuento, codigo_cupon,
    total, items, user_id, cliente_email
  ) VALUES (
    p_pedido->>'codigo', 'pendiente_pago', p_pedido->>'cliente_nombre',
    p_pedido->>'cliente_cedula', p_pedido->>'cliente_telefono', p_pedido->>'cliente_estado',
    p_pedido->>'cliente_direccion', p_pedido->>'nota_cliente', p_pedido->>'metodo_pago',
    (p_pedido->>'subtotal')::numeric, (p_pedido->>'costo_envio')::numeric,
    (p_pedido->>'costo_proteccion')::numeric, (p_pedido->>'comision')::numeric,
    v_descuento, v_cupon.codigo, round(v_base - v_descuento, 2), p_pedido->'items',
    (p_pedido->>'user_id')::uuid, p_pedido->>'cliente_email'
  ) RETURNING * INTO v_pedido;

  IF v_cupon.id IS NOT NULL THEN
    UPDATE public.cupones SET usado = true, usado_en = now(), pedido_codigo = v_pedido.codigo
      WHERE id = v_cupon.id;
  END IF;
  RETURN jsonb_build_object('id', v_pedido.id, 'total', v_pedido.total);
END;
$$;
REVOKE ALL ON FUNCTION public.crear_pedido_seguro(jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.crear_pedido_seguro(jsonb, text) TO service_role;
COMMIT;
