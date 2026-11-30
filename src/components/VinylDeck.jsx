import { useEffect, useId, useRef, useState } from 'react';
import { motion as Motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useMusic } from '../context/MusicContext';
import { favoriteTrack } from '../constants/favoriteTrack';

const PARKED = 0;
const PLAYING = -45;
const RECORD_EDGE = -25;
const HINGE_X = 126;
const HINGE_Y = 22;

export default function VinylDeck({ full = false, rpm = '33' }) {
  const { isPlaying, playMusic, pauseMusic } = useMusic();
  const reduceMotion = useReducedMotion();
  const namespace = useId();
  const id = (name) => `${namespace}-${name}`;
  const paint = (name) => `url(#${id(name)})`;
  const deckRef = useRef(null);
  const tonearmRef = useRef(null);
  const drag = useRef(null);
  const [initialAngle] = useState(() => isPlaying ? PLAYING : PARKED);
  const angle = useMotionValue(initialAngle);
  const spring = useSpring(angle, { stiffness: 220, damping: 24, mass: 0.8 });

  useEffect(() => spring.on('change', (value) => {
    tonearmRef.current?.setAttribute('transform', `rotate(${value} ${HINGE_X} ${HINGE_Y})`);
  }), [spring]);

  useEffect(() => {
    if (drag.current) return;
    const next = isPlaying ? PLAYING : PARKED;
    angle.set(next);
    if (reduceMotion) spring.jump(next);
  }, [angle, isPlaying, reduceMotion, spring]);

  function setPlayback(next) {
    const target = next ? PLAYING : PARKED;
    angle.set(target);
    if (reduceMotion) spring.jump(target);
    if (next) playMusic();
    else pauseMusic();
  }

  function grabTonearm(event) {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, started: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function dragTonearm(event) {
    const start = drag.current;
    if (start?.id !== event.pointerId) return;
    if (!start.started && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 4) return;
    const matrix = deckRef.current?.getScreenCTM();
    if (!matrix) return;
    start.started = true;
    const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const down = Math.atan2(local.y - HINGE_Y, Math.max(10, HINGE_X - local.x)) * 180 / Math.PI;
    const next = -Math.max(0, Math.min(62, down));
    angle.set(next);
    spring.jump(next);
    if (next > RECORD_EDGE && isPlaying) pauseMusic();
  }

  function releaseTonearm(event) {
    const start = drag.current;
    if (start?.id !== event.pointerId) return;
    drag.current = null;
    setPlayback(start.started ? angle.get() <= RECORD_EDGE : !isPlaying);
  }

  function cancelDrag(event) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    setPlayback(isPlaying);
  }

  function toggleOnKey(event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    setPlayback(!isPlaying);
  }

  return (
    <svg
      ref={deckRef}
      viewBox={full ? "0 0 232 208" : "0 0 130 208"}
      preserveAspectRatio={full ? "xMidYMid meet" : "none"}
      aria-label={full ? "Studio turntable" : "Hero turntable"}
      className="w-full h-full overflow-hidden select-none block"
      style={{ shapeRendering: 'geometricPrecision' }}
    >
      <defs>
        <clipPath id={id("deck-clip")}>
          <rect x="0" y="0" width={full ? 232 : 130} height="208" />
        </clipPath>

        {/* Website Themed Consistent Orange Base Plinth Lighting (Consistent in both Light & Dark modes) */}
        <linearGradient id={id("plinth-orange")} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ff7a3d" />
          <stop offset="25%" stopColor="#ff5e1a" />
          <stop offset="85%" stopColor="#ea4e0c" />
          <stop offset="100%" stopColor="#c73c02" />
        </linearGradient>

        {/* Polished Chrome Metallic Reflections */}
        <linearGradient id={id("chrome-reflect")} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1a1a1a" />
          <stop offset="22%" stopColor="#7a7a7a" />
          <stop offset="38%" stopColor="#ffffff" />
          <stop offset="52%" stopColor="#9a9a9a" />
          <stop offset="70%" stopColor="#2c2c2c" />
          <stop offset="86%" stopColor="#f0f0f0" />
          <stop offset="100%" stopColor="#141414" />
        </linearGradient>

        {/* Unified Tonearm Wand Cylindrical Sheen */}
        <linearGradient id={id("wand-metal")} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0d0d0d" />
          <stop offset="28%" stopColor="#484848" />
          <stop offset="50%" stopColor="#ffffff" />
          <stop offset="75%" stopColor="#606060" />
          <stop offset="100%" stopColor="#141414" />
        </linearGradient>

        {/* Headshell Reflective Glint */}
        <linearGradient id={id("headshell-glint")} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#151515" />
          <stop offset="40%" stopColor="#505050" />
          <stop offset="60%" stopColor="#ffffff" />
          <stop offset="80%" stopColor="#303030" />
          <stop offset="100%" stopColor="#0d0d0d" />
        </linearGradient>

        {/* Anisotropic Vinyl Light Reflection Fan */}
        <linearGradient id={id("vinyl-sheen-a")} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="transparent" />
          <stop offset="42%" stopColor="rgba(255,255,255,0.02)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.22)" />
          <stop offset="58%" stopColor="rgba(255,255,255,0.02)" />
          <stop offset="100%" stopColor="transparent" />
        </linearGradient>

        <linearGradient id={id("vinyl-sheen-b")} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="transparent" />
          <stop offset="42%" stopColor="rgba(255,255,255,0.02)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.18)" />
          <stop offset="58%" stopColor="rgba(255,255,255,0.02)" />
          <stop offset="100%" stopColor="transparent" />
        </linearGradient>
      </defs>

      <g clipPath={paint("deck-clip")}>
        {/* 1. ORANGE BOARD BASE: Fills deck completely edge-to-edge (directly placed on hero) */}
        <rect x="0" y="0" width={full ? 232 : 130} height="208" fill={paint("plinth-orange")} />
        {/* Lower seam */}
        <line x1="0" y1="192" x2={full ? 232 : 130} y2="192" stroke="rgba(0,0,0,0.4)" strokeWidth="1.5" />
        <line x1="0" y1="193.5" x2={full ? 232 : 130} y2="193.5" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" />

        {/* 2. HALF-HIDDEN PLATTER & VINYL DISC (Center anchored right at right edge: cx=130, cy=118) */}
        {/* Recessed Platter Well */}
        <circle cx="130" cy="118" r="92" fill="#080808" stroke="rgba(0,0,0,0.6)" strokeWidth="3" />
        {/* Machined Chrome Rim */}
        <circle cx="130" cy="118" r="89" fill="none" stroke={paint("chrome-reflect")} strokeWidth="3.5" />
        <circle cx="130" cy="118" r="87" fill="#141414" />

        {/* ROTATING RECORD BODY: ONLY LEFT HALF VISIBLE, RIGHT HALF HIDDEN OFF-SCREEN */}
        <Motion.g
          animate={{ rotate: isPlaying && !reduceMotion ? 360 : 0 }}
          transition={isPlaying && !reduceMotion ? { repeat: Infinity, duration: rpm === '45' ? 2.05 : 2.8, ease: 'linear' } : { duration: 0 }}
          style={{ transformOrigin: '130px 118px' }}
          data-no-cursor="true"
          className="cursor-pointer"
          onClick={() => setPlayback(!isPlaying)}
        >
          {/* Black Vinyl Disc Body */}
          <circle cx="130" cy="118" r="85" fill="#0a0a0a" stroke="#1c1c1c" strokeWidth="1" />

          {/* Concentric Sound Micro-Grooves (Outer rim 80 to inner 38) */}
          <circle cx="130" cy="118" r="80" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.8" />
          <circle cx="130" cy="118" r="74" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.6" />
          <circle cx="130" cy="118" r="68" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
          <circle cx="130" cy="118" r="62" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.7" />
          <circle cx="130" cy="118" r="56" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.9" />
          <circle cx="130" cy="118" r="50" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
          <circle cx="130" cy="118" r="44" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.8" />
          <circle cx="130" cy="118" r="38" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />

          {/* Smooth Run-out Groove */}
          <circle cx="130" cy="118" r="36" fill="none" stroke="#121212" strokeWidth="2.5" />
          <path d="M 130 82 A 36 36 0 0 1 162 104" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="0.6" />

          {/* Shiny Anisotropic Light Reflections (Spin with the grooves) */}
          <circle cx="130" cy="118" r="83" fill={paint("vinyl-sheen-a")} pointerEvents="none" />
          <circle cx="130" cy="118" r="83" fill={paint("vinyl-sheen-b")} pointerEvents="none" />
        </Motion.g>

        {/*
          STATIONARY ENLARGED CENTER ORANGE LABEL:
          Enlarged from r=25 to r=35 to comfortably fit song & musician names.
          Positioned OUTSIDE motion.g so the typography stays completely FIXED, clear and visible!
        */}
        <g pointerEvents="none">
          {/* Center Label: Website Themed Orange Base (Enlarged to r=35) */}
          <circle cx="130" cy="118" r="35" fill={paint("plinth-orange")} stroke="rgba(0,0,0,0.6)" strokeWidth="1.4" />

          {/* Concentric Decorative Rings */}
          <circle cx="130" cy="118" r="31.5" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.6" />
          <circle cx="130" cy="118" r="28.5" fill="none" stroke="rgba(0,0,0,0.2)" strokeWidth="0.5" />
          <circle cx="130" cy="118" r="13.5" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="0.5" />

          {/* Center Label Typography (Fixed, Visible, High-Contrast in Website Signature Font 'Bricolage Grotesque' - NEVER ROTATES) */}
          <text
            x={full ? 130 : 112}
            y="98"
            textAnchor="middle"
            fill="rgba(255,255,255,0.85)"
            fontSize="2.2"
            fontFamily="'Bricolage Grotesque', sans-serif"
            fontWeight="700"
            letterSpacing="0.9"
          >
            HIGH FIDELITY
          </text>

          <text
            x={full ? 130 : 112}
            y="106"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="3.3"
            fontFamily="'Bricolage Grotesque', sans-serif"
            fontWeight="800"
            letterSpacing="0.7"
          >
            {favoriteTrack.artist.toUpperCase()}
          </text>

          <text
            x={full ? 130 : 112}
            y="116"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="5.1"
            fontFamily="'Bricolage Grotesque', sans-serif"
            fontWeight="800"
            letterSpacing="0.4"
          >
            {favoriteTrack.title.toUpperCase()}
          </text>

          {/* Vintage Vinyl Center Divider Line */}
          <line x1={full ? 120 : 102} y1="119.5" x2={full ? 140 : 122} y2="119.5" stroke="rgba(255,255,255,0.35)" strokeWidth="0.4" />

          <text
            x={full ? 130 : 112}
            y="124"
            textAnchor="middle"
            fill="rgba(255,245,230,0.95)"
            fontSize="2.4"
            fontFamily="'Bricolage Grotesque', sans-serif"
            fontWeight="700"
            letterSpacing="0.5"
          >
            {rpm === "45" ? "45 RPM" : "33 RPM"} &middot; STEREO
          </text>

          <text
            x={full ? 130 : 112}
            y="130.5"
            textAnchor="middle"
            fill="rgba(255,255,255,0.7)"
            fontSize="2.0"
            fontFamily="'Bricolage Grotesque', sans-serif"
            fontWeight="700"
            letterSpacing="0.6"
          >
            SIDE A • LP-2026
          </text>

          {/* Spindle Pin */}
          <circle cx="130" cy="118" r="4.2" fill="#0d0d0d" stroke="rgba(255,255,255,0.5)" strokeWidth="0.8" />
          <circle cx="130" cy="118" r="2.4" fill={paint("chrome-reflect")} />
          <circle cx="129.2" cy="117.2" r="0.7" fill="#ffffff" />
        </g>

        {/* 3. FIXED HINGE BASE: Anchored at (cx=126, cy=22) near top-right cut-off boundary */}
        <g>
          <circle cx={HINGE_X} cy={HINGE_Y} r="14" fill="#141414" stroke="#282828" strokeWidth="1" />
          <circle cx={HINGE_X} cy={HINGE_Y} r="9.5" fill={paint("chrome-reflect")} />
          <circle cx={HINGE_X} cy={HINGE_Y} r="4.5" fill="#1a1a1a" />
        </g>

        {/* 4. UPPER REST CRADLE (On the left where the extended stylus rests horizontally when stopped) */}
        <g transform="translate(12, 14)">
          <rect x="0" y="0" width="8" height="15" rx="2" fill="#181818" stroke="#3d3d3d" strokeWidth="0.8" />
          <path d="M 0 3 L 8 3 L 6.5 8 L 1.5 8 Z" fill="#2d2d2d" stroke="rgba(255,255,255,0.2)" strokeWidth="0.5" />
          <circle cx="4" cy="5.5" r="1" fill="#ff5e1a" opacity="0.6" />
        </g>

        {/*
          5. UNIFIED TONEARM: Pivots STRICTLY and EXCLUSIVELY around the fixed hinge at (126, 22).
          The hinge point is 100% stationary and never moves.
          Only the middle and left side front part move up and down with dragging!
        */}
        <g
          ref={tonearmRef}
          transform={`rotate(${initialAngle} ${HINGE_X} ${HINGE_Y})`}
          onPointerDown={grabTonearm}
          onPointerMove={dragTonearm}
          onPointerUp={releaseTonearm}
          onPointerCancel={cancelDrag}
          onLostPointerCapture={cancelDrag}
          onKeyDown={toggleOnKey}
          role="button"
          tabIndex={0}
          aria-label={isPlaying ? 'Lift the tonearm' : 'Drop the tonearm'}
          data-tonearm=""
          data-no-cursor="true"
          className="cursor-grab active:cursor-grabbing select-none"
          style={{ touchAction: 'none' }}
        >
          {/* Expanded Pointer Hitbox around the stick for effortless grabbing & clicking */}
          <rect x="12" y="6" width="118" height="38" fill="rgba(0,0,0,0.001)" pointerEvents="all" />

          {/* Hinge Center Pivot Cap at (126, 22) */}
          <circle cx={HINGE_X} cy={HINGE_Y} r="3.8" fill="#ff5e1a" stroke={paint("chrome-reflect")} strokeWidth="0.8" />

          {/* Continuous Extended Metallic Tonearm Wand: Runs from right hinge (126, 22) to left headshell (36, 22) */}
          <rect
            x="36"
            y="20.4"
            width="90"
            height="3.2"
            rx="1.6"
            fill={paint("wand-metal")}
            stroke="rgba(0,0,0,0.8)"
            strokeWidth="0.5"
          />

          {/* Front Headshell: FUSED to wand on the LEFT */}
          <path
            d="M 36 20.4 L 20 20.4 L 14 26 L 36 26 Z"
            fill="#121212"
            stroke="#2a2a2a"
            strokeWidth="1"
          />

          {/* Silver Specular Badge on Headshell */}
          <rect
            x="22"
            y="21.4"
            width="10"
            height="3.2"
            rx="0.5"
            fill={paint("headshell-glint")}
            stroke="rgba(255,255,255,0.4)"
            strokeWidth="0.5"
          />

          {/* Finger-Lift Cue Lever */}
          <path
            d="M 24 20.4 C 24 13 28 11 32 11"
            fill="none"
            stroke={paint("chrome-reflect")}
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Iconic Orange Stylus Guard */}
          <path d="M 18 24 L 26 24 L 24 28 L 16 28 Z" fill="#ff5e1a" stroke="#d94508" strokeWidth="0.6" />

          {/* Fine Silver Needle Point (Mounts firmly onto Vinyl Grooves in Play Mode) */}
          <line x1="20" y1="28" x2="20" y2="31.5" stroke="#f0f0f0" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="20" cy="31.5" r="0.8" fill={isPlaying ? "#ff5e1a" : "#ffffff"} />
        </g>
      </g>
    </svg>
  );
}
