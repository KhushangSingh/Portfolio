import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { lines, sectionLines } from './minuteNarration';

const detailSelector = '[data-minute-detail]';
const sectionSelector = '[data-minute-section]';
const modalSelector = '[aria-modal="true"]';
const cueLifetime = 10_000;
const hoverDelay = 145;
const sectionThreshold = .4;
const sectionExitThreshold = .35;
const sectionCooldown = 60_000;

function detailAt(target) {
  return target instanceof Element ? target.closest(detailSelector) : null;
}

export function useMinuteNarration({ path, hash, quiet, onChange, isSpeaking, holdSection, contactSent }) {
  const route = path + hash;
  const [cue, setCue] = useState(null);
  const lastCue = useRef(null);
  const previousRoute = useRef(route);
  const interruptedAt = useRef(-Infinity);
  const sectionHistory = useRef(new Map());
  const detailHistory = useRef(new Map());

  useLayoutEffect(() => {
    if (previousRoute.current === route) return;
    previousRoute.current = route;
    // Record the interruption before the previous cue's audio cleanup runs.
    if (onChange()) interruptedAt.current = performance.now();
  }, [route, onChange]);

  useEffect(() => {
    if (!cue) return;
    const lifetime = Math.max(cueLifetime, cue.text.length * 80 + (cue.interrupted ? 2000 : 0));
    const dismiss = setTimeout(() => setCue(null), lifetime);
    return () => clearTimeout(dismiss);
  }, [cue]);

  useEffect(() => {
    if (quiet) return;
    const viewport = window.visualViewport;
    let detailTimer;
    let sectionFrame = null;
    let hoverTarget;
    let visibleSection;

    function announce(id, target, kind, text = lines[id], clip = lines[id] ? id : undefined) {
      if (!id || !text || (id === 'contact' && contactSent) || document.hidden || document.querySelector(modalSelector)) return;
      const now = performance.now();
      const previous = lastCue.current;
      if (previous?.id === id && previous.route === route && now - previous.started < cueLifetime) return;
      const key = path + ':' + id;
      const waitingForDestination = now - interruptedAt.current < cueLifetime;
      const history = kind === 'section' ? sectionHistory.current : detailHistory.current;
      const cooldown = kind === 'section' ? sectionCooldown : cueLifetime;
      if (!waitingForDestination && !isSpeaking() && now - (history.get(key) ?? -Infinity) < cooldown) return;
      history.set(key, now);

      const wasSpeaking = onChange();
      interruptedAt.current = -Infinity;
      const next = { id, text, clip, target, route, kind, interrupted: wasSpeaking || waitingForDestination, started: now };
      lastCue.current = next;
      setCue(next);
    }

    function scanSection() {
      sectionFrame = null;
      if (holdSection || document.hidden || document.querySelector(modalSelector)) return;
      const height = viewport?.height ?? window.innerHeight;
      const top = viewport?.offsetTop ?? 0;
      const anchor = !visibleSection && hash ? document.getElementById(hash.slice(1)) : null;
      const candidates = (sectionLines[path] ?? []).map(([selector, id]) => ({ target: document.querySelector(selector), id }));
      for (const target of document.querySelectorAll(sectionSelector)) {
        const clip = target.dataset.minuteClip;
        candidates.push({ target, id: clip || target.id, text: lines[clip] || target.dataset.minuteSection, clip });
      }
      let next;
      for (const { target, id, text, clip } of candidates) {
        if (!target || !id || (id === 'contact' && contactSent)) continue;
        const bounds = target.getBoundingClientRect();
        if (!bounds.height) continue;
        const visibleHeight = Math.min(bounds.bottom, top + height) - Math.max(bounds.top, top);
        // For a long section, measure the share of the viewport it occupies.
        const ratio = visibleHeight / Math.min(bounds.height, height);
        const threshold = visibleSection === target ? sectionExitThreshold : sectionThreshold;
        if (ratio < threshold) continue;
        const candidate = { target, id, text, clip, visibleHeight };
        if (anchor && target.contains(anchor)) {
          next = candidate;
          break;
        }
        if (!next || visibleHeight > next.visibleHeight) next = candidate;
      }
      if (!next || next.target === visibleSection) return;
      visibleSection = next.target;
      const heading = next.target.querySelector('h1,h2,h3');
      announce(next.id, heading || next.target, 'section', next.text, next.clip);
    }

    function scheduleSectionScan() {
      if (sectionFrame === null) sectionFrame = requestAnimationFrame(scanSection);
    }

    function enter(target, delay) {
      if (!target || target === hoverTarget) return;
      hoverTarget = target;
      clearTimeout(detailTimer);
      detailTimer = setTimeout(() => announce(target.dataset.minuteDetail, target, 'detail'), delay);
    }

    function leave(target, related) {
      if (target !== hoverTarget || target?.contains(related)) return;
      hoverTarget = null;
      clearTimeout(detailTimer);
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
      // A route change will announce the destination after it renders.
      if (event.type === 'click') {
        const link = target.closest('a[href]');
        if (target.hasAttribute('data-minute-nav') || (link?.origin === window.location.origin
          && link.target !== '_blank' && link.pathname + link.hash !== window.location.pathname + window.location.hash)) return;
      }
      announce(target.dataset.minuteDetail, target, 'detail');
    }

    const main = document.getElementById('main-content');
    const observer = new MutationObserver(scheduleSectionScan);
    if (path !== '/' && main) observer.observe(main, { childList: true, subtree: true });
    window.addEventListener('scroll', scheduleSectionScan, { passive: true });
    window.addEventListener('resize', scheduleSectionScan);
    viewport?.addEventListener('scroll', scheduleSectionScan, { passive: true });
    viewport?.addEventListener('resize', scheduleSectionScan);
    document.addEventListener('visibilitychange', scheduleSectionScan);
    document.addEventListener('pointerover', pointerOver, true);
    document.addEventListener('pointerout', pointerOut, true);
    document.addEventListener('focusin', focusIn);
    document.addEventListener('focusout', focusOut);
    document.addEventListener('pointerdown', selectDetail, true);
    document.addEventListener('click', selectDetail, true);
    scheduleSectionScan();

    return () => {
      clearTimeout(detailTimer);
      cancelAnimationFrame(sectionFrame);
      observer.disconnect();
      window.removeEventListener('scroll', scheduleSectionScan);
      window.removeEventListener('resize', scheduleSectionScan);
      viewport?.removeEventListener('scroll', scheduleSectionScan);
      viewport?.removeEventListener('resize', scheduleSectionScan);
      document.removeEventListener('visibilitychange', scheduleSectionScan);
      document.removeEventListener('pointerover', pointerOver, true);
      document.removeEventListener('pointerout', pointerOut, true);
      document.removeEventListener('focusin', focusIn, true);
      document.removeEventListener('focusout', focusOut, true);
      document.removeEventListener('pointerdown', selectDetail, true);
      document.removeEventListener('click', selectDetail, true);
    };
  }, [path, hash, route, quiet, onChange, isSpeaking, holdSection, contactSent]);

  return quiet || cue?.route !== route || (cue.id === 'contact' && contactSent) ? null : cue;
}
