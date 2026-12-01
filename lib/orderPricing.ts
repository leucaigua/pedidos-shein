import { createHmac, timingSafeEqual } from 'node:crypto';
import type { CatalogoRow, ItemCarrito } from '@/types';

function key() {
  const secret = process.env.ORDER_QUOTE_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error('Falta la clave de firma de cotizaciones');
  return secret;
}
function signature(payload: string) {
  return createHmac('sha256', key()).update(`order-quote-v1:${payload}`).digest();
}
export function validarImporte(value: unknown, max = 1_000_000): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > max) {
    throw new Error('Importe o peso no válido');
  }
  return value;
}
export function firmarPrecio(precio: number, peso: number, now = Date.now()): string {
  validarImporte(precio);
  validarImporte(peso, 30);
  if (precio <= 0 || peso <= 0) throw new Error('Precio o peso no válido');
  const payload = Buffer.from(JSON.stringify({ precio, peso, exp: now + 24 * 60 * 60 * 1000 })).toString('base64url');
  return `${payload}.${signature(payload).toString('base64url')}`;
}
export function leerPrecio(token: unknown, now = Date.now()): { precio: number; peso: number } {
  if (typeof token !== 'string' || token.length > 1000) throw new Error('Vuelve a analizar la captura para actualizar su precio');
  const parts = token.split('.');
  if (parts.length !== 2) throw new Error('Cotización no válida');
  const expected = signature(parts[0]);
  const actual = Buffer.from(parts[1], 'base64url');
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) throw new Error('Cotización no válida');
  const quote = JSON.parse(Buffer.from(parts[0], 'base64url').toString());
  if (!Number.isFinite(quote.exp) || quote.exp <= now) throw new Error('El precio venció. Vuelve a analizar la captura');
  validarImporte(quote.precio);
  validarImporte(quote.peso, 30);
  if (quote.precio <= 0 || quote.peso <= 0) throw new Error('Cotización no válida');
  return quote;
}

/** Prices and shipping weights always come from a server record. */
export async function prepararItems(
  input: unknown,
  admin: boolean,
  buscarCatalogo: (id: string) => Promise<CatalogoRow | null>,
): Promise<ItemCarrito[]> {
  if (!Array.isArray(input) || input.length === 0 || input.length > 100) throw new Error('Debes incluir entre 1 y 100 artículos');
  const result: ItemCarrito[] = [];
  for (const raw of input) {
    if (!raw || typeof raw !== 'object') throw new Error('Artículo no válido');
    const item = { ...raw } as ItemCarrito;
    if (!Number.isInteger(item.cantidad) || item.cantidad < 1 || item.cantidad > 100) throw new Error('Cantidad no válida');
    if (admin) {
      validarImporte(item.precio_usd);
      validarImporte(item.peso_kg, 30);
    } else if (item.catalogo_id) {
      if (typeof item.catalogo_id !== 'string' || !/^[0-9a-f-]{36}$/i.test(item.catalogo_id)) throw new Error('Producto no válido');
      const row = await buscarCatalogo(item.catalogo_id);
      if (!row?.activo || row.disponibilidad === 'agotado') throw new Error('Producto no disponible');
      const variant = item.variante_id ? row.variantes?.find(v => v.id === item.variante_id) : undefined;
      if (item.variante_id && !variant) throw new Error('Variante no válida');
      if (variant?.disponibilidad === 'agotado') throw new Error('Variante agotada');
      item.precio_usd = validarImporte(row.precio_usd);
      item.peso_kg = validarImporte(variant?.peso_kg ?? row.peso_estimado_kg, 30);
      item.nombre = row.nombre;
      item.url_shein = row.source_url || row.url_shein;
      item.external_id = row.external_id;
      item.source = row.source;
    } else {
      const quote = leerPrecio(item.precio_firma);
      item.precio_usd = quote.precio;
      item.peso_kg = quote.peso;
    }
    if (!admin && (item.precio_usd <= 0 || item.peso_kg <= 0)) throw new Error('Precio o peso no válido');
    // Refuse stale/tampered values so the amount shown to the buyer stays accurate.
    if (!admin && (raw.precio_usd !== item.precio_usd || raw.peso_kg !== item.peso_kg)) {
      throw new Error('El precio o peso cambió. Actualiza el artículo antes de confirmar');
    }
    delete item.precio_firma;
    result.push(item);
  }
  return result;
}
