import { useCallback, useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { playSoundEffect } from '../../utils/soundEffects';
import BookArtwork from './BookArtwork';
import { BOOKS, CATEGORIES } from './bookshelfData';
import './bookshelfZone.css';

function wrap(index, length) {
  return ((index % length) + length) % length;
}

function openness(distance) {
  const progress = Math.max(0, 1 - Math.abs(distance));
  return progress * progress * (3 - 2 * progress);
}

function bookOffset(distance, spine, cover, gap) {
  const turn = Math.abs(distance) < 1
    ? (distance + Math.sin(Math.PI * distance) / Math.PI) / 2
    : Math.sign(distance) * 0.5;
  return distance * (spine + gap) + (cover - spine + gap * 1.6) * turn;
}

function ShelfCarousel({ books, looping }) {
  const count = books.length;
  const copies = looping ? 3 : 1;
  const total = count * copies;
  const startIndex = looping ? count : Math.floor(count / 2);
  const [activeIndex, setActiveIndex] = useState(startIndex % count);
  const activeBook = books[activeIndex];
  const stageRef = useRef(null);
  const booksRef = useRef([]);
  const motion = useRef({
    position: startIndex,
    target: startIndex,
    active: startIndex % count,
    stride: 52,
    drag: null,
    wheelRemainder: 0,
    lastWheel: 0,
    ignoreClickUntil: 0,
  });

  const select = useCallback((position) => {
    const state = motion.current;
    const next = looping ? position : Math.max(0, Math.min(count - 1, position));
    if (state.target === next) return;
    state.target = next;
    playSoundEffect('select');
  }, [count, looping]);

  useEffect(() => {
    const stage = stageRef.current;
    const state = motion.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let spine = 0;
    let cover = 0;
    let gap = 0;
    let frame = 0;
    let previousTime = performance.now();

    function render(now) {
      const elapsed = Math.min(0.05, (now - previousTime) / 1000);
      previousTime = now;
      state.position += (state.target - state.position) * (
        reducedMotion.matches ? 1 : 1 - Math.exp(-(state.drag?.moved ? 24 : 10) * elapsed)
      );
      if (Math.abs(state.target - state.position) < 0.001) state.position = state.target;

      const index = wrap(Math.round(state.position), count);
      if (index !== state.active) {
        state.active = index;
        setActiveIndex(index);
      }

      booksRef.current.forEach((element, virtualIndex) => {
        if (!element) return;
        const raw = virtualIndex - state.position;
        const distance = looping ? wrap(raw + total / 2, total) - total / 2 : raw;
        const offset = bookOffset(distance, spine, cover, gap);
        const visible = Math.abs(offset) < width / 2 + cover;
        element.style.visibility = visible ? 'visible' : 'hidden';
        if (!visible) return;
        const open = openness(distance);
        element.style.zIndex = String(Math.round(open * 100));
        const yaw = -open * 90;
        const tilt = reducedMotion.matches ? 0 : -open * 2.5;
        const origin = `translateX(${offset}px) rotateZ(${tilt}deg)`;
        const spineFace = element.firstElementChild;
        const coverFace = element.lastElementChild;
        // Transform the faces directly so the edge-on spine cannot hide the cover from hit testing.
        spineFace.style.display = open >= 0.999 ? 'none' : '';
        coverFace.style.display = open <= 0.001 ? 'none' : '';
        spineFace.style.transform = `${origin} rotateY(${yaw}deg) translateZ(${cover / 2}px)`;
        coverFace.style.transform = `${origin} rotateY(${yaw + 90}deg) translateZ(${spine / 2}px)`;
      });
    }

    function measure() {
      width = stage.clientWidth;
      const height = stage.clientHeight;
      spine = Math.round(height * 0.143);
      cover = Math.round(height * 0.68);
      gap = Math.max(4, Math.round(height * 0.022));
      state.stride = spine + gap;
      stage.style.setProperty('--shelf-spine', `${spine}px`);
      stage.style.setProperty('--shelf-cover', `${cover}px`);
      render(performance.now());
    }

    function animate(time) {
      if (state.position !== state.target) render(time);
      else previousTime = time;
      frame = requestAnimationFrame(animate);
    }

    function onWheel(event) {
      if (event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      const now = performance.now();
      if (now - state.lastWheel > 180) state.wheelRemainder = 0;
      state.lastWheel = now;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      state.wheelRemainder += delta * (event.deltaMode === 1 ? 16 : 1);
      if (Math.abs(state.wheelRemainder) >= 44) {
        select(Math.round(state.target) + Math.sign(state.wheelRemainder));
        state.wheelRemainder = 0;
      }
    }

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(stage);
    stage.addEventListener('wheel', onWheel, { passive: false });
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      stage.removeEventListener('wheel', onWheel);
      resize.disconnect();
    };
  }, [count, looping, select, total]);

  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0) return;
    const state = motion.current;
    state.ignoreClickUntil = 0;
    state.drag = { pointer: event.pointerId, startX: event.clientX, start: state.target, moved: false };
  }

  function moveDrag(event) {
    const state = motion.current;
    const drag = state.drag;
    if (!drag || drag.pointer !== event.pointerId) return;
    const delta = event.clientX - drag.startX;
    if (!drag.moved && Math.abs(delta) < 7) return;
    if (!drag.moved) {
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.moved = true;
    }
    const next = drag.start - delta / state.stride;
    state.target = looping ? next : Math.max(0, Math.min(count - 1, next));
  }

  function stopDrag(event) {
    const state = motion.current;
    if (state.drag?.pointer !== event.pointerId) return;
    if (state.drag.moved) {
      state.target = Math.round(state.target);
      state.ignoreClickUntil = event.timeStamp + 250;
    }
    state.drag = null;
  }

  function pickBook(event, virtualIndex) {
    const state = motion.current;
    if (event.timeStamp < state.ignoreClickUntil) return;
    const closest = Math.round(state.position);
    const raw = virtualIndex - closest;
    const offset = looping ? wrap(raw + Math.floor(total / 2), total) - Math.floor(total / 2) : raw;
    if (offset) select(closest + offset);
  }

  function onKeyDown(event) {
    const offset = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
    if (offset) {
      event.preventDefault();
      select(Math.round(motion.current.target) + offset);
    }
  }

  return (
    <>
      <div
        ref={stageRef}
        className="studio-shelf-stage"
        role="group"
        aria-label="Books"
        aria-describedby="studio-shelf-help"
        tabIndex={0}
        data-lenis-prevent
        onKeyDown={onKeyDown}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        onPointerLeave={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) stopDrag(event);
        }}
      >
        <div className="studio-shelf-books">
          {Array.from({ length: total }, (_, index) => {
            const book = books[index % count];
            return (
              <div
                key={index}
                ref={(element) => { booksRef.current[index] = element; }}
                className="studio-shelf-book"
                style={{ '--book-color': book.color }}
                data-book-title={book.title}
              >
                <button type="button" className="studio-shelf-face studio-shelf-spine"
                  tabIndex={-1} aria-label={`Select ${book.title}`} onClick={(event) => pickBook(event, index)}>
                  <BookArtwork book={book} face="spine" />
                </button>
                <button type="button" className="studio-shelf-face studio-shelf-cover"
                  tabIndex={-1} aria-label={`Select ${book.title}`} onClick={(event) => pickBook(event, index)}>
                  <BookArtwork book={book} decorative />
                </button>
              </div>
            );
          })}
        </div>
      </div>
      <div className="studio-shelf-wood" aria-hidden="true" />
      <div className="studio-shelf-arrows">
        <button type="button" className="studio-shelf-button"
          onClick={() => select(Math.round(motion.current.target) - 1)} disabled={!looping && activeIndex === 0}>
          Previous
        </button>
        <button type="button" className="studio-shelf-button"
          onClick={() => select(Math.round(motion.current.target) + 1)} disabled={!looping && activeIndex === count - 1}>
          Next
        </button>
      </div>
      <div className="studio-shelf-caption" aria-live="polite" aria-atomic="true">
        <h2>{activeBook.title}</h2>
        <p>{activeBook.year} · {activeBook.author}</p>
      </div>
    </>
  );
}

