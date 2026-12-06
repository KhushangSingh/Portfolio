import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLoading } from '../../context/LoadingContext';
import { OTAKU_CIRCLE_CASE_STUDY } from '../../constants/otakuCircle';
import { answerQuestion, tourStops, welcome } from './guideContent';
import { ClockPortrait } from './MinuteChatButton';
import ClockActorPortrait from './ClockActorPortrait';
import { lines } from './minuteNarration';
import { mascotName } from './mascotIdentity';
import { useMinuteVoice } from './minuteVoice';
import { useMinuteNarration } from './useMinuteNarration';
import { useMascotFlight } from './useMascotFlight';
import { useClanForgeSign } from './useClanForgeSign';
import { preloadMinuteClip } from './minuteClips';
import { playSoundEffect } from '../../utils/soundEffects';
import './portfolioGuide.css';

const initialMessage = { id: 0, question: '', ...welcome };
const introNotes = {
  greeting: { id: 'hello', text: lines.hello, pose: 'greet' },
  invite: { id: 'invite', text: lines.invite, pose: 'present' },
};
const activationNote = { id: 'activation', text: lines.activation };
const projectionDuration = { enter: 960, exit: 600 };
const introSequence = {
  waiting: { next: 'greeting', delay: 660 },
  greeting: { next: 'approaching', delay: projectionDuration.enter + 4200 },
  invite: { next: 'leaving', delay: 5800 },
  leaving: { next: 'done', delay: projectionDuration.exit },
};
const introGestureEvents = ['click', 'pointerup', 'touchend', 'keydown'];
const mascotTransitions = {
  entering: { next: 'active', delay: projectionDuration.enter },
  leaving: { next: 'stopped', delay: projectionDuration.exit },
};
const interruption = { clip: 'hurry', text: lines.hurry };
const anchoredDetails = new Set(['lamp', 'studioBooks', 'credentials', 'certificates']);
const contactField = '#contact form :is(input:not([type="hidden"]), textarea, select, #contact-inquiry-type):not(:disabled)';
const COOLDOWN_MS = 15_000;

