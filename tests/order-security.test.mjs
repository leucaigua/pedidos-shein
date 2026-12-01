import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import * as crypto from 'node:crypto';

function load(file, deps = {}) {
  const exports = {};
  const source = ts.transpileModule(fs.readFileSync(new URL(file, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(source, { exports, Buffer, process: { env: { ORDER_QUOTE_SECRET: 'test-secret' } },
    Date, console, require: name => {
      if (!(name in deps)) throw new Error(`Unexpected import: ${name}`);
      return deps[name];
    } });
  return exports;
}
const pricing = load('../lib/orderPricing.ts', { 'node:crypto': crypto });
const { firmarPrecio, leerPrecio, prepararItems } = pricing;
const item = (extra = {}) => ({ id: 'item', nombre: 'Blusa', precio_usd: 12, peso_kg: 0.25, cantidad: 1, ...extra });
const noCatalog = async () => { throw new Error('Unexpected catalog request'); };

test('signed screenshot price expires and cannot be forged', () => {
  const token = firmarPrecio(12, 0.25, 1000);
  assert.equal(leerPrecio(token, 1001).precio, 12);
  assert.throws(() => leerPrecio(token, 1000 + 86400000), /venció/);
  const [payload, sig] = token.split('.');
  const altered = JSON.parse(Buffer.from(payload, 'base64url').toString());
  altered.precio = 0.01;
  assert.throws(() => leerPrecio(`${Buffer.from(JSON.stringify(altered)).toString('base64url')}.${sig}`, 1001), /no válida/);
});
test('public orders reject missing signatures, altered price/weight and invalid quantities', async () => {
  const signed = item({ precio_firma: firmarPrecio(12, 0.25) });
  const accepted = await prepararItems([signed], false, noCatalog);
  assert.equal(accepted[0].precio_usd, 12);
  assert.equal(accepted[0].precio_firma, undefined);
  for (const bad of [item(), { ...signed, precio_usd: 0.01 }, { ...signed, peso_kg: 0 },
    { ...signed, cantidad: -1 }, { ...signed, cantidad: 1.5 }, { ...signed, cantidad: 101 }]) {
    await assert.rejects(prepararItems([bad], false, noCatalog));
  }
});
test('catalog prices, weights, status and variants are verified against server records', async () => {
  const catalogo_id = '11111111-1111-1111-1111-111111111111';
  const row = { id: catalogo_id, activo: true, precio_usd: 12, peso_estimado_kg: 0.25, nombre: 'Server title', variantes: [{ id: 'v1', disponibilidad: 'agotado' }] };
  const lookup = async () => row;
  const valid = item({ catalogo_id });
  assert.equal((await prepararItems([valid], false, lookup))[0].nombre, 'Server title');
  await assert.rejects(prepararItems([{ ...valid, precio_usd: 1 }], false, lookup), /cambió/);
  await assert.rejects(prepararItems([{ ...valid, variante_id: 'invented' }], false, lookup), /Variante/);
  await assert.rejects(prepararItems([{ ...valid, variante_id: 'v1' }], false, lookup), /agotada/);
  await assert.rejects(prepararItems([valid], false, async () => ({ ...row, activo: false })), /disponible/);
});
test('admins can retain manual prices but cannot submit invalid numbers', async () => {
  assert.equal((await prepararItems([item()], true, noCatalog))[0].precio_usd, 12);
  for (const value of [-1, Infinity, NaN, '12']) await assert.rejects(prepararItems([item({ precio_usd: value })], true, noCatalog));
});

function routeHarness(user = null, rpcError = null) {
  const calls = [];
  const supabase = { rpc: async (name, args) => {
    calls.push({ name, args });
    return { data: { id: 'order-id', total: 27.3 }, error: rpcError };
  } };
  const { POST } = load('../app/api/pedidos/route.ts', {
    'next/server': { NextResponse: { json: (body, options) => ({ body, status: options?.status ?? 200 }) } },
    '@/lib/supabase': { getSupabaseAdmin: () => supabase },
    '@/lib/calculations': { generarCodigoPedido: () => 'PS-TEST', calcularDesgloseCarrito: () => ({ producto: 12, envio: 12.9, proteccion: 1.2, comision: 1.2 }) },
    '@/lib/config': { getConfig: async () => ({ comision_pct: 10, proteccion_activa: true }) },
    '@/lib/auth': { tokenDeRequest: req => req.token, usuarioDeToken: async () => user, esAdmin: async () => false },
    '@/lib/orderPricing': pricing,
    '@/lib/rateLimit': { aplicarRateLimit: () => null },
    '@/lib/telegram': { notificarNuevoPedidoTelegram: async () => {} },
  });
  const request = (extra = {}, token = null) => ({ token, json: async () => ({ cliente_nombre: 'Buyer', cliente_telefono: '1234567',
    items: [item({ precio_firma: firmarPrecio(12, 0.25) })], user_id: 'victim', cliente_email: 'victim@example.com', ...extra }) });
  return { POST, calls, request };
}
test('guest order ignores forged ownership and totals', async () => {
  const { POST, calls, request } = routeHarness();
  assert.equal((await POST(request({ subtotal: 0.01, total: 0.01 }))).status, 200);
  const saved = calls[0].args.p_pedido;
  assert.equal(saved.user_id, null);
  assert.equal(saved.cliente_email, null);
  assert.equal(saved.subtotal, 12);
});
test('authenticated order ownership comes from validated token', async () => {
  const { POST, calls, request } = routeHarness({ id: 'real-user', email: 'REAL@example.com' });
  assert.equal((await POST(request({}, 'valid-token'))).status, 200);
  assert.equal(calls[0].args.p_pedido.user_id, 'real-user');
  assert.equal(calls[0].args.p_pedido.cliente_email, 'real@example.com');
});
test('invalid token and tampered items never reach order creation', async () => {
  const { POST, calls, request } = routeHarness();
  assert.equal((await POST(request({}, 'expired'))).status, 401);
  assert.equal((await POST(request({ items: [item()] }))).status, 400);
  assert.equal(calls.length, 0);
});
test('coupon conflict from transactional RPC returns an actionable error', async () => {
  const { POST, calls, request } = routeHarness(null, { code: 'P0001', message: 'El cupón ya fue utilizado.' });
  const response = await POST(request({ codigo_cupon: ' coupon ' }));
  assert.equal(response.status, 400);
  assert.equal(calls[0].name, 'crear_pedido_seguro');
  assert.equal(calls[0].args.p_codigo_cupon, 'COUPON');
});
