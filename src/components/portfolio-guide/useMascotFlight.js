import { useLayoutEffect, useRef } from 'react';

const interactive = 'a[href],button,input,textarea,select,[role="button"],iframe,[data-minute-avoid]';
const heroTitleSelector = '[data-clock-perch]';
const localNotes = {
  activation: ['left', 'right', 'below', 'above'],
  process: ['above', 'right', 'left', 'below'],
  credentials: ['above', 'left', 'below', 'right'],
  certificates: ['left', 'right', 'above', 'below'],
  studioBooks: ['left', 'below', 'above', 'right'],
  contact: ['right', 'left', 'below', 'above'],
};

const clamp = (value, low, high) => Math.max(low, Math.min(value, high));
const noteGap = 12;

function visibleArea(actor) {
  const viewport = window.visualViewport;
  const left = viewport?.offsetLeft ?? 0;
  const top = viewport?.offsetTop ?? 0;
  const width = viewport?.width ?? document.documentElement.clientWidth;
  const height = viewport?.height ?? window.innerHeight;
  const size = actor.offsetWidth;
  const minX = left + 12;
  const minY = top + Math.min(74, height * 0.17);
  return {
    left, top, minX, minY, size, center: left + width / 2, right: left + width, bottom: top + height,
    maxX: Math.max(minX, left + width - size - 12),
    maxY: Math.max(minY, top + height - size - 12),
  };
}

function within(point, area) {
  return { x: clamp(point.x, area.minX, area.maxX), y: clamp(point.y, area.minY, area.maxY) };
}

function heroCorner(area) {
  const hero = document.getElementById('hero-page')?.getBoundingClientRect();
  const bottom = hero && hero.top < area.minY && hero.bottom > area.minY + area.size
    ? hero.bottom - area.size - 16
    : area.maxY;
  return within({ x: area.minX + 4, y: bottom }, area);
}

function findVisibleLauncher(area) {
  return Array.from(document.querySelectorAll('.minute-chat-button')).find((button) => {
    const box = button.getBoundingClientRect();
    return box.width && box.left >= area.left && box.right <= area.right
      && box.top >= area.top && box.bottom < area.bottom;
  });
}

function belowTarget(area, target, gap = 10) {
  const box = target.getBoundingClientRect();
  return within({ x: box.left + (box.width - area.size) / 2, y: box.bottom + gap }, area);
}

function measurePerch(actor) {
  const title = document.querySelector(heroTitleSelector);
  const text = title?.firstChild;
  if (text?.nodeType !== Node.TEXT_NODE) return null;
  const range = document.createRange();
  range.setStart(text, 0);
  range.setEnd(text, 1);
  const letter = range.getBoundingClientRect();
  if (!letter.width || letter.top < 95 || letter.top >= window.innerHeight - 40) return null;

  const style = getComputedStyle(title);
  const context = document.createElement('canvas').getContext('2d');
  let capTop = letter.top + letter.height * 0.17;
  if (context) {
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const glyph = context.measureText(text.textContent[0].toUpperCase());
    if (Number.isFinite(glyph.fontBoundingBoxAscent)) {
      capTop = letter.top + glyph.fontBoundingBoxAscent - glyph.actualBoundingBoxAscent;
    }
  }
  const width = actor.offsetWidth;
  return within({ x: letter.left + letter.width * 0.53 - width / 2, y: capTop - width * 0.91 }, visibleArea(actor));
}

function controlRects(area) {
  return Array.from(document.querySelectorAll(interactive))
    .filter((element) => !element.closest('.clock-guide'))
    .map((element) => element.getBoundingClientRect())
    .filter(({ width, height, bottom, top }) => width > 0 && height > 0 && bottom > area.minY && top < area.maxY + area.size);
}

function clearOfControls(point, area, obstacles) {
  const { x, y } = point;
  return !obstacles.some((rect) =>
    x + area.size - 6 > rect.left && x + 6 < rect.right
      && y + area.size - 6 > rect.top && y + 6 < rect.bottom);
}