export default function BookshelfZone({ onCloseZone }) {
  const { isDark } = useTheme();
  const [category, setCategory] = useState('all');
  const shelfRef = useRef(null);
  const books = category === 'all' ? BOOKS : BOOKS.filter((book) => book.category === category);

  useEffect(() => {
    shelfRef.current.querySelector('.studio-shelf-stage').focus({ preventScroll: true });
  }, []);

  return (
    <section ref={shelfRef} className={`studio-shelf${isDark ? ' studio-shelf--night' : ''}`} aria-labelledby="studio-shelf-title">
      <h1 className="sr-only" id="studio-shelf-title">Studio bookshelf</h1>
      <nav className="studio-shelf-filters" aria-label="Book categories">
        {CATEGORIES.map(({ id, label }) => (
          <button type="button" key={id} aria-pressed={category === id} onClick={() => {
            if (category === id) return;
            playSoundEffect('select');
            setCategory(id);
          }}>
            {label}
          </button>
        ))}
      </nav>
      <ShelfCarousel key={category} books={books} looping={category === 'all'} />
      <footer className="studio-shelf-footer">
        <button type="button" className="studio-shelf-button" onClick={onCloseZone}>← Back to studio</button>
        <p id="studio-shelf-help">Drag or use the arrows to browse.</p>
      </footer>
    </section>
  );
}
