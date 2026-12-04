import { playCustomEffect } from '../utils/soundEffects';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { animate, motion as Motion, AnimatePresence, useMotionValue } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { useMusic } from '../context/MusicContext';
import VinylDeck from './VinylDeck';

// Sizing & animation offsets: exactly ~30px of the vinyl card's left edge peeks out when tucked
const getTuckedOffset = () => (typeof window !== 'undefined' && window.innerWidth < 640 ? 166 : 188);

// Slower, smooth and luxurious mechanical drawer glide for both push and pull motions
const DRAWER_TRANSITION = {
  type: 'spring',
  stiffness: 95,
  damping: 20,
  mass: 1.05
};

const drawerTransform = (x) => `translateX(${x}px)`;
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const VinylPlayer = () => {
  const { isDark } = useTheme();
  const { isPlayerOpen, setIsPlayerOpen } = useMusic();
  const [isTabHovered, setIsTabHovered] = useState(false);
  const drawer = useRef(null);
  const drawerX = useMotionValue(getTuckedOffset());
  const entranceAnimation = useRef(null);
  const isOpenRef = useRef(false);
  const entrancePending = useRef(true);
  const interacted = useRef(false);
  const wasScrolledDownRef = useRef(false);

  // Drawer left bar hold-and-drag refs & state
  const isDraggingBarRef = useRef(false);
  const barDragMovedRef = useRef(false);
  const barStartPointerRef = useRef({ x: 0, y: 0 });
  const barStartDrawerXRef = useRef(0);
  const barLastXRef = useRef(0);
  const barLastTimeRef = useRef(0);
  const barVelocityRef = useRef(0);
  const justDraggedBarRef = useRef(false);
  const [isBarDragging, setIsBarDragging] = useState(false);

  // Subtle mechanical latch click synthesis
  const playDrawerLatchSound = useCallback((isOpen) => {
    playCustomEffect(.05, (ctx, output, t) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(isOpen ? 640 : 440, t);
      osc.frequency.exponentialRampToValueAtTime(isOpen ? 340 : 220, t + 0.045);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      osc.connect(gain);
      gain.connect(output);
      osc.start(t);
      osc.stop(t + 0.05);
    });
  }, []);

  const stopEntrance = useCallback((position) => {
    const animation = entranceAnimation.current;
    const element = drawer.current;
    if (!animation || !element) return;
    const x = position ?? new DOMMatrixReadOnly(getComputedStyle(element).transform).m41;
    // Keep the exact rendered position when handing motion back to the drawer controls.
    element.style.transform = drawerTransform(x);
    drawerX.jump(x);
    entranceAnimation.current = null;
    animation.cancel();
  }, [drawerX]);

  const moveDrawer = useCallback((open) => {
    stopEntrance();
    isOpenRef.current = open;
    setIsPlayerOpen(open);
    const target = open ? 0 : getTuckedOffset();
    if (prefersReducedMotion()) drawerX.jump(target);
    else animate(drawerX, target, DRAWER_TRANSITION);
  }, [drawerX, setIsPlayerOpen, stopEntrance]);

  useEffect(() => {
    setIsPlayerOpen(false);
    const overlay = document.querySelector('#portfolio-loader[data-phase="revealing"]');
    const exit = overlay?.getAnimations().find(({ animationName }) => animationName === 'portfolio-loader-exit');
    let active = true;
    let frame;

    function enter() {
      if (!active) return;
      frame = requestAnimationFrame(() => {
        entrancePending.current = false;
        const element = drawer.current;
        if (!element || interacted.current || window.scrollY > 35) return;
        if (prefersReducedMotion()) {
          moveDrawer(true);
          return;
        }
        isOpenRef.current = true;
        setIsPlayerOpen(true);
        const animation = element.animate([
          { transform: drawerTransform(drawerX.get()) },
          { transform: drawerTransform(0) },
        ], { duration: 900, easing: 'cubic-bezier(.25, .7, .35, 1)', fill: 'forwards' });
        entranceAnimation.current = animation;
        void animation.finished.then(() => {
          if (entranceAnimation.current === animation) stopEntrance(0);
        }, () => {});
      });
    }

    if (exit) void exit.finished.then(enter, enter);
    else enter();

    return () => {
      active = false;
      cancelAnimationFrame(frame);
      entranceAnimation.current?.cancel();
      entranceAnimation.current = null;
      drawerX.stop();
    };
  }, [drawerX, moveDrawer, setIsPlayerOpen, stopEntrance]);

  // 1. When pulled out and hero is scrolled down: automatically pull back in (tuck into right edge)
  // 2. When scrolled back up to top Hero section from below: automatically pull player out again
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;

      // Scrolling down from hero: tuck into right edge
      if (scrollY > 35) {
        wasScrolledDownRef.current = true;
        if (isOpenRef.current) moveDrawer(false);
      } 
      // Scrolling back up to top Hero section from below: pull out automatically
      else if (scrollY <= 20 && wasScrolledDownRef.current) {
        wasScrolledDownRef.current = false;
        if (!entrancePending.current && !isOpenRef.current) moveDrawer(true);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [moveDrawer]);

  // Tab toggle handler (luxurious, slower spring motion)
  const handleToggleTab = useCallback(() => {
    if (isDraggingBarRef.current) return;
    interacted.current = true;
    const nextOpen = !isOpenRef.current;
    playDrawerLatchSound(nextOpen);
    moveDrawer(nextOpen);
  }, [playDrawerLatchSound, moveDrawer]);

  // Hold & drag handler for the left visible edge bar (Primary interaction, with tap/click fallback)
  const handleBarPointerDown = (e) => {
    e.preventDefault();
    e.stopPropagation();

    interacted.current = true;
    stopEntrance();
    drawerX.stop();
    isDraggingBarRef.current = true;
    setIsBarDragging(true);
    barDragMovedRef.current = false;
    barStartPointerRef.current = { x: e.clientX, y: e.clientY };
    const tucked = getTuckedOffset();
    barStartDrawerXRef.current = drawerX.get();
    barLastXRef.current = e.clientX;
    barLastTimeRef.current = Date.now();
    barVelocityRef.current = 0;

    const onPointerMove = (moveEv) => {
      if (!isDraggingBarRef.current) return;

      const now = Date.now();
      const dt = Math.max(1, now - barLastTimeRef.current);
      barVelocityRef.current = (moveEv.clientX - barLastXRef.current) / dt;
      barLastXRef.current = moveEv.clientX;
      barLastTimeRef.current = now;

      const deltaX = moveEv.clientX - barStartPointerRef.current.x;
      const deltaY = moveEv.clientY - barStartPointerRef.current.y;

      if (Math.hypot(deltaX, deltaY) > 3) {
        barDragMovedRef.current = true;
      }

      // Calculate raw target position:
      // Dragging left (negative deltaX) pulls player open towards 0
      // Dragging right (positive deltaX) pushes player closed towards tucked
      const rawX = barStartDrawerXRef.current + deltaX;

      // Rigidly clamp to 0 on the left so user cannot drag further left than the right screen edge
      const clampedX = Math.max(0, Math.min(tucked, rawX));

      drawerX.set(clampedX);
    };

    const onPointerUp = (event) => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);

      isDraggingBarRef.current = false;
      setIsBarDragging(false);

      // The pointer handler owns taps and drags. Ignore the trailing synthetic click.
      justDraggedBarRef.current = true;
      setTimeout(() => {
        justDraggedBarRef.current = false;
      }, 100);

      if (event.type === 'pointercancel') {
        moveDrawer(isOpenRef.current);
        return;
      }
      if (!barDragMovedRef.current) {
        handleToggleTab();
        return;
      }

      const tucked = getTuckedOffset();
      const mid = tucked / 2;
      const vx = barVelocityRef.current;

      // Determine snap target based on velocity or position threshold
      let shouldOpen;
      if (vx < -0.28) {
        shouldOpen = true; // Flung leftwards to open
      } else if (vx > 0.28) {
        shouldOpen = false; // Flung rightwards to tuck
      } else {
        shouldOpen = drawerX.get() < mid;
      }

      playDrawerLatchSound(shouldOpen);
      moveDrawer(shouldOpen);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  };

  return (
    <>
      {/* Main Turntable Slide-in Dock on Right Border (Physically positioned inside Hero Section) */}
      <Motion.div
        ref={drawer}
        style={{ x: drawerX }}
        data-no-cursor="true"
        data-minute-detail="vinyl"
        className="absolute right-0 top-1/2 z-30 select-none flex items-center pointer-events-auto"
      >
        {/* Simple & Elegant Tooltip on Left Edge Hover (styled identically to Appearance Rope hover box) */}
        <AnimatePresence>
          {isTabHovered && !isBarDragging && (
            <Motion.div
              initial={{ opacity: 0, x: 8, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 6, scale: 0.95 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mr-3 pointer-events-none select-none hidden sm:flex items-center"
            >
              <div 
                className={`relative px-3 py-1.5 rounded-lg shadow-xl border backdrop-blur-md flex items-center font-sans font-bold text-xs tracking-tight select-none transition-colors duration-300 ${
                  isDark 
                    ? 'bg-[#0a0a0a]/95 text-[#ff5e1a] border-[#ff5e1a]/40 shadow-black/80' 
                    : 'bg-white/95 text-[#ff5e1a] border-[#ff5e1a]/30 shadow-black/10'
                }`}
              >
                {/* Triangular Outward Pointed Beak pointing towards the pull tab on the right */}
                <div 
                  className={`absolute -right-[5px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rotate-45 border-r border-t transition-colors duration-300 ${
                    isDark 
                      ? 'bg-[#0a0a0a] border-[#ff5e1a]/40' 
                      : 'bg-white border-[#ff5e1a]/30'
                  }`} 
                />

                <span className="relative z-10 leading-none">
                  {isPlayerOpen ? 'Drag to Tuck' : 'Drag to Open'}
                </span>
              </div>
            </Motion.div>
          )}
        </AnimatePresence>

        {/* 
          TURNTABLE BASE:
          Directly placed orange base on hero section (zero white outer frame/box).
          Left side thin edge (approx 30px) peeks out from the right screen edge when tucked,
          serving as the sleek tactile pull tab with zero separate button boxes.
        */}
        <div 
          className="w-[195px] sm:w-[220px] h-[310px] sm:h-[345px] rounded-l-[28px] border-l border-t border-b border-[#ff5e1a]/30 bg-[#ff5e1a] relative overflow-hidden transition-all duration-500 shadow-[-12px_28px_32px_-8px_rgba(0,0,0,0.38)]"
        >
          {/* Center Tactile Pull & Drag Handle: Seamlessly integrated on the orange base in vertical center */}
          <div
            onPointerDown={handleBarPointerDown}
            onClick={() => {
              if (!justDraggedBarRef.current) {
                handleToggleTab();
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleToggleTab();
              }
            }}
            onMouseEnter={() => setIsTabHovered(true)}
            onMouseLeave={() => setIsTabHovered(false)}
            onFocus={() => setIsTabHovered(true)}
            onBlur={() => setIsTabHovered(false)}
            tabIndex={0}
            role="button"
            aria-label={isPlayerOpen ? 'Hold and drag or click to tuck vinyl player' : 'Hold and drag or click to open vinyl player'}
            data-no-cursor="true"
            className={`group absolute left-0 top-1/2 -translate-y-1/2 w-8 sm:w-9 py-3.5 z-30 flex flex-col items-center justify-center select-none touch-none transition-transform outline-none ${
              isBarDragging ? 'cursor-grabbing scale-95' : 'cursor-grab hover:scale-105'
            }`}
          >
            {/* Minimal vertical label: strictly PULL or PUSH with no other text */}
            <span className="text-[7.5px] font-mono font-black tracking-[0.25em] text-white/90 uppercase [writing-mode:vertical-rl] rotate-180 mb-2.5 transition-colors pointer-events-none select-none">
              {isPlayerOpen ? 'PUSH' : 'PULL'}
            </span>

            {/* Tactile off-white pull rectangle */}
            <div className="w-1.5 h-6 rounded-full bg-[#f4f4ee] shadow-[0_1px_3px_rgba(0,0,0,0.4)] transition-all pointer-events-none group-hover:bg-white group-hover:shadow-[0_0_8px_rgba(255,255,255,0.7)]" />
          </div>

          <VinylDeck />
        </div>
      </Motion.div>
    </>
  );
};

export default VinylPlayer;
