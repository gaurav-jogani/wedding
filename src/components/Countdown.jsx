import { useEffect, useRef, useState } from 'react';
import { MEDIA, SCRATCH_CELLS, WEDDING_DATE } from '../data.js';

const CONFETTI_HUES = [4, 28, 42, 335, 350];

function timeLeft() {
  let ms = Math.max(0, WEDDING_DATE - Date.now());
  const days = Math.floor(ms / 864e5);
  ms %= 864e5;
  const hours = Math.floor(ms / 36e5);
  ms %= 36e5;
  const minutes = Math.floor(ms / 6e4);
  ms %= 6e4;
  const seconds = Math.floor(ms / 1e3);
  const pad = (n) => String(n).padStart(2, '0');
  return { days: String(days), hours: pad(hours), minutes: pad(minutes), seconds: pad(seconds) };
}

export default function Countdown() {
  const [time, setTime] = useState({ days: '--', hours: '--', minutes: '--', seconds: '--' });
  const confettiRef = useRef(null);
  const scratchAreaRef = useRef(null);
  const scratchCanvases = useRef([]);

  // Live countdown ticker
  useEffect(() => {
    setTime(timeLeft());
    const id = window.setInterval(() => setTime(timeLeft()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Scratch cards + confetti burst once all three are revealed
  useEffect(() => {
    const revealed = [false, false, false];
    let burstFired = false;
    let burstTimer;
    let raf;
    const cleanups = [];

    function burstConfetti() {
      const canvas = confettiRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      canvas.classList.add('active');

      const rect = scratchAreaRef.current?.getBoundingClientRect();
      const cx = rect ? rect.left + rect.width * 0.5 : w * 0.5;
      const cy = rect ? rect.top + rect.height * 0.5 : h * 0.42;
      const spreadX = rect ? rect.width * 0.32 : 80;
      const spreadY = rect ? rect.height * 0.25 : 24;

      const pieces = Array.from({ length: 145 }, () => {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.65;
        const speed = 5.5 + Math.random() * 11.5;
        return {
          x: cx + (Math.random() - 0.5) * spreadX,
          y: cy + (Math.random() - 0.5) * spreadY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.2,
          size: 5 + Math.random() * 6.5,
          rot: Math.random() * 6.28,
          vr: (Math.random() - 0.5) * 0.28,
          hue: CONFETTI_HUES[Math.floor(Math.random() * CONFETTI_HUES.length)] ?? 42,
        };
      });

      let frame = 0;
      function draw() {
        ctx.clearRect(0, 0, w, h);
        const alpha = frame > 130 ? Math.max(0, 1 - (frame - 130) / 45) : 1;
        for (const p of pieces) {
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vr;
          p.vx *= 0.968;
          p.vy = p.vy * 0.968 + 0.22;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = `hsl(${p.hue} 78% 60%)`;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.62);
          ctx.restore();
        }
        frame++;
        if (frame < 175) {
          raf = requestAnimationFrame(draw);
        } else {
          canvas.classList.remove('active');
          ctx.clearRect(0, 0, w, h);
        }
      }
      draw();
    }

    scratchCanvases.current.forEach((canvas, index) => {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      let scratching = false;
      let cleared = false;

      function paintCover() {
        const rect = canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        canvas.width = Math.max(1, Math.round(rect.width * dpr));
        canvas.height = Math.max(1, Math.round(rect.height * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const gold = ctx.createLinearGradient(0, 0, rect.width, rect.height);
        gold.addColorStop(0, '#f6d38b');
        gold.addColorStop(0.48, '#dba64c');
        gold.addColorStop(1, '#f8dda0');
        ctx.fillStyle = gold;
        ctx.fillRect(0, 0, rect.width, rect.height);

        ctx.fillStyle = '#fff0c9';
        ctx.font = '10px Georgia';
        ctx.textAlign = 'center';
        ctx.fillText('SCRATCH', rect.width / 2, rect.height / 2 + 3);

        // Sparkle dots
        ctx.globalAlpha = 0.17;
        for (let x = 4; x < rect.width; x += 9) {
          for (let y = 4; y < rect.height; y += 9) {
            ctx.fillStyle = '#fff';
            ctx.fillRect(x, y, 1, 1);
          }
        }
        ctx.globalAlpha = 1;
      }

      function scratch(e) {
        if (!scratching || cleared) return;
        const rect = canvas.getBoundingClientRect();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(e.clientX - rect.left, e.clientY - rect.top, 19, 0, Math.PI * 2);
        ctx.fill();

        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let clear = 0;
        for (let i = 3; i < data.length; i += 4) if ((data[i] ?? 255) < 30) clear++;

        if (clear / (data.length / 4) > 0.48) {
          cleared = true;
          canvas.style.transition = 'opacity .45s';
          canvas.style.opacity = '0';
          canvas.style.pointerEvents = 'none';
          revealed[index] = true;
          if (revealed.every(Boolean) && !burstFired) {
            burstFired = true;
            burstTimer = window.setTimeout(burstConfetti, 120);
          }
        }
      }

      const onDown = (e) => {
        scratching = true;
        canvas.setPointerCapture(e.pointerId);
        scratch(e);
      };
      const onUp = () => {
        scratching = false;
      };

      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', scratch);
      canvas.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointercancel', onUp);
      canvas.addEventListener('lostpointercapture', onUp);
      paintCover();

      const ro = new ResizeObserver(() => {
        if (!cleared) paintCover();
      });
      ro.observe(canvas);

      cleanups.push(() => {
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointermove', scratch);
        canvas.removeEventListener('pointerup', onUp);
        canvas.removeEventListener('pointercancel', onUp);
        canvas.removeEventListener('lostpointercapture', onUp);
        ro.disconnect();
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
      if (burstTimer !== undefined) window.clearTimeout(burstTimer);
      if (raf !== undefined) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <canvas id="confetti-layer" ref={confettiRef} aria-hidden="true" />
      <section id="countdown" className="section" aria-label="Save the date and live countdown">
        <div className="countdown-wrap">
          <img className="countdown-art" src={MEDIA.countdown} alt="Save the Date — Scratch to Reveal the Date" />
          <div className="scratch-area" ref={scratchAreaRef} aria-label="Scratch to reveal the date">
            {SCRATCH_CELLS.map((cell, i) => (
              <div className="scratch-cell" key={cell.value}>
                <span>{cell.value}</span>
                <canvas ref={(el) => (scratchCanvases.current[i] = el)} aria-label={cell.label} />
              </div>
            ))}
          </div>
          <div className="live-countdown" aria-live="off">
            <div className="time-part"><strong id="days">{time.days}</strong><span>DAYS</span></div>
            <div className="time-part"><strong id="hours">{time.hours}</strong><span>HOURS</span></div>
            <div className="time-part"><strong id="minutes">{time.minutes}</strong><span>MINS</span></div>
            <div className="time-part"><strong id="seconds">{time.seconds}</strong><span>SECS</span></div>
          </div>
        </div>
        <a className="next-link" href="#events">See the celebrations ↓</a>
      </section>
    </>
  );
}
