import { useEffect, useRef, useState } from 'react';
import BrandMark from './BrandMark';
import AppleBrowserMockup from './AppleBrowserMockup';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { designData, featuredProjects } from '../constants/data';
import { CERTIFICATES_DATA } from '../constants/credentialsData';
import { featuredProjectLines } from './portfolio-guide/minuteNarration';

const sectionHeading = 'text-xl sm:text-2xl font-bold tracking-tight';
const projectTagBrands = {
  Figma: 'figma',
  'React 19': 'react',
  'Tailwind CSS': 'tailwind',
};

const projectSummaries = {
  1: {
    badge: 'SaaS Platform',
    badgeColor: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
    role: 'Product Designer & Full Stack Developer',
    desc: 'A comprehensive anime community & tracking discovery platform. Designed an immersive obsidian dark UI with frosted glassmorphism, smart search by scenario and AI vibe-based recommendation architecture. Built responsive frontend tokens and cataloging flows.',
    tags: ['Figma', 'React 19', 'Tailwind CSS', 'Design Tokens', 'SaaS Architecture'],
    year: '2024',
  },
  201: {
    badge: 'UX Research',
    badgeColor: 'bg-orange-500/15 text-orange-800 dark:text-orange-400 border-orange-500/30',
    desc: 'A desktop ordering audit for McDelivery India. I used Figma to redesign the menu, item details and cart so customers can browse and check their orders with fewer detours.',
    tags: ['Figma', 'Heuristic Evaluation', 'Ordering Flow'],
  },
  4: {
    badge: 'Product Suite',
    badgeColor: 'bg-pink-500/15 text-pink-700 dark:text-pink-400 border-pink-500/30',
    role: 'Product Designer & Interaction Architect',
    desc: 'Students can find teams with open roles for hackathons, sports and other campus activities. A structured join request helps applicants introduce themselves and gives hosts a way to review each request.',
    tags: ['Product Design', 'Figma', 'Team Discovery', 'Request Flow'],
    year: '2024',
  },
};

const projects = featuredProjects.map((project) => ({ ...project, ...projectSummaries[project.id] }));
const sliderButton = 'inline-flex min-h-10 items-center gap-1.5 px-2.5 text-xs font-semibold transition-colors enabled:hover:text-[#ae3600] dark:enabled:hover:text-[#ff8b56] disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

