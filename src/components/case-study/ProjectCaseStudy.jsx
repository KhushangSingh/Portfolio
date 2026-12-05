import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { caseStudyContent } from '../../constants/caseStudyContent';
import { featuredProjects } from '../../constants/data';
import BrandMark from '../BrandMark';
import ProjectPreview from '../ProjectPreview';
import CaseStudyLayout, { CaseStudyBackLink, RelatedCaseStudies } from './CaseStudyLayout';
import './projectCaseStudy.css';
import './projectStories.css';

const toolBrands = {
  Figma: 'figma',
  React: 'react',
  'Tailwind CSS': 'tailwind',
  'Framer Motion': 'motion',
  Photoshop: 'photoshop',
  Illustrator: 'illustrator',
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
      <img src={screen.src} alt={screen.alt} loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : undefined} decoding="async" />
      <figcaption>{screen.caption}</figcaption>
    </figure>
  );
}

function ChapterScreens({ screens, compare }) {
  return (
    <div className={`project-case-screens${compare ? ' project-case-compare' : ''}`}>
      {screens.map((screen) => <CaseFigure key={screen.src} screen={screen} />)}
    </div>
  );
}

const orderViews = [
  ['Compare layouts', 'The category rail and cart frame the menu. You can switch categories or check quantities from the same view.'],
  ['Empty cart', 'The cart has a place from the start, so adding your first item doesn’t move the menu around.'],
  ['End of menu', 'The category rail releases at the end of the menu so it stays clear of the footer.'],
];

function McDeliveryMenu({ screens }) {
  const [view, setView] = useState(0);
  const shownScreens = view === 0 ? screens.slice(0, 2) : [screens[view + 1]];

  return (
    <div className="delivery-order-story">
      <div className="delivery-order-layout">
        <section className="delivery-order-slip" aria-labelledby="delivery-order-title">
          <h3 id="delivery-order-title">How the order stays in view</h3>
          <div className="case-story-switch" role="group" aria-label="Menu and cart states">
            {orderViews.map(([label], index) => (
              <button type="button" key={label} aria-pressed={view === index} onClick={() => setView(index)}>{label}</button>
            ))}
          </div>
          <p aria-live="polite">{orderViews[view][1]}</p>
        </section>
        <img className="case-story-art delivery-tray-art" src="/images/case-studies/mcdelivery/order-tray.webp" alt="" loading="lazy" decoding="async" />
      </div>
      <ChapterScreens screens={shownScreens} compare={view === 0} />
    </div>
  );
}

const hostSteps = [
  ['Describe the opening', 'Create a clan and tell applicants what you’re looking for.'],
  ['Read the introduction', 'Review requests with the context each applicant shares.'],
  ['Manage the roster', 'Respond to requests and keep track of who has joined.'],
];

function ClanTeamWalkthrough({ study }) {
  const [role, setRole] = useState('applicant');
  const isApplicant = role === 'applicant';
  const steps = isApplicant ? study.steps : hostSteps;

  return (
    <div className="clan-team-story">
      <div className="clan-team-art">
        <img className="case-story-art" src="/images/case-studies/clanforge/team-opening.webp" alt="" loading="lazy" decoding="async" />
        <p>One open spot. Two sides of the same request.</p>
      </div>
      <section className="clan-team-brief" aria-labelledby="clan-team-title">
        <h3 id="clan-team-title">From opening to teammate</h3>
        <div className="case-story-switch" role="group" aria-label="Choose a role in the walkthrough">
          <button type="button" aria-pressed={isApplicant} onClick={() => setRole('applicant')}>Applicant</button>
          <button type="button" aria-pressed={!isApplicant} onClick={() => setRole('host')}>Host</button>
        </div>
        <ol className="clan-team-steps" aria-label={isApplicant ? study.flow : 'Review requests and manage the roster'}>
          {steps.map(([heading, detail]) => (
            <li key={heading}><h4>{heading}</h4><p>{detail}</p></li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function ProjectChapter({ chapter, project, cover }) {
  const { id, title, intro, paragraphs, cards, screens, preview, compare, flow } = chapter;
  const deliveryMenu = project.caseStudy === '/work/mcdelivery' && id === 'redesign';
  const teamWalkthrough = project.caseStudy === '/work/clanforge' && flow;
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
        {teamWalkthrough && <ClanTeamWalkthrough study={project.study} />}
        {flow && !teamWalkthrough && (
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
        {screens && (deliveryMenu ? <McDeliveryMenu screens={screens} /> : <ChapterScreens screens={screens} compare={compare} />)}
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
    <CaseStudyLayout title={project.title} chapters={chapters} section={archiveSection} className={`project-case project-case--${project.caseStudy.split('/').at(-1)}`} style={{ '--project-brand': project.accent }}>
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
          <RelatedCaseStudies current={project.caseStudy} />
          <CaseStudyBackLink section={archiveSection} className="project-case-link" />
        </div>
      </footer>
    </CaseStudyLayout>
  );
}
