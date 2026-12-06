import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion as Motion, useReducedMotion } from 'framer-motion';
import VinylDeck from '../VinylDeck';
import { useTheme } from '../../context/ThemeContext';
import { useMusic } from '../../context/MusicContext';
import { studioRecords } from '../../constants/studioRecords';
import { playSoundEffect } from '../../utils/soundEffects';
import './turntableZone.css';

export default function VinylZone({ onCloseZone }) {
  const { isDark, toggleTheme } = useTheme();
  const { activeTrack, isPlaying, playbackError, playMusic, pauseMusic, playStudioRecord } = useMusic();
  const reduced = useReducedMotion();
  const [panel, setPanel] = useState(null);
  const [rpm, setRpm] = useState('33');
  const panelClose = useRef(null);
  const opener = useRef(null);

  useEffect(() => {
    if (panel) panelClose.current?.focus({ preventScroll: true });
    else opener.current?.focus({ preventScroll: true });
  }, [panel]);

  function openPanel(event, nextPanel) {
    opener.current = event.currentTarget;
    playSoundEffect('open');
    setPanel(nextPanel);
  }

  function closePanel() {
    setPanel(null);
  }

  function onKeyDown(event) {
    if (event.key !== 'Escape' || !panel) return;
    event.preventDefault();
    event.stopPropagation();
    closePanel();
  }

  return (
    <section className="studio-turntable" data-night={isDark || undefined} aria-label="Left side table" onKeyDown={onKeyDown}>
      <div className="studio-turntable-room" inert={Boolean(panel)}>
        <img src="/images/left_table_day.jpg" alt="" draggable="false" />
        <img className="studio-turntable-night" src="/images/left_table_night.jpg" alt="" draggable="false" />
        <button className="studio-turntable-pickup" type="button" onClick={(event) => openPanel(event, 'deck')}>
          <span>Use turntable</span>
        </button>
        <button className="studio-turntable-lamp" type="button" onClick={toggleTheme} aria-label={isDark ? 'Switch to daylight' : 'Switch to evening'} />
        <button className="studio-turntable-crate" type="button" onClick={(event) => openPanel(event, 'crate')}>
          <span>Browse collection</span>
        </button>
      </div>
      <footer className="studio-turntable-footer" inert={Boolean(panel)}>
        <button type="button" onClick={onCloseZone}>Back to studio</button>
        <button className="studio-turntable-mobile-crate" type="button" onClick={(event) => openPanel(event, 'crate')}>Browse collection</button>
      </footer>
      <AnimatePresence>
        {panel && (
          <Motion.div className="studio-turntable-scrim"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : .22 }} onClick={closePanel}>
            <Motion.section className="studio-turntable-panel" data-collection={panel === 'crate' || undefined} role="dialog"
              data-lenis-prevent
              aria-modal="true" aria-labelledby="studio-turntable-title"
              initial={reduced ? false : { y: 34, scale: .88, rotateX: 8 }}
              animate={{ y: 0, scale: 1, rotateX: 0 }} exit={reduced ? undefined : { y: 20, scale: .94 }}
              transition={{ duration: reduced ? 0 : .36, ease: [.22, .72, .25, 1] }}
              onClick={(event) => event.stopPropagation()}>
              <header>
                <h2 id="studio-turntable-title">{panel === 'deck' ? 'Turntable' : 'Record collection'}</h2>
                <div className="studio-turntable-navigation">
                  <button type="button" onClick={() => setPanel(panel === 'deck' ? 'crate' : 'deck')}>
                    {panel === 'deck' ? 'Browse collection' : 'Turntable'}
                  </button>
                  <button ref={panelClose} type="button" onClick={closePanel}>Back to table</button>
                </div>
              </header>
              {panel === 'deck' ? (
                <>
                  <div className="studio-turntable-deck"><VinylDeck full rpm={rpm} /></div>
                  <div className="studio-turntable-controls">
                    <div>
                      <strong>{activeTrack.title}</strong>
                      <span>{activeTrack.artist}</span>
                    </div>
                    <div className="studio-turntable-rpm" role="group" aria-label="Platter speed">
                      {['33', '45'].map((speed) => (
                        <button key={speed} type="button" aria-pressed={rpm === speed} onClick={() => setRpm(speed)}>
                          {speed} RPM
                        </button>
                      ))}
                    </div>
                    <button type="button" className="studio-turntable-play" onClick={isPlaying ? pauseMusic : playMusic}>
                      {isPlaying ? 'Lift needle' : 'Play record'}
                    </button>
                  </div>
                  <p className="studio-turntable-hint">Drag the tonearm onto the record. Lift it to pause.</p>
                </>
              ) : (
                <>
                  <div className="studio-turntable-records" role="group" aria-label="Choose a record">
                    {studioRecords.map((record) => (
                      <button key={record.id} type="button" aria-pressed={activeTrack.id === record.id}
                        onClick={() => playStudioRecord(record)}>
                        <span className="studio-record-sleeve" aria-hidden="true">
                          <img src={record.cover} alt="" width="300" height="300" draggable="false" />
                        </span>
                        <strong>{record.title}</strong>
                        <span>{record.artist}</span>
                      </button>
                    ))}
                  </div>
                  <p className="studio-turntable-hint" role="status">
                    {isPlaying ? 'Playing' : 'On the turntable'} &middot; {activeTrack.title}
                  </p>
                </>
              )}
              {playbackError && (
                <p className="studio-turntable-hint" role="status">
                  Playback unavailable. <a href={activeTrack.pageUrl} target="_blank" rel="noreferrer">Listen on Apple Music</a>
                </p>
              )}
            </Motion.section>
          </Motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
