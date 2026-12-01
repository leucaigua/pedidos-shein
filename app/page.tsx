import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import TikTokCarousel from '@/components/TikTokCarousel';
import InstagramFeed from '@/components/InstagramFeed';
import { Camera, Calculator, CheckCircle, Truck, ShieldCheck, MessageCircle, Star, Sparkles, ArrowRight } from 'lucide-react';

const COMO_FUNCIONA = [
  { icon: Camera, paso: '1', titulo: 'Sube tus capturas', desc: 'Toma una captura de cada producto en SHEIN con el precio visible y súbelas — una o varias a la vez. Cada captura es un artículo de tu pedido.' },
  { icon: Calculator, paso: '2', titulo: 'Calculamos tu precio', desc: 'Extraemos el precio y el peso de cada captura automáticamente y sumamos el envío. Especifica la talla (o modelo), y el color.' },
  { icon: CheckCircle, paso: '3', titulo: 'Confirmamos y compramos', desc: 'Agregas todo al carrito, realizas el pago y nosotros compramos los productos por ti. Los recibes en Venezuela.' },
];

const METODOS_PAGO = [
  { nombre: 'Binance Pay', emoji: '🪙' },
  { nombre: 'Zelle', emoji: '💸' },
  { nombre: 'Pago Móvil', emoji: '📱' },
  { nombre: 'Efectivo USD', emoji: '💵' },
];