function sectionEdge(area, target, current, side) {
  const rect = target.getBoundingClientRect();
  const isNarrow = area.maxX - area.minX < 520;
  const rightFirst = side ? side === 'right' : current.x + area.size / 2 > area.center;
  const edges = rightFirst ? [area.maxX, area.minX] : [area.minX, area.maxX];
  const y = isNarrow && !side ? area.maxY : clamp(rect.top + 38, area.minY + 34, area.maxY);
  const obstacles = controlRects(area);
  const candidates = [y, y + area.size + 22, y - area.size - 22, area.maxY]
    .flatMap((nextY) => edges.map((x) => within({ x, y: nextY }, area)));
  return candidates.find((point) => clearOfControls(point, area, obstacles)) || candidates[0];
}

function nearTarget(area, target, gap = 18) {
  if (!target?.isConnected) return null;
  const box = target.getBoundingClientRect();
  if (!box.width || box.bottom < 0 || box.top > window.innerHeight) return null;
  const midY = box.top + box.height / 2 - area.size / 2;
  const midX = box.left + box.width / 2 - area.size / 2;
  const candidates = [
    { x: box.right + gap, y: midY }, { x: box.left - area.size - gap, y: midY },
    { x: midX, y: box.top - area.size - 13 }, { x: midX, y: box.bottom + 13 },
    { x: area.minX, y: midY }, { x: area.maxX, y: midY },
    { x: area.minX, y: area.maxY }, { x: area.maxX, y: area.maxY },
  ];
  const obstacles = [...controlRects(area), box];
  return candidates.map((point) => within(point, area)).find((point) => clearOfControls(point, area, obstacles)) || within({ x: area.minX, y: midY }, area);
}

function cueAnchor(cue) {
  if (cue?.id === 'process') return document.querySelector('[data-minute-process-space]');
  if (cue?.id === 'credentials') return document.querySelector('#gym-badge-case .badge-case-chassis');
  if (cue?.id === 'certificates') return cue.target.closest('[data-minute-certificate-deck]')?.querySelector('[data-minute-detail="certificates"]');
  if (cue?.id === 'contact') return cue.target.closest('#contact');
  if (cue?.id === 'studioBooks') return cue.target;
  return null;
}

function anchoredPoint(area, id, anchor) {
  const box = anchor?.getBoundingClientRect();
  if (!box || box.bottom < area.top || box.top > area.bottom) return null;
  const centerX = box.left + (box.width - area.size) / 2;
  const centered = (y) => within({ x: centerX, y }, area);
  switch (id) {
    case 'process':
      return centered(box.height ? box.bottom - area.size - 26 : box.top - area.size / 2 - 22);
    case 'credentials':
      return within({ x: box.left - area.size * .65, y: box.top + (box.height - area.size) / 2 }, area);
    case 'certificates':
      return centered(box.top - area.size - 8);
    case 'contact':
      return centered(box.top + (area.right - area.left < 768 ? 20 : 30));
    case 'studioBooks':
      return nearTarget(area, anchor);
    default:
      return null;
  }
}

function overlap(rect, other) {
  return Math.max(0, Math.min(rect.right, other.right) - Math.max(rect.left, other.left))
    * Math.max(0, Math.min(rect.bottom, other.bottom) - Math.max(rect.top, other.top));
}

function measureNote(actor, bubble, area, point, id) {
  let bounds = bubble.getBoundingClientRect();
  if ((id === 'certificates' || id === 'contact') && point.y - bounds.height - 12 < area.minY) {
    const sideSpace = Math.max(point.x - area.minX, area.right - 12 - point.x - area.size) - 12;
    if (sideSpace >= 90 && sideSpace < bounds.width) {
      actor.style.setProperty('--minute-note-width', `${sideSpace}px`);
      bounds = bubble.getBoundingClientRect();
    }
  }
  return bounds;
}

