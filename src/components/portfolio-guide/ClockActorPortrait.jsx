import { useEffect, useRef } from 'react';
import './caseMascot.css';

// Rows use the same clock rig and palette as the loader still.
const poses = ['idle', 'greet', 'wave', 'present', 'fly', 'think', 'celebrate', 'grumpy', 'happy'];
const matchingPose = { point: 'present', speaking: 'present', talk: 'present', peek: 'think', listen: 'think', bow: 'happy' };

const heldImages = {
  popcorn: '/images/otakucircle/mascot-popcorn.webp',
  delivery: '/images/case-studies/mcdelivery/mascot-bag.webp',
};

export default function ClockActorPortrait({ pose, animate, readViseme, watchCursor, prop, sign }) {
  const portraitRef = useRef(null);
  const row = Math.max(0, poses.indexOf(matchingPose[pose] || pose));
  const animateSpeech = animate && pose !== 'ticklish';

  useEffect(() => {
    if (!animateSpeech) return;
    const portrait = portraitRef.current;
    let frame;
    let previous = null;

    function draw() {
      const viseme = readViseme();
      if (viseme !== previous) {
        previous = viseme;
        if (viseme === null) {
          portrait.style.removeProperty('--minute-portrait-x');
          delete portrait.dataset.speaking;
        } else {
          portrait.style.setProperty('--minute-portrait-x', `-${(viseme + 1) * 10}%`);
          portrait.dataset.speaking = '';
        }
      }
      frame = requestAnimationFrame(draw);
    }

    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      portrait.style.removeProperty('--minute-portrait-x');
      delete portrait.dataset.speaking;
    };
  }, [animateSpeech, readViseme]);

  useEffect(() => {
    if (!watchCursor) return;
    const portrait = portraitRef.current;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const clamp = (value) => Math.max(-1, Math.min(1, value));
    function look(event) {
      if (event.pointerType === 'touch' || preference.matches) return;
      const bounds = portrait.getBoundingClientRect();
      const x = clamp((event.clientX - bounds.left - bounds.width / 2) / 150);
      const y = clamp((event.clientY - bounds.top - bounds.height * .33) / 150);
      portrait.style.setProperty('--minute-gaze-x', `${x * 4.5}px`);
      portrait.style.setProperty('--minute-gaze-y', `${y * 5}px`);
      portrait.dataset.watching = '';
    }
    function lookAhead() {
      delete portrait.dataset.watching;
    }
    window.addEventListener('pointermove', look, { passive: true });
    window.addEventListener('blur', lookAhead);
    preference.addEventListener('change', lookAhead);
    return () => {
      window.removeEventListener('pointermove', look);
      window.removeEventListener('blur', lookAhead);
      preference.removeEventListener('change', lookAhead);
      lookAhead();
    };
  }, [watchCursor]);

  return (
    <span
      ref={portraitRef}
      className="clock-actor-portrait minute-appearance-body minute-pirouette-front"
      data-expression={pose}
      data-posed={row !== 0 || undefined}
      data-held={prop}
      style={{ '--minute-pose-count': poses.length, '--minute-portrait-y': `${-row * 100 / poses.length}%` }}
      aria-hidden="true"
    >
      <span className="clock-actor-art">
        <img className="clock-actor-still" src="/images/miss-minutes.webp" alt="" />
        <img className="clock-actor-frames" src="/images/miss-minutes-poses.webp" alt="" onLoad={(event) => { event.currentTarget.dataset.ready = 'true'; }} />
        <img className="clock-actor-laugh" src="/images/miss-minutes-ticklish.webp" alt="" />
        {watchCursor && (
          <svg className="clock-actor-gaze" viewBox="0 0 320 320" aria-hidden="true">
            <ellipse cx="129" cy="105" rx="13" ry="29" transform="rotate(-7 129 105)" fill="#ffefd7" />
            <ellipse cx="193" cy="103" rx="13" ry="29" transform="rotate(9 193 103)" fill="#ffefd7" />
            <g className="clock-actor-pupils">
              <ellipse cx="129" cy="107" rx="8.5" ry="19" transform="rotate(-6 129 107)" fill="#301c13" />
              <ellipse cx="193" cy="103" rx="8.5" ry="19" transform="rotate(8 193 103)" fill="#301c13" />
              <ellipse cx="133" cy="98.5" rx="3.4" ry="5.5" transform="rotate(-11 133 98.5)" fill="#fff8e9" />
              <ellipse cx="197" cy="94.5" rx="3.4" ry="5.5" transform="rotate(9 197 94.5)" fill="#fff8e9" />
            </g>
          </svg>
        )}
      </span>
      {heldImages[prop] && <img className="clock-actor-prop" src={heldImages[prop]} alt="" draggable="false" />}
      {sign && <span className="clock-actor-sign" key={sign}>{sign}</span>}
    </span>
  );
}
