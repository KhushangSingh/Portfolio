import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import ClockActorPortrait from '../portfolio-guide/ClockActorPortrait';
import './deliveryEnding.css';

const beats = [
  { id: 'power', caption: 'Miss Minutes powers on the computer.', duration: 1550 },
  { id: 'menu', caption: 'She opens the redesigned McDelivery menu.', duration: 2450 },
  { id: 'checkout', caption: 'She reviews her cart and places the order.', duration: 2050 },
  { id: 'success', caption: 'The screen confirms the order.', duration: 1700 },
  { id: 'carry', caption: 'Miss Minutes heads off with her McDelivery bag.' },
  { id: 'done', caption: 'Miss Minutes heads off with her McDelivery bag.' },
];

export default function DeliveryEnding({ screen }) {
  const reducedMotion = useReducedMotion();
  const stage = useRef(null);
  const started = useRef(false);
  const [inView, setInView] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [index, setIndex] = useState(0);
  const beat = beats[index];
  const delivered = index >= 4;
  const finished = index === beats.length - 1;
  const running = playing && inView && !reducedMotion;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      const visible = entry.intersectionRatio >= .3;
      setInView(visible);
      if (!visible || started.current || reducedMotion) return;
      started.current = true;
      setPlaying(true);
    }, { threshold: .3 });
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, [reducedMotion]);

  useEffect(() => {
    if (!running || !beat.duration) return;
    const next = setTimeout(() => setIndex(step => step + 1), beat.duration);
    return () => clearTimeout(next);
  }, [beat, running]);

  function advanceOrPlay() {
    started.current = true;
    if (!inView && (reducedMotion || !playing)) stage.current.scrollIntoView({ block: 'center' });
    if (reducedMotion) {
      setIndex(finished ? 0 : index + 1);
    } else if (finished) {
      setIndex(0);
      setPlaying(true);
    } else {
      setPlaying(!playing);
    }
  }

  function finishGlide(event) {
    if (event.target !== event.currentTarget || event.animationName !== 'delivery-cross-room') return;
    setPlaying(false);
    setIndex(beats.length - 1);
  }

  return (
    <section className="delivery-ending" aria-labelledby="delivery-ending-heading" data-in-view={inView || undefined}>
      <h2 id="delivery-ending-heading">From menu to delivery</h2>
      <figure>
        <div ref={stage} className="delivery-room" data-beat={beat.id} data-playing={running || undefined}>
          <img className="delivery-room-art" src="/images/case-studies/mcdelivery/ordering-room.webp" alt="A sunlit room with a desktop computer on a walnut desk" width="1536" height="1024" loading="lazy" />
          <span className="delivery-room-power" aria-hidden="true" />
          <div className="delivery-room-monitor">
            {beat.id === 'power' && <span className="delivery-room-startup">Starting up</span>}
            {index >= 1 && <img src={screen.src} alt={screen.alt} loading="lazy" />}
            {beat.id === 'checkout' && (
              <div className="delivery-room-checkout">
                <strong>Review your order</strong>
                <span>3 items · ₹960</span>
                <span className="delivery-room-confirm">Place order</span>
              </div>
            )}
            {index >= 3 && (
              <div className="delivery-room-success">
                <span className="delivery-room-check" aria-hidden="true">✓</span>
                <strong>Order successful</strong>
                <span>We’re getting your food ready.</span>
              </div>
            )}
          </div>
          <div className="delivery-room-actor" onAnimationEnd={finishGlide}>
            <ClockActorPortrait pose={delivered ? 'fly' : beat.id === 'success' ? 'happy' : 'present'}
              prop={delivered ? 'delivery' : undefined} />
          </div>
        </div>
        <figcaption aria-live="off">{beat.caption}</figcaption>
      </figure>
      <button className="project-case-link delivery-ending-control" type="button" onClick={advanceOrPlay}>
        {finished ? 'Replay scene' : reducedMotion ? 'Next scene step' : playing ? 'Pause scene' : index > 0 ? 'Resume scene' : 'Play scene'}
      </button>
    </section>
  );
}