function notePosition(area, point, width, height, target, kind, id) {
  const { x, y } = point;
  const { size } = area;
  if (kind === 'greeting') {
    const titleTop = target?.top ?? area.bottom;
    const maxTop = Math.min(titleTop - height - 8, area.bottom - height - noteGap);
    const minTop = Math.max(area.top + noteGap, Math.min(area.minY, maxTop));
    return {
      left: x + size + noteGap,
      top: clamp(y + (size - height) / 2, minTop, maxTop),
      side: 'right',
    };
  }
  if (kind === 'invite' && area.right - area.left < 520) {
    const titleBottom = document.querySelector(heroTitleSelector)?.getBoundingClientRect().bottom ?? 0;
    return {
      left: clamp(x + size - width, area.minX, area.right - width - 12),
      top: clamp(Math.max(y + size, titleBottom) + 8, area.minY, area.bottom - height - 12),
      side: 'below',
    };
  }
  const gap = noteGap;
  const preferredSide = x + size / 2 < (target ? (target.left + target.right) / 2 : area.center)
    ? 'left' : 'right';
  const sides = {
    left: [x - width - gap, y + (size - height) / 2],
    right: [x + size + gap, y + (size - height) / 2],
    above: [x + (size - width) / 2, y - height - gap],
    below: [x + (size - width) / 2, y + size + gap],
  };
  const narrow = area.right - area.left < 520;
  if ((id === 'process' || (narrow && (id === 'certificates' || id === 'contact'))) && sides.above[1] >= area.minY) {
    return { left: clamp(sides.above[0], area.minX, area.right - width - 12), top: sides.above[1], side: 'above' };
  }
  const order = localNotes[id] || (kind === 'section'
    ? ['below', 'above', preferredSide, preferredSide === 'left' ? 'right' : 'left']
    : [preferredSide, 'above', 'below', preferredSide === 'left' ? 'right' : 'left']);
  const positions = order.map((side) => ({ side, x: sides[side][0], y: sides[side][1] }));
  if (!localNotes[id]) positions.push(
    { side: 'detached', x: area.minX, y: area.minY + 26 },
    { side: 'detached', x: area.right - width - 12, y: area.minY + 26 },
    { side: 'detached', x: area.minX, y: area.bottom - height - 66 },
    { side: 'detached', x: area.right - width - 12, y: area.bottom - height - 66 },
  );
  const controls = controlRects(area);
  const body = { left: x, top: y, right: x + size, bottom: y + size };
  let best;
  for (const candidate of positions) {
    const left = clamp(candidate.x, area.minX, area.right - width - 12);
    const top = clamp(candidate.y, area.minY, area.bottom - height - 12);
    const rect = { left, top, right: left + width, bottom: top + height };
    const bodyOverlap = overlap(rect, body);
    const collision = controls.reduce((sum, control) => sum + overlap(rect, control), 0)
      + bodyOverlap * (localNotes[id] ? 12 : 2) + (target ? overlap(rect, target) * 8 : 0);
    const displaced = Math.hypot(left - candidate.x, top - candidate.y);
    const side = displaced > 22 ? 'detached' : candidate.side;
    const result = { left, top, side, collision, displaced };
    if (collision === 0 && displaced < 22) return result;
    if (!best || collision < best.collision || (collision === best.collision && displaced < best.displaced)) best = result;
  }
  return best;
}

