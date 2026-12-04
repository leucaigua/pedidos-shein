import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Heart, MessageCircle, PackageCheck } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Acerca de nosotros — Pedidos SHEIN Venezuela',
  description: 'Conoce la historia de Pedidos SHEIN: un emprendimiento que comenzó en grupos de WhatsApp y creció para acercar tus compras a Venezuela.',
  alternates: { canonical: '/acerca-de-nosotros' },
};

export default function AcercaDeNosotrosPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <header className="bg-[#1A1A1A] px-4 py-16 text-white md:py-24">
          <div className="mx-auto max-w-6xl">
            <p className="mb-5 text-sm font-medium uppercase tracking-widest text-[#FFE000]">Acerca de nosotros</p>
            <h1 className="max-w-4xl font-display text-4xl font-bold leading-tight md:text-6xl">Todo empezó con una conversación por WhatsApp.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-gray-300">Hoy somos Pedidos SHEIN. Seguimos haciendo lo que nos dio origen: acompañarte a comprar lo que te gusta y traerlo a Venezuela.</p>
          </div>
        </header>

        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.5fr_1fr] md:gap-16 md:py-20" aria-labelledby="nuestra-historia">
          <article className="space-y-5 text-base leading-relaxed text-[#525252]">
            <h2 id="nuestra-historia" className="font-display text-3xl font-bold text-[#1A1A1A]">Empezamos en WhatsApp. Crecimos contigo.</h2>
            <p>Pedidos SHEIN nació de una idea sencilla: ayudar a otras personas a comprar en SHEIN, incluso si no tenían una tarjeta internacional o no sabían por dónde empezar.</p>
            <p>Empezamos en grupos de WhatsApp. Allí compartíamos productos, recibíamos capturas de lo que querían pedir y respondíamos preguntas sobre tallas, precios y envíos. Cada pedido comenzaba con un mensaje y con la confianza de alguien que decidía comprar con nosotros.</p>
            <p>Poco a poco, esos grupos fueron creciendo. Llegaron nuevas personas, nuevas recomendaciones y más pedidos. Lo que había comenzado como una forma cercana de ayudar a comprar se fue convirtiendo en un emprendimiento.</p>
            <p>Con ese crecimiento también surgió la necesidad de organizar mejor el proceso. Queríamos que pudieras reunir tus productos, conocer el precio y consultar tu pedido con más facilidad. Así nació esta plataforma: un espacio para dar el siguiente paso sin perder el trato personal de los primeros grupos.</p>
            <p>Creamos Pedidos SHEIN a partir de esas conversaciones: las dudas que nos compartían, los productos que nos enviaban y lo que necesitábamos mejorar para hacer cada compra más clara y sencilla.</p>
            <p>Seguimos creciendo, y para nosotros cada pedido sigue teniendo una persona detrás. Gracias por formar parte de nuestra historia y por confiar en lo que hacemos.</p>
          </article>
          <aside className="self-start rounded-3xl border border-[#E5E5E5] bg-white p-8 md:sticky md:top-24">
            <MessageCircle className="mb-8 h-10 w-10 text-[#1A1A1A]" aria-hidden="true" />
            <p className="font-display text-2xl font-medium leading-relaxed text-[#1A1A1A]">Crecemos sin perder la cercanía del primer mensaje.</p>
            <p className="mt-6 text-sm leading-relaxed text-[#737373]">Nuestra historia comenzó escuchando lo que querías comprar. Esa conversación sigue siendo el centro de lo que hacemos.</p>
          </aside>
        </section>

        <section className="border-y border-[#E5E5E5] bg-white px-4 py-14" aria-labelledby="lo-que-nos-mueve">
          <div className="mx-auto max-w-6xl">
            <h2 id="lo-que-nos-mueve" className="font-display text-3xl font-bold">Lo que queremos conservar al crecer</h2>
            <div className="mt-9 grid gap-8 md:grid-cols-3">
              {[
                { Icon: MessageCircle, title: 'Cercanía', text: 'Escucharte y acompañarte con tus dudas, desde la elección de tus productos hasta el seguimiento del pedido.' },
                { Icon: PackageCheck, title: 'Claridad', text: 'Explicarte cómo funciona la compra, qué incluye la cotización y cuáles son los pasos para recibir tus productos.' },
                { Icon: Heart, title: 'Confianza', text: 'Cuidar cada conversación y cada pedido, porque así empezó este emprendimiento y así queremos seguir.' },
              ].map(({ Icon, title, text }) => (
                <div key={title}>
                  <Icon className="mb-4 h-7 w-7" aria-hidden="true" />
                  <h3 className="mb-2 font-display text-xl font-semibold">{title}</h3>
                  <p className="leading-relaxed text-[#737373]">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <h2 className="font-display text-3xl font-bold">Tu próximo pedido también puede ser parte de esta historia.</h2>
          <div className="mt-7 flex flex-wrap gap-4">
            <Link href="/pedir" className="inline-flex items-center gap-2 rounded-xl bg-[#FFE000] px-6 py-3 font-semibold text-[#1A1A1A] hover:bg-[#F0D200]">Hacer mi pedido <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Link>
            <Link href="/contactanos" className="inline-flex items-center rounded-xl border border-[#D4D4D4] px-6 py-3 font-semibold hover:bg-white">Conversemos</Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
