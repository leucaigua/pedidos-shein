-- ============================================================
-- PEDIDOS SHEIN — Esquema Supabase (PostgreSQL)
-- Ejecutar en el SQL Editor de supabase.com
-- ============================================================

-- Tabla de pedidos
CREATE TABLE IF NOT EXISTS pedidos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  estado TEXT DEFAULT 'pendiente_pago',

  -- Datos del cliente
  cliente_nombre TEXT NOT NULL,
  cliente_cedula TEXT,
  cliente_telefono TEXT NOT NULL,
  cliente_estado TEXT,
  cliente_direccion TEXT,
  nota_cliente TEXT,
  nota_admin TEXT,

  -- Financiero
  subtotal NUMERIC(10, 2) DEFAULT 0,
  costo_envio NUMERIC(10, 2) DEFAULT 0,
  costo_proteccion NUMERIC(10, 2) DEFAULT 0,
  comision NUMERIC(10, 2) DEFAULT 0,
  total NUMERIC(10, 2) DEFAULT 0,
  metodo_pago TEXT,

  -- Artículos del pedido (JSON array)
  -- Cada item: { nombre, url_shein, imagen, precio_usd, talla, color, cantidad, peso_kg }
  items JSONB NOT NULL DEFAULT '[]'
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_pedidos_codigo ON pedidos(codigo);
CREATE INDEX IF NOT EXISTS idx_pedidos_estado ON pedidos(estado);
CREATE INDEX IF NOT EXISTS idx_pedidos_created_at ON pedidos(created_at DESC);

