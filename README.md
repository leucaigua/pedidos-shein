# Pedidos SHEIN 🛍️

*🇬🇧 English · [🇪🇸 Español](#-español)*

Web platform that lets people in **Venezuela** buy any **SHEIN** product **without needing
an international credit card**. The customer uploads screenshots or links of the products
they want, the platform automatically extracts the price and weight, calculates the air
shipping cost (via **ZOOM Casilleros**) and generates the final total. We buy the products
on the customer's behalf and deliver them in Venezuela.

## How it works

1. **Upload your screenshots** — The customer takes a screenshot (or pastes the link) of
   each SHEIN product with the price visible. Each screenshot is one item of the order.
2. **We calculate your price** — The price and weight of each product are extracted
   automatically and shipping is added. The customer specifies size, model and color.
3. **We confirm and buy** — The customer adds everything to the cart, pays, and we buy
   and ship. They receive it within days in Venezuela.

### Features

- 🖼️ **Automatic product extraction** from SHEIN screenshots or links
- 🧮 **Final price calculation** with currency conversion and weight-based air shipping
- 🛒 **Cart and checkout** with coupon validation
- 💳 **Multiple payment methods**: Pago Móvil (Bs), Zelle, Binance Pay and USD cash
- 🏬 **Dropshipping catalog** — a ready-to-buy store fed from the **AliExpress official
  API** (or manually), with resale pricing, product pages and availability sync
- 👤 **User accounts** and order tracking ("My orders")
- 📨 **Newsletter** and subscriber capture
- 🛒 **Abandoned checkout recovery** — captures the contact of customers who reach
  checkout but don't confirm, with one-tap WhatsApp reminders
- 🔐 **Admin panel** to manage orders, quotes, catalog, subscribers and settings
- 📱 Personalized support via **WhatsApp**
- 🎬 **Self-hosted social feeds** — custom TikTok and Instagram sections on the home page

## Tech stack

| Area | Technology |
|------|------------|
| Framework | [Next.js 16](https://nextjs.org) (App Router) + React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Database / Auth | [Supabase](https://supabase.com) (Postgres + Auth) |
| AI / Extraction | [Anthropic SDK](https://www.anthropic.com) + Cheerio (scraping) |
| Catalog source | AliExpress Open Platform / Dropshipping API (HMAC-signed) |
| HTTP | Axios |
| Icons | Lucide React |
| Hosting | [Netlify](https://www.netlify.com) (`@netlify/plugin-nextjs`) |
| Node | ≥ 20.9.0 |

## Dropshipping catalog

Beyond the "buy from SHEIN by screenshot" flow, the app now includes a **ready-to-buy
catalog** (`/catalogo`, product pages at `/catalogo/[slug]`) that works as a resale store.
Products are fed into the `catalogo` table from an interchangeable **provider**, selected
with the `CATALOGO_PROVIDER` env var:

- **`aliexpress`** — the official AliExpress Open Platform / Dropshipping API. Requests are
  HMAC-signed server-side; the admin can **search** and **import** products, and price /
  availability are **synced** and **re-verified at checkout**.
- **`manual`** — products are curated by hand, no external credentials required.

**Resale pricing (server-only):** the customer never sets prices. The internal source price
(`precio_base_usd`) is never sent to the browser — the public price is computed on the server
as `precio_usd = round(precio_base_usd × (1 + catalogo_markup_pct/100))`, where the markup
(default **20%**) is editable in `/admin/config`.

**Admin flow (`/admin/catalogo`):** authorize AliExpress via OAuth (tokens stored in
`config`), search by keyword, and import products (with variants, images, weight and
availability). Server endpoints: `POST /api/catalogo/buscar`, `/importar`, `/sincronizar`,
`/verificar`, and `/aliexpress-auth`.

- **Setup:** run `supabase-migration-catalogo-v2.sql` in the Supabase SQL Editor (additive —
  it evolves the existing `catalogo` table), then set the `ALIEXPRESS_*` env vars if using
  the AliExpress provider.

## Social feeds

The home page shows two self-hosted social sections instead of paid third-party widgets
(Elfsight/Behold). Both live in `components/` and are rendered from `app/page.tsx`.

### `TikTokCarousel.tsx`

Auto-scrolling carousel of locally stored TikTok covers. Clicking anywhere
on a card opens its original TikTok video in a new tab. No embedded player or
oEmbed request is loaded. Visitors can use arrows or swipe; scrolling pauses
on hover or keyboard focus.

- **To update:** edit `VIDEOS` and run `npm run thumbnails:tiktok` to save covers.

### `InstagramFeed.tsx`

Edge-to-edge grid (6 cols desktop / 4 tablet / 3 mobile) of the latest **@shein.maturin**
posts, with video/carousel badges and a hover overlay. It fetches a clean JSON feed from
a **Cloudflare Worker** (`instagram-feed-worker.js`) that talks to the official Instagram
API, refreshes media URLs hourly and refreshes the long-lived token via a daily cron — so the
access token is never exposed to the browser.

- **Config:** set `FEED_URL` at the top of the file to the Worker's `/feed` URL.
- **Fallback:** if `FEED_URL` is empty or the Worker fails, it uses the `MANUAL_POSTS`
  array (and hides the section entirely if there's nothing to show).
- **Worker setup:** see the step-by-step instructions in the header comment of
  `instagram-feed-worker.js` (Instagram professional account + Meta app token + KV binding
  named `IG` + cron trigger).

> Note: the Worker refreshes the feed hourly; thumbnails are served through `/media/:id`
> so expired Instagram CDN links are not exposed to the browser.

## Abandoned checkouts

The admin panel has an **Abandoned checkouts** section (`/admin/checkouts`), inspired by
Shopify, to recover customers who reach checkout but never confirm the order.

**How it's captured:** on the checkout page, as soon as the customer enters a WhatsApp
number (or is logged in with an email) and has items in the cart, their contact and cart
are saved (debounced) against a persistent browser `session_id`. If they later confirm the
order, that record is marked **Recovered** and linked to the order code.

**In the admin:** two tabs — **No recuperados** (not recovered) / **Recuperados**
(recovered) — plus search by name, phone or email. Each row shows contact, item count,
total and time since last activity, with:

- a **Recordar** button that opens WhatsApp (`wa.me/<phone>`) with a pre-filled reminder
  ("your cart is about to expire — want me to help you finish it?"), tying into the cart's
  24 h TTL,
- a copyable email (for email/Klaviyo campaigns), and delete.

**Security:** the `checkouts_abandonados` table holds PII, so it follows the same posture
as `pedidos` — **RLS enabled with no public policies**. All reads/writes go through the
server API with the `service_role_key`: public capture via `POST /api/checkouts-abandonados`
(rate-limited, totals recalculated server-side) and the admin views via
`/api/admin/checkouts-abandonados` (admin role only).

- **Setup:** run `supabase-migration-checkouts.sql` in the Supabase SQL Editor (also
  included in `supabase-schema.sql`) to create the table before using the feature.

## About me

Hi 👋 I'm **Leu Caigua**, developer and creator of this platform. I built Pedidos SHEIN
to solve a real problem in Venezuela: giving access to SHEIN shopping to people who don't
have an international credit card, with transparent pricing and a simple experience from
start to finish.

- 💼 GitHub: [@leucaigua](https://github.com/leucaigua)
- 📧 Contact: leurisecaigua@gmail.com

> *Suggestions or questions? All contributions and feedback are welcome.*

---

## 🇪🇸 Español

*[🇬🇧 English](#pedidos-shein-) · 🇪🇸 Español*

Plataforma web que permite a personas en **Venezuela** comprar cualquier producto de
**SHEIN sin necesidad de una tarjeta internacional**. El cliente sube capturas o enlaces
de los productos que quiere, la plataforma extrae automáticamente el precio y el peso,
calcula el costo de envío aéreo (vía **ZOOM Casilleros**) y genera el total final.
Nosotros compramos los productos por el cliente y se los entregamos en Venezuela.

## ¿Cómo funciona?

1. **Sube tus capturas** — El cliente toma una captura (o pega el enlace) de cada
   producto de SHEIN con el precio visible. Cada captura es un artículo del pedido.
2. **Calculamos tu precio** — Se extrae automáticamente el precio y el peso de cada
   producto y se suma el envío. El cliente indica talla, modelo y color.
3. **Confirmamos y compramos** — El cliente agrega todo al carrito, paga, y nosotros
   compramos y enviamos. Lo recibe en días en Venezuela.

### Funcionalidades

- 🖼️ **Extracción automática de productos** a partir de capturas o enlaces de SHEIN
- 🧮 **Cálculo de precio final** con conversión y costo de envío aéreo por peso
- 🛒 **Carrito y checkout** con validación de cupones
- 💳 **Múltiples métodos de pago**: Pago Móvil (Bs), Zelle, Binance Pay y efectivo USD
- 🏬 **Catálogo dropshipping** — tienda lista para comprar, alimentada desde la **API
  oficial de AliExpress** (o de forma manual), con precio de reventa, fichas de producto y
  sincronización de disponibilidad
- 👤 **Cuentas de usuario** y seguimiento de pedidos ("Mis pedidos")
- 📨 **Newsletter** y captación de suscriptores
- 🛒 **Recuperación de carritos abandonados** — capta el contacto de clientes que llegan
  al checkout pero no confirman, con recordatorios por WhatsApp en un toque
- 🔐 **Panel de administración** para gestionar pedidos, cotizaciones, catálogo,
  suscriptores y configuración
- 📱 Atención personalizada por **WhatsApp**
- 🎬 **Feeds sociales propios** — secciones a medida de TikTok e Instagram en el home (sin widgets de terceros tipo Elfsight)

## Stack tecnológico

| Área | Tecnología |
|------|------------|
| Framework | [Next.js 16](https://nextjs.org) (App Router) + React 19 |
| Lenguaje | TypeScript |
| Estilos | Tailwind CSS 4 |
| Base de datos / Auth | [Supabase](https://supabase.com) (Postgres + Auth) |
| IA / Extracción | [Anthropic SDK](https://www.anthropic.com) + Cheerio (scraping) |
| Fuente de catálogo | AliExpress Open Platform / Dropshipping API (firma HMAC) |
| HTTP | Axios |
| Iconos | Lucide React |
| Hosting | [Netlify](https://www.netlify.com) (`@netlify/plugin-nextjs`) |
| Node | ≥ 20.9.0 |


## Catálogo dropshipping

Además del flujo de "comprar de SHEIN por captura", la app ahora incluye un **catálogo
listo para comprar** (`/catalogo`, fichas en `/catalogo/[slug]`) que funciona como tienda de
reventa. Los productos se cargan en la tabla `catalogo` desde un **proveedor** intercambiable,
seleccionado con la variable de entorno `CATALOGO_PROVIDER`:

- **`aliexpress`** — la API oficial de AliExpress (Open Platform / Dropshipping). Las
  peticiones se firman con HMAC en el servidor; el admin puede **buscar** e **importar**
  productos, y el precio / disponibilidad se **sincronizan** y **re-verifican en el checkout**.
- **`manual`** — productos curados a mano, sin credenciales externas.

**Precio de reventa (solo servidor):** el cliente nunca fija precios. El precio interno de la
fuente (`precio_base_usd`) nunca se envía al navegador — el precio público se calcula en el
servidor como `precio_usd = round(precio_base_usd × (1 + catalogo_markup_pct/100))`, donde el
markup (por defecto **20%**) es editable en `/admin/config`.

**Flujo del admin (`/admin/catalogo`):** autorizar AliExpress vía OAuth (tokens guardados en
`config`), buscar por palabra clave e importar productos (con variantes, imágenes, peso y
disponibilidad). Endpoints del servidor: `POST /api/catalogo/buscar`, `/importar`,
`/sincronizar`, `/verificar` y `/aliexpress-auth`.

- **Setup:** ejecuta `supabase-migration-catalogo-v2.sql` en el SQL Editor de Supabase
  (es aditiva — evoluciona la tabla `catalogo` existente) y define las variables `ALIEXPRESS_*`
  si usas el proveedor de AliExpress.

## Feeds sociales

El home muestra dos secciones sociales propias en lugar de widgets de pago de terceros
(Elfsight/Behold). Ambas viven en `components/` y se renderizan desde `app/page.tsx`.

### `TikTokCarousel.tsx`

Carrusel de portadas locales. Al pulsar cualquier parte de una tarjeta,
se abre su video original en TikTok en una pestaña nueva. No carga reproductores
embebidos. Para actualizar, edita `VIDEOS` y ejecuta `npm run thumbnails:tiktok`.

### `InstagramFeed.tsx`

Cuadrícula edge-to-edge (6 columnas en desktop / 4 en tablet / 3 en móvil) con las últimas
publicaciones de **@shein.maturin**, con insignias de video/carrusel y overlay al pasar el
mouse. Obtiene un JSON limpio desde un **Worker de Cloudflare** (`instagram-feed-worker.js`)
que llama a la API oficial de Instagram, renueva las URLs multimedia cada hora y refresca el token
de larga duración mediante un cron diario — así el token de acceso nunca se expone al navegador.

- **Configuración:** define `FEED_URL` al inicio del archivo con la URL `/feed` del Worker.
- **Fallback:** si `FEED_URL` está vacío o el Worker falla, usa el arreglo `MANUAL_POSTS`
  (y oculta la sección por completo si no hay nada que mostrar).
- **Setup del Worker:** ver el paso a paso en el comentario de cabecera de
  `instagram-feed-worker.js` (cuenta profesional de Instagram + token de la app de Meta +
  binding KV llamado `IG` + trigger de cron).

> Nota: el Worker renueva el feed cada hora y sirve las miniaturas desde `/media/:id`,
> evitando que el navegador use enlaces caducados del CDN de Instagram.


## Carritos abandonados

El panel admin tiene una sección de **Carritos abandonados** (`/admin/checkouts`), inspirada
en Shopify, para recuperar a los clientes que llegan al checkout pero no confirman el pedido.

**Cómo se captura:** en el checkout, en cuanto el cliente escribe su WhatsApp (o está
logueado con email) y tiene artículos en el carrito, se guarda su contacto y su carrito (con
debounce) asociados a un `session_id` persistente del navegador. Si luego confirma el pedido,
ese registro se marca como **Recuperado** y se vincula al código del pedido.

**En el admin:** dos pestañas — **No recuperados** / **Recuperados** — más búsqueda por
nombre, teléfono o email. Cada fila muestra el contacto, nº de artículos, total y el tiempo
desde la última actividad, con:

- un botón **Recordar** que abre WhatsApp (`wa.me/<teléfono>`) con un recordatorio prellenado
  ("tu carrito está por expirar, ¿te ayudo a completarlo?"), que conecta con el TTL de 24 h
  del carrito,
- el email copiable (para campañas de correo/Klaviyo) y eliminar.

**Seguridad:** la tabla `checkouts_abandonados` contiene PII, así que sigue la misma postura
que `pedidos` — **RLS activado sin políticas públicas**. Toda lectura/escritura pasa por la
API del servidor con la `service_role_key`: captura pública vía `POST /api/checkouts-abandonados`
(con rate-limit y montos recalculados en el servidor) y las vistas del panel vía
`/api/admin/checkouts-abandonados` (solo rol admin).

- **Setup:** ejecuta `supabase-migration-checkouts.sql` en el SQL Editor de Supabase (también
  incluido en `supabase-schema.sql`) para crear la tabla antes de usar la función.


## Sobre mí

Hola 👋 Soy **Leu Caigua**, desarrolladora y creadora de esta plataforma. Construí
Pedidos SHEIN para resolver un problema real en Venezuela: dar acceso a las compras
en SHEIN a personas que no cuentan con una tarjeta internacional, con precios
transparentes y una experiencia sencilla de principio a fin.

- 💼 GitHub: [@leucaigua](https://github.com/leucaigua)
- 📧 Contacto: leurisecaigua@gmail.com

> *¿Sugerencias o dudas? Toda contribución y feedback es bienvenido.*

## Cotizaciones del admin

En `/admin/pedidos/cotizaciones` se guardan cotizaciones independientes por cliente,
con códigos `CS-YYYYMMDD-CODE` generados en el servidor (fecha de Venezuela).
El listado incluye código, fecha, cliente, total, estado y acciones de ver/archivar.
Estados: pendiente de aprobación, aprobada y no procesada. Las archivadas se pueden restaurar.

En `/admin/pedidos/nuevo`, ingresa el nombre del cliente y agrega las capturas.
La cotización se guarda automáticamente al tener nombre y artículos; el botón
**Guardar cotización** confirma el guardado y abre el listado. **Nueva cotización**
guarda primero la actual y abre un borrador vacío para otro cliente. Desde **Ver**
se puede descargar su PDF o continuar la edición. Pesos, cantidades y modalidad
60%/100% se conservan por cotización. Los estados se cambian manualmente en el listado.

**Instalación:** ejecutar `supabase-migration-cotizaciones.sql` en el SQL Editor de
Supabase. La tabla tiene RLS y no concede acceso público; las rutas verifican el
rol admin y usan la clave service role. Estas funciones pertenecen solo al admin.

## Dashboard del admin

`/admin` muestra tarjetas y gráficos para períodos de 7, 30 o 90 días, comparados
con el período anterior de igual duración. Las fechas se agrupan en hora de Venezuela.
Incluye ventas confirmadas, pedidos por día, ticket promedio, cobrado estimado,
pendientes de pago, cotizaciones, recuperación de carritos, distribución de estados
y pagos, destinos con más ventas, suscriptores nuevos y últimos pedidos.

Las ventas usan el total de pedidos con pago/compra confirmada o un estado de pago
registrado; los archivados por falta de pago se excluyen de ventas. El cobrado se
estima con `estado_pago`: 60% para `abono_60`, 100% para `pagado_total`, cero si no
hay pago registrado. Las cifras son de pedidos creados en el período y no constituyen
un libro de movimientos de caja. Los archivados completados sí cuentan como ventas.
La API solo admite admins, pagina las consultas y no descarga imágenes de artículos.

Visitas, visitantes y páginas vistas se leen de la Google Analytics Data API con una
cuenta de servicio. Para habilitarlas, configura en el servidor:

- `GOOGLE_ANALYTICS_PROPERTY_ID`: ID numérico de la propiedad GA4 (no el ID `G-...`).
- `GOOGLE_ANALYTICS_CLIENT_EMAIL`: email de la cuenta de servicio con rol Viewer en GA4.
- `GOOGLE_ANALYTICS_PRIVATE_KEY`: clave privada de esa cuenta (admite `\n` escapados).

Activa la Google Analytics Data API en el proyecto de Google Cloud y concede acceso
Viewer a la cuenta de servicio en la propiedad de Analytics. Referencia oficial:
https://developers.google.com/analytics/devguides/reporting/data/v1/quickstart
Las credenciales nunca se envían al navegador. Sin configuración, el dashboard indica
que las visitas están pendientes; los pedidos siguen funcionando. Los datos GA4 se
cachean 5 minutos y siguen la zona horaria configurada en la propiedad GA4.

Validación de cálculos: `npm run test:dashboard`.

## Mantenimiento del feed de Instagram

El Worker `instagramfeed` usa el binding KV `IG` y la clave `token` para la conexión
existente de `@shein.maturin`. El archivo `instagram-feed-worker.js` contiene la
implementación del servidor; no incluye credenciales. El endpoint administrativo
`POST /set-token` requiere el secreto de runtime `ADMIN_KEY` y valida que el nuevo
token corresponda a `shein.maturin` antes de guardarlo.

Configuración: cron `0 3 * * *` (diario, UTC). El Worker comprueba la antigüedad de la
credencial, la renueva cuando corresponde y actualiza el feed. `/feed` publica enlaces
estables `/media/:id`; el servidor recupera la URL vigente y reintenta una descarga
fallida tras renovar el feed. Nunca se deben servir como válidas imágenes cuya firma
ya venció. Si Meta invalida la autorización, responde `instagram_reconnect_required`
y hay que renovar la sesión de la cuenta existente desde Meta for Developers.

La sección del inicio conserva el enlace al perfil cuando el feed está temporalmente
no disponible y muestra un enlace al post si una miniatura falla.

Pruebas: `node --test tests/instagram-feed-worker.test.mjs`.

## Seguridad de pedidos y perfiles

Antes de desplegar esta versión, ejecutar `supabase-migration-security.sql` en
Supabase SQL Editor. Restringe las columnas editables del perfil y crea la RPC
`crear_pedido_seguro`, accesible únicamente por `service_role`. El pedido y el
canje del cupón se guardan en una transacción con bloqueo de la fila del cupón.
La migración también está incluida al final de `supabase-schema.sql`.

El checkout envía el token de sesión; el servidor deriva de él la identidad y
el email del propietario. Los invitados quedan sin identidad asociada.
Los precios y pesos del catálogo se leen de la base de datos. Para capturas,
`verify-price` firma los valores extraídos durante 24 horas. Se puede configurar
`ORDER_QUOTE_SECRET` (solo servidor); si no existe, se usa la clave service role.
Rotar esa clave invalida las firmas anteriores. Los artículos de capturas que
ya estaban en carritos antes de esta versión deben analizarse de nuevo.
Los ajustes manuales de precios y pesos siguen disponibles para admins.
Una captura manipulada puede engañar al análisis: sigue siendo necesaria la
revisión del producto antes de comprarlo.

Pruebas locales: `npm test`. Las pruebas de rutas usan una base simulada; antes
de producción verificar en una base de staging que un cliente no pueda modificar
`rol`, y que dos pedidos simultáneos con el mismo cupón solo permitan uno.

### Verificación del feed — 1 de diciembre de 2026

Se desplegó el Worker actualizado en Cloudflare (versión `0febef19`, anterior
`da0f279c`). El cron existente ya corre diariamente a las 03:00 UTC. La API de
Meta devuelve `instagram_reconnect_required`: la autorización guardada debe
renovarse para volver a mostrar publicaciones. Reconectar la cuenta existente
`@shein.maturin` desde Meta for Developers y actualizar la clave `token` del
namespace KV `IG` en Cloudflare; no pegar credenciales en el repositorio ni chat.
El siguiente `/feed` valida la conexión y repuebla la caché con URLs actuales.
`/set-token` requiere configurar primero el secreto `ADMIN_KEY`; sin ese secreto
el endpoint queda deshabilitado. Alternativamente, actualizar `token` desde KV.

### Miniaturas locales de respaldo

Las ocho portadas de TikTok se guardan en `public/tiktok`; cada portada enlaza directamente
al video original en TikTok. Instagram utiliza
12 publicaciones destacadas de la cuenta existente, con portadas en
`public/instagram` y un manifiesto `lib/instagram-posts.json`. Se muestran desde
el primer render y se reemplazan por el feed en vivo cuando Meta vuelve a
responder. Estas portadas son una selección fija: no indican que la conexión
automática de Meta esté recuperada.

Para actualizar las portadas públicas sin credenciales:
`npm run thumbnails:tiktok` y `npm run thumbnails:instagram`.
Los scripts validan el post y el host de imagen; no son necesarios durante
el build ni descargan nada desde el navegador del visitante.
