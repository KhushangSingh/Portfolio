import { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import './studioCloseups.css';

const notes = [
  { title: 'Make it feel familiar', text: 'Look at how someone uses a physical object. What can its shape, weight or motion teach you about the way a digital control should behave?' },
  { title: 'Show what matters first', text: 'If a visitor only has a few seconds, make it easy for them to see what you built and why it matters.' },
  { title: 'Make the layout suit the idea', text: 'Start with what people need to compare or understand. Let that choice guide the type, spacing and layout.' },
  { title: 'Build for motion and stillness', text: 'A transition can make a change easier to follow. The interface should still make sense when everything stays still.' },
];

export default function ThinkingCouchZone({ onCloseZone }) {
  const { isDark } = useTheme();
  const [index, setIndex] = useState(0);
  const note = notes[index];

  return (
    <section className={`studio-closeup nook-closeup${isDark ? ' studio-closeup--night' : ''}`} aria-labelledby="nook-title">
      <h1 className="sr-only" id="nook-title">Thinking nook</h1>
      <div className="studio-closeup-frame">
        <img src="/images/studio/studio-thinking-nook.webp" alt="A cream chair with an orange cushion by the studio window and a coffee mug on a round wood table"
          width="1672" height="941" className="studio-closeup-photo" />
        <div className="nook-notebook">
          <div aria-live="polite" aria-atomic="true">
            <h2>{note.title}</h2>
            <p>{note.text}</p>
          </div>
          <button type="button" className="nook-next-note" onClick={() => setIndex((index + 1) % notes.length)}>Next note →</button>
        </div>
      </div>
      <button type="button" className="studio-scene-button studio-scene-back" onClick={onCloseZone}>← Back to studio</button>
    </section>
  );
}
