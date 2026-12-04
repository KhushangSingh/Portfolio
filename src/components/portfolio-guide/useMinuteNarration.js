import { useEffect, useRef, useState } from 'react';
import { lines, sectionLines } from './minuteNarration';

const detailSelector = '[data-minute-detail]';
const modalSelector = '[aria-modal="true"]';
const cueLifetime = 10_000;
const hoverDelay = 145;
const sectionDelay = 220;

function detailAt(target) {
  return target instanceof Element ? target.closest(detailSelector) : null;
}

function findSection(path) {
  const focusY = window.innerHeight * 0.43;
  return sectionLines[path]?.map(([selector, id]) => {
    const target = document.querySelector(selector);
    if (!target) return null;
    const { top, bottom, height } = target.getBoundingClientRect();
    const distance = Math.max(top - focusY, focusY - bottom, 0);
    if (!height || distance > window.innerHeight * 0.22) return null;
    return { id, target, distance };
  }).filter(Boolean).sort((a, b) => a.distance - b.distance)[0];
}

export function useMinuteNarration(path, quiet, onChange, holdSection, contactSent) {
  const [cue, setCue] = useState(null);
  const lastCue = useRef(null);
  const sectionHistory = useRef(new Map());

  useEffect(() => {
    if (!cue) return;
    const dismiss = setTimeout(() => setCue(null), cueLifetime);
    return () => clearTimeout(dismiss);
  }, [cue]);

  useEffect(() => {
    if (quiet) return;
    let detailTimer;
    let sectionTimer;
    let hoverTarget;
    let currentSection;

    function announce(id, target, kind) {
      if (!id || !lines[id] || (id === 'contact' && contactSent) || document.hidden || document.querySelector(modalSelector)) return;
      const now = performance.now();
      const previous = lastCue.current;
      if (previous?.id === id && previous.path === path && now - previous.started < cueLifetime) return;
      if (kind === 'section') {
        if (now - (sectionHistory.current.get(id) ?? -Infinity) < 18_000) return;
        sectionHistory.current.set(id, now);
      }

      // Stop the old voice in the input handler before React paints the new topic.
      const wasSpeaking = onChange();
      const stillReading = previous?.path === path
        && now - previous.started < Math.max(1800, previous.text.length * 55);
      const interrupted = kind === 'detail' && (wasSpeaking || stillReading);
      const next = { id, text: lines[id], target, path, kind, interrupted, started: now };
      lastCue.current = next;
      setCue(next);
    }

    function scanSection() {
      if (hoverTarget || holdSection) return;
      const area = findSection(path);
      if (area?.target === currentSection) return;
      currentSection = area?.target;
      if (area?.id) {
        const heading = area.target.querySelector('h1,h2,h3');
        announce(area.id, heading || area.target, 'section');
      } else {
        setCue((previous) => previous?.kind === 'section' ? null : previous);
      }
    }

    function settle() {
      clearTimeout(sectionTimer);
      sectionTimer = setTimeout(scanSection, sectionDelay);
    }

    function enter(target, delay) {
      if (!target || target === hoverTarget) return;
      hoverTarget = target;
      clearTimeout(detailTimer);
      clearTimeout(sectionTimer);
      detailTimer = setTimeout(() => announce(target.dataset.minuteDetail, target, 'detail'), delay);
    }

    function leave(target, related) {
      if (target !== hoverTarget || target?.contains(related)) return;
      hoverTarget = null;
      clearTimeout(detailTimer);
      settle();
    }

    function pointerOver(event) {
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') enter(detailAt(event.target), hoverDelay);
    }

    function pointerOut(event) {
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') leave(detailAt(event.target), event.relatedTarget);
    }

    function focusIn(event) {
      if (event.target.matches(':focus-visible')) enter(detailAt(event.target), 100);
    }

    function focusOut(event) {
      leave(detailAt(event.target), event.relatedTarget);
    }

    function selectDetail(event) {
      const target = detailAt(event.target);
      if (!target) return;
      // The pull rope handles touch directly and can consume the later click.
      if (event.type === 'pointerdown' && (event.pointerType !== 'touch' || target.dataset.minuteDetail !== 'lamp')) return;
      clearTimeout(detailTimer);
      clearTimeout(sectionTimer);
      announce(target.dataset.minuteDetail, target, 'detail');
    }

    const main = document.getElementById('main-content');
    const observer = new MutationObserver(settle);
    if (path !== '/' && main) observer.observe(main, { childList: true, subtree: true });
    window.addEventListener('scroll', settle, { passive: true });
    window.addEventListener('resize', settle);
    document.addEventListener('pointerover', pointerOver);
    document.addEventListener('pointerout', pointerOut);
    document.addEventListener('focusin', focusIn);
    document.addEventListener('focusout', focusOut);
    document.addEventListener('pointerdown', selectDetail, true);
    document.addEventListener('click', selectDetail, true);
    settle();

    return () => {
      clearTimeout(detailTimer);
      clearTimeout(sectionTimer);
      observer.disconnect();
      window.removeEventListener('scroll', settle);
      window.removeEventListener('resize', settle);
      document.removeEventListener('pointerover', pointerOver);
      document.removeEventListener('pointerout', pointerOut);
      document.removeEventListener('focusin', focusIn);
      document.removeEventListener('focusout', focusOut);
      document.removeEventListener('pointerdown', selectDetail, true);
      document.removeEventListener('click', selectDetail, true);
    };
  }, [path, quiet, onChange, holdSection, contactSent]);

  return quiet || cue?.path !== path || (cue.id === 'contact' && contactSent) ? null : cue;
}
