import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLoading } from '../../context/LoadingContext';
import { OTAKU_CIRCLE_CASE_STUDY } from '../../constants/otakuCircle';
import { answerQuestion, tourStops, welcome } from './guideContent';
import { ClockPortrait } from './MinuteChatButton';
import { lines } from './minuteNarration';
import { mascotName } from './mascotIdentity';
import { useMinuteVoice } from './minuteVoice';
import { useMinuteNarration } from './useMinuteNarration';
import { useMascotFlight } from './useMascotFlight';
import './portfolioGuide.css';

const ClockMascot = lazy(() => import('./ClockMascot'));
const initialMessage = { id: 0, question: '', ...welcome };
const introduction = { id: 'hello', text: lines.hello };
const interruption = { clip: 'hurry', text: lines.hurry };

function scrollToDestination(href, moveFocus, progress) {
  const target = document.getElementById(href.split('#')[1]);
  if (!target) return;
  if (moveFocus) {
    const heading = target.querySelector('h1,h2,h3') || target;
    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const headerOffset = window.innerWidth < 640 ? 84 : 112;
  const offset = typeof progress === 'number'
    ? progress * Math.max(0, target.offsetHeight - window.innerHeight)
    : -headerOffset;
  const top = window.scrollY + target.getBoundingClientRect().top + offset;
  if (window.__lenis) {
    window.__lenis.scrollTo(top, { immediate: reduced });
  } else {
    window.scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
  }
}

export default function PortfolioGuide() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLoading } = useLoading();
  const [isOpen, setOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [messages, setMessages] = useState([initialMessage]);
  const [question, setQuestion] = useState('');
  const [tourIndex, setTourIndex] = useState(-1);
  const [pose, setPose] = useState('idle');
  const [listening, setListening] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const [studioControlsOpen, setStudioControlsOpen] = useState(false);
  const [actorHovered, setActorHovered] = useState(false);
  const [actorFocused, setActorFocused] = useState(false);
  const [activated, setActivated] = useState(() => Boolean(navigator.userActivation?.hasBeenActive));
  const [intro, setIntro] = useState(false);
  const [reaction, setReaction] = useState(null);
  const { enabled: voiceEnabled, setVoiceEnabled, playing, speak, stop: stopSpeaking, readViseme } = useMinuteVoice();
  const [speechStatus, setSpeechStatus] = useState('');
  const launcher = useRef(null);
  const actor = useRef(null);
  const guideTitle = useRef(null);
  const tourTitle = useRef(null);
  const log = useRef(null);
  const nextMessageId = useRef(1);
  const timer = useRef(null);
  const taps = useRef({ count: 0, last: 0 });
  const reactionTimer = useRef(null);
  const pendingScroll = useRef(null);
  const tourActive = tourIndex >= 0;
  const stop = tourStops[tourIndex];
  const speechAvailable = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const changeTopic = useCallback(() => {
    clearTimeout(reactionTimer.current);
    clearTimeout(timer.current);
    setReaction(null);
    setIntro(false);
    setPose('idle');
    return stopSpeaking();
  }, [stopSpeaking]);
  const cue = useMinuteNarration(path, isOpen || isLoading || studioControlsOpen, changeTopic, reaction?.id === 'bow');
  const note = isOpen || studioControlsOpen ? null : reaction || cue;
  const audioCue = note || (!isOpen && !studioControlsOpen && intro ? introduction : null);

  useMascotFlight(actor, {
    heroLanding: path === '/' && !location.hash,
    paused: isOpen || studioControlsOpen || motionPaused || actorHovered || actorFocused,
    cue: reaction ? null : cue,
    noteText: note?.text,
  });

  useEffect(() => {
    if (!isOpen) return;
    if (tourActive) tourTitle.current?.focus({ preventScroll: true });
    else guideTitle.current?.focus({ preventScroll: true });
  }, [isOpen, tourActive, tourIndex]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, isOpen, tourActive]);

  useEffect(() => {
    const current = pendingScroll.current;
    if (!current || location.pathname + location.hash !== current.href) return;
    pendingScroll.current = null;
    scrollToDestination(current.href, current.moveFocus, current.progress);
  }, [location]);

  useEffect(() => {
    let introTimer;
    const currentActor = actor.current;
    const onGreet = () => {
      setIntro(true);
      introTimer = setTimeout(() => setIntro(false), 4100);
    };
    currentActor.addEventListener('minute-greet', onGreet);
    return () => {
      currentActor.removeEventListener('minute-greet', onGreet);
      clearTimeout(introTimer);
      clearTimeout(timer.current);
      clearTimeout(reactionTimer.current);
    };
  }, []);

  useEffect(() => {
    if (activated) return;
    const unlock = () => setActivated(true);
    document.addEventListener('pointerup', unlock, { once: true });
    document.addEventListener('keydown', unlock, { once: true });
    return () => {
      document.removeEventListener('pointerup', unlock);
      document.removeEventListener('keydown', unlock);
    };
  }, [activated]);

  useEffect(() => {
    if (!audioCue || !activated || !voiceEnabled || isLoading) return;
    let startVoice;
    function narrate() {
      if (document.hidden || document.querySelector('[aria-modal="true"]')) return;
      if (audioCue.kind === 'section' && actor.current?.dataset.pose === 'fly') {
        startVoice = setTimeout(narrate, 120);
        return;
      }
      speak(audioCue.text, audioCue.id, audioCue.id, audioCue.interrupted ? interruption : undefined);
    }
    startVoice = setTimeout(narrate, audioCue.kind === 'detail' ? 0 : 180);
    return () => {
      clearTimeout(startVoice);
      stopSpeaking();
    };
  }, [activated, audioCue, isLoading, speak, stopSpeaking, voiceEnabled]);

  useEffect(() => {
    const openMonitor = () => setStudioControlsOpen(true);
    const openStudioControls = (event) => {
      if (event.detail === 'bookshelf' || event.detail === 'vinyl') setStudioControlsOpen(true);
    };
    const closeStudioControls = () => setStudioControlsOpen(false);
    window.addEventListener('monitor-view-open', openMonitor);
    window.addEventListener('monitor-view-close', closeStudioControls);
    window.addEventListener('studio-zone-open', openStudioControls);
    window.addEventListener('studio-zone-close', closeStudioControls);
    return () => {
      window.removeEventListener('monitor-view-open', openMonitor);
      window.removeEventListener('monitor-view-close', closeStudioControls);
      window.removeEventListener('studio-zone-open', openStudioControls);
      window.removeEventListener('studio-zone-close', closeStudioControls);
    };
  }, []);

  useEffect(() => {
    function openChat(event) {
      launcher.current = event.detail;
      setHasOpened(true);
      setOpen(true);
      setIntro(false);
      setReaction(null);
      stopSpeaking();
    }
    window.addEventListener('portfolio-minute-open', openChat);
    return () => window.removeEventListener('portfolio-minute-open', openChat);
  }, [stopSpeaking]);

  function react(nextPose, duration = 1250) {
    clearTimeout(timer.current);
    setPose(nextPose);
    timer.current = setTimeout(() => setPose('idle'), duration);
  }

  function reactToTap(event) {
    const now = event.timeStamp;
    const count = now - taps.current.last < 1500 ? taps.current.count + 1 : 1;
    taps.current = { count, last: now };
    const id = count === 1 ? 'shy' : count < 4 ? 'ticklish' : 'grumpy';
    react(id, 1800);
    setReaction({ id, text: lines[id] });
    clearTimeout(reactionTimer.current);
    reactionTimer.current = setTimeout(() => setReaction(null), 2800);
  }

  function readReply(item) {
    if (playing === item.id) {
      stopSpeaking();
      return;
    }
    setSpeechStatus('');
    if (speak(item.text, item.clip, item.id) === false) setSpeechStatus('A compatible English voice isn’t available on this device.');
  }

  function close(restoreFocus = true) {
    clearTimeout(timer.current);
    stopSpeaking();
    setOpen(false);
    setTourIndex(-1);
    setListening(false);
    setPose('idle');
    if (restoreFocus) requestAnimationFrame(() => launcher.current?.focus({ preventScroll: true }));
  }

  function goTo(href, moveFocus = false, progress) {
    if (!href.includes('#')) {
      navigate(href);
      if (moveFocus) requestAnimationFrame(() => document.getElementById('main-content')?.focus({ preventScroll: true }));
      return;
    }
    if (location.pathname + location.hash === href) {
      scrollToDestination(href, moveFocus, progress);
      return;
    }
    pendingScroll.current = { href, moveFocus, progress };
    navigate(href);
  }

  function followLink(event, action) {
    if (action.external || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    close(false);
    goTo(action.href, true);
  }

  function visitStop(index) {
    stopSpeaking();
    setTourIndex(index);
    const next = tourStops[index];
    goTo(next.destination.href, false, next.progress);
  }

  function exitTour() {
    setTourIndex(-1);
    react('celebrate');
  }

  function finishTour() {
    close();
    react('bow', 1800);
    setReaction({ id: 'bow', text: lines.bow });
    clearTimeout(reactionTimer.current);
    reactionTimer.current = setTimeout(() => setReaction(null), 3100);
  }

  function ask(text) {
    const submitted = text.trim();
    if (!submitted) return;
    const answer = answerQuestion(submitted, messages.at(-1)?.project);
    stopSpeaking();
    setSpeechStatus('');
    const message = { ...answer, question: submitted, id: nextMessageId.current++ };
    setMessages((previous) => [...previous.slice(-11), message]);
    setQuestion('');
    react(answer.pose || 'talk');
  }

  function handleKeyDown(event) {
    if (!isOpen || event.key !== 'Escape') return;
    event.stopPropagation();
    if (tourActive) exitTour();
    else close();
  }

  const workQuestion = location.pathname === OTAKU_CIRCLE_CASE_STUDY ? 'What is OtakuCircle?' : 'Show me your work';
  const storyPose = note?.kind === 'detail' ? 'present' : 'speaking';
  const currentPose = pose !== 'idle' ? pose : playing !== null ? storyPose
    : listening ? 'listen' : actorHovered ? 'peek' : note?.kind === 'detail' ? 'point' : 'idle';

  return (
    <div className="clock-guide" data-studio-controls-open={studioControlsOpen || undefined} data-motion-paused={motionPaused || undefined} hidden={isLoading} onKeyDown={handleKeyDown}>
      <div className="clock-guide-actor" ref={actor}>
        <button
          className="clock-guide-launcher"
          type="button"
          aria-label={`Play with ${mascotName}`}
          onPointerEnter={(event) => { if (event.pointerType === 'mouse') setActorHovered(true); }}
          onPointerLeave={() => setActorHovered(false)}
          onFocus={(event) => setActorFocused(event.currentTarget.matches(':focus-visible'))}
          onBlur={() => setActorFocused(false)}
          onClick={reactToTap}
        >
          <span className="clock-guide-model">
            <ClockPortrait full />
            <Suspense fallback={null}>
              <ClockMascot
                pose={currentPose}
                paused={motionPaused}
                speaking={playing !== null}
                readViseme={readViseme}
              />
            </Suspense>
          </span>
        </button>
        <span className="clock-guide-greeting">Hi!</span>
        {note && (
          <div role="status" className="clock-guide-note" data-compact={note.text.length <= 34 || undefined} key={note.id}>
            {note.text}
          </div>
        )}
      </div>
      {note?.kind === 'detail' && !note.target?.matches('[data-minute-avoid]') && (
        <div className="clock-guide-transit" data-compact={note.text.length <= 34 || undefined} aria-hidden="true" key={note.id}>
          {note.text}
        </div>
      )}
      <div className="clock-guide-dock">
        {isOpen && tourActive && (
          <section className="clock-guide-tour" role="region" aria-labelledby="clock-guide-tour-title">
            <div className="clock-guide-tour-top">
              <ClockPortrait />
              <div>
                <span className="clock-guide-step">Stop {tourIndex + 1} of {tourStops.length}</span>
                <h2 id="clock-guide-tour-title" tabIndex={-1} ref={tourTitle}>{stop.title}</h2>
              </div>
            </div>
            <p>{stop.text}</p>
            <div className="clock-guide-tour-actions">
              <button type="button" onClick={exitTour}>Exit tour</button>
              <button type="button" onClick={() => visitStop(tourIndex - 1)} disabled={tourIndex === 0}>Back</button>
              <button type="button" className="clock-guide-primary" onClick={() => {
                if (tourIndex === tourStops.length - 1) finishTour();
                else visitStop(tourIndex + 1);
              }}>{tourIndex === tourStops.length - 1 ? 'Finish' : 'Next'}</button>
            </div>
          </section>
        )}
        {hasOpened && (
          <section id="clock-guide-dialog" className="clock-guide-panel" role="dialog" hidden={!isOpen || tourActive} aria-labelledby="clock-guide-title">
            <div className="clock-guide-header">
              <div className="clock-guide-header-copy">
                <h2 id="clock-guide-title" ref={guideTitle} tabIndex={-1}>{mascotName}</h2>
                <button type="button" onClick={() => visitStop(0)} className="clock-guide-tour-button">Start tour</button>
                <button type="button" onClick={() => setVoiceEnabled(!voiceEnabled)} className="clock-guide-tour-button clock-guide-voice" aria-pressed={voiceEnabled}>
                  {voiceEnabled ? 'Voice on' : 'Voice off'}
                </button>
              </div>
              <button className="clock-guide-close" type="button" aria-label="Close chat" onClick={() => close()}>
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
              <button className="clock-guide-motion" type="button" onClick={() => setMotionPaused((paused) => !paused)}>
                {motionPaused ? 'Resume motion' : 'Pause motion'}
              </button>
            </div>
            <div className="clock-guide-log" ref={log} role="log" aria-label={`Conversation with ${mascotName}`} data-lenis-prevent tabIndex={0}>
              {messages.map((item) => (
                <div key={item.id} className="clock-guide-exchange">
                  {item.question && <p className="clock-guide-question"><span className="sr-only">You said </span>{item.question}</p>}
                  <p className="clock-guide-reply"><span className="sr-only">{mascotName} said </span>{item.text}</p>
                  {(item.actions?.length > 0 || speechAvailable || item.clip) && (
                    <div className="clock-guide-reply-actions">
                      {item.actions?.map((action) => (
                        <a key={action.href} href={action.href} onClick={(event) => followLink(event, action)}
                          target={action.external ? '_blank' : undefined} rel={action.external ? 'noreferrer' : undefined}>
                          {action.label}
                        </a>
                      ))}
                      {(speechAvailable || item.clip) && <button type="button" onClick={() => readReply(item)}>
                        {playing === item.id ? 'Stop reading' : 'Read aloud'}
                      </button>}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <span className={speechStatus ? "clock-guide-speech-status" : "sr-only"} role="status">{speechStatus}</span>
            <div className="clock-guide-entry">
              {messages.length === 1 && (
                <div className="clock-guide-suggestions">
                  {[workQuestion, 'Find a résumé', 'Contact'].map((text) => (
                    <button type="button" key={text} onClick={() => ask(text)}>{text}</button>
                  ))}
                </div>
              )}
              <form onSubmit={(event) => { event.preventDefault(); ask(question); }}>
                <label className="sr-only" htmlFor="clock-guide-input">Ask about the portfolio</label>
                <input name="question" id="clock-guide-input" value={question} onChange={(event) => setQuestion(event.target.value)}
                  onFocus={() => setListening(true)} onBlur={() => setListening(false)}
                  autoComplete="off" placeholder="Ask about the portfolio" maxLength={240} required />
                <button className="clock-guide-primary" type="submit">Ask</button>
              </form>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
