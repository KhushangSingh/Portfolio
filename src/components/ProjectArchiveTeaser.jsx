import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion as Motion, useScroll } from 'framer-motion';
import { featuredProjects, portfolioProjects } from '../constants/data';
import { playSoundEffect } from '../utils/soundEffects';
import './projectArchiveTeaser.css';

const otherProjects = portfolioProjects.filter((project) => !featuredProjects.includes(project));
const sideCroppedProjects = new Set(['/work/glasio-ui', '/work/ev-club']);
const layers = [
  { depth: 'far', projects: otherProjects.filter((_, index) => index % 2 === 0) },
  { depth: 'middle', projects: otherProjects.filter((_, index) => index % 2 === 1) },
  { depth: 'near', projects: featuredProjects },
];

export default function ProjectArchiveTeaser() {
  const teaserRef = useRef(null);
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll({ target: teaserRef, offset: ['start start', 'end end'] });

  function openArchive(event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    playSoundEffect('open');
    navigate('/#projects', { replace: true });
    navigate('/projects', { state: { fromArchiveTeaser: true } });
  }

  return (
    <section className="archive-teaser" aria-labelledby="archive-teaser-title" ref={teaserRef}>
      <Motion.div className="archive-teaser-stage" style={{ '--archive-progress': scrollYProgress }}>
        <div className="archive-teaser-content">
          <h2 id="archive-teaser-title">Project archive</h2>
          <Link className="archive-teaser-button" to="/projects" data-minute-detail="projects" onClick={openArchive}>
            View All Projects
          </Link>
        </div>
        {layers.map(({ depth, projects }) => (
          <div className="archive-teaser-layer" key={depth} data-depth={depth} aria-hidden="true">
            {projects.map((project) => (
              <div className="archive-teaser-thumbnail" key={project.id}
                data-crop-sides={sideCroppedProjects.has(project.caseStudy) || undefined}>
                <img src={project.archiveImage ?? project.image} alt="" loading="lazy" decoding="async" draggable={false} />
              </div>
            ))}
          </div>
        ))}
      </Motion.div>
    </section>
  );
}
