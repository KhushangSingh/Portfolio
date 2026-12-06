import { playCustomEffect } from '../../utils/soundEffects';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion as Motion, useReducedMotion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { useLoading } from '../../context/LoadingContext';
import './bayCurtains.css';

export default function BayWindowZone({ onCloseZone }) {
  const { isDark } = useTheme();
  const { startLoading, stopLoading } = useLoading();

  // Motion Video State
  const [isPlayingMotion, setIsPlayingMotion] = useState(false);
  const [dayVideoReady, setDayVideoReady] = useState(false);
  const [nightVideoReady, setNightVideoReady] = useState(false);
  const dayVideoRef = useRef(null);
  const nightVideoRef = useRef(null);

  // Mouse offset for subtle hover parallax on STILL IMAGES ONLY
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

  const [closing, setClosing] = useState(false);
  const [pull, setPull] = useState(null);
  const pointer = useRef(null);
  const skipClick = useRef(false);
  const closeTimer = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => () => {
    clearTimeout(closeTimer.current);
    stopLoading('bay-motion');
  }, [stopLoading]);

  // Soft fabric curtain closing sound synthesis
  const playCurtainSound = useCallback(() => {
    playCustomEffect(.45, (ctx, output, t) => {
      const bufferSize = ctx.sampleRate * 0.45;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.18));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(550, t);
      filter.frequency.exponentialRampToValueAtTime(140, t + 0.4);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(output);
      noise.start(t);
    });
  }, []);

  // Tactile sound for button toggle actions
  const playToggleSound = useCallback(() => {
    playCustomEffect(.06, (ctx, output, t) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, t);
      osc.frequency.exponentialRampToValueAtTime(350, t + 0.05);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(gain);
      gain.connect(output);
      osc.start(t);
      osc.stop(t + 0.06);
    });
  }, []);

  // Handle Play/Pause Motion Video
  const handleToggleMotion = () => {
    playToggleSound();
    const nextState = !isPlayingMotion;
    setIsPlayingMotion(nextState);

    if (nextState) {
      const isReady = isDark ? nightVideoReady : dayVideoReady;
      if (!isReady) {
        startLoading('bay-motion', 500, 'Buffering 4K Motion');
      }
    } else {
      stopLoading('bay-motion');
    }
  };

  const closeCurtains = useCallback(() => {
    if (closeTimer.current) return;
    setClosing(true);
    setPull(null);
    playCurtainSound();
    closeTimer.current = setTimeout(() => onCloseZone?.(), reducedMotion ? 0 : 580);
  }, [onCloseZone, playCurtainSound, reducedMotion]);

  function startPull(event, side) {
    if (!event.isPrimary || event.button !== 0 || closing) return;
    skipClick.current = false;
    pointer.current = { id: event.pointerId, x: event.clientX, offset: 0, side };
    event.currentTarget.setPointerCapture(event.pointerId);
    setPull({ side, offset: 0 });
  }

  function movePull(event) {
    const drag = pointer.current;
    if (!drag || drag.id !== event.pointerId) return;
    const direction = drag.side === 'left' ? 1 : -1;
    drag.offset = Math.max(0, Math.min(window.innerWidth * .42, (event.clientX - drag.x) * direction));
    setPull({ side: drag.side, offset: drag.offset });
  }

  function endPull(event, cancelled = false) {
    const drag = pointer.current;
    if (!drag || drag.id !== event.pointerId) return;
    pointer.current = null;
    setPull(null);
    skipClick.current = cancelled || drag.offset > 6;
    const threshold = Math.max(44, Math.min(96, window.innerWidth * .12));
    if (!cancelled && drag.offset >= threshold) closeCurtains();
  }

  useEffect(() => {
    const playing = isDark ? nightVideoRef.current : dayVideoRef.current;
    const other = isDark ? dayVideoRef.current : nightVideoRef.current;
    other?.pause();
    if (isPlayingMotion) playing?.play().catch(() => {});
    else playing?.pause();
  }, [isDark, isPlayingMotion]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      closeCurtains();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('close-studio-zone', closeCurtains);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('close-studio-zone', closeCurtains);
    };
  }, [closeCurtains]);

  // Handle mouse move for subtle parallax on still photos only
  const handleMouseMove = (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;
    setMouseOffset({ x, y });
  };

  const fullScreenContent = (
    <Motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      onMouseMove={handleMouseMove}
      data-night={isDark || undefined}
      className="bay-curtain-view fixed inset-0 z-[9990] overflow-hidden select-none bg-black flex flex-col justify-end"
    >
      {/* ==============================================================
          FULL-SCREEN HIGH-RESOLUTION PANORAMIC SCENERY (EDGE-TO-EDGE)
          - Still images: Retain smooth subtle mouse hover motion
          - Day & Night videos: ZERO hover motion, completely static
          ============================================================== */}
      <div className="absolute inset-0 w-full h-full pointer-events-none">
        {/* 1. BASE STILL PHOTOGRAPHS WITH SUBTLE HOVER PARALLAX MOTION */}

        {/* Daylight Still Panorama */}
        <Motion.img
          src="/images/bay_window_day.png"
          alt="San Francisco Bay Daylight Panoramic View"
          animate={{
            x: mouseOffset.x * -16,
            y: mouseOffset.y * -12,
            scale: 1.04
          }}
          transition={{ type: 'spring', stiffness: 90, damping: 24 }}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
            isDark
              ? 'opacity-0 filter brightness-75 pointer-events-none'
              : 'opacity-100 filter brightness-100'
          }`}
          loading="eager"
        />

        {/* Neon Night Still Panorama */}
        <Motion.img
          src="/images/bay_window_night.png"
          alt="San Francisco Bay Neon Night Panoramic View"
          animate={{
            x: mouseOffset.x * -16,
            y: mouseOffset.y * -12,
            scale: 1.04
          }}
          transition={{ type: 'spring', stiffness: 90, damping: 24 }}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
            isDark
              ? 'opacity-100 filter brightness-100'
              : 'opacity-0 filter brightness-75 pointer-events-none'
          }`}
          loading="eager"
        />

        {/* 2. DYNAMIC LIVE MOTION VIDEOS - STRICTLY ZERO HOVER MOTION */}

        {/* Daylight Motion Video */}
        <video
          ref={dayVideoRef}
          src="/videos/bay_window_day.mp4"
          preload="auto"
          playsInline
          muted
          loop
          onCanPlayThrough={() => {
            setDayVideoReady(true);
            stopLoading('bay-motion');
          }}
          onLoadedData={() => {
            setDayVideoReady(true);
            stopLoading('bay-motion');
          }}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
            isPlayingMotion && !isDark ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />

        {/* Neon Night Motion Video */}
        <video
          ref={nightVideoRef}
          src="/videos/bay_window_night.mp4"
          preload="auto"
          playsInline
          muted
          loop
          onCanPlayThrough={() => {
            setNightVideoReady(true);
            stopLoading('bay-motion');
          }}
          onLoadedData={() => {
            setNightVideoReady(true);
            stopLoading('bay-motion');
          }}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
            isPlayingMotion && isDark ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />

        {/* Ambient atmospheric depth haze */}
        <div
          className={`absolute inset-0 transition-opacity duration-1000 mix-blend-soft-light ${
            isDark
              ? 'opacity-25 bg-gradient-to-t from-[#0284c7]/20 via-transparent to-[#1e1b4b]/30'
              : 'opacity-20 bg-gradient-to-t from-[#ffedd5]/25 via-transparent to-[#bae6fd]/15'
          }`}
        />
      </div>

      <div className="bay-curtain-rail" aria-hidden="true" />
      {['left', 'right'].map((side) => (
        <React.Fragment key={side}>
          <div className="bay-curtain-sheer" data-side={side} aria-hidden="true" />
          <button type="button" aria-label={`Pull ${side} curtain`} data-side={side}
            className="bay-drape" data-closing={closing || undefined} data-pulling={pull?.side === side || undefined}
            style={{ '--curtain-pull': `${pull?.side === side ? pull.offset : 0}px` }}
            onPointerDown={(event) => startPull(event, side)} onPointerMove={movePull}
            onPointerUp={(event) => endPull(event)} onPointerCancel={(event) => endPull(event, true)}
            onLostPointerCapture={(event) => endPull(event, true)}
            onClick={(event) => { if (event.detail === 0 || !skipClick.current) closeCurtains(); }}>
            <span className="bay-drape-fabric" aria-hidden="true" />
            <span className="bay-drape-tie" aria-hidden="true" />
          </button>
        </React.Fragment>
      ))}

      {/* ==============================================================
          BOTTOM FLOATING CONTROLS
          Clean Play Live Motion toggle & Studio return button
          ============================================================== */}
      <div className="relative w-full z-40 pb-6 sm:pb-8 flex justify-center pointer-events-none">
        <div className="pointer-events-auto px-4 py-2 rounded-full bg-black/75 backdrop-blur-2xl border border-white/20 shadow-[0_15px_45px_rgba(0,0,0,0.9)] flex items-center gap-3 text-white text-xs font-mono">

          {/* PLAY / PAUSE LIVE MOTION BUTTON */}
          <Motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleToggleMotion}
            className={`px-3.5 sm:px-4 py-2 rounded-full font-mono text-xs font-bold border transition-all flex items-center gap-2 shadow-xl cursor-pointer ${
              isPlayingMotion
                ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-400/50 shadow-[0_0_20px_rgba(16,185,129,0.4)]'
                : 'bg-[#ff5e1a] hover:bg-[#e0480a] text-white border-transparent shadow-[0_0_25px_rgba(255,94,26,0.5)]'
            }`}
            title={isPlayingMotion ? 'Pause live motion' : 'Play dynamic live motion'}
          >
            {isPlayingMotion ? (
              <>
                <span>Pause Motion</span>
              </>
            ) : (
              <>
                <span>Play Live Motion</span>
              </>
            )}
          </Motion.button>

          <span className="opacity-25">|</span>

          {/* RETURN TO STUDIO BUTTON */}
          <button
            onClick={closeCurtains}
            className="px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white/90 font-mono text-xs font-medium border border-white/15 transition-all flex items-center gap-1.5 cursor-pointer group"
            aria-label="Close curtains and return to studio"
          >
            <span>Studio</span>
            <span className="text-[9px] px-1 py-0.5 rounded bg-white/10 text-gray-300 font-mono">ESC</span>
          </button>

        </div>
      </div>
    </Motion.div>
  );

  return typeof document !== 'undefined'
    ? createPortal(fullScreenContent, document.body)
    : fullScreenContent;
}