const TESTIMONIOS = [
  { nombre: 'Valentina M.', ciudad: 'Caracas', texto: 'Me llegaron mis zapatos en solo 2 semanas y exactamente como los vi en SHEIN. Servicio excelente.', estrellas: 5 },
  { nombre: 'Carlos R.', ciudad: 'Maracaibo', texto: 'Ya llevo 3 pedidos y todos perfectos. El precio final es muy justo considerando el envío aéreo.', estrellas: 5 },
  { nombre: 'Daniela L.', ciudad: 'Valencia', texto: 'Me sorprendió lo rápido que llegó. El operador estuvo al pendiente por WhatsApp en todo momento.', estrellas: 5 },
  { nombre: 'Génesis Á.', ciudad: 'Maturín', texto: 'Pedí ropa para toda la familia y llegó todo tal cual. En Maturín no había un servicio tan confiable como este.', estrellas: 5 },
  { nombre: 'José Gregorio P.', ciudad: 'Maturín', texto: 'Al principio dudé, pero me atendieron súper bien y mi pedido llegó antes de lo que esperaba. Recomendadísimo.', estrellas: 5 },
  { nombre: 'Mariangel R.', ciudad: 'Maturín', texto: 'Los precios son transparentes, sin sorpresas al final. Ya soy cliente fija y siempre quedo encantada.', estrellas: 5 },
  { nombre: 'Luis Alberto F.', ciudad: 'Maturín', texto: 'Compré un reloj y unos lentes, todo original y bien empacado. El seguimiento por WhatsApp es un plus enorme.', estrellas: 5 },
  { nombre: 'Yorgelis C.', ciudad: 'Maturín', texto: 'Me encantó que puedo pagar en bolívares por Pago Móvil. Todo el proceso fue fácil y rápido desde Maturín.', estrellas: 5 },
  { nombre: 'Andrés Eduardo M.', ciudad: 'Maturín', texto: 'Excelente atención de principio a fin. Mis cosas llegaron en perfecto estado y justo a tiempo. 100% confiable.', estrellas: 5 },
];

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Link
        href="/catalogo"
        className="bg-[#FFD700] px-4 py-2 text-center text-sm font-semibold text-[#1A1A1A] transition-colors hover:bg-[#FACC15]"
      >
        ¡Nuevo! Ya puedes comprar directo desde nuestro catálogo · <span className="underline underline-offset-2">Ver catálogo →</span>
      </Link>
      <Navbar />

      {/* Hero */}
      <section
        className="relative overflow-hidden bg-[#0D0D0D] bg-cover bg-center text-white"
        style={{
          backgroundImage: 'linear-gradient(90deg, rgba(10,10,10,.94) 0%, rgba(10,10,10,.86) 48%, rgba(10,10,10,.68) 100%), radial-gradient(700px 420px at 85% 15%, rgba(250,204,21,.10), transparent 70%), url("https://images.unsplash.com/photo-1449247666642-264389f5f5b1?auto=format&fit=crop&w=2000&q=70")',
        }}
      >
        <div className="max-w-6xl mx-auto px-5 md:px-8 py-12 md:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-[1.08fr_.92fr] gap-10 lg:gap-14 items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-3.5 py-2 text-xs md:text-sm text-[#D4D4D4] font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_0_4px_rgba(74,222,128,.14)]" />
              Envío aéreo desde Miami · Asegurado con ZOOM
            </span>

            <h1 className="mt-6 mb-5 max-w-[680px] text-[38px] sm:text-5xl lg:text-[58px] font-display font-bold leading-[1.06] tracking-tight">
              Compra en SHEIN <span className="text-[#FFD700]">sin tarjeta internacional</span>
            </h1>

            <p className="max-w-xl text-base md:text-lg leading-relaxed text-[#CFCFCF]">
              Mándanos las capturas, te damos el <strong className="text-white">precio final con envío incluido</strong> y apartas tu pedido con <strong className="text-white">solo el 60%</strong>. Llega a Venezuela en <strong className="text-white">10–15 días hábiles</strong>.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-8 mb-7">
              <Link href="/pedir" className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#FFD700] px-6 py-4 text-base font-bold text-[#1A1400] shadow-[0_10px_30px_-10px_rgba(250,204,21,.55)] transition-transform hover:-translate-y-0.5">
                Cotizar mi pedido
                <ArrowRight className="w-[18px] h-[18px]" />
              </Link>
              <Link href="#como-funciona" className="inline-flex items-center justify-center rounded-xl border border-white/20 px-6 py-4 text-base font-semibold text-[#EEEEEE] transition-colors hover:bg-white/[0.07]">
                Ver cómo funciona
              </Link>
            </div>

            <ul className="grid gap-2.5 text-sm md:text-[15px] text-[#E5E5E5]">
              <li className="flex items-center gap-2"><CheckCircle className="w-[18px] h-[18px] text-emerald-400" /> Precio final antes de pagar</li>
              <li className="flex items-center gap-2"><ShieldCheck className="w-[18px] h-[18px] text-emerald-400" /> Seguro de carga incluido</li>
              <li className="flex items-center gap-2"><MessageCircle className="w-[18px] h-[18px] text-emerald-400" /> Te acompañamos por WhatsApp</li>
            </ul>

            <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-white/10 pt-5">
              <small className="mr-1 text-xs text-[#A3A3A3]">Paga como prefieras:</small>
              {['Pago Móvil (Bs)', 'Zelle', 'Binance Pay', 'Efectivo USD'].map((metodo) => (
                <span key={metodo} className="rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-xs md:text-[13px] font-semibold">
                  {metodo}
                </span>
              ))}
            </div>
          </div>

          <div className="relative min-h-[400px] md:min-h-[470px] max-w-[500px] w-full mx-auto lg:mx-0">
            <div className="absolute inset-y-0 left-0 right-[40px] md:right-[70px] bottom-[60px] md:bottom-[40px] overflow-hidden rounded-[22px] border border-white/10 bg-gradient-to-br from-[#2B2B2B] to-[#141414] shadow-[0_30px_60px_-25px_rgba(0,0,0,.8)]">
              <video
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster="/tiktok/7555879547858701579.jpg"
                className="h-full w-full object-cover"
                aria-label="Video de ejemplo de un pedido recibido"
              >
                <source src="https://assets.mixkit.co/videos/42125/42125-720.mp4" type="video/mp4" />
                <source src="https://assets.mixkit.co/videos/42125/42125-360.mp4" type="video/mp4" />
              </video>
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <span className="absolute bottom-3.5 left-3.5 z-10 rounded-lg bg-black/60 px-2.5 py-1.5 text-xs text-white backdrop-blur-md">
                📦 Así llegan los pedidos
              </span>
            </div>

            <div className="absolute top-[18px] right-0 hidden sm:flex items-center gap-2.5 rounded-[14px] border border-white/10 bg-[#161616] px-3.5 py-3 text-[13px]">
              <span className="tracking-wider text-[#FFD700]">★★★★★</span>
              <span>Cientos de pedidos<br /><span className="text-[#A3A3A3]">entregados en Venezuela</span></span>
            </div>

            <div className="absolute bottom-0 right-0 w-[250px] sm:w-[300px] rounded-[18px] bg-white p-4 sm:p-[18px] text-[#111] shadow-[0_30px_60px_-20px_rgba(0,0,0,.7)]">
              <h4 className="mb-2.5 flex justify-between text-[11px] font-bold uppercase tracking-wide text-[#777]">
                <span>Ejemplo de cotización</span>
                <span className="text-green-600">✓ Sin sorpresas</span>
              </h4>
              <div className="space-y-0 text-[13px]">
                {[
                  ['Vestido floral · M', '$14.90'],
                  ['Sandalias · 38', '$11.50'],
                  ['Set de accesorios', '$6.20'],
                  ['Envío aéreo + seguro', '$12.40'],
                ].map(([concepto, precio]) => (
                  <div key={concepto} className="flex justify-between border-b border-dashed border-[#E5E5E5] py-1.5">
                    <span className="text-[#555]">{concepto}</span>
                    <span>{precio}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-[13px] text-[#555]">Total final</span>
                <b className="font-display text-[24px]">$45.00</b>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-[10px] bg-[#FEF9C3] px-2.5 py-2 text-[11px] text-[#555]">
                  Hoy (60%)
                  <strong className="block text-[15px] text-[#111]">$27.00</strong>
                </div>
                <div className="rounded-[10px] bg-[#F5F5F5] px-2.5 py-2 text-[11px] text-[#555]">
                  Al retirar (40%)
                  <strong className="block text-[15px] text-[#111]">$18.00</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TikTok — parte humana de la marca */}
      <TikTokCarousel />

      {/* Cómo funciona */}
      <section className="py-16 px-4 bg-[#FAFAFA]" id="como-funciona">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-display font-bold text-center text-[#1A1A1A] mb-3">¿Cómo funciona?</h2>
          <p className="text-center text-[#737373] mb-12">Tres pasos y tu pedido está en camino.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {COMO_FUNCIONA.map(({ icon: Icon, paso, titulo, desc }) => (
              <div key={paso} className="flex flex-col items-center text-center">
                <div className="relative mb-4">
                  <div className="w-16 h-16 bg-[#F0F0F0] rounded-2xl flex items-center justify-center">
                    <Icon className="w-8 h-8 text-[#1A1A1A]" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-7 h-7 bg-[#1A1A1A] text-white text-sm font-bold rounded-full flex items-center justify-center">
                    {paso}
                  </span>
                </div>
                <h3 className="font-display font-semibold text-lg text-[#1A1A1A] mb-2">{titulo}</h3>
                <p className="text-[#737373] text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/pedir" className="inline-block bg-[#1A1A1A] hover:bg-[#3D3D3D] text-white font-semibold px-8 py-3 rounded-xl transition-colors">
              Empezar ahora
            </Link>
          </div>
        </div>
      </section>

      {/* Promo 60/40 */}
      <section className="py-14 px-4 bg-[#1A1A1A]">
        <div className="max-w-4xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#2A2A2A] to-[#1A1A1A] p-8 md:p-10 text-center">
            <span className="inline-flex items-center gap-1.5 bg-[#FFD700]/15 text-[#FFD700] text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" /> Reserva fácil
            </span>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-3">
              Aparta tu pedido con solo el <span className="text-[#FFD700]">60%</span>
            </h2>
            <p className="text-gray-300 max-w-xl mx-auto mb-8 leading-relaxed">
              No pagues todo de una vez. Abona el <strong className="text-white">60% hoy</strong> para
              procesar tu pedido y cancela el <strong className="text-white">40% restante</strong> cuando
              lo retires. ¡Trae lo que quieres de SHEIN pagando menos hoy!
            </p>
            <div className="flex justify-center gap-4 sm:gap-6">
              <div className="flex-1 max-w-[160px] bg-white/5 border border-white/10 rounded-2xl p-4">
                <p className="text-3xl font-display font-bold text-[#FFD700]">60%</p>
                <p className="text-xs text-gray-400 mt-1">Hoy, para procesar tu pedido</p>
              </div>
              <div className="flex-1 max-w-[160px] bg-white/5 border border-white/10 rounded-2xl p-4">
                <p className="text-3xl font-display font-bold text-white">40%</p>
                <p className="text-xs text-gray-400 mt-1">Al retirar tu pedido</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Beneficios */}
      <section className="py-16 px-4 bg-[#FAFAFA]">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-display font-bold text-center text-[#1A1A1A] mb-12">¿Por qué elegirnos?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {[
              { icon: Truck, titulo: 'Envío aéreo rápido', desc: 'Tu pedido llega en 10–15 días hábiles por vía aérea desde Miami.' },
              { icon: ShieldCheck, titulo: 'Compra protegida', desc: 'Seguro de carga ZOOM incluido en cada pedido.' },
              { icon: Calculator, titulo: 'Precio transparente', desc: 'Ves el precio final antes de confirmar. Sin costos ocultos.' },
              { icon: MessageCircle, titulo: 'Soporte WhatsApp', desc: 'Te acompañamos durante todo el proceso por WhatsApp.' },
              { icon: CheckCircle, titulo: 'Cualquier producto SHEIN', desc: 'Si está en SHEIN, lo podemos traer. Ropa, accesorios, hogar y más.' },
              { icon: Star, titulo: 'Clientes satisfechos', desc: 'Cientos de pedidos exitosos entregados en todo el país.' },
            ].map(({ icon: Icon, titulo, desc }) => (
              <div key={titulo} className="bg-white rounded-2xl p-6 border border-[#E5E5E5]">
                <Icon className="w-7 h-7 text-[#1A1A1A] mb-3" />
                <h3 className="font-display font-semibold text-[#1A1A1A] mb-1 text-sm">{titulo}</h3>
                <p className="text-sm text-[#737373] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Métodos de pago */}
      <section className="py-14 px-4 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-display font-bold text-[#1A1A1A] mb-3">Métodos de pago aceptados</h2>
          <p className="text-[#737373] mb-8 text-sm">Paga en el método que más te convenga.</p>
          <div className="flex flex-wrap justify-center gap-3">
            {METODOS_PAGO.map(({ nombre, emoji }) => (
              <div key={nombre} className="flex items-center gap-2 px-5 py-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] font-medium text-sm text-[#1A1A1A]">
                <span className="text-xl">{emoji}</span>
                {nombre}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonios */}
      <section className="py-16 bg-[#FAFAFA] overflow-hidden">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-3xl font-display font-bold text-center text-[#1A1A1A] mb-12">Lo que dicen nuestros clientes</h2>
        </div>
        <div className="testimonios-marquee relative">
          {/* Difuminado en los bordes para un loop más limpio */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-16 z-10 bg-gradient-to-r from-[#FAFAFA] to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-16 z-10 bg-gradient-to-l from-[#FAFAFA] to-transparent" />
          <div className="testimonios-track">
            {[...TESTIMONIOS, ...TESTIMONIOS].map(({ nombre, ciudad, texto, estrellas }, i) => (
              <div key={`${nombre}-${i}`} className="bg-white rounded-2xl p-6 border border-[#E5E5E5] w-[320px] shrink-0 flex flex-col mr-5">
                <div className="flex mb-3">
                  {Array.from({ length: estrellas }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-[#FACC15] text-[#FACC15]" />
                  ))}
                </div>
                <p className="text-[#737373] text-sm leading-relaxed mb-4 flex-1">&ldquo;{texto}&rdquo;</p>
                <div>
                  <p className="font-semibold text-[#1A1A1A] text-sm">{nombre}</p>
                  <p className="text-xs text-[#737373]">{ciudad}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Instagram — feed de la cuenta */}
      <InstagramFeed />

      {/* CTA final */}
      <section className="py-16 px-4 bg-[#1A1A1A]">
        <div className="max-w-3xl mx-auto text-center text-white">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">¿Listo para hacer tu pedido?</h2>
          <p className="text-lg text-gray-400 mb-8">Sube tus capturas y calcula el precio final de tu pedido en segundos.</p>
          <Link href="/pedir" className="inline-block bg-white text-[#1A1A1A] font-bold px-10 py-4 rounded-xl text-base hover:bg-gray-100 transition-colors">
            Hacer mi pedido ahora
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
