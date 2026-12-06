import { lines } from './minuteNarration';
import { designData, findCaseStudy } from '../../constants/data';
import { OTAKU_CIRCLE_CASE_STUDY } from '../../constants/otakuCircle';

export const destinations = {
  hero: { label: 'Introduction', href: '/#hero-page' },
  work: { label: 'Selected work', href: '/#project-showcase' },
  archive: { label: 'Project archive', href: '/#projects' },
  process: { label: 'Design process', href: '/#process' },
  about: { label: 'About Khushang', href: '/#about' },
  beyond: { label: 'Beyond Designing', href: '/#moodboard-section' },
  tools: { label: 'Tools & Badges', href: '/#credentials-and-stack' },
  studio: { label: 'Explore the studio', href: '/#studio' },
  contact: { label: 'Contact Khushang', href: '/#contact' },
  summary: { label: 'Portfolio summary', href: '/summary' },
  resume: { label: 'Resume (PDF)', href: designData.about.resumeUrl, external: true },
};

export const tourStops = [
  { destination: destinations.hero, title: 'Meet Khushang', id: 'tourHero' },
  { destination: destinations.process, title: 'Design process', id: 'process' },
  { destination: destinations.work, progress: 0.12, title: 'OtakuCircle', id: 'otaku' },
  { destination: destinations.work, progress: 0.46, title: findCaseStudy('/work/mcdelivery').title, id: 'tourMcDelivery' },
  { destination: destinations.work, progress: 0.79, title: 'ClanForge', id: 'tourClanForge' },
  { destination: destinations.archive, title: 'Project archive', id: 'projects' },
  { destination: destinations.tools, title: destinations.tools.label, id: 'credentials' },
  { destination: destinations.about, title: 'About Me', id: 'about' },
  { destination: destinations.beyond, title: 'Beyond Designing', id: 'moodboard' },
  { destination: destinations.studio, title: 'The studio', id: 'studio' },
  { destination: destinations.contact, title: 'Get in touch', id: 'contact' },
].map((stop) => ({ ...stop, text: lines[stop.id], clip: stop.id, kind: 'section' }));

export const welcome = {
  text: 'Hi! Ask me about the work here or take a quick tour.',
};

const questions = [
  { match: /\b(resume|cv|download)\b/i, text: 'Here’s his design résumé.', actions: [destinations.resume] },
  { match: /\b(contact|email|reach|hire|message|collaborat\w*|linkedin|opportunit\w*)\b/i, text: 'Use the contact section to tell him what you’re working on. There’s a form and links to his profiles.', actions: [destinations.contact] },
  { match: /\b(process|how (?:do|does|did) .*design|ux research|workflow|method\w*)\b/i, text: 'He starts by finding where people get stuck. He maps the flow, designs the experience and builds the interface in React.', actions: [destinations.process] },
  { match: /\b(stack|tools|skills|tech(?:nologies)?|figma|react|certificat\w*|certifications|credentials)\b/i, text: 'He uses Figma for product design and React for frontend development. His tools and credentials are listed in the portfolio.', actions: [destinations.tools] },
  { match: /\b(about khushang|education|student|college|degree|background|experience)\b|who (?:is|are)/i, text: 'Khushang Singh works across product design and UX engineering. He studies Computer Science and Engineering at Vellore Institute of Technology.', actions: [destinations.about, destinations.summary] },
  { match: /\b(studio|desk|bookshelf|vinyl|music)\b/i, text: 'The studio is the interactive part of the portfolio. Explore the desk to find his books and music.', actions: [destinations.studio] },
  { match: /\b(archive|all projects)\b/i, text: 'The project archive includes more product design, design engineering and research work.', actions: [destinations.archive] },
  { match: /\b(projects?|works?|portfolio|case stud(?:y|ies)|built)\b/i, text: 'Start with OtakuCircle for a product design and development case study. Browse the selected work to see what else he’s built.', actions: [destinations.work, { label: 'OtakuCircle case study', href: OTAKU_CIRCLE_CASE_STUDY }] },
];

const projects = designData.sections.flatMap((section) => section.projects);
const removeAccents = (value) => value.normalize('NFD').replace(/\p{M}/gu, '');
const normalize = (value) => removeAccents(value).toLowerCase().replace(/[^a-z0-9]/g, '');
const projectNames = projects
  .map((project) => ({ project, name: normalize(project.title) }))
  .sort((a, b) => b.name.length - a.name.length);

export function answerQuestion(question, previousProject) {
  if (/\b(pronounc\w*|say (?:his|my|khushang’s) name)\b/i.test(question)) {
    return { text: lines.name + ' Say it khoo-SHAHNG sing.', clip: 'name', pose: 'talk' };
  }
  if (/^(hi|hey|hello|hiya)[!.\s]*$/i.test(question)) return welcome;
  if (/\b(thanks|thank you|cheers)\b/i.test(question)) {
    return { text: 'Glad I could help. Enjoy looking around!', pose: 'celebrate' };
  }
  if (/\b(who are you|your name|miss minutes|clock guide)\b/i.test(question)) {
    return { text: 'I’m Miss Minutes. I can show you his work, résumé and contact details.' };
  }

  const normalized = normalize(question);
  const plainQuestion = removeAccents(question);
  const namedProject = projectNames.find(({ name }) => normalized.includes(name))?.project
    ?? projects.find(({ caseStudy }) => caseStudy && normalized.includes(normalize(caseStudy.split('/').at(-1))));
  const followUp = /^(and |what about )|\b(it|its|that|he|the project)\b/i.test(plainQuestion)
    && /\b(tools?|built|made|work|used|figma|react|design|tech|stack|role|live|source|code|long|timeline)\b/i.test(plainQuestion);
  const isAboutProject = !/\b(resume|cv|contact|email|hire)\b/i.test(plainQuestion);
  const found = isAboutProject && (namedProject || (followUp ? previousProject : null));
  if (found) {
    const actions = found.caseStudy
      ? [{ label: `${found.title} case study`, href: found.caseStudy }]
      : [destinations.archive];

    if (found.live) actions.push({ label: `Visit ${found.title.split(' UI ')[0]}`, href: found.live, external: true });
    if (found.github && /\b(source|github|code)\b/i.test(question)) actions.push({ label: 'View source', href: found.github, external: true });
    let detail = found.role ? `His role was ${found.role}.` : '';
    if (/\b(tools?|figma|tech\w*|stack|used)\b/i.test(question) && found.tools) {
      detail = `Tools used for ${found.title} include ${found.tools}.`;
    } else if (/\b(timeline|long)\b/i.test(question) && found.timeline) {
      detail = `The listed timeline for ${found.title} is ${found.timeline.toLowerCase()}.`;
    } else if (/\b(why|how|approach|design)\b/i.test(question) && found.study?.decision) {
      detail = found.study.decision;
    }
    const text = namedProject && found.desc ? [found.desc, detail].filter(Boolean).join(' ') : detail || found.desc;
    return { text, actions, project: found, pose: 'point' };
  }

  const topic = questions.find(({ match }) => match.test(plainQuestion));
  if (topic) return { text: topic.text, actions: topic.actions, pose: 'point' };

  return {
    text: 'Ask me about a project by name, his design résumé or how to get in touch.',
    actions: [destinations.work, destinations.contact],
    pose: 'think',
  };
}
