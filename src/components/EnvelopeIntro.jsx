import { useEffect, useRef, useState } from 'react';
import { MEDIA } from '../data.js';

/**
 * Calls `onFirstFrame` once the video has actually started rendering frames,
 * so the static poster/cover can be hidden without a flash.
 * Returns a cleanup function.
 */
function watchFirstFrame(video, onFirstFrame) {
  let done = false;
  let raf = 0;
  let vfc = 0;
  let timer = 0;

  const fire = () => {
    if (done) return;
    done = true;
    detach();
    raf = window.requestAnimationFrame(() => onFirstFrame());
  };
  const onTimeUpdate = () => {
    if (!video.paused && video.currentTime > 0.02) fire();
  };
  const onPlaying = () => {
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(fire, 220);
  };
  const detach = () => {
    video.removeEventListener('timeupdate', onTimeUpdate);
    video.removeEventListener('playing', onPlaying);
    if (timer) {
      window.clearTimeout(timer);
      timer = 0;
    }
    if (vfc && video.cancelVideoFrameCallback) {
      video.cancelVideoFrameCallback(vfc);
      vfc = 0;
    }
  };

  video.addEventListener('timeupdate', onTimeUpdate);
  video.addEventListener('playing', onPlaying);

  if (typeof video.requestVideoFrameCallback === 'function') {
    const check = () => {
      if (done) return;
      if (!video.paused && video.readyState >= 2) fire();
      else if (video.requestVideoFrameCallback) vfc = video.requestVideoFrameCallback(check);
    };
    vfc = video.requestVideoFrameCallback(check);
  }

  return () => {
    done = true;
    detach();
    if (raf) window.cancelAnimationFrame(raf);
  };
}

/**
 * Full-screen intro: envelope cover → (tap seal) envelope-opening video → curtain-reveal video → fade out.
 * Stages: idle → envelope → curtain → fading → done
 */
export default function EnvelopeIntro({ audioRef }) {
  const [stage, setStage] = useState('idle');
  const [coverHidden, setCoverHidden] = useState(false);
  const [envelopeHidden, setEnvelopeHidden] = useState(false);

  const envelopeVideo = useRef(null);
  const curtainVideo = useRef(null);
  const fadeTimer = useRef(null);
  const started = useRef(false);
  const curtainStarted = useRef(false);
  const finished = useRef(false);
  const stopWatching = useRef(null);

  const isDone = stage === 'done';

  // Lock page scroll while the intro is on screen.
  useEffect(() => {
    if (!isDone) document.body.classList.add('locked');
    return () => {
      document.body.classList.remove('locked');
      if (fadeTimer.current !== null) window.clearTimeout(fadeTimer.current);
      stopWatching.current?.();
    };
  }, [isDone]);

  function finish() {
    if (finished.current) return;
    finished.current = true;
    stopWatching.current?.();
    stopWatching.current = null;
    setStage('fading');
    document.body.classList.remove('locked');
    window.scrollTo({ top: 0, behavior: 'instant' });
    fadeTimer.current = window.setTimeout(() => setStage('done'), 450);
  }

  function playCurtain() {
    if (curtainStarted.current || finished.current) return;
    curtainStarted.current = true;
    setStage('curtain');
    const video = curtainVideo.current;
    if (!video) return finish();
    stopWatching.current?.();
    stopWatching.current = watchFirstFrame(video, () => setEnvelopeHidden(true));
    if (video.currentTime > 0.05) video.currentTime = 0;
    video.play().catch(() => finish());
  }

  function openEnvelope() {
    if (started.current || stage !== 'idle') return;
    started.current = true;

    // Start music on the user's tap (browsers require a gesture for audio).
    const audio = audioRef.current;
    if (audio && audio.paused) audio.play().catch(() => {});

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();

    setStage('envelope');

    // "Unlock" the curtain video during the user gesture so it can autoplay later on iOS.
    const curtain = curtainVideo.current;
    if (curtain) {
      const p = curtain.play();
      p?.then(() => {
        if (!curtainStarted.current) {
          curtain.pause();
          curtain.currentTime = 0;
        }
      }).catch(() => {});
    }

    const video = envelopeVideo.current;
    if (!video) return finish();
    stopWatching.current?.();
    stopWatching.current = watchFirstFrame(video, () => setCoverHidden(true));
    if (video.currentTime > 0.05) video.currentTime = 0;
    video.play().catch(() => finish());
  }

  // Start the curtain a hair before the envelope video ends, for a seamless hand-off.
  function onEnvelopeTimeUpdate() {
    const video = envelopeVideo.current;
    if (!video || curtainStarted.current) return;
    if (video.duration > 0 && video.duration - video.currentTime <= 0.12) playCurtain();
  }

  if (isDone) return null;

  return (
    <section
      id="intro"
      className={`screen video-intro${stage === 'fading' ? ' fading' : ''}`}
      aria-label="Wedding invitation envelope"
    >
      <div className="video-intro-stage" id="envelopeWrap">
        <video
          ref={curtainVideo}
          className="intro-video intro-video-curtain"
          src={MEDIA.curtainReveal}
          muted
          playsInline
          preload="auto"
          onEnded={finish}
          onError={finish}
        />
        <video
          ref={envelopeVideo}
          className={`intro-video intro-video-envelope${envelopeHidden ? ' is-hidden' : ''}`}
          src={MEDIA.envelopeOpen}
          poster={MEDIA.envelopeCover}
          muted
          playsInline
          preload="auto"
          onTimeUpdate={onEnvelopeTimeUpdate}
          onEnded={playCurtain}
          onError={playCurtain}
        />
        <img
          className={`video-cover-img${coverHidden ? ' is-hidden' : ''}`}
          src={MEDIA.envelopeCover}
          alt="R&G wedding invitation envelope with wax seal"
        />
        <button
          type="button"
          className={`video-cover-btn${stage === 'idle' ? '' : ' is-hidden'}`}
          id="openInvite"
          onClick={openEnvelope}
          disabled={stage !== 'idle'}
          aria-label="Tap on seal to open invitation"
        >
          <span className="seal-ring" aria-hidden="true" />
          <span className="tap-label">TAP ON SEAL</span>
        </button>
      </div>
    </section>
  );
}
