import { useEffect, useRef } from 'react';

// The still and sprite frames are rendered from the same rig as the WebGL actor.
const poses = ['idle', 'greet', 'wave', 'present', 'fly', 'think', 'celebrate', 'grumpy', 'happy'];
const matchingPose = { dash: 'fly', point: 'present', speaking: 'present', talk: 'present', peek: 'think', listen: 'think', ticklish: 'celebrate' };

export default function ClockActorPortrait({ pose, animate, readViseme, useSprites }) {
  const portraitRef = useRef(null);
  const row = Math.max(0, poses.indexOf(matchingPose[pose] || pose));

  useEffect(() => {
    if (!animate || !useSprites) return;
    const portrait = portraitRef.current;
    const model = portrait.closest('.clock-guide-model');
    let frame;
    let previous = null;

    function draw() {
      if (!model.querySelector('canvas[data-ready="true"]')) {
        const viseme = readViseme();
        if (viseme !== previous) {
          previous = viseme;
          portrait.style.setProperty('--minute-portrait-x', `${viseme === null ? 0 : -(viseme + 1) * 10}%`);
        }
      }
      frame = requestAnimationFrame(draw);
    }

    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      portrait.style.removeProperty('--minute-portrait-x');
    };
  }, [animate, readViseme, useSprites]);

  return (
    <span ref={portraitRef} className="clock-actor-portrait minute-pirouette-front" data-expression={pose} style={{ '--minute-pose-count': poses.length, '--minute-portrait-y': `${-row * 100 / poses.length}%` }} aria-hidden="true">
      <img className="clock-actor-still" src="/images/miss-minutes.webp" alt="" />
      {useSprites && (
        <img className="clock-actor-frames" src="/images/miss-minutes-poses.webp" alt="" onLoad={(event) => { event.currentTarget.dataset.ready = 'true'; }} />
      )}
    </span>
  );
}
