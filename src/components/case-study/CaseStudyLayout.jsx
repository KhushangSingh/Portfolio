import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { featuredProjects } from '../../constants/data';
import { useTheme } from '../../context/ThemeContext';
import { playSoundEffect } from '../../utils/soundEffects';
import AppleBrowserMockup from '../AppleBrowserMockup';
import './caseStudyLayout.css';

export function CaseStudyBackLink({ section, className, short = false }) {
  const { state } = useLocation();
  const archiveSection = state?.archiveSection || section;
  const label = archiveSection ? 'Back to project archive' : 'Back to selected work';

  return (
    <Link
      className={className}
      to={archiveSection ? `/projects?category=${archiveSection}` : '/#project-showcase'}
      aria-label={label}
      onClick={() => playSoundEffect('close')}
    >
      {short ? 'Back' : label}
    </Link>
  );
}

export function RelatedCaseStudies({ current }) {
  const heading = useId();
  const projects = featuredProjects.filter((project) => project.caseStudy !== current).slice(0, 2);

  return (
    <nav className="case-study-related" aria-labelledby={heading}>
      <h2 id={heading}>Explore more projects</h2>
      <div className="case-study-related-links">
        {projects.map(({ title, caseStudy, image }) => (
          <Link key={caseStudy} to={caseStudy} className="case-study-related-project" onClick={() => playSoundEffect('select')}>
            <AppleBrowserMockup src={image} alt="" className="case-study-related-browser">
              <span className="case-study-related-overlay">
                <span className="case-study-related-label">{title}</span>
              </span>
            </AppleBrowserMockup>
          </Link>
        ))}
      </div>
    </nav>
  );
}

export default function CaseStudyLayout({ title, chapters, section, className, accent, accentInk, articleRef, children }) {
  const { isDark } = useTheme();
  const { hash, key, state } = useLocation();
  const navId = useId();
  const contentRef = useRef(null);
  const toggleRef = useRef(null);
  const [active, setActive] = useState(chapters[0][0]);
  const [isOpen, setIsOpen] = useState(false);
  const activeLabel = chapters.find(([id]) => id === active)?.[1];
  const sectionLinks = new Map();
  for (const [id, label] of chapters) {
    if (!sectionLinks.has(label)) sectionLinks.set(label, id);
  }

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--project-accent', accent);
    return () => root.style.removeProperty('--project-accent');
  }, [accent]);

  useLayoutEffect(() => {
    const anchor = hash.slice(1);
    const destination = chapters.slice(1).some(([id]) => id === anchor) && document.getElementById(anchor);
    if (destination) destination.scrollIntoView();
    else if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
  }, [chapters, hash, key]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${title} Case Study · Khushang Singh`;
    return () => { document.title = previousTitle; };
  }, [title]);

  useEffect(() => {
    const content = contentRef.current;
    const sections = chapters.map(([id]) => document.getElementById(id)).filter(Boolean);
    let frame = 0;

    function updateActiveChapter() {
      frame = 0;
      const readingLine = Math.min(260, window.innerHeight * .36);
      const atBottom = window.scrollY > 0
        && document.documentElement.scrollHeight - window.innerHeight - window.scrollY < 2;
      const chapter = atBottom ? sections.at(-1) : sections.findLast((element) => element.getBoundingClientRect().top <= readingLine);
      setActive(chapter?.id || chapters[0][0]);
    }

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(updateActiveChapter);
    }

    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(content);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    scheduleUpdate();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      cancelAnimationFrame(frame);
    };
  }, [chapters]);

  function closeMenu(event) {
    if (event.key !== 'Escape' || !isOpen) return;
    setIsOpen(false);
    toggleRef.current?.focus();
  }

  return (
    <article ref={articleRef} className={`case-study-layout ${className}`} data-theme={isDark ? 'dark' : 'light'}
      style={{ '--case-accent': accent, '--case-accent-ink': accentInk }}>
      <nav className="case-study-nav" aria-label={`${title} case study sections`} data-open={isOpen} onKeyDown={closeMenu}>
        <button
          ref={toggleRef}
          className="case-study-toggle"
          type="button"
          aria-expanded={isOpen}
          aria-controls={navId}
          onClick={() => { playSoundEffect('select'); setIsOpen(!isOpen); }}
        >
          {isOpen ? 'Hide section links' : 'On this page'}
        </button>
        <div id={navId} className="case-study-links">
          {Array.from(sectionLinks, ([label, id]) => (
            <Link key={id} to={`#${id}`} state={state} aria-current={label === activeLabel ? 'location' : undefined} onClick={() => { playSoundEffect('select'); setIsOpen(false); }}>
              {label}
            </Link>
          ))}
        </div>
        <CaseStudyBackLink section={section} className="case-study-back" short />
      </nav>
      <div className="case-study-content" ref={contentRef}>{children}</div>
    </article>
  );
}
