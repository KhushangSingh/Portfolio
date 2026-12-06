import { useLayoutEffect } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { designData, portfolioProjects } from '../constants/data';
import { playSoundEffect } from '../utils/soundEffects';
import ProjectPreview from './ProjectPreview';

export default function ProjectArchive() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [search, setSearch] = useSearchParams();
  const category = designData.sections.find(({ id }) => id === search.get('category')) ?? designData.sections[0];

  useLayoutEffect(() => {
    const previousTitle = document.title;
    document.title = 'Project Archive · Khushang Singh';
    if (window.__lenis) {
      window.__lenis.resize();
      window.__lenis.scrollTo(0, { immediate: true, force: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    return () => { document.title = previousTitle; };
  }, []);

  function returnToPortfolio(event) {
    playSoundEffect('close');
    if (!state?.fromArchiveTeaser || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(-1);
  }

  return (
    <section id="project-archive" aria-labelledby="project-archive-title"
      data-minute-section="Browse the categories to explore product design, design engineering and research projects."
      className="mx-auto min-h-[100svh] max-w-[1400px] px-6 pb-24 pt-44 md:px-12 md:pt-36">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 id="project-archive-title" className="text-4xl font-bold tracking-tight sm:text-5xl">Project archive</h1>
        <Link to="/#projects" replace onClick={returnToPortfolio}
          className="inline-flex min-h-11 items-center rounded-lg border border-black/10 px-4 text-sm font-semibold transition-colors hover:border-[#ff5e1a] hover:text-[#ff5e1a] dark:border-white/15">
          Back to portfolio
        </Link>
      </header>

      <div role="group" aria-label="Project categories" className="mb-5 flex flex-wrap gap-2">
        {designData.sections.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={category.id === id}
            aria-controls="project-archive-list"
            onClick={() => setSearch({ category: id }, { replace: true, state })}
            className={`min-h-11 rounded-lg border px-3.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff5e1a] ${
              category.id === id
                ? 'border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900'
                : 'border-black/10 hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div id="project-archive-list" className="divide-y divide-black/10 border-y border-black/10 dark:divide-white/10 dark:border-white/10">
        {portfolioProjects.filter((project) => project.sectionId === category.id).map((project, index) => {
          const reversed = index % 2 === 1;
          return (
            <article key={project.id} className={`grid items-center gap-6 py-8 sm:py-10 lg:gap-10 ${
              reversed ? 'lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]' : 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)]'
            }`}>
              <div className="flex flex-col items-start gap-2">
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{project.title}</h2>
                <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">{project.subCat}</p>
                <p className="mt-1 text-base text-neutral-700 dark:text-neutral-300">{project.desc}</p>
                <Link
                  className="portfolio-case-study-action mt-2 min-h-12 px-5 text-sm"
                  to={project.caseStudy}
                  state={{ archiveSection: project.sectionId }}
                  onClick={() => playSoundEffect('open')}
                >
                  Read case study
                </Link>
              </div>
              <ProjectPreview
                src={project.image}
                alt={`${project.title} project preview`}
                videoSrc={project.previewVideo}
                className={`archive-project-preview aspect-video w-full max-h-[32rem]${reversed ? ' lg:order-first' : ''}`}
                autoPlay
                frameless
              />
            </article>
          );
        })}
      </div>
    </section>
  );
}
