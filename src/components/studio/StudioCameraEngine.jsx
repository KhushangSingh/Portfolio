import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion as Motion, AnimatePresence, useAnimationControls, useReducedMotion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { useMusic } from '../../context/MusicContext';
import { playSoundEffect } from '../../utils/soundEffects';
import MonitorOS from './MonitorOS';
import PhotoBookshelfZone from './PhotoBookshelfZone';
import VinylZone from './VinylZone';
import ArtWallZone from './ArtWallZone';
import BayWindowZone from './BayWindowZone';
import ThinkingCouchZone from './ThinkingCouchZone';
import './studioCloseups.css';

// 6 Interactive Physical Zones with Deep 3D Spatial Trajectories
const ROOM_ASPECT = 1672 / 941;
const ENTER_DURATION = 0.56;
const EXIT_DURATION = 0.39;
const CAMERA_EASE = [0.22, 0.75, 0.22, 1];
const ZONES = [
  {
    id: 'monitor',
    narration: 'studioMonitor',
    title: 'Battlestation Monitor',
    x: '84%',
    y: '43%',
    scale: 4.8,
    rotateX: 12,
    rotateY: -18,
    rotateZ: -3,
    component: MonitorOS
  },
  {
    id: 'bookshelf',
    narration: 'studioBooks',
    title: 'Floating Bookshelf',
    x: '81%',
    y: '27%',
    scale: 4.6,
    rotateX: -14,
    rotateY: -16,
    rotateZ: 2,
    component: PhotoBookshelfZone
  },
  {
    id: 'vinyl',
    narration: 'studioVinyl',
    title: 'Left Side Table & Turntable',
    x: '19%',
    y: '58%',
    scale: 4.9,
    rotateX: 18,
    rotateY: 20,
    rotateZ: 3,
    component: VinylZone
  },
  {
    id: 'artwall',
    narration: 'studioArt',
    title: 'Art wall',
    x: '17%',
    y: '37%',
    scale: 4.5,
    rotateX: 6,
    rotateY: 18,
    rotateZ: -2,
    component: ArtWallZone
  },
  {
    id: 'window',
    narration: 'studioWindow',
    title: 'San Francisco Bay Window',
    x: '51%',
    y: '34%',
    scale: 4.2,
    rotateX: 8,
    rotateY: -4,
    rotateZ: 1,
    component: BayWindowZone
  },
  {
    id: 'couch',
    narration: 'studioNook',
    title: 'Thinking Nook',
    x: '46%',
    y: '62%',
    scale: 4.6,
    rotateX: 16,
    rotateY: -6,
    rotateZ: -2,
    component: ThinkingCouchZone
  }
];