function SummaryProjectSlider({ isDark }) {
  const track = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  function move(direction) {
    const rail = track.current;
    const index = Math.round(rail.scrollLeft / rail.clientWidth);
    const next = Math.max(0, Math.min(projects.length - 1, index + direction));
    rail.scrollTo({
      left: next * rail.clientWidth,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  return (
    <section id="summary-featured-projects" className="flex min-w-0 flex-col gap-3" aria-roledescription="carousel" aria-labelledby="summary-work-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className={sectionHeading} id="summary-work-heading">Featured Projects</h2>
        <div className="flex items-center gap-1.5">
          <button type="button" className={sliderButton} aria-controls="summary-project-slider" onClick={() => move(-1)} disabled={activeIndex === 0}>
            <span aria-hidden="true">←</span> Previous
          </button>
          <button type="button" className={sliderButton} aria-controls="summary-project-slider" onClick={() => move(1)} disabled={activeIndex === projects.length - 1}>
            Next <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {projects[activeIndex].title}, project {activeIndex + 1} of {projects.length}
      </p>
      <div
        ref={track}
        id="summary-project-slider"
        className="grid snap-x snap-mandatory auto-cols-[100%] grid-flow-col overflow-x-auto rounded-2xl [scrollbar-width:none]"
        data-lenis-prevent-horizontal=""
        tabIndex={0}
        aria-label="Project slides"
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget;
          if (clientWidth) setActiveIndex(Math.max(0, Math.min(projects.length - 1, Math.round(scrollLeft / clientWidth))));
        }}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }}
      >
        {projects.map((project, index) => (
          <article
            key={project.id}
            className={`group grid min-w-0 snap-start snap-always items-center gap-5 rounded-2xl border p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-9 lg:p-7 ${isDark ? 'bg-[#101115] border-white/10' : 'bg-white border-black/10'}`}
            inert={index !== activeIndex}
          >
            <div className="flex min-w-0 flex-col gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xl font-bold tracking-tight sm:text-2xl">{project.title}</h3>
                <span className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${project.badgeColor}`}>{project.badge}</span>
                {project.year && <span className="text-xs text-neutral-500 dark:text-neutral-400">{project.year}</span>}
              </div>
              <p className="text-xs font-semibold text-neutral-600 sm:text-sm dark:text-neutral-300">{project.role}</p>
              <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{project.desc}</p>
              <div className="flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <span key={tag} className="inline-flex items-center gap-1 rounded border border-black/10 bg-neutral-100 px-2 py-0.5 text-[11px] text-neutral-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300">
                    {projectTagBrands[tag] && <BrandMark brand={projectTagBrands[tag]} className="h-3 w-3" />}
                    {tag}
                  </span>
                ))}
              </div>
              <Link to={project.caseStudy} data-minute-detail={featuredProjectLines[project.id]} className="mt-1 self-start text-sm font-semibold text-[#ae3600] hover:underline dark:text-[#ff8b56]">
                Read the {project.title} case study
              </Link>
            </div>
            <div className="mx-auto w-[92%] max-w-[34rem] lg:w-full">
              <AppleBrowserMockup
                src={project.image}
                alt={`${project.title} interface preview`}
                aspectRatio={project.id === 1 ? 'aspect-[16/9]' : undefined}
                className="motion-safe:group-hover:scale-[1.015]"
              />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function PortfolioSummary() {
  const { isDark } = useTheme();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const { resumeUrl } = designData.about;
  const linkedInUrl = "https://www.linkedin.com/in/khushangsingh2004";
  const email = designData.footer?.email || "designwithkhushang@gmail.com";

  return (
    <div className={`min-h-screen w-full transition-colors duration-500 font-sans ${
      isDark ? 'bg-[#08080a] text-white' : 'bg-[#F8F8F5] text-neutral-900'
    }`}>
      
      {/* MAIN EXECUTIVE RESUME CONTAINER (COMPACT PADDING & TIGHTER SPACING) */}
      <main className="max-w-[1200px] xl:max-w-[1260px] mx-auto px-4 sm:px-6 md:px-8 lg:px-10 pt-20 sm:pt-24 pb-12 sm:pb-16 flex flex-col gap-8 sm:gap-10 md:gap-12">
        
        {/* Navigation & Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-black/10 dark:border-white/10">
          <Link
            to="/"
            state={{ startPortfolio: true }}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-neutral-600 transition-colors hover:text-[#ff5e1a] dark:text-neutral-400 dark:hover:text-[#ff5e1a]"
          >
            <span aria-hidden="true">←</span> Interactive Portfolio
          </Link>

          <div className="flex items-center gap-2.5">
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#ff5e1a] px-3.5 py-1.5 text-sm font-bold text-white shadow-xs transition-all hover:bg-[#e0480a] hover:scale-[1.02] active:scale-[0.98]"
            >
              Resume <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
        
        {/* COMPACT IDENTITY & EXECUTIVE PROFILE */}
        <section id="summary-profile" className="flex flex-col gap-3.5 border-b pb-6 sm:pb-8 border-black/10 dark:border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight">
                Khushang Singh
              </h1>
              <p className="text-lg sm:text-xl font-bold tracking-tight text-neutral-600 dark:text-neutral-300">
                Product Designer & UX Engineer
              </p>
            </div>

            <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
              Open to standout roles and collaborations
            </p>
          </div>

          <p className="text-sm sm:text-base text-neutral-700 dark:text-neutral-300 leading-relaxed max-w-3xl font-normal">
            B.Tech in Computer Science & Engineering at Vellore Institute of Technology (VIT). 
            Bridging user empathy and technical execution by designing scalable design token architectures, 
            crafting complex SaaS interaction workflows and writing production-ready React code with obsessive physical craft.
          </p>

          {/* Quick Contact & Fact Strip */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-neutral-600 dark:text-neutral-400 pt-1">
            <span>India (Working Globally)</span>
            <span>·</span>
            <a href={`mailto:${email}`} className="text-[#ff5e1a] hover:underline font-bold">
              {email}
            </a>
            <span>·</span>
            <a href={linkedInUrl} target="_blank" rel="noreferrer" className="hover:text-[#ff5e1a] transition-colors">
              LinkedIn
            </a>
          </div>
        </section>

        <SummaryProjectSlider isDark={isDark} />

        {/* 2. CORE COMPETENCIES (COMPACT 4-COLUMN STRIP) */}
        <section id="summary-competencies" className="flex flex-col gap-3">
          <h2 className={sectionHeading}>Core Competencies</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {designData.hero.steps.map((step) => (
              <div
                key={step.id}
                className={`p-4 rounded-xl border transition-all ${
                  isDark 
                    ? 'bg-[#101115] border-white/10 hover:border-white/20' 
                    : 'bg-white border-black/10 hover:border-black/20 shadow-xs'
                }`}
              >
                <span className="mb-2 block text-[10px] font-bold tabular-nums text-[#ff5e1a]">
                  {step.number}
                </span>
                <h3 className="text-sm font-bold tracking-tight mb-1">
                  {step.title}
                </h3>
                <p className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed line-clamp-2">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. TECHNICAL TOOLKIT & SKILLS (COMPACT 3-COLUMN PANEL) */}
        <section id="summary-toolkit" className="flex flex-col gap-3">
          <h2 className={sectionHeading}>Technical Toolkit & Capabilities</h2>

          <div className={`p-5 sm:p-6 rounded-2xl border grid grid-cols-1 md:grid-cols-3 gap-6 ${
            isDark ? 'bg-[#101115] border-white/10' : 'bg-white border-black/10 shadow-xs'
          }`}>
            <div>
              <h3 className="mb-2.5 text-sm font-bold text-[#ae3600] dark:text-[#ff8b56]">
                Product & Systems Design
              </h3>
              <ul className="space-y-1.5 text-xs text-neutral-700 dark:text-neutral-300">
                <li>• Design Systems & Multi-Brand Libraries</li>
                <li>• High-Fidelity Interactive Prototyping (Figma)</li>
                <li>• Heuristic Evaluation & Usability Audits</li>
                <li>• User Journey Mapping & Information Architecture</li>
                <li>• Responsive Breakpoints & WCAG AA Accessibility</li>
              </ul>
            </div>

            <div>
              <h3 className="mb-2.5 text-sm font-bold text-[#ae3600] dark:text-[#ff8b56]">
                Frontend Engineering
              </h3>
              <ul className="space-y-1.5 text-xs text-neutral-700 dark:text-neutral-300">
                <li>• React 19 & Next.js Architecture</li>
                <li>• Tailwind CSS & Token Architecture</li>
                <li>• Framer Motion & Interactive Physics</li>
                <li>• Three.js & Interactive 3D</li>
                <li>• State Management & Clean Component Governance</li>
              </ul>
            </div>

            <div>
              <h3 className="mb-2.5 text-sm font-bold text-[#ae3600] dark:text-[#ff8b56]">
                Creative Tech & Tools
              </h3>
              <ul className="space-y-1.5 text-xs text-neutral-700 dark:text-neutral-300">
                <li>• Adobe Creative Cloud (Illustrator, Photoshop)</li>
                <li>• Git, GitHub & CI/CD Deployment</li>
                <li>• LLM Integration & Agentic Product Flows</li>
                <li>• Performance Auditing & Zero-Latency Pipelines</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 4. VERIFIED CERTIFICATIONS & EDUCATION (COMPACT SIDE-BY-SIDE GRID) */}
        <section id="summary-education" className="flex flex-col gap-3">
          <h2 className={sectionHeading}>Certificates & Education</h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 sm:gap-4">
            {/* Certifications (3 cards) */}
            {CERTIFICATES_DATA.map((cert) => (
              <div
                key={cert.id}
                className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                  isDark ? 'bg-[#101115] border-white/10' : 'bg-white border-black/10 shadow-xs'
                }`}
              >
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-xs font-bold tracking-tight">
                    {cert.title}
                  </h3>
                  <p className="text-[10px] text-neutral-500">{cert.date}</p>
                  <p className="text-[11px] text-neutral-600 dark:text-neutral-400 line-clamp-2">
                    {cert.summary}
                  </p>
                </div>

                <div className="pt-2 border-t border-black/10 dark:border-white/10 flex items-center justify-between text-[11px]">
                  <span className="mr-2 flex min-w-0 items-center gap-2 text-neutral-600 dark:text-neutral-300">
                    <BrandMark brand={cert.issuerBrand} className="size-6 shrink-0 object-contain" />
                    <span className="leading-tight">{cert.issuer}</span>
                  </span>
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#ff5e1a] hover:underline font-bold shrink-0"
                  >
                    Verify
                  </a>
                </div>
              </div>
            ))}

            {/* Education Card (4th card in grid) */}
            <div className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
              isDark ? 'bg-[#101115] border-white/10' : 'bg-white border-black/10 shadow-xs'
            }`}>
              <div className="flex flex-col gap-1.5">
                <h3 className="text-xs font-bold tracking-tight">
                  {designData.about.education.degree}
                </h3>
                <p className="text-[10px] text-neutral-500">{designData.about.education.year}</p>
                <p className="text-[11px] text-neutral-600 dark:text-neutral-400">
                  {designData.about.education.college}
                </p>
              </div>

              <div className="pt-2 border-t border-black/10 dark:border-white/10 flex items-center justify-between text-[11px] text-neutral-500">
                <span>Computer Science</span>
                <span className="text-emerald-500 font-bold">In Progress</span>
              </div>
            </div>
          </div>
        </section>

        {/* 5. COMPACT FOOTER CALL-TO-ACTION */}
        <section className={`p-6 sm:p-8 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left ${
          isDark 
            ? 'bg-gradient-to-br from-[#151518] to-[#0a0a0c] border-white/15' 
            : 'bg-gradient-to-br from-white to-[#F2F2ED] border-black/15 shadow-sm'
        }`}>
          <div>
            <h2 className={sectionHeading}>Let’s Create Together</h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
              Have a thoughtful product idea or a role where design and engineering meet? I’d like to hear about it.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
            <Link
              to="/#contact"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-[#ff5e1a] text-white hover:bg-[#e0480a] transition-all shadow-xs hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>Send Message</span>
            </Link>

            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold border border-black/15 dark:border-white/15 hover:border-[#ff5e1a] text-neutral-800 dark:text-neutral-200 hover:text-[#ff5e1a] transition-all"
            >
              <span>Email Directly</span>
            </a>

            <Link
              to="/"
              state={{ startPortfolio: true }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold border border-black/10 dark:border-white/10 opacity-75 hover:opacity-100 transition-opacity"
            >
              <span>Experience the Portfolio</span>
            </Link>
          </div>
        </section>

      </main>

      {/* BOTTOM COPYRIGHT STRIP */}
      <footer className={`border-t py-4 transition-colors duration-500 ${
        isDark ? 'border-white/10 bg-black/40' : 'border-black/10 bg-black/5'
      }`}>
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 md:px-10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-500">
          <p className="normal-case text-[11px]">
            © 2026 Khushang Singh. Designed and developed.
          </p>

          <button
            onClick={scrollToTop}
            aria-label="Back to top of page"
            title="Back to top"
            className={`group w-8 h-8 rounded-lg border flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer ${
              isDark
                ? 'border-white/15 bg-white/5 text-neutral-300 hover:border-[#ff5e1a] hover:text-[#ff5e1a]'
                : 'border-black/15 bg-black/5 text-neutral-700 hover:border-[#ff5e1a] hover:text-[#ff5e1a]'
            }`}
          >
            <svg 
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2.5" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              aria-hidden="true"
            >
              <line x1="12" y1="19" x2="12" y2="5" />
              <polyline points="5 12 12 5 19 12" />
            </svg>
          </button>
        </div>
      </footer>

    </div>
  );
}
