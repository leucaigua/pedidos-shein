import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, AtSign, Mail, MessageCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Contáctanos — Pedidos SHEIN Venezuela',
  description: 'Escríbenos por WhatsApp, correo o Instagram. Te ayudamos con cotizaciones, compras y seguimiento de tus pedidos de SHEIN en Venezuela.',
  alternates: { canonical: '/contactanos' },
};

const canales = [
  { Icon: MessageCircle, title: 'Hablemos por WhatsApp', detail: '+58 412 118 3253', description: 'Para consultar una cotización, resolver dudas antes de comprar o conversar sobre tu pedido.', href: 'https://wa.me/584121183253', action: 'Abrir WhatsApp' },
  { Icon: Mail, title: 'Escríbenos por correo', detail: 'info@pedidosshein.com', description: 'Si prefieres explicar tu consulta por correo o compartir los detalles de una gestión.', href: 'mailto:info@pedidosshein.com', action: 'Enviar un correo' },
  { Icon: AtSign, title: 'Encuéntranos en Instagram', detail: '@shein.maturin', description: 'Conoce nuestras publicaciones, descubre novedades y envíanos un mensaje por nuestro perfil.', href: 'https://www.instagram.com/shein.maturin/', action: 'Visitar Instagram' },
];

export default function ContactanosPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <header className="bg-[#1A1A1A] px-4 py-16 text-white md:py-24">
          <div className="mx-auto max-w-6xl">
            <p className="mb-5 text-sm font-medium uppercase tracking-widest text-[#FFE000]">Contáctanos</p>
            <h1 className="font-display text-4xl font-bold leading-tight md:text-6xl">Tu pedido empieza con un hola.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-gray-300">¿Tienes un producto en mente o una pregunta sobre tu compra? Escríbenos por el canal que prefieras. Estamos para acompañarte.</p>
          </div>
        </header>

        <section className="mx-auto max-w-6xl px-4 py-14 md:py-20" aria-labelledby="canales-contacto">
          <h2 id="canales-contacto" className="font-display text-3xl font-bold">Conversemos</h2>
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {canales.map(({ Icon, title, detail, description, href, action }) => (
              <article key={href} className="flex flex-col rounded-2xl border border-[#E5E5E5] bg-white p-7">
                <Icon className="mb-6 h-8 w-8" aria-hidden="true" />
                <h3 className="font-display text-xl font-semibold">{title}</h3>
                <p className="mt-2 break-words font-medium text-[#525252]">{detail}</p>
                <p className="mb-7 mt-4 flex-1 leading-relaxed text-[#737373]">{description}</p>
                <a href={href} {...(href.startsWith('https:') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1A1A1A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#3D3D3D]">
                  {action} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-8 px-4 pb-16 md:grid-cols-2" aria-labelledby="ayudarte-mejor">
          <div className="rounded-2xl bg-[#F0F0F0] p-7 md:p-9">
            <h2 id="ayudarte-mejor" className="font-display text-2xl font-bold">Para ayudarte mejor</h2>
            <ul className="mt-5 list-disc space-y-3 pl-5 leading-relaxed text-[#525252]">
              <li>Si quieres cotizar, envíanos el enlace o una captura del producto con el precio visible, junto con la talla, el color y la cantidad.</li>
              <li>Si ya hiciste una compra, incluye tu código de pedido y cuéntanos qué necesitas revisar.</li>
              <li>Para un reclamo sobre lo recibido, comparte fotos del producto y del empaque.</li>
            </ul>
          </div>
          <div className="self-center p-2 md:p-7">
            <h2 className="font-display text-2xl font-bold">¿Buscas el estado de tu pedido?</h2>
            <p className="mt-4 leading-relaxed text-[#737373]">Puedes consultarlo con tu código en nuestra página de seguimiento. También puedes escribirnos si necesitas ayuda.</p>
            <Link href="/mis-pedidos" className="mt-5 inline-flex items-center gap-2 font-semibold underline underline-offset-4">Rastrear mi pedido <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
            <p className="mt-7 text-sm leading-relaxed text-[#737373]">Consulta también nuestra <Link href="/envios-devoluciones" className="underline underline-offset-2">política de envíos y devoluciones</Link>.</p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