const translation = ({ x, y }) => `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;

function actorPosition(actor) {
  const transform = getComputedStyle(actor).transform;
  const matrix = new DOMMatrixReadOnly(transform === 'none' ? undefined : transform);
  return { x: matrix.m41, y: matrix.m42 };
}

function placeActor(actor, point, area) {
  actor.style.transform = translation(point);
  actor.dataset.placed = 'true';
  actor.parentElement.dataset.actorSide = point.x + area.size / 2 >= area.center ? 'right' : 'left';
}

function flightFrames(from, to, area, distance) {
  const arc = Math.min(distance * 0.16, 70);
  const offset = Math.abs(to.y - from.y) > Math.abs(to.x - from.x) + 18 ? arc * 0.29 : 0;
  return Array.from({ length: 17 }, (_, index) => {
    const t = index / 16;
    const lift = Math.sin(t * Math.PI);
    return {
      transform: translation(within({
        x: from.x + (to.x - from.x) * t + lift * offset,
        y: from.y + (to.y - from.y) * t - lift * arc,
      }, area)),
    };
  });
}

function idleDestination(area, current, pass) {
  const width = area.maxX - area.minX;
  const height = area.maxY - area.minY;
  const fromLeft = current.x + area.size / 2 < area.center;
  const columns = fromLeft ? [0.85, 0.68] : [0.15, 0.32];
  const rows = pass % 2 === 0 ? [0.32, 0.53, 0.76] : [0.76, 0.53, 0.32];
  const obstacles = controlRects(area);
  return columns.flatMap((column) => rows.map((row) => ({
    x: area.minX + column * width,
    y: area.minY + row * height,
  }))).find((point) => Math.hypot(point.x - current.x, point.y - current.y) >= 36
    && clearOfControls(point, area, obstacles));
}

const contactTiming = { excited: 300, departing: 820, away: 1000, returning: 900 };
const contactEase = 'cubic-bezier(.42, 0, .58, 1)';

function contactPath(from, control, to) {
  return Array.from({ length: 25 }, (_, index) => {
    const t = index / 24;
    const u = 1 - t;
    return { transform: translation({
      x: u * u * from.x + 2 * u * t * control.x + t * t * to.x,
      y: u * u * from.y + 2 * u * t * control.y + t * t * to.y,
    }) };
  });
}

function useContactFlight(actorRef, editing, onCelebrate) {
  const latest = useRef(null);
  const retarget = useRef(null);
  const lastCelebration = useRef(null);
  const active = Boolean(editing);

  useLayoutEffect(() => {
    latest.current = editing;
    retarget.current?.();
  }, [editing]);

  useLayoutEffect(() => {
    if (!active) return;
    const actor = actorRef.current;
    const pirouette = actor.querySelector('.minute-pirouette');
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const viewport = window.visualViewport;
    let phase = 'resting';
    let movement;
    let timer;
    let destination;
    let returnDeadline;

    function place(point) {
      placeActor(actor, point, visibleArea(actor));
    }

    function setPhase(next) {
      phase = next;
      if (next === 'resting') delete actor.dataset.contactPhase;
      else actor.dataset.contactPhase = next;
      const turning = next === 'departing' || next === 'returning';
      if (turning) pirouette.style.setProperty('--minute-pirouette-time', `${contactTiming[next]}ms`);
      else pirouette.style.removeProperty('--minute-pirouette-time');
      pirouette.toggleAttribute('data-twirling', turning);
    }

    function cancelMovement() {
      if (!movement) return;
      place(actorPosition(actor));
      movement.onfinish = null;
      movement.cancel();
      movement = null;
    }

    function moveTo(point, control, duration, onArrival) {
      cancelMovement();
      const frames = contactPath(actorPosition(actor), control, point);
      movement = actor.animate(frames, { duration, easing: contactEase, fill: 'forwards' });
      movement.onfinish = () => {
        place(point);
        movement.cancel();
        movement = null;
        onArrival?.();
      };
    }

    function glide(point) {
      const from = actorPosition(actor);
      const distance = Math.hypot(point.x - from.x, point.y - from.y);
      if (distance < 2 || preference.matches || !actor.dataset.placed) {
        cancelMovement();
        place(point);
        return;
      }
      moveTo(point, { x: (from.x + point.x) / 2, y: (from.y + point.y) / 2 - 10 }, clamp(200 + distance * .45, 220, 430));
    }

    function finish() {
      if (destination) place(destination);
      setPhase('resting');
    }

    function returnToField() {
      if (!destination) {
        finish();
        return;
      }
      const from = actorPosition(actor);
      moveTo(destination, { x: from.x + (destination.x - from.x) * .24, y: Math.min(from.y, destination.y) - 38 },
        Math.max(100, returnDeadline - performance.now()), finish);
    }

    function arriveFromTopRight() {
      refreshTarget();
      if (!destination) {
        finish();
        return;
      }
      const area = visibleArea(actor);
      place({
        x: area.maxX,
        y: area.top - area.size - 24,
      });
      returnDeadline = performance.now() + contactTiming.returning;
      setPhase('returning');
      returnToField();
    }

    function depart() {
      const area = visibleArea(actor);
      const from = actorPosition(actor);
      const end = { x: area.minX, y: area.top - area.size - 24 };
      setPhase('departing');
      moveTo(end, { x: from.x + (end.x - from.x) * .3, y: from.y - (from.y - end.y) * .72 }, contactTiming.departing, () => {
        setPhase('away');
        timer = window.setTimeout(arriveFromTopRight, contactTiming.away);
      });
    }

    function refreshTarget() {
      const area = visibleArea(actor);
      const point = nearTarget(area, latest.current?.field, 6);
      const previous = destination;
      if (point) destination = point;
      return Boolean(point && (!previous || Math.hypot(point.x - previous.x, point.y - previous.y) > 2));
    }

    function updateTarget() {
      const changed = refreshTarget();
      if (!destination) return;
      const request = latest.current?.celebration;
      if (request && lastCelebration.current !== request) {
        lastCelebration.current = request;
        if (phase === 'resting' && !preference.matches && !document.hidden) {
          cancelMovement();
          if (!actor.dataset.placed) place(destination);
          setPhase('excited');
          onCelebrate(request);
          timer = window.setTimeout(depart, contactTiming.excited);
          return;
        }
      }
      if (phase === 'resting' && (changed || !actor.dataset.placed)) glide(destination);
      if (phase === 'returning' && changed) returnToField();
    }

    function stopCelebration() {
      window.clearTimeout(timer);
      cancelMovement();
      refreshTarget();
      finish();
    }

    function updateMotion() {
      if (preference.matches || document.hidden) stopCelebration();
      else updateTarget();
    }

    retarget.current = updateTarget;
    viewport?.addEventListener('resize', updateTarget);
    viewport?.addEventListener('scroll', updateTarget);
    window.addEventListener('resize', updateTarget);
    window.addEventListener('scroll', updateTarget, { passive: true });
    preference.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', updateMotion);
    updateTarget();

    return () => {
      retarget.current = null;
      window.clearTimeout(timer);
      cancelMovement();
      if (phase !== 'resting' && destination) place(destination);
      setPhase('resting');
      viewport?.removeEventListener('resize', updateTarget);
      viewport?.removeEventListener('scroll', updateTarget);
      window.removeEventListener('resize', updateTarget);
      window.removeEventListener('scroll', updateTarget);
      preference.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', updateMotion);
    };
  }, [actorRef, active, onCelebrate]);
}

export function useMascotFlight(actorRef, { visible, introStage, setIntroStage, launcher, paused, roaming, cue, activating, noteText, editing, onCelebrate }) {
  const contactActive = Boolean(editing);
  useLayoutEffect(() => {
    const actor = actorRef.current;
    if (!visible) {
      delete actor.dataset.placed;
      return;
    }
    if (contactActive) return;

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const viewport = window.visualViewport;
    const ropeHandle = cue?.id === 'lamp' && cue.target.querySelector('[data-minute-rope-handle]');
    const anchor = cueAnchor(cue);
    const greetingHeading = introStage === 'greeting' ? document.querySelector(heroTitleSelector)?.closest('h1') : null;
    const activationPanel = activating ? actor.closest('.clock-guide').querySelector('.clock-guide-panel:not([hidden])') : null;
    let animation = null;
    let idleTimer;
    let idlePass = 0;
    let size = -1;
    let highlightedLauncher;

    const position = () => actorPosition(actor);

    function ropeDestination(area) {
      if (!ropeHandle?.isConnected) return null;
      const box = ropeHandle.getBoundingClientRect();
      return within({ x: box.right + 16, y: box.bottom - area.size * .33 }, area);
    }

    function place(point) {
      const area = visibleArea(actor);
      placeActor(actor, point, area);
      const edge = cue?.kind === 'section';
      const greeting = introStage === 'greeting';
      const noteId = activating ? 'activation' : cue?.id;
      let available = area.right - area.minX - noteGap;
      if (greeting) {
        available = area.right - point.x - area.size - 2 * noteGap;
      } else if (activating) {
        const sideRoom = Math.max(point.x - area.minX, area.right - point.x - area.size - noteGap) - noteGap;
        if (sideRoom >= 150) available = sideRoom;
      }
      const width = Math.min(edge ? 205 : 244, available);
      actor.dataset.stage = edge ? 'edge' : 'detail';
      actor.style.setProperty('--minute-note-width', `${width}px`);
      const bubble = noteText && actor.querySelector('.clock-guide-note');
      if (!bubble) return;
      const size = measureNote(actor, bubble, area, point, noteId);
      const protectedTarget = cue?.id === 'certificates' ? anchor : cue?.id === 'contact' ? cue.target : null;
      const target = greeting
        ? greetingHeading
        : activationPanel || ropeHandle || highlightedLauncher || protectedTarget || (cue?.kind === 'detail' && cue.target);
      const targetRect = target?.isConnected ? target.getBoundingClientRect() : null;
      const kind = greeting ? 'greeting' : highlightedLauncher ? 'invite' : cue?.kind;
      const placement = notePosition(area, point, size.width, size.height, targetRect, kind, noteId);
      actor.dataset.notePlacement = placement.side;
      actor.style.setProperty('--minute-note-x', `${placement.left - point.x}px`);
      actor.style.setProperty('--minute-note-y', `${placement.top - point.y}px`);
    }

    function stop() {
      clearTimeout(idleTimer);
      if (animation) {
        const current = actor.offsetWidth ? position() : null;
        animation.onfinish = null;
        animation.cancel();
        animation = null;
        if (current) place(current);
      }
      delete actor.dataset.pose;
      delete actor.dataset.direction;
    }

    function drift() {
      const area = visibleArea(actor);
      const current = within(position(), area);
      const destination = idleDestination(area, current, idlePass);
      if (!destination) {
        idleTimer = setTimeout(drift, 1600);
        return;
      }
      const distance = Math.hypot(destination.x - current.x, destination.y - current.y);
      animation = actor.animate(flightFrames(current, destination, area, Math.min(distance, 175)), {
        duration: clamp(distance / 0.067, 4400, 18000),
        easing: 'ease-in-out',
        fill: 'forwards',
      });
      animation.onfinish = () => {
        place(destination);
        animation.cancel();
        animation = null;
        idlePass += 1;
        idleTimer = setTimeout(drift, 1250);
      };
    }

    function flyTo(destination, onArrival) {
      const current = position();
      const distance = Math.hypot(destination.x - current.x, destination.y - current.y);
      const edge = cue?.kind === 'section';
      if (distance < 6 || preference.matches || paused) {
        place(destination);
        onArrival?.();
        return;
      }
      actor.dataset.pose = 'fly';
      actor.dataset.direction = destination.x > current.x + 5 ? 'right' : 'left';
      animation = actor.animate(flightFrames(current, destination, visibleArea(actor), edge ? distance * .33 : distance), {
        duration: introStage === 'approaching' ? 950 : clamp((edge ? 420 : 245) + distance * 0.56, 270, 940),
        easing: 'cubic-bezier(.23,.63,.32,1)',
        fill: 'forwards',
      });
      animation.onfinish = () => {
        const area = visibleArea(actor);
        place(ropeDestination(area) || anchoredPoint(area, cue?.id, anchor) || destination);
        animation.cancel();
        animation = null;
        delete actor.dataset.pose;
        delete actor.dataset.direction;
        onArrival?.();
      };
    }

    function pointOutLauncher(area) {
      const button = findVisibleLauncher(area);
      if (!button) {
        setIntroStage('leaving');
        return;
      }

      if (highlightedLauncher !== button) {
        highlightedLauncher?.removeAttribute('data-minute-invited');
        button.dataset.minuteInvited = '';
        highlightedLauncher = button;
      }
      place(belowTarget(area, button));
    }

    function placeGreeting(area) {
      const perch = measurePerch(actor);
      const heading = greetingHeading?.getBoundingClientRect();
      const top = heading ? heading.top - area.size - 8 : area.minY;
      const point = perch || within({ x: area.minX, y: top }, area);
      const rightmost = Math.max(area.minX, area.right - area.size - 2 * noteGap - 150);
      place({ ...point, x: Math.min(point.x, rightmost) });
    }

    function restart() {
      stop();
      size = actor.offsetWidth;
      if (document.hidden || !size) return;
      const area = visibleArea(actor);
      if (introStage === 'greeting') {
        placeGreeting(area);
        return;
      }
      if (introStage === 'approaching') {
        const button = findVisibleLauncher(area);
        if (button) flyTo(belowTarget(area, button), () => setIntroStage('invite'));
        else setIntroStage('leaving');
        return;
      }
      if (introStage === 'invite') {
        pointOutLauncher(area);
        return;
      }
      if (introStage === 'leaving') return;
      if (activating) {
        const panelTop = activationPanel?.getBoundingClientRect().top ?? area.bottom;
        const yAbovePanel = panelTop - area.size - noteGap;
        const usePanelPosition = activationPanel && area.right - area.left < 520;
        const button = usePanelPosition ? null : findVisibleLauncher(area);
        const point = button ? belowTarget(area, button) : { x: area.maxX, y: usePanelPosition ? yAbovePanel : area.minY };
        actor.dataset.guiding = 'true';
        place(within({ x: point.x, y: Math.min(point.y, yAbovePanel) }, area));
        return;
      }
      if (!actor.dataset.guiding && launcher.current?.isConnected) {
        actor.dataset.guiding = 'true';
        place(belowTarget(area, launcher.current));
        if (roaming && !paused && !preference.matches) idleTimer = setTimeout(drift, 900);
        return;
      }
      if (roaming) {
        place(actor.dataset.placed ? within(position(), area) : heroCorner(area));
        if (!paused && !preference.matches) idleTimer = setTimeout(drift, 900);
        return;
      }
      const ropePoint = ropeDestination(area);
      if (ropePoint) {
        flyTo(ropePoint);
        return;
      }
      if (paused) {
        place(actor.dataset.placed ? within(position(), area) : heroCorner(area));
        return;
      }
      const target = anchor ? anchoredPoint(area, cue.id, anchor) : cue && (cue.kind === 'section'
        ? sectionEdge(area, cue.target, position(), cue.side)
        : nearTarget(area, cue.target));
      if (target && actor.dataset.placed) {
        flyTo(target);
      } else {
        place(actor.dataset.placed ? within(position(), area) : heroCorner(area));
      }
    }

    function followAnchor() {
      if (introStage === 'greeting' && window.scrollY <= 72) {
        placeGreeting(visibleArea(actor));
      } else if (introStage === 'greeting') setIntroStage('approaching');
      else if (introStage === 'invite') pointOutLauncher(visibleArea(actor));
      else if (!animation && anchor && !paused && !roaming) {
        const area = visibleArea(actor);
        const point = anchoredPoint(area, cue.id, anchor);
        if (point) place(point);
      }
    }

    const observer = new ResizeObserver((entries) => {
      if (size !== actor.offsetWidth || greetingHeading || entries.some(({ target }) => target === activationPanel)) restart();
    });
    observer.observe(actor);
    if (greetingHeading) observer.observe(greetingHeading);
    if (activationPanel) observer.observe(activationPanel);
    const ropeObserver = ropeHandle && new MutationObserver(() => {
      if (animation || document.hidden || !actor.offsetWidth) return;
      const point = ropeDestination(visibleArea(actor));
      const current = position();
      if (point && Math.hypot(point.x - current.x, point.y - current.y) > 1.5) place(point);
    });
    if (ropeObserver) ropeObserver.observe(ropeHandle.parentElement, { attributeFilter: ['transform'] });
    viewport?.addEventListener('resize', restart);
    viewport?.addEventListener('scroll', followAnchor);
    window.addEventListener('resize', restart);
    window.addEventListener('scroll', followAnchor, { passive: true });
    document.addEventListener('visibilitychange', restart);
    preference.addEventListener('change', restart);
    restart();

    return () => {
      stop();
      highlightedLauncher?.removeAttribute('data-minute-invited');
      observer.disconnect();
      if (ropeObserver) ropeObserver.disconnect();
      viewport?.removeEventListener('resize', restart);
      viewport?.removeEventListener('scroll', followAnchor);
      window.removeEventListener('resize', restart);
      window.removeEventListener('scroll', followAnchor);
      document.removeEventListener('visibilitychange', restart);
      preference.removeEventListener('change', restart);
    };
  }, [actorRef, visible, introStage, setIntroStage, launcher, paused, roaming, cue, activating, noteText, contactActive]);
  useContactFlight(actorRef, editing, onCelebrate);
}
