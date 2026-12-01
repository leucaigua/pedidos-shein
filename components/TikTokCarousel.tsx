'use client';

import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/* ------------------------------------------------------------
   TUS VIDEOS — es lo único que mantienes.
   Pega la URL de cada TikTok que quieras en el carrusel
   (Compartir → Copiar enlace, o cópiala de la barra de direcciones).
   El orden aquí = el orden mostrado. 6–12 videos es lo ideal.
   ------------------------------------------------------------ */
const VIDEOS = [
  'https://www.tiktok.com/@shein.maturin/video/7610613909539622151',
  'https://www.tiktok.com/@shein.maturin/video/7603188441773313298',
  'https://www.tiktok.com/@shein.maturin/video/7597168282075991308',
  'https://www.tiktok.com/@shein.maturin/video/7593336123951172920',
  'https://www.tiktok.com/@shein.maturin/video/7555879547858701579',
  'https://www.tiktok.com/@shein.maturin/video/7555877547045555468',
  'https://www.tiktok.com/@shein.maturin/video/7462922784885247238',
  'https://www.tiktok.com/@shein.maturin/video/7553720600276077835',
];

const TIKTOK_PROFILE = 'https://www.tiktok.com/@shein.maturin';

// The official player works directly from the post ID. oEmbed no longer
// guarantees a thumbnail, so rendering must not depend on that response.
const videos = VIDEOS.map((url) => ({ url, id: url.split('/').pop()! }));

export default function TikTokCarousel() {
  // Auto-scroll + scroll manual (trackpad/swipe) + flechas.
  const viewportRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false); // pausa mientras el mouse está encima
  const resumeAtRef = useRef(0); // pausa temporal tras usar una flecha

  function scrollByDir(dir: 1 | -1) {
    const vp = viewportRef.current;
    if (!vp) return;
    resumeAtRef.current = Date.now() + 1000;
    vp.scrollBy({ left: dir * vp.clientWidth * 0.85, behavior: 'smooth' });
  }

  // Motor de auto-desplazamiento: mueve scrollLeft frame a frame y hace loop
  // sin costuras al pasar el ancho de un set (la lista está duplicada).
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp || videos.length === 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const track = vp.firstElementChild as HTMLElement | null;
    const SPEED = 0.5; // px por frame (~30px/s)
    let raf = 0;

    function setWidth(): number {
      if (!track || track.children.length < 2) return 0;
      const a = (track.children[0] as HTMLElement).offsetLeft;
      const b = (track.children[1] as HTMLElement).offsetLeft;
      return (b - a) * videos.length; // (ancho tarjeta + gap) * N
    }

    function tick() {
      if (vp && !pausedRef.current && Date.now() >= resumeAtRef.current) {
        vp.scrollLeft += SPEED;
        const w = setWidth();
        if (w > 0 && vp.scrollLeft >= w) vp.scrollLeft -= w;
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Duplicamos la lista una vez para que el loop de auto-scroll sea continuo.
  const loop = videos.concat(videos);

  return (
    <section className="pstk-section" id="tiktok">
      <div className="pstk-head">
        <h2>Así llegan tus paquetes 📦</h2>
        <p>
          Pedidos reales de nuestros clientes — síguenos en TikTok{' '}
          <a href={TIKTOK_PROFILE} target="_blank" rel="noopener noreferrer">
            @shein.maturin
          </a>
        </p>
      </div>

      <div className="pstk-carousel">
        <button
          type="button"
          className="pstk-arrow pstk-arrow-left"
          aria-label="Anterior"
          onClick={() => scrollByDir(-1)}
        >
          <ChevronLeft />
        </button>

        <div
          className="pstk-viewport"
          ref={viewportRef}
          onMouseEnter={() => {
            pausedRef.current = true;
          }}
          onMouseLeave={() => {
            pausedRef.current = false;
          }}
          onFocusCapture={() => { pausedRef.current = true; }}
          onBlurCapture={() => { pausedRef.current = false; }}
        >
          <div className="pstk-track">
            {loop.map((v, i) => (
              <div key={`${v.id}-${i}`} className="pstk-card">
                <iframe
                  title={`Pedido de @shein.maturin en TikTok · video ${i % videos.length + 1}`}
                  src={`https://www.tiktok.com/player/v1/${v.id}?autoplay=0&muted=1&controls=1&music_info=0&description=0`}
                  loading="lazy"
                  allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                  allowFullScreen
                />
                <a className="pstk-video-link" href={v.url} target="_blank" rel="noopener noreferrer">
                  Ver en TikTok ↗
                </a>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="pstk-arrow pstk-arrow-right"
          aria-label="Siguiente"
          onClick={() => scrollByDir(1)}
        >
          <ChevronRight />
        </button>
      </div>

      <style jsx>{`
        .pstk-section {
          background: #0a0a0a;
          color: #fff;
          padding: 72px 0 64px;
          overflow: hidden;
        }
        .pstk-head {
          text-align: center;
          margin: 0 auto 40px;
          padding: 0 24px;
          max-width: 720px;
        }
        .pstk-head h2 {
          font-size: clamp(26px, 4vw, 40px);
          font-weight: 600;
          letter-spacing: -0.02em;
          margin: 0 0 10px;
        }
        .pstk-head p {
          color: #b5b5b5;
          font-size: 16px;
          margin: 0;
        }
        .pstk-head a {
          color: #fff;
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        /* Carrusel: viewport con scroll nativo + pista de tarjetas duplicada.
           El auto-scroll y las flechas mueven scrollLeft por JS. */
        .pstk-carousel {
          position: relative;
        }
        .pstk-viewport {
          overflow-x: auto;
          overflow-y: hidden;
          scrollbar-width: none; /* Firefox */
          -ms-overflow-style: none; /* IE/Edge */
        }
        .pstk-viewport::-webkit-scrollbar {
          display: none; /* Chrome/Safari */
        }
        .pstk-track {
          display: flex;
          width: max-content;
          gap: 20px;
          padding: 4px 24px;
        }

        /* Flechas de navegación */
        .pstk-arrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          z-index: 6;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          color: #fff;
          cursor: pointer;
          background: rgba(20, 20, 20, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.25);
          backdrop-filter: blur(6px);
          transition: background 0.2s ease, opacity 0.2s ease;
        }
        .pstk-arrow:hover {
          background: rgba(40, 40, 40, 0.85);
        }
        .pstk-arrow :global(svg) {
          width: 22px;
          height: 22px;
        }
        .pstk-arrow-left {
          left: 12px;
        }
        .pstk-arrow-right {
          right: 12px;
        }
        @media (max-width: 640px) {
          .pstk-arrow {
            display: none; /* en móvil se navega con swipe */
          }
        }

        .pstk-card {
          flex: 0 0 auto;
          width: 280px;
          overflow: hidden;
          border-radius: 14px;
          background: #1a1a1a;
        }
        .pstk-card :global(iframe) {
          width: 100%;
          aspect-ratio: 9 / 16;
          border: 0;
          display: block;
        }
        .pstk-video-link {
          display: block;
          padding: 12px 16px;
          color: #fff;
          font-size: 13px;
          text-align: center;
          text-decoration: underline;
          text-underline-offset: 3px;
        }
        .pstk-video-link:focus-visible {
          outline: 2px solid #fff;
          outline-offset: -4px;
        }
      `}</style>
    </section>
  );
}
