import { useLayoutEffect } from 'react';

const interactive = 'a[href],button,input,textarea,select,[role="button"],iframe,[data-minute-avoid]';
let greetedOnThisPage = false;

const clamp = (value, low, high) => Math.max(low, Math.min(value, high));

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
    minX, minY, size, center: left + width / 2, right: left + width, bottom: top + height,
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

function measurePerch(actor) {
  const title = document.querySelector('[data-clock-perch]');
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
  return within({ x: letter.left + letter.width * 0.53 - width / 2, y: capTop - width * 0.8 }, visibleArea(actor));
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

function sectionEdge(area, target, current) {
  const rect = target.getBoundingClientRect();
  const isNarrow = area.maxX - area.minX < 520;
  const rightFirst = current.x + area.size / 2 > area.center;
  const edges = rightFirst ? [area.maxX, area.minX] : [area.minX, area.maxX];
  const y = isNarrow ? area.maxY : clamp(rect.top + 38, area.minY + 34, area.maxY);
  const obstacles = controlRects(area);
  const candidates = [y, y + area.size + 22, y - area.size - 22, area.maxY]
    .flatMap((nextY) => edges.map((x) => within({ x, y: nextY }, area)));
  return candidates.find((point) => clearOfControls(point, area, obstacles)) || candidates[0];
}

function nearTarget(area, target) {
  if (!target?.isConnected) return null;
  const box = target.getBoundingClientRect();
  if (!box.width || box.bottom < 0 || box.top > window.innerHeight) return null;
  const midY = box.top + box.height / 2 - area.size / 2;
  const midX = box.left + box.width / 2 - area.size / 2;
  const candidates = [
    { x: box.right + 18, y: midY }, { x: box.left - area.size - 18, y: midY },
    { x: midX, y: box.top - area.size - 13 }, { x: midX, y: box.bottom + 13 },
    { x: area.minX, y: midY }, { x: area.maxX, y: midY },
    { x: area.minX, y: area.maxY }, { x: area.maxX, y: area.maxY },
  ];
  const obstacles = [...controlRects(area), box];
  return candidates.map((point) => within(point, area)).find((point) => clearOfControls(point, area, obstacles)) || within({ x: area.minX, y: midY }, area);
}

function overlap(rect, other) {
  return Math.max(0, Math.min(rect.right, other.right) - Math.max(rect.left, other.left))
    * Math.max(0, Math.min(rect.bottom, other.bottom) - Math.max(rect.top, other.top));
}

function notePosition(area, point, width, height, target, edge) {
  const { x, y } = point;
  const { size } = area;
  const gap = 12;
  const preferredSide = x + size / 2 < (target ? (target.left + target.right) / 2 : area.center)
    ? 'left' : 'right';
  const sides = {
    left: [x - width - gap, y + (size - height) / 2],
    right: [x + size + gap, y + (size - height) / 2],
    above: [x + (size - width) / 2, y - height - gap],
    below: [x + (size - width) / 2, y + size + gap],
  };
  const order = edge
    ? ['below', 'above', preferredSide, preferredSide === 'left' ? 'right' : 'left']
    : [preferredSide, 'above', 'below', preferredSide === 'left' ? 'right' : 'left'];
  const positions = order.map((side) => ({ side, x: sides[side][0], y: sides[side][1] }));
  positions.push(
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
    const collision = controls.reduce((sum, control) => sum + overlap(rect, control), 0)
      + overlap(rect, body) * 2 + (target ? overlap(rect, target) * 8 : 0);
    const displaced = Math.hypot(left - candidate.x, top - candidate.y);
    const side = displaced > 22 ? 'detached' : candidate.side;
    const result = { left, top, side, collision, displaced };
    if (collision === 0 && displaced < 22) return result;
    if (!best || collision < best.collision || (collision === best.collision && displaced < best.displaced)) best = result;
  }
  return best;
}

const translation = ({ x, y }) => `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;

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

export function useMascotFlight(actorRef, { heroLanding, paused, cue, noteText }) {
  useLayoutEffect(() => {
    const actor = actorRef.current;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const viewport = window.visualViewport;
    let timer = 0;
    let animation = null;
    let size = -1;

    const position = () => {
      const rect = actor.getBoundingClientRect();
      return { x: rect.left, y: rect.top };
    };

    function place(point) {
      actor.style.transform = translation(point);
      actor.dataset.placed = 'true';
      const area = visibleArea(actor);
      actor.parentElement.dataset.actorSide = point.x + area.size / 2 >= area.center ? 'right' : 'left';
      const edge = cue?.kind === 'section';
      const width = Math.min(edge ? 205 : 244, area.right - area.minX - 12);
      actor.dataset.stage = edge ? 'edge' : 'detail';
      actor.style.setProperty('--minute-note-width', `${width}px`);
      const bubble = noteText && actor.querySelector('.clock-guide-note');
      if (!bubble) return;
      const size = bubble.getBoundingClientRect();
      const target = cue?.target?.isConnected ? cue.target.getBoundingClientRect() : null;
      const focused = target && cue?.kind === 'detail' ? target : null;
      const placement = notePosition(area, point, size.width, size.height, focused, edge);
      actor.dataset.notePlacement = placement.side;
      actor.style.setProperty('--minute-note-x', `${placement.left - point.x}px`);
      actor.style.setProperty('--minute-note-y', `${placement.top - point.y}px`);
    }

    function stop() {
      clearTimeout(timer);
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

    function flyTo(destination, intro = false) {
      const current = position();
      const distance = Math.hypot(destination.x - current.x, destination.y - current.y);
      const edge = cue?.kind === 'section';
      if (distance < 6) {
        place(destination);
        return;
      }
      actor.dataset.pose = 'fly';
      actor.dataset.direction = destination.x > current.x + 5 ? 'right' : 'left';
      animation = actor.animate(flightFrames(current, destination, visibleArea(actor), edge ? distance * .33 : distance), {
        duration: intro ? 1160 : clamp((edge ? 420 : 245) + distance * 0.56, 270, 940),
        easing: 'cubic-bezier(.23,.63,.32,1)',
        fill: 'forwards',
      });
      animation.onfinish = () => {
        place(destination);
        animation.cancel();
        animation = null;
        delete actor.dataset.pose;
        delete actor.dataset.direction;
      };
    }

    function greet() {
      const point = measurePerch(actor);
      greetedOnThisPage = true;
      if (!point || window.scrollY > 72) {
        place(heroCorner(visibleArea(actor)));
        return;
      }
      place(point);
      actor.dataset.pose = 'greet';
      actor.dispatchEvent(new Event('minute-greet'));
      timer = window.setTimeout(() => flyTo(heroCorner(visibleArea(actor)), true), 1800);
    }

    function restart() {
      stop();
      size = actor.offsetWidth;
      if (document.hidden || !size) return;
      const area = visibleArea(actor);
      if (paused || preference.matches) {
        place(actor.dataset.placed ? within(position(), area) : heroCorner(area));
        return;
      }
      const target = cue && (cue.kind === 'section'
        ? sectionEdge(area, cue.target, position())
        : nearTarget(area, cue.target));
      if (target && actor.dataset.placed) {
        flyTo(target);
      } else if (heroLanding && !greetedOnThisPage) {
        timer = window.setTimeout(greet, 660);
      } else {
        place(actor.dataset.placed ? within(position(), area) : heroCorner(area));
      }
    }

    function moveWithHero() {
      if (actor.dataset.pose !== 'greet') return;
      if (window.scrollY <= 72) {
        const point = measurePerch(actor);
        if (point) place(point);
        return;
      }
      clearTimeout(timer);
      flyTo(heroCorner(visibleArea(actor)));
    }

    const observer = new ResizeObserver(() => {
      if (size !== actor.offsetWidth) restart();
    });
    observer.observe(actor);
    viewport?.addEventListener('resize', restart);
    window.addEventListener('resize', restart);
    window.addEventListener('scroll', moveWithHero, { passive: true });
    document.addEventListener('visibilitychange', restart);
    preference.addEventListener('change', restart);
    restart();

    return () => {
      stop();
      observer.disconnect();
      viewport?.removeEventListener('resize', restart);
      window.removeEventListener('resize', restart);
      window.removeEventListener('scroll', moveWithHero);
      document.removeEventListener('visibilitychange', restart);
      preference.removeEventListener('change', restart);
    };
  }, [actorRef, heroLanding, paused, cue, noteText]);
}
