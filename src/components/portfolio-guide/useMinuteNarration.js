import { useEffect, useRef, useState } from 'react';
import { lines, sectionLines } from './minuteNarration';

const detailSelector = '[data-minute-detail]';
const modalSelector = '[aria-modal="true"]';
const cueLifetime = 10_000;
const hoverDelay = 145;
const sectionThreshold = .4;
const sectionExitThreshold = .35;
const sectionCooldown = 60_000;

function detailAt(target) {
  return target instanceof Element ? target.closest(detailSelector) : null;
}

export function useMinuteNarration(path, quiet, onChange, holdSection, contactSent) {
  const [cue, setCue] = useState(null);
  const lastCue = useRef(null);
  const sectionHistory = useRef(new Map());
  const detailHistory = useRef(new Map());

  useEffect(() => {
    if (!cue) return;
    const dismiss = setTimeout(() => setCue(null), cueLifetime);
    return () => clearTimeout(dismiss);
  }, [cue]);

  useEffect(() => {
    if (quiet) return;
    const viewport = window.visualViewport;
    let detailTimer;
    let sectionFrame = null;
    let hoverTarget;
    let visibleSections = new Set();

    function canAnnounceSection(id, now) {
      return id && !(id === 'contact' && contactSent)
        && now - (sectionHistory.current.get(`${path}:${id}`) ?? -Infinity) >= sectionCooldown;
    }

    function announce(id, target, kind) {
      if (!id || !lines[id] || (id === 'contact' && contactSent) || document.hidden || document.querySelector(modalSelector)) return;
      const now = performance.now();
      const previous = lastCue.current;
      if (previous?.id === id && previous.path === path && now - previous.started < cueLifetime) return;
      const key = `${path}:${id}`;
      if (kind === 'section') {
        if (!canAnnounceSection(id, now)) return;
        sectionHistory.current.set(key, now);
      } else {
        if (now - (detailHistory.current.get(key) ?? -Infinity) < cueLifetime) return;
        detailHistory.current.set(key, now);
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
      sectionFrame = null;
      if (holdSection || document.hidden || document.querySelector(modalSelector)) return;
      const height = viewport?.height ?? window.innerHeight;
      const top = viewport?.offsetTop ?? 0;
      const now = performance.now();
      const visible = new Set();
      let next;
      for (const [selector, id] of sectionLines[path] ?? []) {
        const target = document.querySelector(selector);
        if (!target || !id) continue;
        const bounds = target.getBoundingClientRect();
        if (!bounds.height) continue;
        const visibleHeight = Math.min(bounds.bottom, top + height) - Math.max(bounds.top, top);
        // For sections taller than the screen, measure the share of the viewport they occupy.
        const ratio = visibleHeight / Math.min(bounds.height, height);
        const wasVisible = visibleSections.has(target);
        if (ratio >= sectionThreshold || (wasVisible && ratio >= sectionExitThreshold)) visible.add(target);
        if (wasVisible || ratio < sectionThreshold || !canAnnounceSection(id, now)) continue;
        if (!next || visibleHeight > next.visibleHeight) next = { target, id, visibleHeight };
      }
      visibleSections = visible;
      if (next) {
        const heading = next.target.querySelector('h1,h2,h3');
        announce(next.id, heading || next.target, 'section');
      }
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
      document.removeEventListener('focusin', focusIn);
      document.removeEventListener('focusout', focusOut);
      document.removeEventListener('pointerdown', selectDetail, true);
      document.removeEventListener('click', selectDetail, true);
    };
  }, [path, quiet, onChange, holdSection, contactSent]);

  return quiet || cue?.path !== path || (cue.id === 'contact' && contactSent) ? null : cue;
}
