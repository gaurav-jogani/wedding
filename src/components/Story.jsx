import { useCallback, useEffect, useRef, useState } from 'react';
import { STORY_PHOTOS } from '../data.js';

// Swipeable, snap-scrolling photo carousel with arrows, dots and keyboard support.
export default function Story() {
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);

  const goTo = useCallback((target) => {
    const track = trackRef.current;
    if (!track) return;
    const index = Math.max(0, Math.min(STORY_PHOTOS.length - 1, target));
    const slide = track.children[index];
    if (!slide) return;
    const left = slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2;
    track.scrollTo({ left, behavior: 'smooth' });
    setActive(index);
  }, []);

  // Keep the active slide in sync with manual swiping.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const center = track.scrollLeft + track.clientWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      for (let i = 0; i < track.children.length; i++) {
        const child = track.children[i];
        const dist = Math.abs(child.offsetLeft + child.clientWidth / 2 - center);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      }
      setActive(best);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      track.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(active + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(active - 1);
    }
  };

  return (
    <section id="story" className="section story-section" aria-label="The Story So Far">
      <h2 className="section-heading">The Story So Far</h2>
      <div className="ornament" />
      <div className="story-carousel">
        <button
          type="button"
          className="story-nav story-nav-prev"
          onClick={() => goTo(active - 1)}
          disabled={active === 0}
          aria-label="Previous photo"
        >
          ‹
        </button>
        <div
          ref={trackRef}
          className="story-track"
          role="region"
          aria-roledescription="carousel"
          aria-label="Couple photos"
          tabIndex={0}
          onKeyDown={onKeyDown}
        >
          {STORY_PHOTOS.map((photo, i) => (
            <figure
              key={photo.src}
              className={`story-slide${i === active ? ' is-active' : ''}`}
              onClick={() => i !== active && goTo(i)}
            >
              <img src={photo.src} alt={photo.alt} draggable={false} />
            </figure>
          ))}
        </div>
        <button
          type="button"
          className="story-nav story-nav-next"
          onClick={() => goTo(active + 1)}
          disabled={active === STORY_PHOTOS.length - 1}
          aria-label="Next photo"
        >
          ›
        </button>
      </div>
      <div className="story-dots" role="tablist" aria-label="Select photo">
        {STORY_PHOTOS.map((photo, i) => (
          <button
            key={photo.src}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-label={`Photo ${i + 1} of ${STORY_PHOTOS.length}`}
            className={`story-dot${i === active ? ' is-active' : ''}`}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
      <p className="story-hint" aria-hidden="true">← Swipe →</p>
    </section>
  );
}