export default function StudioCameraEngine({ onZoneStateChange }) {
  const { isDark } = useTheme();
  const { playStudioRecord } = useMusic();
  const [activeZoneId, setActiveZoneId] = useState(null);
  const [isOverlayVisible, setIsOverlayVisible] = useState(false);
  const containerRef = useRef(null);
  const diveTimeoutRef = useRef(null);
  const returningRef = useRef(false);
  const [returning, setReturning] = useState(false);
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    const measure = () => setFrame({ width: container.clientWidth, height: container.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Keep the hotspots on the same image plane. Narrow screens need the full room to reach every object.
  const sceneWidth = frame.width / frame.height < 1.5
    ? frame.width
    : Math.max(frame.width, frame.height * ROOM_ASPECT);
  const sceneHeight = sceneWidth / ROOM_ASPECT;

  // Cinematic rack-focus ease-in and ease-out blur envelope controls
  const blurControls = useAnimationControls();
  const bloomControls = useAnimationControls();
  const isFirstMountRef = useRef(true);

  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }

    // Velvety ease-in (0 -> 40%) and ease-out (40% -> 100%) Gaussian blur envelope
    blurControls.start({
      filter: ['blur(0px)', 'blur(7px)', 'blur(0px)'],
      transition: {
        duration: 0.82,
        times: [0, 0.40, 1],
        ease: ['easeInOut', 'easeOut']
      }
    });

    bloomControls.start({
      opacity: [0, 0.35, 0],
      transition: {
        duration: 0.82,
        times: [0, 0.40, 1],
        ease: ['easeInOut', 'easeOut']
      }
    });
  }, [isDark, blurControls, bloomControls]);

  const activeZone = ZONES.find((z) => z.id === activeZoneId) || null;
  const ActiveComponent = activeZone?.component;
  const destination = activeZone && !returning && !reducedMotion ? activeZone : null;
  const zoom = destination?.scale ?? 1;
  const panX = destination ? -(parseFloat(destination.x) / 100 - 0.5) * sceneWidth * zoom : 0;
  const panY = destination ? -(parseFloat(destination.y) / 100 - 0.5) * sceneHeight * zoom : 0;

  // Zone dive trigger: dramatic camera zoom-in and 3D rotation first, then reveals closer look
  const handleZoneClick = (zoneId) => {
    if (activeZoneId) return;
    playSoundEffect('open');
    if (zoneId === 'vinyl') playStudioRecord();

    // Pin scroll position directly to studio section so there is 0 top cut-off and 0 white space below
    const studioEl = document.getElementById('studio');
    if (studioEl) {
      const rect = studioEl.getBoundingClientRect();
      const targetScroll = Math.round(window.scrollY + rect.top);
      if (Math.abs(rect.top) > 1) {
        if (window.__lenis) {
          window.__lenis.scrollTo(targetScroll, { immediate: true });
        } else {
          window.scrollTo({ top: targetScroll });
        }
      }
    }

    setActiveZoneId(zoneId);
    if (onZoneStateChange) onZoneStateChange(true);
    setIsOverlayVisible(false);

    if (zoneId === 'monitor') {
      window.dispatchEvent(new CustomEvent('monitor-view-open'));
    } else {
      window.dispatchEvent(new CustomEvent('studio-zone-open', { detail: zoneId }));
    }

    // Bring the workspace in as the camera approaches the object.
    clearTimeout(diveTimeoutRef.current);
    diveTimeoutRef.current = setTimeout(() => setIsOverlayVisible(true), reducedMotion ? 0 : 190);
  };

  const handleStepBack = useCallback(() => {
    if (returningRef.current) return;
    returningRef.current = true;
    clearTimeout(diveTimeoutRef.current);
    setReturning(true);
    setIsOverlayVisible(false);

    diveTimeoutRef.current = setTimeout(() => {
      window.dispatchEvent(new CustomEvent('monitor-view-close'));
      window.dispatchEvent(new CustomEvent('studio-zone-close'));
      setActiveZoneId(null);
      setReturning(false);
      returningRef.current = false;
      onZoneStateChange?.(false);
    }, reducedMotion ? 0 : EXIT_DURATION * 1000);
  }, [onZoneStateChange, reducedMotion]);

  // Escape key handler to smoothly step back
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && activeZoneId && !e.defaultPrevented && (activeZoneId !== 'window' || !isOverlayVisible)) {
        handleStepBack();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeZoneId, handleStepBack, isOverlayVisible]);

  // Clean up timeouts on unmount
  useEffect(() => {
    return () => {
      if (diveTimeoutRef.current) clearTimeout(diveTimeoutRef.current);
      if (onZoneStateChange) onZoneStateChange(false);
    };
  }, [onZoneStateChange]);

  // Scroll lock: When any internal popup/zone is open, block all studio section & page scrolling
  useEffect(() => {
    if (!activeZoneId) return;

    if (window.__lenis) {
      window.__lenis.stop();
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Intercept wheel events
    const handleWheel = (e) => {
      let el = e.target;
      while (el && el !== document.body && el !== document.documentElement) {
        const style = window.getComputedStyle(el);
        const overflowY = style.overflowY;
        if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight) {
          const atTop = el.scrollTop <= 0 && e.deltaY < 0;
          const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight && e.deltaY > 0;
          if (!atTop && !atBottom) {
            return; // Allow internal element scroll
          }
        }
        el = el.parentElement;
      }
      e.preventDefault();
    };

    // Intercept touchmove events on mobile/trackpads
    const handleTouchMove = (e) => {
      let el = e.target;
      while (el && el !== document.body && el !== document.documentElement) {
        const style = window.getComputedStyle(el);
        const overflowY = style.overflowY;
        if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight) {
          return; // Allow internal element touch scroll
        }
        el = el.parentElement;
      }
      e.preventDefault();
    };

    // Intercept keyboard scroll keys
    const handleScrollKeys = (e) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
        const tagName = e.target.tagName?.toLowerCase();
        if (['input', 'textarea', 'button'].includes(tagName)) return;
        let el = e.target;
        while (el && el !== document.body && el !== document.documentElement) {
          const style = window.getComputedStyle(el);
          if ((style.overflowY === 'auto' || style.overflowY === 'scroll') && el.scrollHeight > el.clientHeight) {
            return;
          }
          el = el.parentElement;
        }
        e.preventDefault();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('keydown', handleScrollKeys);

    return () => {
      if (window.__lenis) {
        window.__lenis.start();
      }
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('keydown', handleScrollKeys);
    };
  }, [activeZoneId]);

  return (
    <div 
      ref={containerRef}
      className={`relative w-full h-full overflow-clip select-none flex items-center justify-center transition-colors duration-500 ${
        isDark ? 'bg-[#0A0A0A]' : 'bg-white'
      }`}
      style={{ backgroundColor: isDark ? '#221919' : '#b98251' }}
    >
      
      {/* ==============================================================
          3D SPATIAL CAMERA STAGE
          Deep cinematic 3D swoop, spatial rotation and high-scale zoom
          ============================================================== */}
      <Motion.div
        initial={false}
        animate={{
          x: panX,
          y: panY,
          scale: zoom,
          rotateX: destination ? destination.rotateX * 0.42 : 0,
          rotateY: destination ? destination.rotateY * 0.42 : 0,
          rotateZ: destination ? destination.rotateZ * 0.36 : 0,
        }}
        transition={{ duration: reducedMotion ? 0 : returning ? EXIT_DURATION : ENTER_DURATION, ease: CAMERA_EASE }}
        className="relative shrink-0 will-change-transform"
        style={{
          width: sceneWidth || '100%',
          height: sceneHeight || '100%',
          transformPerspective: 1400,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* DUAL-THEME BASE STUDIO ILLUSTRATIONS WITH EASE-IN-OUT RACK-FOCUS DISSOLVE */}
        <Motion.div
          animate={blurControls}
          initial={{ filter: 'blur(0px)' }}
          className="absolute inset-0 w-full h-full pointer-events-none will-change-[filter]"
        >
          {/* Sunlit Daylight Studio */}
          <Motion.img
            src="/images/sunlit_studio.png"
            alt="Khushang's Creative Bedroom Studio - Sunlit Daylight"
            animate={{
              opacity: isDark ? 0 : 1,
              scale: isDark ? 1.012 : 1
            }}
            transition={{
              duration: 0.82,
              ease: [0.4, 0, 0.2, 1]
            }}
            className="absolute inset-0 w-full h-full object-cover object-center will-change-[opacity,transform]"
            loading="eager"
          />

          {/* Neon Night Studio */}
          <Motion.img
            src="/images/city_night_studio.png"
            alt="Khushang's Creative Bedroom Studio - Neon Night City"
            animate={{
              opacity: isDark ? 1 : 0,
              scale: isDark ? 1 : 1.012
            }}
            transition={{
              duration: 0.82,
              ease: [0.4, 0, 0.2, 1]
            }}
            className="absolute inset-0 w-full h-full object-cover object-center will-change-[opacity,transform]"
            loading="eager"
          />

          {/* Soft Twilight Veil */}
          <Motion.div
            animate={{
              opacity: isDark ? 0.25 : 0.20
            }}
            transition={{
              duration: 0.82,
              ease: [0.4, 0, 0.2, 1]
            }}
            className={`absolute inset-0 pointer-events-none mix-blend-soft-light ${
              isDark 
                ? 'bg-gradient-to-tr from-[#0f172a] via-[#1e1b4b] to-[#0284c7]' 
                : 'bg-gradient-to-tr from-[#fed7aa] via-[#fde68a] to-[#fef08a]'
            }`}
          />

          {/* Twilight Atmospheric Bloom Pulse during crossfade */}
          <Motion.div
            animate={bloomControls}
            initial={{ opacity: 0 }}
            className="absolute inset-0 pointer-events-none bg-black/35"
          />
        </Motion.div>

        {/* ==============================================================
            PHYSICAL ZONE HOTSPOTS (OVERVIEW MODE)
            Interactive tactile zones mapped on the illustration
            ============================================================== */}
        {!activeZone && (
          <div className="absolute inset-0 z-20 pointer-events-none">
            {ZONES.map((zone) => (
              <button key={zone.id} type="button" className="studio-room-marker" aria-label={zone.title}
                data-minute-detail={zone.narration} data-minute-avoid style={{ left: zone.x, top: zone.y }}
                onClick={() => handleZoneClick(zone.id)}>
                <svg viewBox="0 0 32 39" width="27" height="32" aria-hidden="true">
                  <path d="M16 1.5a13 13 0 0 0-13 13c0 8.3 10.4 19 12.4 22.4a.7.7 0 0 0 1.2 0C18.6 33.5 29 22.8 29 14.5a13 13 0 0 0-13-13Z"
                    fill="#ffffff" stroke="#3b2420" strokeWidth="2.25" />
                  <circle cx="16" cy="14.5" r="5" fill="#f35d29" stroke="#582c21" strokeWidth="1" />
                </svg>
              </button>
            ))}
          </div>
        )}

      </Motion.div>

      {/* ==============================================================
          ACTIVE ZONE INTERACTIVE WORKSPACE OVERLAY
          Crossfades during camera travel
          ============================================================== */}
      <AnimatePresence>
        {activeZone && isOverlayVisible && (
          <Motion.div
            initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.975 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.985, transition: { duration: reducedMotion ? 0 : 0.23 } }}
            transition={{ duration: reducedMotion ? 0 : 0.32, ease: [0.24, 0.6, 0.32, 1] }}
            onClick={(e) => {
              if (e.target === e.currentTarget) handleStepBack();
            }}
            className={`absolute inset-0 z-30 flex items-center justify-center bg-black/55 cursor-pointer ${
              ['window', 'monitor', 'vinyl', 'bookshelf', 'artwall', 'couch'].includes(activeZone.id) ? 'p-0' : 'p-4'
            }`}
          >
            {/* Zones with their own navigation handle dismissal. */}
            {!['window', 'monitor', 'vinyl', 'bookshelf', 'artwall', 'couch'].includes(activeZone.id) && (
              <button
                onClick={handleStepBack}
                className="absolute top-4 right-4 sm:top-6 sm:right-6 z-50 p-2.5 rounded-full bg-black/85 hover:bg-[#ff5e1a] text-white/80 hover:text-white border border-white/20 hover:border-transparent transition-all shadow-2xl cursor-pointer group"
                aria-label="Close"
                title="Close (ESC)"
              >
                <span className="px-1 text-xs font-semibold">Close</span>
              </button>
            )}

            <div 
              onClick={(e) => e.stopPropagation()} 
              className="relative w-full h-full flex items-center justify-center cursor-default pointer-events-auto"
            >
              {ActiveComponent && (
                <ActiveComponent onCloseZone={handleStepBack} />
              )}
            </div>
          </Motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
