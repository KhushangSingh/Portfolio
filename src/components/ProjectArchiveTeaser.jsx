import { useRef } from 'react';
import { motion as Motion, useScroll, useTransform } from 'framer-motion';
import { featuredProjects, portfolioProjects } from '../constants/data';
import './projectArchiveTeaser.css';

const otherProjects = portfolioProjects.filter((project) => !featuredProjects.includes(project));
const layers = [
  { depth: 'far', travel: 26, projects: otherProjects.filter((_, index) => index % 2 === 0) },
  { depth: 'middle', travel: 42, projects: otherProjects.filter((_, index) => index % 2 === 1) },
  { depth: 'near', travel: 62, projects: featuredProjects },
];

function ThumbnailLayer({ depth, travel, projects, progress }) {
  const y = useTransform(progress, [0, 1], [`${travel}%`, `-${travel}%`]);

  return (
    <Motion.div className="archive-teaser-layer" data-depth={depth} style={{ y }} aria-hidden="true">
      {projects.map((project) => (
        <div className="archive-teaser-thumbnail" key={project.id}>
          <img
            src={project.archiveImage ?? project.image}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        </div>
      ))}
    </Motion.div>
  );
}

export default function ProjectArchiveTeaser({ onOpen }) {
  const teaserRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: teaserRef, offset: ['start end', 'end start'] });

  return (
    <section className="archive-teaser" aria-label="Project archive" ref={teaserRef}>
      <button className="archive-teaser-button" type="button" data-minute-detail="projects" onClick={onOpen}>
        View All Projects
      </button>
      {layers.map((layer) => (
        <ThumbnailLayer key={layer.depth} {...layer} progress={scrollYProgress} />
      ))}
    </section>
  );
}