-- Tabla de catálogo curado
CREATE TABLE IF NOT EXISTS catalogo (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  imagen_url TEXT,
  precio_usd NUMERIC(10, 2) NOT NULL,
  categoria TEXT,
  peso_estimado_kg NUMERIC(5, 2) DEFAULT 0.3,
  url_shein TEXT,
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de perfiles de usuario (clientes y admin), ligada a auth.users
CREATE TABLE IF NOT EXISTS perfiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre TEXT,
  telefono TEXT,
  email TEXT,
  rol TEXT DEFAULT 'cliente',  -- 'cliente' | 'admin'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Vincular pedidos a un usuario (opcional: pedidos como invitado quedan en NULL)
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS cliente_email TEXT;
CREATE INDEX IF NOT EXISTS idx_pedidos_user_id ON pedidos(user_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_cliente_telefono ON pedidos(cliente_telefono);

-- Tabla de configuración (clave-valor)
CREATE TABLE IF NOT EXISTS config (
  clave TEXT PRIMARY KEY,
  valor TEXT
);

-- Tabla de suscriptores al newsletter
CREATE TABLE IF NOT EXISTS suscriptores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_suscriptores_created_at ON suscriptores(created_at DESC);

-- Tabla de carritos / checkouts abandonados
-- Clientes que llegaron al checkout y dejaron sus datos de contacto pero NO
-- confirmaron el pedido. Sirve para enviarles recordatorios u ofertas.
CREATE TABLE IF NOT EXISTS checkouts_abandonados (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  cliente_nombre TEXT,
  cliente_telefono TEXT,
  cliente_email TEXT,
  cliente_estado TEXT,
  items JSONB NOT NULL DEFAULT '[]',
  subtotal NUMERIC(10, 2) DEFAULT 0,
  total NUMERIC(10, 2) DEFAULT 0,
  recuperado BOOLEAN DEFAULT false,
  recuperado_en TIMESTAMPTZ,
  pedido_codigo TEXT
);
CREATE INDEX IF NOT EXISTS idx_checkouts_abandonados_updated_at ON checkouts_abandonados(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_checkouts_abandonados_recuperado ON checkouts_abandonados(recuperado);
CREATE INDEX IF NOT EXISTS idx_checkouts_abandonados_telefono ON checkouts_abandonados(cliente_telefono);

-- Tabla de cupones de descuento (1 por suscriptor, uso único)
CREATE TABLE IF NOT EXISTS cupones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo TEXT UNIQUE NOT NULL,
  email TEXT,
  descuento_pct NUMERIC DEFAULT 10,
  usado BOOLEAN DEFAULT false,
  usado_en TIMESTAMPTZ,
  pedido_codigo TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_cupones_codigo ON cupones(codigo);

-- Columnas de descuento en pedidos (si la tabla ya existe)
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS codigo_cupon TEXT;
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS descuento NUMERIC DEFAULT 0;

-- Seguimiento de envío ZOOM (visible para el cliente cuando el pedido está en tránsito)
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS tracking_numero TEXT;
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS tracking_url TEXT;

-- Estado de pago 60/40 (lo gestiona el admin): 'pendiente' | 'abono_60' | 'pagado_total'
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS estado_pago TEXT DEFAULT 'pendiente';

-- Archivado de pedidos (los saca de la vista activa del admin).
-- archivado_motivo: 'completado' (entregado) | 'no_pago' (el cliente no pagó)
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS archivado BOOLEAN DEFAULT false;
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS archivado_motivo TEXT;
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS archivado_en TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS idx_pedidos_archivado ON pedidos(archivado);

-- Valores por defecto de configuración
INSERT INTO config (clave, valor) VALUES
  ('comision_pct', '10'),
  ('proteccion_activa', 'true'),
  ('tasa_bsd', '40'),
  ('whatsapp', ''),
  ('mensaje_checkout', 'Gracias por tu pedido. Nos comunicaremos contigo en menos de 24 horas.'),
  ('metodos_pago', '[
    {"id":"binance","nombre":"Binance Pay (USDT)","activo":true,"instrucciones":"Envía el pago a nuestro ID de Binance Pay.","datos_cuenta":""},
    {"id":"zelle","nombre":"Zelle","activo":true,"instrucciones":"Envía el pago por Zelle al correo indicado.","datos_cuenta":""},
    {"id":"pago_movil","nombre":"Pago Móvil / Transferencia Bs","activo":true,"instrucciones":"Realiza el pago móvil a los datos indicados.","datos_cuenta":""},
    {"id":"efectivo","nombre":"Efectivo USD","activo":false,"instrucciones":"Pago en efectivo al momento de la entrega.","datos_cuenta":""}
  ]')
ON CONFLICT (clave) DO NOTHING;

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Habilitar RLS en pedidos
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;

-- ⚠️ SEGURIDAD: NO existe política de lectura pública para pedidos.
-- La tabla contiene PII (nombre, cédula, teléfono, dirección, email). Toda
-- lectura pasa por la API del servidor con service_role_key (que bypasea RLS):
--   • Consulta por código  → GET /api/pedidos?codigo=...
--   • "Mis pedidos"         → GET /api/mis-pedidos (requiere sesión)
--   • Panel admin          → /api/admin/pedidos/* (requiere rol admin)
-- Con la anon key (pública) NO se puede leer ningún pedido directamente.
--
-- Si venías de una versión anterior que sí tenía la política pública, elimínala:
DROP POLICY IF EXISTS "Lectura pública de pedidos por código" ON pedidos;

-- Habilitar RLS en catálogo
ALTER TABLE catalogo ENABLE ROW LEVEL SECURITY;

-- El catálogo activo es público (solo columnas de producto, sin PII)
DROP POLICY IF EXISTS "Catálogo activo es público" ON catalogo;
CREATE POLICY "Catálogo activo es público"
  ON catalogo FOR SELECT
  USING (activo = true);

-- Habilitar RLS en config
ALTER TABLE config ENABLE ROW LEVEL SECURITY;

-- ⚠️ SEGURIDAD: la config incluye 'metodos_pago' con datos_cuenta (Zelle,
-- Binance, Pago Móvil). NO se expone públicamente vía anon key. La app la lee
-- en el servidor con service_role_key a través de GET /api/config, que solo
-- devuelve los métodos de pago ACTIVOS al cliente.
DROP POLICY IF EXISTS "Config es pública de solo lectura" ON config;

-- Habilitar RLS en suscriptores (alta y lectura solo vía API con service role)
ALTER TABLE suscriptores ENABLE ROW LEVEL SECURITY;
-- Sin políticas públicas: el INSERT y SELECT se hacen desde la API con service_role_key

-- Habilitar RLS en cupones (validación y canje solo vía API con service role)
ALTER TABLE cupones ENABLE ROW LEVEL SECURITY;
-- Sin políticas públicas: se opera desde la API con service_role_key

-- Habilitar RLS en checkouts abandonados (PII: nombre, teléfono, email)
ALTER TABLE checkouts_abandonados ENABLE ROW LEVEL SECURITY;
-- Sin políticas públicas: captura (POST /api/checkouts-abandonados) y lectura
-- (panel admin) se hacen desde la API con service_role_key

-- RLS en perfiles: cada usuario solo ve y edita su propio perfil
ALTER TABLE perfiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "perfil propio select" ON perfiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "perfil propio insert" ON perfiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "perfil propio update" ON perfiles FOR UPDATE USING (auth.uid() = id);

-- ============================================================
-- TRIGGER: crear perfil automáticamente al registrarse un usuario
-- Lee nombre/telefono desde la metadata enviada en signUp.
-- Funciona con o sin confirmación de correo activada.
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.perfiles (id, email, nombre, telefono, rol)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data ->> 'nombre',
    NEW.raw_user_meta_data ->> 'telefono',
    'cliente'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- IMPORTANTE: marcar tu usuario admin como rol 'admin'
-- (reemplaza el correo por el del admin que creaste en Authentication)
-- ============================================================
-- INSERT INTO perfiles (id, email, rol)
-- SELECT id, email, 'admin' FROM auth.users WHERE email = 'TU_CORREO_ADMIN@correo.com'
-- ON CONFLICT (id) DO UPDATE SET rol = 'admin';

-- ============================================================
-- FUNCIÓN HELPER: generar código de pedido
-- ============================================================
CREATE OR REPLACE FUNCTION generar_codigo_pedido()
RETURNS TEXT AS $$
DECLARE
  fecha TEXT;
  seq TEXT;
BEGIN
  fecha := TO_CHAR(NOW(), 'YYYYMMDD');
  seq := LPAD(FLOOR(RANDOM() * 9999)::TEXT, 4, '0');
  RETURN 'PS-' || fecha || '-' || seq;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- DATOS DE EJEMPLO (opcional, eliminar en producción)
-- ============================================================

-- INSERT INTO catalogo (nombre, precio_usd, categoria, peso_estimado_kg, activo)
-- VALUES
--   ('Vestido floral manga larga', 15.99, 'Ropa', 0.3, true),
--   ('Jeans skinny tiro alto', 22.50, 'Ropa', 0.5, true),
--   ('Blusa de encaje manga corta', 9.99, 'Ropa', 0.2, true),
--   ('Bolso de cuero sintético', 18.00, 'Accesorios', 0.4, true),
--   ('Sandalias de tacón bajo', 25.00, 'Zapatos', 0.7, true);

-- Cotizaciones guardadas. Ejecutar en el SQL Editor de Supabase.
CREATE TABLE IF NOT EXISTS public.cotizaciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  cliente_nombre TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'pendiente_aprobacion'
    CHECK (estado IN ('aprobada', 'pendiente_aprobacion', 'no_procesada')),
  items JSONB NOT NULL DEFAULT '[]',
  pago_total BOOLEAN NOT NULL DEFAULT false,
  subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
  costo_envio NUMERIC(12,2) NOT NULL DEFAULT 0,
  costo_proteccion NUMERIC(12,2) NOT NULL DEFAULT 0,
  comision NUMERIC(12,2) NOT NULL DEFAULT 0,
  total NUMERIC(12,2) NOT NULL DEFAULT 0,
  archivado BOOLEAN NOT NULL DEFAULT false,
  archivado_en TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_cotizaciones_created_at ON public.cotizaciones(created_at DESC);
ALTER TABLE public.cotizaciones ENABLE ROW LEVEL SECURITY;
-- Sin políticas públicas: acceso exclusivo por API con service_role y rol admin.
REVOKE ALL ON public.cotizaciones FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.cotizaciones TO service_role;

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
