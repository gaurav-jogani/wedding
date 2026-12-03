import { useRef, useState } from 'react';
import { MEDIA } from './data.js';
import Petals from './components/Petals.jsx';
import EnvelopeIntro from './components/EnvelopeIntro.jsx';
import Countdown from './components/Countdown.jsx';
import Events from './components/Events.jsx';
import Story from './components/Story.jsx';

export default function App() {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  };

  return (
    <>
      <Petals />
      <main>
        <EnvelopeIntro audioRef={audioRef} />

        <section id="welcome" className="section" aria-label="Welcome to the wedding">
          <div className="image-section">
            <img className="art" src={MEDIA.welcome} alt="Welcome to the Wedding Ceremony of Ragini & Gaurav" />
            <a className="next-link welcome-scroll" href="#parents">Scroll ↓</a>
          </div>
        </section>

        <section id="parents" className="section" aria-label="Family invitation">
          <div className="image-section">
            <img
              className="art"
              src={MEDIA.familyInvitation}
              alt="Family invitation from Smt. Kamla Mehta for the wedding of Ragini and Gaurav"
            />
          </div>
          <a className="next-link" href="#countdown">Scroll ↓</a>
        </section>

        <Countdown />
        <Events />
        <Story />

        <footer className="family-signoff">
          <span>Love,</span>
          <strong>Jogani and Mehta Family</strong>
        </footer>
      </main>

      <audio
        ref={audioRef}
        src={MEDIA.music}
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        className={`music-toggle${playing ? ' is-playing' : ''}`}
        id="musicToggle"
        aria-label={playing ? 'Pause wedding music' : 'Play wedding music'}
        aria-pressed={playing}
        title={playing ? 'Pause music' : 'Play music'}
        onClick={toggleMusic}
      >
        {playing ? '♫' : '♪'}
      </button>
    </>
  );
}
