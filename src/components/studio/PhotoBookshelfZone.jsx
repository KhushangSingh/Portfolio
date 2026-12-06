import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion as Motion, useMotionValue, useReducedMotion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { playSoundEffect } from '../../utils/soundEffects';
import BookshelfZone from './BookshelfZone';
import BookArtwork from './BookArtwork';
import { photoShelfScenes } from './photoShelfData';
import './photoBookshelfZone.css';

const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
const percent = (value, size) => `${100 * value / size}%`;

function shelfBounds(scene, item) {
  const [left, top, width, height] = item.bounds;
  return {
    left: percent(left, scene.width),
    top: percent(top, scene.height),
    width: percent(width, scene.width),
    height: percent(height, scene.height),
  };
}

function PhotoCrop({ item, scene }) {
  const [left, top, width, height] = item.bounds;
  return (
    <span className="photo-shelf-crop" aria-hidden="true" style={{
      backgroundImage: `url("${scene.photo}")`,
      backgroundSize: `${percent(scene.width, width)} ${percent(scene.height, height)}`,
      backgroundPosition: `${percent(left, scene.width - width)} ${percent(top, scene.height - height)}`,
    }} />
  );
}

function Exhibit({ selection, scene, onClose }) {
  const { item, origin, available } = selection;
  const reduceMotion = useReducedMotion();
  const dismiss = useRef(null);
  const ratio = 0.66;
  const height = Math.min(available.height * .62, available.width * .65 / ratio, 550);
  const width = height * ratio;
  const edge = Math.min(width * .22, height * item.bounds[2] / item.bounds[3]);
  const start = {
    x: origin.x - available.width / 2,
    y: origin.y - available.height * .46,
    scaleX: origin.width / edge,
    scaleY: origin.height / height,
  };
  const centered = { x: 0, y: 0, scaleX: 1, scaleY: 1 };
  const pull = {
    x: [start.x, start.x * .9, 0],
    y: [start.y, start.y - 24, 0],
    scaleX: [start.scaleX, start.scaleX * 1.2, 1],
    scaleY: [start.scaleY, start.scaleY * 1.2, 1],
  };

  useEffect(() => { dismiss.current?.focus({ preventScroll: true }); }, []);

  return (
    <div className="photo-shelf-exhibit" role="dialog" aria-modal="true" aria-labelledby="photo-shelf-item-title"
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}>
      <Motion.div className="photo-shelf-shade" onClick={onClose}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: reduceMotion ? 0 : .26 }} />
      <Motion.div className="photo-shelf-lift" style={{ width, height, marginLeft: -width / 2, marginTop: -height / 2, '--book-edge': `${edge}px` }}
        initial={reduceMotion ? false : start} animate={reduceMotion ? centered : pull} exit={reduceMotion ? centered : start}
        transition={{ duration: reduceMotion ? 0 : .62, times: [0, .27, 1], ease: [.21, .66, .24, 1] }}>
        <Motion.div className="photo-book-volume"
          initial={reduceMotion ? false : { rotateY: 90 }}
          animate={{ rotateY: 0 }}
          exit={{ rotateY: reduceMotion ? 0 : 90 }}
          transition={{ duration: reduceMotion ? 0 : .48, delay: reduceMotion ? 0 : .18, ease: [.23, .71, .28, 1] }}>
          <div className="photo-book-front">
            {item.book ? <BookArtwork book={item.book} /> : (
              <span className="photo-book-cloth" style={{ '--binding': item.color }}>{item.title}</span>
            )}
          </div>
          <div className="photo-book-edge"><PhotoCrop item={item} scene={scene} /></div>
          <div className="photo-book-paper" />
        </Motion.div>
      </Motion.div>
      <Motion.div className="photo-shelf-caption"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: reduceMotion ? 0 : .18, delay: reduceMotion ? 0 : .2 }}>
        <div>
          <h2 id="photo-shelf-item-title">{item.title}</h2>
          {item.book && <p>{item.book.author}</p>}
        </div>
        <button type="button" ref={dismiss} onClick={onClose}>Return to shelf</button>
      </Motion.div>
    </div>
  );
}