function scrollToDestination(href, moveFocus, progress, onArrival) {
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
    window.__lenis.scrollTo(top, { immediate: reduced, onComplete: () => onArrival?.(target) });
  } else {
    window.scrollTo({ top, behavior: reduced || onArrival ? 'instant' : 'smooth' });
    onArrival?.(target);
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
  const [studioZone, setStudioZone] = useState(null);
  const [actorHovered, setActorHovered] = useState(false);
  const [actorFocused, setActorFocused] = useState(false);
  const [hasUserGesture, setHasUserGesture] = useState(() => Boolean(navigator.userActivation?.hasBeenActive));
  const [mascot, setMascot] = useState('waiting');
  const [introStage, setIntroStage] = useState('waiting');
  const [reaction, setReaction] = useState(null);
  const [contactEditing, setContactEditing] = useState(null);
  const [contactCheer, setContactCheer] = useState(null);
  const [contactSent, setContactSent] = useState(false);
  const contactInteraction = useRef({ hasInteracted: false, lastInteractionTime: 0 });
  const { enabled: voiceEnabled, setVoiceEnabled, playing, isSpeaking, speak, stop: stopSpeaking, readViseme } = useMinuteVoice();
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
  const tourArrivalTimer = useRef(null);
  const [tourCue, setTourCue] = useState(null);
  const tourActive = tourIndex >= 0;
  const stop = tourStops[tourIndex];
  const arrivedAtStop = tourActive && tourCue?.stop === stop;
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const teamSign = useClanForgeSign(path === '/work/clanforge' && !isLoading && mascot !== 'stopped' && mascot !== 'leaving');
  const caseProp = path === OTAKU_CIRCLE_CASE_STUDY ? 'popcorn' : path === '/work/mcdelivery' ? 'delivery' : undefined;
  const studioControlsOpen = ['monitor', 'bookshelf', 'vinyl'].includes(studioZone);
  const heroLanding = path === '/' && !location.hash;
  const guideActive = mascot === 'entering' || mascot === 'active';
  const followsContact = path === '/' && (guideActive || mascot === 'waiting') && !isLoading && !isOpen && !studioControlsOpen;
  const editing = followsContact ? contactEditing : null;
  const inIntro = !editing && heroLanding && introStage !== 'waiting' && introStage !== 'done';
  const introNote = inIntro ? introNotes[introStage] : null;
  const actorVisible = inIntro || guideActive || mascot === 'leaving' || Boolean(editing || teamSign && !isOpen);
  const changeTopic = useCallback(() => {
    clearTimeout(reactionTimer.current);
    clearTimeout(timer.current);
    setReaction(null);
    setPose('idle');
    return stopSpeaking();
  }, [stopSpeaking]);
  const activation = reaction === activationNote ? activationNote : null;
  const cue = useMinuteNarration({
    path,
    hash: location.hash,
    quiet: !guideActive || isOpen || isLoading || tourActive || Boolean(editing || activation),
    onChange: changeTopic,
    isSpeaking,
    holdSection: Boolean(studioZone) || reaction?.id === 'bow',
    contactSent,
  });
  const note = editing
    ? null
    : activation || (!isOpen ? introNote || (guideActive ? reaction || cue : null) : null);
  const cheer = editing?.celebration && contactCheer?.request === editing.celebration ? contactCheer : null;
  const dialogue = tourActive ? (arrivedAtStop ? tourCue.dialogue : null) : cheer || note;
  const introDialogue = dialogue === introNote ? introNote : null;
  const sayingHurry = playing === interruption.clip;
  const caption = sayingHurry ? interruption.text : note?.text;
  const animateMouth = Boolean(dialogue && (playing === dialogue.id || sayingHurry));
  const canSpeak = hasUserGesture || Boolean(navigator.userActivation?.hasBeenActive);
  const floatingIdle = mascot === 'active' && !dialogue && !playing && !tourActive && !inIntro
    && !isLoading && !isOpen && !editing && !studioControlsOpen && !teamSign;
  const celebrateContact = useCallback((request) => {
    setContactCheer({ request, id: 'contactCheer', text: lines.contactCheer });
  }, []);

  useMascotFlight(actor, {
    visible: actorVisible,
    introStage: inIntro ? introStage : null,
    setIntroStage,
    launcher,
    paused: !editing && (studioControlsOpen || (!tourActive && (isOpen || actorHovered || actorFocused))),
    roaming: floatingIdle,
    cue: tourActive ? (arrivedAtStop ? tourCue : null) : editing || reaction ? null : cue,
    activating: Boolean(activation),
    noteText: caption,
    editing,
    onCelebrate: celebrateContact,
  });

  useEffect(() => {
    if (!voiceEnabled) return;
    preloadMinuteClip(interruption.clip);
    if (path === '/') preloadMinuteClip('contactCheer');
  }, [path, voiceEnabled]);

  useEffect(() => {
    function markContactSent() {
      setContactSent(true);
      setContactEditing(null);
    }
    window.addEventListener('portfolio-contact-sent', markContactSent);
    return () => window.removeEventListener('portfolio-contact-sent', markContactSent);
  }, []);

  useEffect(() => {
    if (!followsContact) return;
    const form = document.querySelector('#contact form');
    let blurFrame;
    let pointerInForm = false;

    function trackPointer(event) {
      pointerInForm = Boolean(form?.contains(event.target));
      if (!pointerInForm) clearEditing();
    }

    function trackField(event) {
      const field = event.target instanceof Element ? event.target.closest(contactField) : null;
      if (!field) return;
      cancelAnimationFrame(blurFrame);
      const now = performance.now();
      const interaction = contactInteraction.current;
      const celebrate = !interaction.hasInteracted || now - interaction.lastInteractionTime >= COOLDOWN_MS;
      const celebration = celebrate ? {} : null;
      interaction.hasInteracted = true;
      interaction.lastInteractionTime = now;
      setIntroStage('done');
      setContactEditing((current) => current?.field === field && !celebrate
        ? current
        : { field, celebration: celebration ?? current?.celebration });
    }

    function leaveForm(event) {
      if (!(event.target instanceof Element) || !event.target.matches(contactField)) return;
      if (event.relatedTarget && form?.contains(event.relatedTarget)) return;
      if (!event.relatedTarget && pointerInForm) return;
      // Focus can pass through the document briefly during a touch or dropdown interaction.
      blurFrame = requestAnimationFrame(() => {
        if (!form?.contains(document.activeElement)) clearEditing();
      });
    }

    function clearEditing() {
      setContactEditing(null);
    }

    document.addEventListener('click', trackField);
    document.addEventListener('pointerdown', trackPointer);
    document.addEventListener('focusin', trackField);
    document.addEventListener('focusout', leaveForm);
    return () => {
      cancelAnimationFrame(blurFrame);
      document.removeEventListener('click', trackField);
      document.removeEventListener('pointerdown', trackPointer);
      document.removeEventListener('focusin', trackField);
      document.removeEventListener('focusout', leaveForm);
      clearEditing();
    };
  }, [followsContact]);

  useEffect(() => {
    if (!isOpen) return;
    if (tourActive) tourTitle.current?.focus({ preventScroll: true });
    else guideTitle.current?.focus({ preventScroll: true });
  }, [isOpen, tourActive, tourIndex]);

  useEffect(() => {
    if (isOpen && !tourActive && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, isOpen, tourActive]);

  useEffect(() => {
    const current = pendingScroll.current;
    if (!current || location.pathname + location.hash !== current.href) return;
    pendingScroll.current = null;
    scrollToDestination(current.href, current.moveFocus, current.progress, current.onArrival);
  }, [location]);

  useEffect(() => {
    return () => {
      clearTimeout(timer.current);
      clearTimeout(reactionTimer.current);
      clearTimeout(tourArrivalTimer.current);
    };
  }, []);

  useEffect(() => {
    const step = introSequence[introStage];
    if (!heroLanding || guideActive || isLoading || studioControlsOpen || !step) return;
    function advance() {
      setIntroStage((current) => {
        if (current !== introStage) return current;
        return current === 'waiting' && window.scrollY > 72 ? 'done' : step.next;
      });
    }
    if (!introDialogue || !voiceEnabled) {
      const timeout = setTimeout(advance, step.delay);
      return () => clearTimeout(timeout);
    }

    const captionUntil = performance.now() + step.delay;
    let timeout;
    function showCaption() {
      clearTimeout(timeout);
      timeout = setTimeout(advance, Math.max(200, captionUntil - performance.now()));
    }
    function removeGestureRetry() {
      for (const event of introGestureEvents) document.removeEventListener(event, retryOnGesture, true);
    }
    function onComplete(result) {
      if (result === 'blocked') {
        for (const event of introGestureEvents) document.addEventListener(event, retryOnGesture, true);
      }
      showCaption();
    }
    function narrate() {
      clearTimeout(timeout);
      removeGestureRetry();
      if (document.hidden || document.querySelector('[aria-modal="true"]')) showCaption();
      else speak(introDialogue.text, introDialogue.id, introDialogue.id, undefined, onComplete);
    }
    function retryOnGesture(event) {
      if (!event.isTrusted) return;
      setHasUserGesture(true);
      narrate();
    }
    function onVisibility() {
      if (document.hidden) showCaption();
    }
    document.addEventListener('visibilitychange', onVisibility);
    timeout = setTimeout(narrate, introStage === 'greeting' ? projectionDuration.enter - 80 : 180);
    return () => {
      clearTimeout(timeout);
      removeGestureRetry();
      document.removeEventListener('visibilitychange', onVisibility);
      stopSpeaking();
    };
  }, [guideActive, heroLanding, introDialogue, introStage, isLoading, speak, stopSpeaking, studioControlsOpen, voiceEnabled]);

  useEffect(() => {
    const transition = mascotTransitions[mascot];
    if (!transition) return;
    const timeout = setTimeout(() => setMascot(transition.next), transition.delay);
    return () => clearTimeout(timeout);
  }, [mascot]);

  useEffect(() => {
    if (hasUserGesture) return;
    const unlock = () => setHasUserGesture(true);
    document.addEventListener('pointerup', unlock, { once: true, capture: true });
    document.addEventListener('keydown', unlock, { once: true, capture: true });
    return () => {
      document.removeEventListener('pointerup', unlock, true);
      document.removeEventListener('keydown', unlock, true);
    };
  }, [hasUserGesture]);

  useEffect(() => {
    if (!dialogue || introDialogue || isLoading || !voiceEnabled || !canSpeak) return;
    if (dialogue === cheer) {
      if (document.hidden || document.querySelector('[aria-modal="true"]')) return;
      playSoundEffect('celebrate');
      speak(cheer.text, cheer.id, cheer.id);
      return () => { stopSpeaking(); };
    }
    let startSpeech;
    function narrate() {
      if (document.hidden || document.querySelector('[aria-modal="true"]')) return;
      if (!dialogue.interrupted && dialogue.kind === 'detail' && anchoredDetails.has(dialogue.id) && actor.current?.dataset.pose === 'fly') {
        startSpeech = setTimeout(narrate, 120);
        return;
      }
      const clip = dialogue.kind ? dialogue.clip : dialogue.id;
      speak(dialogue.text, clip, dialogue.id, dialogue.interrupted ? interruption : undefined);
    }
    const delay = dialogue === activationNote ? projectionDuration.enter - 80 : dialogue.kind ? 0 : 180;
    if (delay) startSpeech = setTimeout(narrate, delay);
    else narrate();
    return () => {
      clearTimeout(startSpeech);
      stopSpeaking();
    };
  }, [canSpeak, dialogue, cheer, introDialogue, isLoading, speak, stopSpeaking, voiceEnabled]);

  useEffect(() => {
    const openMonitor = () => setStudioZone('monitor');
    const openStudioControls = (event) => setStudioZone(event.detail);
    const closeStudioControls = () => setStudioZone(null);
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

  const startMascot = useCallback(() => {
    clearTimeout(reactionTimer.current);
    stopSpeaking();
    setIntroStage('done');
    setMascot('entering');
    setReaction(activationNote);
    reactionTimer.current = setTimeout(() => setReaction(null), projectionDuration.enter + 7000);
  }, [stopSpeaking]);

  useEffect(() => {
    function openChat(event) {
      launcher.current = event.detail;
      setHasOpened(true);
      setOpen(true);
      setIntroStage('done');
      if (mascot === 'waiting') startMascot();
      else if (!activation) {
        setReaction(null);
        stopSpeaking();
      }
    }
    window.addEventListener('portfolio-minute-open', openChat);
    return () => window.removeEventListener('portfolio-minute-open', openChat);
  }, [activation, mascot, startMascot, stopSpeaking]);

  function toggleMascot() {
    if (guideActive) {
      changeTopic();
      setActorHovered(false);
      setActorFocused(false);
      setMascot('leaving');
    } else {
      startMascot();
    }
  }

  function react(nextPose, duration = 1250) {
    clearTimeout(timer.current);
    setPose(nextPose);
    timer.current = setTimeout(() => setPose('idle'), duration);
  }

  function reactToTap(event) {
    const now = event.timeStamp;
    const count = now - taps.current.last < 1500 ? taps.current.count + 1 : 1;
    taps.current = { count, last: now };
    const id = count === 1 ? 'ouch' : count < 4 ? 'ticklish' : 'grumpy';
    react(id === 'ouch' ? 'grumpy' : id, 1800);
    setReaction({ id, text: lines[id] });
    clearTimeout(reactionTimer.current);
    reactionTimer.current = setTimeout(() => setReaction(null), 2800);
  }

  function close(restoreFocus = true) {
    clearTimeout(timer.current);
    if (!activation) stopSpeaking();
    setOpen(false);
    leaveTour();
    setListening(false);
    setPose('idle');
    if (restoreFocus) requestAnimationFrame(() => launcher.current?.focus({ preventScroll: true }));
  }

  function goTo(href, moveFocus = false, progress, onArrival) {
    if (!href.includes('#')) {
      navigate(href);
      if (moveFocus) requestAnimationFrame(() => document.getElementById('main-content')?.focus({ preventScroll: true }));
      return;
    }
    if (location.pathname + location.hash === href) {
      scrollToDestination(href, moveFocus, progress, onArrival);
      return;
    }
    pendingScroll.current = { href, moveFocus, progress, onArrival };
    navigate(href, onArrival ? { state: { fromTour: true } } : undefined);
  }

  function followLink(event, action) {
    if (action.external || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    close(false);
    goTo(action.href, true);
  }

  function visitStop(index) {
    clearTimeout(tourArrivalTimer.current);
    const interrupted = changeTopic();
    setIntroStage('done');
    if (!guideActive) setMascot('entering');
    setTourCue(null);
    setTourIndex(index);
    const next = tourStops[index];
    const { href } = next.destination;
    function arrive(target) {
      if (tourArrivalTimer.current !== timeout || !target?.isConnected) return;
      clearTimeout(timeout);
      tourArrivalTimer.current = null;
      const heading = target.matches('h1,h2,h3') ? target : target.querySelector('h1,h2,h3');
      setTourCue({
        stop: next, dialogue: interrupted ? { ...next, interrupted } : next, id: 'tour', kind: 'section',
        target: next.progress === undefined && heading ? heading : target,
        side: index % 2 ? 'right' : 'left',
      });
    }
    const timeout = setTimeout(() => arrive(document.getElementById(href.split('#')[1])), 1600);
    tourArrivalTimer.current = timeout;
    goTo(href, false, next.progress, arrive);
  }

  function leaveTour() {
    if (!tourActive) return;
    clearTimeout(tourArrivalTimer.current);
    tourArrivalTimer.current = null;
    setTourCue(null);
    setTourIndex(-1);
  }

  function exitTour() {
    stopSpeaking();
    leaveTour();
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
    const message = { ...answer, question: submitted, id: nextMessageId.current++ };
    setMessages((previous) => [...previous, message]);
    setQuestion('');
    react(answer.pose || 'talk');
  }

  function handleKeyDown(event) {
    if (!isOpen || event.key !== 'Escape') return;
    event.stopPropagation();
    if (tourActive) exitTour();
    else close();
  }

  const workQuestion = location.pathname === OTAKU_CIRCLE_CASE_STUDY ? 'What is OtakuCircle?' : 'Show me his works';
  const storyPose = note?.kind === 'detail' ? 'present' : 'speaking';
  const currentPose = editing ? 'idle' : introNote?.pose || (mascot === 'entering' ? 'wave' : pose !== 'idle' ? pose
    : listening ? 'listen' : playing !== null || note?.kind === 'section' ? storyPose
      : actorHovered && !floatingIdle && !isOpen ? 'peek' : note?.kind === 'detail' ? 'point' : 'idle');
  const projection = mascot === 'entering' || inIntro && introStage === 'greeting' ? 'enter'
    : mascot === 'leaving' || inIntro && introStage === 'leaving' ? 'exit' : undefined;

  return (
    <div className="clock-guide" data-guide-active={guideActive || undefined} data-studio-controls-open={studioControlsOpen || undefined} hidden={isLoading} onKeyDown={handleKeyDown}>
      <div
        id="clock-guide-actor"
        className="clock-guide-actor minute-appearance"
        ref={actor}
        hidden={!actorVisible}
        data-intro-stage={inIntro ? introStage : undefined}
        data-projection={projection}
        data-contact-editing={editing ? '' : undefined}
        data-idle-floating={floatingIdle || undefined}
        style={projection ? { '--minute-projection-time': `${projectionDuration[projection]}ms` } : undefined}
      >
        {actorVisible && (
          <>
            <button
              className="clock-guide-launcher"
              type="button"
              disabled={!guideActive || Boolean(editing)}
              aria-label={`Play with ${mascotName}`}
              onPointerEnter={(event) => { if (event.pointerType === 'mouse') setActorHovered(true); }}
              onPointerLeave={() => setActorHovered(false)}
              onFocus={(event) => setActorFocused(event.currentTarget.matches(':focus-visible'))}
              onBlur={() => setActorFocused(false)}
              onClick={reactToTap}
            >
              <span className="clock-guide-float">
                <span className="clock-guide-model">
                  <span className="minute-pirouette">
                    <span className="minute-pirouette-turn">
                      <span className="minute-clock-case" aria-hidden="true">
                        <span /><span /><span /><span /><span /><span />
                      </span>
                      <ClockActorPortrait pose={teamSign && !animateMouth ? 'present' : currentPose} animate={animateMouth}
                        readViseme={readViseme} watchCursor={floatingIdle} prop={caseProp} sign={teamSign || undefined} />
                    </span>
                  </span>
                </span>
              </span>
            </button>
            <span className="minute-appearance-effects" aria-hidden="true"><span /></span>
          </>
        )}
        {note && (
          <div role="status" className="clock-guide-note" data-compact={caption.length <= 34 || undefined} key={note.id}>
            {caption}
          </div>
        )}
      </div>
      {note?.kind === 'detail' && !anchoredDetails.has(note.id) && !note.target?.matches('[data-minute-avoid]') && (
        <div className="clock-guide-transit" data-compact={caption.length <= 34 || undefined} aria-hidden="true" key={note.id}>
          {caption}
        </div>
      )}
      <div className="clock-guide-dock">
        {isOpen && tourActive && (
          <section className="clock-guide-tour" role="region" aria-labelledby="clock-guide-tour-title">
            <div className="clock-guide-tour-top">
              <ClockPortrait />
              <div>
                <h2 id="clock-guide-tour-title" tabIndex={-1} ref={tourTitle}>{stop.title}</h2>
                <span className="clock-guide-step">Stop {tourIndex + 1} of {tourStops.length}</span>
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
              <h2 id="clock-guide-title" ref={guideTitle} tabIndex={-1}>{mascotName}</h2>
              <div className="clock-guide-header-actions">
                <button type="button" onClick={() => visitStop(0)} className="clock-guide-tour-button">Start tour</button>
                <button type="button" onClick={() => setVoiceEnabled(!voiceEnabled)} className="clock-guide-tour-button" aria-pressed={voiceEnabled}>
                  {voiceEnabled ? 'Voice on' : 'Voice off'}
                </button>
                <button className="clock-guide-mascot-toggle" type="button" aria-controls="clock-guide-actor" onClick={toggleMascot}>
                  {guideActive ? 'Stop mascot' : 'Start mascot'}
                </button>
              </div>
              <button className="clock-guide-close" type="button" aria-label="Close chat" onClick={() => close()}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
            <div className="clock-guide-log" ref={log} role="log" aria-label={`Conversation with ${mascotName}`} data-lenis-prevent tabIndex={0}>
              {messages.map((item) => (
                <div key={item.id} className="clock-guide-exchange">
                  {item.question && <p className="clock-guide-question"><span className="sr-only">You said </span>{item.question}</p>}
                  <p className="clock-guide-reply"><span className="sr-only">{mascotName} said </span>{item.text}</p>
                  {item.actions?.length > 0 && (
                    <div className="clock-guide-reply-actions">
                      {item.actions.map((action) => (
                        <a key={action.href} href={action.href} onClick={(event) => followLink(event, action)}
                          target={action.external ? '_blank' : undefined} rel={action.external ? 'noreferrer' : undefined}>
                          {action.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="clock-guide-entry">
              {messages.length === 1 && (
                <div className="clock-guide-suggestions">
                  {[workQuestion, 'Resume', 'Contact'].map((text) => (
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
