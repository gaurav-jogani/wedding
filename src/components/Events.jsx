import { useEffect, useRef } from 'react';
import { EVENTS, MAP_URL } from '../data.js';

// Event cards swing open like book pages (alternating left/right hinge) as you scroll.
export default function Events() {
  const wraps = useRef([]);
  const cards = useRef([]);
  const sheens = useRef([]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cards.current.forEach((card) => {
        if (card) {
          card.style.transform = 'rotateY(0deg) scale(1)';
          card.style.opacity = '1';
        }
      });
      return;
    }

    let raf = 0;

    function update() {
      raf = 0;
      const vh = window.innerHeight || 800;
      const start = vh * 0.96;
      const end = vh * 0.22;
      const range = Math.max(1, start - end);

      wraps.current.forEach((wrap, i) => {
        const card = cards.current[i];
        if (!wrap || !card) return;
        const top = wrap.getBoundingClientRect().top;
        const raw = (start - top) / range;
        const t = 1 - (1 - Math.max(0, Math.min(1, raw))) ** 3; // ease-out cubic
        const dir = i % 2 === 0 ? -1 : 1;
        const angle = (1 - t) * 84 * dir;
        const scale = 0.93 + t * 0.07;
        const opacity = Math.min(1, 0.2 + t * 0.95);
        card.style.transform = `rotateY(${angle.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(3);
        const sheen = sheens.current[i];
        if (sheen) sheen.style.opacity = ((1 - t) * 0.72).toFixed(3);
      });
    }

    function schedule() {
      if (!raf) raf = requestAnimationFrame(update);
    }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    update();
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="events" className="section events-section" aria-label="Wedding events">
      <h2 className="section-heading">Our Events</h2>
      <div className="ornament" />
      <div className="events-flip-list" id="eventsBook">
        {EVENTS.map((event, i) => (
          <div className="event-flip-wrap" key={event.alt} ref={(el) => (wraps.current[i] = el)}>
            <article
              className={`event-flip-card ${i % 2 === 0 ? 'hinge-left' : 'hinge-right'}`}
              ref={(el) => (cards.current[i] = el)}
            >
              <img src={event.src} alt={event.alt} />
              <div className="event-flip-sheen" aria-hidden="true" ref={(el) => (sheens.current[i] = el)} />
              <a className="map-link" target="_blank" rel="noopener noreferrer" href={MAP_URL}>
                ⌖ VIEW ON MAP
              </a>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}