function PhotoShelf({ scene, onShowCollection, onCloseZone }) {
  const root = useRef(null);
  const strip = useRef(null);
  const panGesture = useRef(null);
  const lastItem = useRef(null);
  const pan = useMotionValue(0);
  const [selection, setSelection] = useState(null);

  useEffect(() => {
    const shelf = root.current;
    const photo = strip.current;
    let first = true;
    const fit = () => {
      const min = Math.min(0, shelf.clientWidth - photo.offsetWidth);
      pan.set(first ? min * scene.initialPan : clamp(pan.get(), min, 0));
      first = false;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(shelf);
    return () => observer.disconnect();
  }, [pan, scene.initialPan]);

  useEffect(() => {
    if (!selection) lastItem.current?.focus({ preventScroll: true });
  }, [selection]);

  function inspect(event, item) {
    const frame = root.current.getBoundingClientRect();
    const tile = event.currentTarget.getBoundingClientRect();
    lastItem.current = event.currentTarget;
    playSoundEffect('open');
    setSelection({
      item,
      scene,
      origin: { x: tile.left + tile.width / 2 - frame.left, y: tile.top + tile.height / 2 - frame.top, width: tile.width, height: tile.height },
      available: { width: frame.width, height: frame.height },
    });
  }

  function movePan(amount) {
    const min = Math.min(0, root.current.clientWidth - strip.current.offsetWidth);
    pan.set(clamp(amount, min, 0));
  }

  function beginPan(event) {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
    panGesture.current = { id: event.pointerId, x: event.clientX, offset: pan.get() };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function continuePan(event) {
    const drag = panGesture.current;
    if (drag?.id === event.pointerId) movePan(drag.offset + event.clientX - drag.x);
  }

  function endPan(event) {
    if (panGesture.current?.id === event.pointerId) panGesture.current = null;
  }

  return (
    <section className="photo-shelf" ref={root} aria-label="Photographic bookshelf" style={{ '--photo-aspect': scene.width / scene.height }}>
      <div className="photo-shelf-surround" style={{ backgroundImage: `url("${scene.photo}")` }} aria-hidden="true" />
      <div className="photo-shelf-view" inert={Boolean(selection)} onPointerDown={beginPan} onPointerMove={continuePan}
        onPointerUp={endPan} onPointerCancel={endPan} onLostPointerCapture={endPan}>
        <Motion.div className="photo-shelf-strip" ref={strip} style={{ x: pan }}>
          {Object.values(photoShelfScenes).map((photoScene) => (
            <img key={photoScene.photo} className="photo-shelf-image" src={photoScene.photo}
              data-visible={photoScene === scene || undefined}
              alt={photoScene === scene ? 'Studio bookshelf with manga and collectibles' : ''}
              fetchPriority={photoScene === scene ? 'high' : 'low'} draggable="false" />
          ))}
          {scene.books.map((item) => (
            <button key={item.id} type="button" className="photo-shelf-hotspot" style={shelfBounds(scene, item)}
              data-shelf-item={item.id} aria-label={`Inspect ${item.title}`} onClick={(event) => inspect(event, item)}>
              <span>{item.title}</span>
            </button>
          ))}
          {selection?.scene === scene && <div className="photo-shelf-gap" aria-hidden="true" style={shelfBounds(scene, selection.item)} />}
        </Motion.div>
      </div>
      <footer className="photo-shelf-footer" inert={Boolean(selection)}>
        <button type="button" onClick={onCloseZone}>Back to studio</button>
        <div className="photo-shelf-pan" role="group" aria-label="Pan across shelf">
          <button type="button" onClick={() => movePan(pan.get() + root.current.clientWidth * .7)}>Left</button>
          <button type="button" onClick={() => movePan(pan.get() - root.current.clientWidth * .7)}>Right</button>
        </div>
        <button type="button" onClick={onShowCollection}>Collection view</button>
      </footer>
      <AnimatePresence>
        {selection && <Exhibit key={selection.item.id} selection={selection} scene={selection.scene} onClose={() => setSelection(null)} />}
      </AnimatePresence>
    </section>
  );
}

export default function PhotoBookshelfZone({ onCloseZone }) {
  const [photoView, setPhotoView] = useState(true);
  const { isDark } = useTheme();
  if (photoView) {
    return <PhotoShelf scene={photoShelfScenes[isDark ? 'night' : 'day']} onCloseZone={onCloseZone} onShowCollection={() => setPhotoView(false)} />;
  }
  return (
    <div className="photo-shelf-original">
      <BookshelfZone onCloseZone={onCloseZone} />
      <button className="photo-shelf-switch" type="button" onClick={() => setPhotoView(true)}>Photo shelf</button>
    </div>
  );
}
