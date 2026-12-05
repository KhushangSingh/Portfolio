
import { useLayoutEffect, useRef, useState } from 'react';
import { playSoundEffect } from '../../utils/soundEffects';
import { movieNightClue, searchDemoTitles } from './demoData';
import './movie-night.css';

const vagueClue = 'I vaguely remember it';

export function RemoteSearch({ onSearch, onOpenDemo }) {
  const [clue, setClue] = useState(movieNightClue);
  const [submitted, setSubmitted] = useState('');
  const result = submitted ? searchDemoTitles(submitted, 'Anime')[0] : null;

  function chooseClue(value) {
    playSoundEffect('select');
    setClue(value);
    setSubmitted('');
  }

  function submit(event) {
    event.preventDefault();
    if (!clue.trim()) return;
    setSubmitted(clue.trim());
    onSearch(clue.trim());
  }

  return (
    <form className="oc-remote-search" onSubmit={submit} data-case-motion="media">
      <div className="oc-remote-tv">
        <label htmlFor="oc-remote-clue">What do you remember?</label>
        <input id="oc-remote-clue" type="search" value={clue} maxLength={160} onChange={(event) => setClue(event.target.value)} required />
        <div className="oc-remote-result" role="status">
          {result && <>
            <img src={result.poster} alt="" width="44" height="66" loading="lazy" />
            <div><strong>{result.title}</strong><span>Top match</span></div>
          </>}
          {submitted && !result && <p>No matches. Try adding a scene detail.</p>}
        </div>
        {submitted && <button type="button" className="oc-remote-demo-link" onClick={() => onOpenDemo(submitted)}>Open in the Smart Search demo</button>}
      </div>
      <div className="oc-remote-control">
        <button type="button" aria-pressed={clue === movieNightClue} onClick={() => chooseClue(movieNightClue)}>Scene clue</button>
        <button type="button" aria-pressed={clue === vagueClue} onClick={() => chooseClue(vagueClue)}>Vague clue</button>
        <button type="submit" className="oc-remote-search-button">Search</button>
      </div>
    </form>
  );
}

export function MovieNightEnding() {
  const room = useRef(null);

  useLayoutEffect(() => {
    const scene = room.current;
    const fitScreen = () => scene.style.setProperty('--oc-movie-scale', scene.clientWidth / 1536);
    fitScreen();
    if (typeof ResizeObserver !== 'function') {
      window.addEventListener('resize', fitScreen);
      return () => window.removeEventListener('resize', fitScreen);
    }

    const observer = new ResizeObserver(fitScreen);
    observer.observe(scene);
    return () => observer.disconnect();
  }, []);

  return (
    <figure className="oc-movie-night">
      <div ref={room} className="oc-movie-room">
        <img className="oc-movie-room-art" src="/images/otakucircle/movie-night-ending.webp" alt="Kai smiling at the television in his living room" width="1536" height="1024" loading="lazy" decoding="async" />
        <div className="oc-movie-screen-plane">
          <img className="oc-movie-screen" src="/images/otakucircle/friend-recommendations.webp" alt="OtakuCircle Friends page showing Spirited Away in the Recommendations Stream" width="1440" height="900" loading="lazy" decoding="async" />
        </div>
      </div>
      <figcaption>Kai finds Mina’s note in his inbox and picks Spirited Away for movie night.</figcaption>
    </figure>
  );
}

