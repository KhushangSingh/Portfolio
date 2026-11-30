import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import './studioCloseups.css';

// Add a sketch here with a position and width as percentages of the wall image.
const artworks = [
  { title: 'Sketchbook studies', image: '/images/moodboard/sketchbook.jpg', x: 30, y: 34, width: 21, angle: -4 },
  { title: 'Ink figure study', image: '/images/moodboard/sketch_hero_ink.jpg', x: 56, y: 23, width: 17, angle: 3 },
  { title: 'Graphite portrait study', image: '/images/moodboard/sketch_portrait.jpg', x: 53, y: 58, width: 15, angle: -2.5 },
];

function ArtworkPreview({ piece, onClose }) {
  const dialogRef = useRef(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={dialogRef} className="artwall-preview" aria-modal="true" aria-labelledby="artwall-preview-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') event.stopPropagation();
      }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <figure>
        <img src={piece.image} alt={piece.title} />
        <figcaption id="artwall-preview-title">{piece.title}</figcaption>
        <button type="button" className="studio-scene-button" onClick={onClose}>Back to wall</button>
      </figure>
    </dialog>
  );
}

export default function ArtWallZone({ onCloseZone }) {
  const { isDark } = useTheme();
  const [selected, setSelected] = useState(null);

  return (
    <section className={`studio-closeup artwall-closeup${isDark ? ' studio-closeup--night' : ''}`} aria-labelledby="artwall-title">
      <h1 className="sr-only" id="artwall-title">Art wall</h1>
      <div className="studio-closeup-frame">
        <img src="/images/studio/studio-art-wall.webp" alt="Warm plaster wall with a wooden mirror, Hot Wheels display and framed color studies"
          width="1672" height="941" className="studio-closeup-photo" />
        {artworks.map((piece) => (
          <button key={piece.image} type="button" className="artwall-piece" aria-label={`View ${piece.title.toLowerCase()}`}
            style={{ '--piece-x': `${piece.x}%`, '--piece-y': `${piece.y}%`, '--piece-width': `${piece.width}%`, '--piece-angle': `${piece.angle}deg` }}
            onClick={() => setSelected(piece)}>
            <img src={piece.image} alt="" width="1200" height="896" draggable="false" />
          </button>
        ))}
      </div>
      <button type="button" className="studio-scene-button studio-scene-back" onClick={onCloseZone}>← Back to studio</button>
      {selected && <ArtworkPreview piece={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
