import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { caseStudyContent } from '../../constants/caseStudyContent';
import { featuredProjects } from '../../constants/data';
import BrandMark from '../BrandMark';
import ProjectPreview from '../ProjectPreview';
import CaseStudyLayout, { CaseStudyBackLink } from './CaseStudyLayout';
import './projectCaseStudy.css';

const toolBrands = {
  Figma: 'figma',
  React: 'react',
  'Tailwind CSS': 'tailwind',
  'Framer Motion': 'motion',
  Storybook: 'storybook',
  Express: 'express',
};

function StudyLink({ href, label, primary }) {
  const className = `project-case-link${primary ? ' project-case-primary' : ''}`;
  if (href.startsWith('/work/')) return <Link to={href} className={className}>{label}</Link>;
  return <a className={className} href={href} target="_blank" rel="noreferrer">{label}</a>;
}

function CaseFigure({ screen, hero = false }) {
  return (
    <figure className="project-case-figure">
      <a href={screen.src} target="_blank" rel="noreferrer" aria-label={`Open ${screen.caption} in a new tab`}>
        <img src={screen.src} alt={screen.alt} loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : undefined} decoding="async" />
      </a>
      <figcaption>{screen.caption}</figcaption>
    </figure>
  );
}

function ProjectChapter({ chapter, project, cover }) {
  const { id, title, intro, paragraphs, cards, screens, preview, compare, flow } = chapter;
  return (
    <section className="project-case-section" id={id} aria-labelledby={`${id}-title`}>
      <div className="project-case-wrap">
        <header className="project-case-section-intro">
          <h2 id={`${id}-title`}>{title}</h2>
          {intro && <p>{intro}</p>}
        </header>
        {paragraphs && <div className="project-case-prose">{paragraphs.map((text) => <p key={text}>{text}</p>)}</div>}
        {cards && (
          <div className="project-case-cards">
            {cards.map(([heading, text]) => (
              <div key={heading}>
                <h3>{heading}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        )}
        {flow && (
          <ol className="project-case-flow" aria-label={project.study.flow}>
            {project.study.steps.map(([heading, text]) => (
              <li key={heading}>
                <h3>{heading}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        )}
        {preview && (
          <ProjectPreview
            src={cover.src}
            alt={`${project.title} walkthrough`}
            videoSrc={project.previewVideo}
            className="project-case-video"
          />
        )}
        {screens && (
          <div className={`project-case-screens${compare ? ' project-case-compare' : ''}`}>
            {screens.map((screen) => <CaseFigure key={screen.src} screen={screen} />)}
          </div>
        )}
      </div>
    </section>
  );
}

export default function ProjectCaseStudy({ project }) {
  const study = caseStudyContent[project.caseStudy];
  const chapters = useMemo(() => [['overview', 'Overview'], ...study.chapters.map(({ id, label }) => [id, label])], [study]);
  const cover = study.cover || { src: project.image, alt: `${project.title} project artwork`, caption: `${project.title} project preview` };
  const archiveSection = featuredProjects.includes(project) ? undefined : project.sectionId;
  const links = [
    ...(study.links || []),
    ...(project.live ? [{ href: project.live, label: 'Open the live project' }] : []),
    ...(project.github ? [{ href: project.github, label: 'View on GitHub' }] : []),
  ];
  const tools = project.tools?.split(', ') || [];

  return (
    <CaseStudyLayout title={project.title} chapters={chapters} section={archiveSection} className="project-case" style={{ '--project-brand': project.accent }}>
      <section id="overview" className="project-case-hero" aria-labelledby="project-case-title">
        <div className="project-case-wrap">
          <h1 id="project-case-title">{project.title}</h1>
          <div className="project-case-summary">
            <p>{study.lead}</p>
            <p>{study.intro}</p>
          </div>
          <dl className="project-case-meta">
            {project.role && <div><dt>My role</dt><dd>{project.role}</dd></div>}
            {project.timeline && <div><dt>Timeline</dt><dd>{project.timeline}</dd></div>}
            {tools.length > 0 && (
              <div>
                <dt>Tools</dt>
                <dd className="project-case-tools">
                  {tools.map((tool) => <span key={tool}>{toolBrands[tool] && <BrandMark brand={toolBrands[tool]} />}{tool}</span>)}
                </dd>
              </div>
            )}
          </dl>
          {links.length > 0 && (
            <div className="project-case-actions">
              {links.map((link, index) => <StudyLink key={link.href} {...link} primary={index === 0} />)}
            </div>
          )}
          <CaseFigure screen={cover} hero />
        </div>
      </section>
      {study.chapters.map((chapter) => <ProjectChapter key={chapter.id} chapter={chapter} project={project} cover={cover} />)}
      <footer className="project-case-footer">
        <div className="project-case-wrap">
          <CaseStudyBackLink section={archiveSection} className="project-case-link" />
        </div>
      </footer>
    </CaseStudyLayout>
  );
}
