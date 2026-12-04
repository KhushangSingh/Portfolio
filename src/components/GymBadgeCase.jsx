import { playCustomEffect } from '../utils/soundEffects';
import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import BrandMark from './BrandMark';
import { motion as Motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import './gymBadgeCase.css';

// ==========================================
// BESPOKE 18 COLLECTOR ENAMEL PINS
// Tool marks set into enamel lapel pins.
// Polished chrome/silver rims, cloisonné hard enamel fills and contact shadows.
// ==========================================
const EnamelPin = ({ id, brand, name, isHovered, isClicked, onHoverStart, onHoverEnd, onClick }) => {
  const active = isHovered || isClicked;

  return (
    <button
      type="button"
      aria-label={name}
      data-badge-id={id}
      className="relative flex items-center justify-center cursor-pointer select-none"
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      onFocus={onHoverStart}
      onBlur={onHoverEnd}
      onClick={onClick}
    >
      {/* Pin Body with Contact Shadow & Spring Lift */}
      <Motion.span
        animate={{
          scale: active ? 1.25 : 1,
          y: active ? -5 : 0
        }}
        transition={{ type: 'spring', damping: 14, stiffness: 340 }}
        className="relative flex items-center justify-center"
      >
        {/* Soft Contact Drop Shadow on Velvet */}
        <span
          className={`absolute inset-0 rounded-full transition-all duration-200 pointer-events-none ${
            active 
              ? 'opacity-90 filter blur-md bg-black/90 translate-x-1.5 translate-y-2.5 scale-90' 
              : 'opacity-70 filter blur-xs bg-black/80 translate-x-1 translate-y-1.5'
          }`}
        />

        {/* Enameled Lapel Pin Artwork */}
        <span className="badge-case-pin relative z-10 flex items-center justify-center">
          {brand ? (
            <BrandMark brand={brand} className="badge-case-pin-mark" />
          ) : (
            <span className="px-1 text-center text-[8px] font-semibold leading-tight text-neutral-900">{name}</span>
          )}
        </span>
      </Motion.span>
    </button>
  );
};

function BadgeTooltip({ badge, caseRef, isDark }) {
  const tooltipRef = useRef(null);

  useLayoutEffect(() => {
    const anchor = caseRef.current.querySelector(`[data-badge-id="${badge.id}"]`);
    const tooltip = tooltipRef.current;
    let frame;
    const place = () => {
      const box = anchor.getBoundingClientRect();
      const width = tooltip.offsetWidth;
      const height = tooltip.offsetHeight;
      const left = Math.min(window.innerWidth - width - 8, Math.max(8, box.left + (box.width - width) / 2));
      const top = box.top - height - 12 > 7 ? box.top - height - 12 : box.bottom + 10;
      tooltip.style.left = `${Math.round(left)}px`;
      tooltip.style.top = `${Math.round(top)}px`;
      frame = requestAnimationFrame(place);
    };
    place();
    return () => cancelAnimationFrame(frame);
  }, [badge.id, caseRef]);

  return createPortal(
    <div ref={tooltipRef} className={`badge-case-tooltip${isDark ? ' badge-case-tooltip--night' : ''}`} role="tooltip">
      <strong>{badge.name}</strong>
      <span>{badge.work}</span>
    </div>,
    document.body,
  );
}

// ==========================================
// METALLIC HARDWARE ACCESSORIES
// ==========================================

// Front Wall Chrome Toggle Draw Latch
const FrontChromeLatch = ({ isOpen, onToggle }) => (
  <button
    type="button"
    onClick={(e) => {
      e.stopPropagation();
      onToggle();
    }}
    className="relative grid place-items-center w-5 h-7 sm:w-6 sm:h-8 cursor-pointer"
    aria-label={isOpen ? "Close badge case" : "Open badge case"}
  >
    <div className="w-5 h-7 rounded-sm bg-gradient-to-b from-[#F1F5F9] via-[#CBD5E1] to-[#64748B] border border-[#1E293B] shadow-[0_2px_4px_rgba(0,0,0,0.6)] flex flex-col items-center justify-between py-0.5">
      <div className="w-full flex justify-between px-0.5">
        <span className="w-0.5 h-0.5 rounded-full bg-[#0F172A]" />
        <span className="w-0.5 h-0.5 rounded-full bg-[#0F172A]" />
      </div>

      <div className="w-3.5 h-3.5 rounded-sm bg-gradient-to-b from-[#FFFFFF] via-[#E2E8F0] to-[#94A3B8] border border-[#0F172A] shadow-inner flex items-center justify-center">
        <span className="w-1.5 h-1.5 rounded-full bg-[#EA580C] shadow-sm" />
      </div>

      <div className="w-full flex justify-between px-0.5">
        <span className="w-0.5 h-0.5 rounded-full bg-[#0F172A]" />
        <span className="w-0.5 h-0.5 rounded-full bg-[#0F172A]" />
      </div>
    </div>

    {/* Silver Wire Bail Loop */}
    <div 
      className={`absolute left-1/2 -translate-x-1/2 transition-all duration-300 pointer-events-none ${
        isOpen ? '-top-2.5 w-4 h-3.5' : '-top-1.5 w-4 h-2.5'
      }`}
    >
      <svg viewBox="0 0 20 16" className="w-full h-full" fill="none">
        <path
          d={isOpen ? "M2 14 C2 2, 18 2, 18 14" : "M2 14 C2 5, 18 5, 18 14"}
          stroke="#E2E8F0"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d={isOpen ? "M2 14 C2 2, 18 2, 18 14" : "M2 14 C2 5, 18 5, 18 14"}
          stroke="#0F172A"
          strokeWidth="0.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
  </button>
);

// Glass Lid Top Chrome Latch Brackets
const LidTopLatchBracket = () => (
  <div className="relative w-6 h-5 flex flex-col items-center pointer-events-none">
    {/* Silver Wire Loop pointing upward */}
    <div className="w-4 h-2.5 rounded-t-sm border-t-2 border-x-2 border-[#E2E8F0] bg-transparent shadow-sm" />
    {/* Chrome Clasp Base */}
    <div className="w-5 h-3 rounded-sm bg-gradient-to-b from-[#FFFFFF] via-[#CBD5E1] to-[#64748B] border border-[#1E293B] shadow-sm flex items-center justify-center">
      <span className="w-2.5 h-1.5 rounded-xs bg-[#0F172A]" />
    </div>
  </div>
);

// Heavy Duty Chrome Hinge
const ChromeHingeBracket = () => (
  <div className="w-8 h-4 bg-gradient-to-r from-[#64748B] via-[#F8FAFC] to-[#475569] border border-[#1E293B] rounded-sm shadow-sm flex items-center justify-center pointer-events-none">
    <div className="w-6 h-1.5 bg-[#0F172A] rounded-sm" />
  </div>
);

// ==========================================
// GYMBADGECASE MAIN COMPONENT
// ==========================================
export const GymBadgeCase = () => {
  const { isDark } = useTheme();
  const [hoveredBadgeId, setHoveredBadgeId] = useState(null);
  const [clickedBadgeId, setClickedBadgeId] = useState(null);
  const [isCaseHovered, setIsCaseHovered] = useState(false);
  const [isOpen, setIsOpen] = useState(true);

  // Container & Scroll In-View Observer
  const sectionRef = useRef(null);
  useEffect(() => {
    if (typeof IntersectionObserver !== 'function') return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setIsOpen(true);
    }, { rootMargin: '-60px 0px' });
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  // Parallax subtle tilt
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handlePointerMove = (e) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const rotateY = ((x / rect.width) - 0.5) * 5;
    const rotateX = -((y / rect.height) - 0.5) * 5;
    setTilt({ x: rotateX, y: rotateY });
  };

  const handlePointerLeave = () => {
    setTilt({ x: 0, y: 0 });
    setHoveredBadgeId(null);
    setIsCaseHovered(false);
  };

  // Sound synthesis for tactile latch snap
  const playLatchSound = (closing) => {
    playCustomEffect(.08, (ctx, output, now) => {
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(closing ? 1200 : 700, now);
      osc.frequency.exponentialRampToValueAtTime(closing ? 250 : 1600, now + 0.06);
      
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      
      osc.connect(gain);
      gain.connect(output);
      osc.start(now);
      osc.stop(now + 0.08);
    });
  };

  const toggleLid = () => {
    playLatchSound(isOpen);
    setIsOpen(prev => !prev);
  };

  // 18 Badges in the exact 5 - 6 - 7 row distribution matching reference images
  const row1Badges = [
    { id: 'figma', brand: 'figma', name: 'Figma', work: 'UI Systems & Multi-Brand Libraries' },
    { id: 'creative-cloud', name: 'Adobe Creative Cloud', work: 'Vector Design & Asset Production' },
    { id: 'adobe', name: 'Adobe Suite', work: 'Visual Design & Layout Production' },
    { id: 'react', brand: 'react', name: 'React 19', work: 'Web Apps & State Architecture' },
    { id: 'tailwind', brand: 'tailwind', name: 'Tailwind CSS', work: 'Design Tokens & Utility Styling' }
  ];

  const row2Badges = [
    { id: 'openai', brand: 'openai', name: 'OpenAI', work: 'LLM Pipelines & Agentic Workflows' },
    { id: 'inkscape', brand: 'inkscape', name: 'Inkscape', work: 'Vector Paths & SVG Geometry' },
    { id: 'midjourney', name: 'Prototyping', work: 'High-Fidelity Interaction Flows' },
    { id: 'notion', brand: 'notion', name: 'Notion', work: 'Documentation & Knowledge Systems' },
    { id: 'framer', brand: 'motion', name: 'Framer Motion', work: 'Spring Physics & Layout Animations' },
    { id: 'git', brand: 'git', name: 'Git & GitHub', work: 'Version Control & Releases' }
  ];

  const row3Badges = [
    { id: 'vscode', brand: 'vscode', name: 'VS Code', work: 'Code Editing & TypeScript' },
    { id: 'storybook', brand: 'storybook', name: 'Storybook', work: 'Component Isolation & Docs' },
    { id: 'threejs', brand: 'threejs', name: 'Three.js', work: 'Custom Shaders & 3D Math' },
    { id: 'design-systems', name: 'Design Systems', work: 'Component Governance & Specs' },
    { id: 'procreate', brand: 'procreate', name: 'Procreate', work: 'Digital Art & Storyboards' },
    { id: 'sketch', brand: 'sketch', name: 'Sketch', work: 'Vector Design & Tokens' },
    { id: 'webgl', brand: 'webgl', name: 'WebGL & GLSL', work: 'GPU Shaders & Graphics Engines' }
  ];

  const activeBadge = [...row1Badges, ...row2Badges, ...row3Badges]
    .find((badge) => badge.id === (hoveredBadgeId || clickedBadgeId));

  return (
    <div
      ref={sectionRef}
      id="gym-badge-case"
      data-no-cursor="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="w-full flex flex-col items-center select-none pt-28 sm:pt-36 lg:pt-48 pb-4 overflow-visible"
    >
      {/* ==============================================================
          THE STUDIO STAGE
          Transforms smoothly between:
          - Image 1 (Default): 3/4 Isometric Perspective Pose on Studio Desk
          - Image 2 (Hover/Click): Straight-on Front-Facing Top-Down Display Pose
          ============================================================== */}
      <div 
        className="relative w-full max-w-[460px] sm:max-w-[500px] lg:max-w-[520px] perspective-[1300px] touch-pan-y overflow-visible flex flex-col items-center cursor-pointer"
        onMouseEnter={() => setIsCaseHovered(true)}
        onMouseLeave={() => {
          setIsCaseHovered(false);
          setHoveredBadgeId(null);
        }}
      >
        
        {/* Soft Ambient Contact Shadow Under Case */}
        <div 
          className="absolute inset-2 rounded-3xl pointer-events-none -z-30 filter blur-xl transition-all duration-500"
          style={{
            background: isDark
              ? 'radial-gradient(ellipse at 50% 60%, rgba(234,88,12,0.2) 0%, rgba(0,0,0,0.7) 50%, transparent 75%)'
              : 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.02) 45%, transparent 70%)',
            transform: isCaseHovered
              ? 'translateZ(-40px) translateY(18px) scale(1.02)'
              : 'translateZ(-40px) translateY(22px) scale(0.96)',
            opacity: isDark ? 0.7 : 0.5
          }}
        />

        {/* ==============================================================
            3D BRIEFCASE CHASSIS
            - Default: rotateX: 48, rotateY: -5, rotateZ: 32 (Exact match to reference presentation box)
            - Hovered: rotateX: 20, rotateY: 0, rotateZ: 0 (Straight-on Accessible Inspection)
            ============================================================== */}
        <Motion.div
          animate={{
            rotateX: isCaseHovered ? (20 + tilt.x * 0.05) : (48 + tilt.x * 0.08),
            rotateY: isCaseHovered ? (0 + tilt.y * 0.04) : (-5 + tilt.y * 0.08),
            rotateZ: isCaseHovered ? 0 : (32 + tilt.y * 0.03),
            scale: isCaseHovered ? 1.02 : 0.94,
            y: isCaseHovered ? 0 : 8
          }}
          transition={{ 
            type: 'spring', 
            damping: 22, 
            stiffness: 125, 
            mass: 0.9 
          }}
          data-minute-detail="credentials"
          className="badge-case-chassis relative w-full aspect-[16/10.5] select-none will-change-transform"
          style={{
            transformStyle: 'preserve-3d'
          }}
        >
          <div className="badge-case-base" aria-hidden="true" />
          <div className="badge-case-wall badge-case-wall--left" aria-hidden="true" />
          <div className="badge-case-wall badge-case-wall--right" aria-hidden="true" />
          <div className="badge-case-wall badge-case-wall--back" aria-hidden="true" />
          <div className="badge-case-wall badge-case-wall--front">
            <div className="badge-case-front-plate" aria-hidden="true" />
            <div className="badge-case-latch badge-case-latch--left">
              <FrontChromeLatch isOpen={isOpen} onToggle={toggleLid} />
            </div>
            <div className="badge-case-latch badge-case-latch--right">
              <FrontChromeLatch isOpen={isOpen} onToggle={toggleLid} />
            </div>
          </div>
          <div className="badge-case-rim">
            <div className="badge-case-cushion flex flex-col justify-around">
              {/* ROW 1: 5 PINS (Centered, matching photo) */}
              <div className="relative z-20 flex justify-center items-center gap-[clamp(4px,2.1vw,23px)] w-full overflow-visible">
                {row1Badges.map((badge) => (
                  <EnamelPin
                    key={badge.id}
                    id={badge.id}
                    brand={badge.brand}
                    name={badge.name}
                    isHovered={hoveredBadgeId === badge.id}
                    isClicked={clickedBadgeId === badge.id}
                    onHoverStart={() => setHoveredBadgeId(badge.id)}
                    onHoverEnd={() => setHoveredBadgeId(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setClickedBadgeId(prev => prev === badge.id ? null : badge.id);
                    }}
                  />
                ))}
              </div>

              {/* ROW 2: 6 PINS (Centered, matching photo) */}
              <div className="relative z-20 flex justify-center items-center gap-[clamp(3px,1.7vw,17px)] w-full overflow-visible">
                {row2Badges.map((badge) => (
                  <EnamelPin
                    key={badge.id}
                    id={badge.id}
                    brand={badge.brand}
                    name={badge.name}
                    isHovered={hoveredBadgeId === badge.id}
                    isClicked={clickedBadgeId === badge.id}
                    onHoverStart={() => setHoveredBadgeId(badge.id)}
                    onHoverEnd={() => setHoveredBadgeId(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setClickedBadgeId(prev => prev === badge.id ? null : badge.id);
                    }}
                  />
                ))}
              </div>

              {/* ROW 3: 7 PINS (Centered, matching photo) */}
              <div className="relative z-20 flex justify-center items-center gap-[clamp(2px,1.2vw,13px)] w-full overflow-visible">
                {row3Badges.map((badge) => (
                  <EnamelPin
                    key={badge.id}
                    id={badge.id}
                    brand={badge.brand}
                    name={badge.name}
                    isHovered={hoveredBadgeId === badge.id}
                    isClicked={clickedBadgeId === badge.id}
                    onHoverStart={() => setHoveredBadgeId(badge.id)}
                    onHoverEnd={() => setHoveredBadgeId(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setClickedBadgeId(prev => prev === badge.id ? null : badge.id);
                    }}
                  />
                ))}
              </div>

            </div>

          </div>

          {/* ==========================================================
              6. HINGED TRANSPARENT GLASS LID (Open upright perpendicular, shorter height)
              ========================================================== */}
          <Motion.div
            animate={{
              rotateX: isOpen ? (isCaseHovered ? -87 : -78) : -179.5,
              height: isOpen ? (isCaseHovered ? '67%' : '72%') : '100%',
              z: 3
            }}
            transition={{ 
              type: 'spring', 
              damping: 22, 
              stiffness: 110, 
              mass: 0.95 
            }}
            onClick={toggleLid}
            className={`absolute left-0 right-0 rounded-2xl z-40 transition-shadow duration-500 ${
              isOpen ? 'pointer-events-none' : 'cursor-pointer pointer-events-auto'
            }`}
            style={{
              bottom: '100%',
              transformOrigin: 'bottom center',
              transformStyle: 'preserve-3d'
            }}
          >
            <div className="badge-case-lid-rim" aria-hidden="true">
              <div className="badge-case-glass" />
            </div>
            {/* Top Rim Chrome Latch Loops (Mounted at 22% and 78% width on the TOP rim, pointing UP) */}
            <div className="absolute -top-3 left-[22%] -translate-x-1/2 pointer-events-none">
              <LidTopLatchBracket />
            </div>
            <div className="absolute -top-3 left-[78%] -translate-x-1/2 pointer-events-none">
              <LidTopLatchBracket />
            </div>

            {/* Heavy-Duty Chrome Hinges along bottom seam */}
            <div className="absolute -bottom-1 left-[20%] -translate-x-1/2 z-30 pointer-events-none">
              <ChromeHingeBracket />
            </div>
            <div className="absolute -bottom-1 left-[80%] -translate-x-1/2 z-30 pointer-events-none">
              <ChromeHingeBracket />
            </div>
          </Motion.div>

        </Motion.div>

      </div>

      {isOpen && activeBadge && <BadgeTooltip badge={activeBadge} caseRef={sectionRef} isDark={isDark} />}
    </div>
  );
};

export default GymBadgeCase;
