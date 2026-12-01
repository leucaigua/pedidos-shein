import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';
import { generarCodigoPedido, calcularDesgloseCarrito } from '@/lib/calculations';
import { getConfig } from '@/lib/config';
import { esAdmin, tokenDeRequest, usuarioDeToken } from '@/lib/auth';
import { prepararItems, validarImporte } from '@/lib/orderPricing';
import { aplicarRateLimit } from '@/lib/rateLimit';
import { notificarNuevoPedidoTelegram } from '@/lib/telegram';

export async function POST(req: NextRequest) {
  const limite = aplicarRateLimit(req, 'crear-pedido', 15, 60_000);
  if (limite) return limite;
  try {
    const body = await req.json();
    const {
      cliente_nombre,
      cliente_cedula,
      cliente_telefono,
      cliente_estado,
      cliente_direccion,
      nota_cliente,
      metodo_pago,
      subtotal,
      costo_envio,
      costo_proteccion,
      comision,
      items: itemsInput,
      codigo_cupon,
      checkout_session_id,
    } = body;

    if (!cliente_nombre || !cliente_telefono || !Array.isArray(itemsInput) || !itemsInput.length) {
      return NextResponse.json(
        { error: 'Faltan datos requeridos' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    // ── Montos: NUNCA se confía en los que envía un cliente ──────────────
    // • Admin autenticado (flujo "Cotización PDF"): los totales del PDF son
    //   finales, se respetan tal cual los envía el panel.
    // • Cliente/invitado (checkout): se RECALCULAN en el servidor a partir de
    //   los ítems y la config (comisión, seguro). Los montos del body se ignoran.
    const token = tokenDeRequest(req);
    const user = await usuarioDeToken(token);
    if (token && !user) return NextResponse.json({ error: 'Sesión vencida. Inicia sesión de nuevo.' }, { status: 401 });
    const admin = user ? await esAdmin(token) : false;
    let items;
    try {
      items = await prepararItems(itemsInput, admin, async (id) => {
        const { data, error } = await supabase.from('catalogo').select('*').eq('id', id).maybeSingle();
        if (error) throw new Error('No se pudo verificar el catálogo');
        return data;
      });
    } catch (error) {
      return NextResponse.json({ error: (error as Error).message }, { status: 400 });
    }

    let subtotalCalc: number;
    let envioCalc: number;
    let proteccionCalc: number;
    let comisionCalc: number;

    if (admin) {
      subtotalCalc = validarImporte(subtotal ?? 0);
      envioCalc = validarImporte(costo_envio ?? 0);
      proteccionCalc = validarImporte(costo_proteccion ?? 0);
      comisionCalc = validarImporte(comision ?? 0);
    } else {
      const config = await getConfig();
      const desglose = calcularDesgloseCarrito(
        items,
        config.comision_pct,
        config.proteccion_activa,
      );
      subtotalCalc = desglose.producto;
      envioCalc = desglose.envio;
      proteccionCalc = desglose.proteccion;
      comisionCalc = desglose.comision;
    }

    const codigo = generarCodigoPedido();

    const { data, error } = await supabase.rpc('crear_pedido_seguro', {
      p_pedido: {
        codigo,
        cliente_nombre,
        cliente_cedula,
        cliente_telefono,
        cliente_estado,
        cliente_direccion,
        nota_cliente,
        metodo_pago,
        subtotal: subtotalCalc,
        costo_envio: envioCalc,
        costo_proteccion: proteccionCalc,
        comision: comisionCalc,
        items,
        user_id: admin ? null : user?.id ?? null,
        cliente_email: admin ? null : user?.email?.toLowerCase() ?? null,
      },
      p_codigo_cupon: typeof codigo_cupon === 'string' ? codigo_cupon.trim().toUpperCase() : null,
    });

    if (error) {
      if (error.code === 'P0001') return NextResponse.json({ error: error.message }, { status: 400 });
      console.error('Error al crear pedido:', error);
      return NextResponse.json({ error: 'Error al guardar el pedido' }, { status: 500 });
    }
    const total = Number(data.total);

    // Marcar el checkout abandonado como recuperado (terminó en un pedido).
    if (checkout_session_id) {
      await supabase
        .from('checkouts_abandonados')
        .update({
          recuperado: true,
          recuperado_en: new Date().toISOString(),
          pedido_codigo: codigo,
        })
        .eq('session_id', checkout_session_id);
    }

    // Alerta de nuevo pedido por Telegram (no bloquea ni afecta la respuesta)
    await notificarNuevoPedidoTelegram({
      codigo,
      cliente_nombre,
      cliente_telefono,
      total,
      metodo_pago,
      items,
    });

    return NextResponse.json({ ok: true, codigo, id: data.id });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const codigo = req.nextUrl.searchParams.get('codigo');
  if (!codigo) {
    return NextResponse.json({ error: 'Código requerido' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('pedidos')
    .select('codigo, estado, estado_pago, created_at, cliente_nombre, total, items, tracking_numero, tracking_url')
    .eq('codigo', codigo.toUpperCase())
    .single();

  if (error || !data) {
    return NextResponse.json({ error: 'Pedido no encontrado' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, pedido: data });
}
