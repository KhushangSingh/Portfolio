import { lines } from './minuteNarration';
import { designData } from '../../constants/data';
import { OTAKU_CIRCLE_CASE_STUDY } from '../../constants/otakuCircle';

export const destinations = {
  hero: { label: 'Introduction', href: '/#hero-page' },
  work: { label: 'Selected work', href: '/#project-showcase' },
  archive: { label: 'Project archive', href: '/#projects' },
  process: { label: 'Design process', href: '/#process' },
  about: { label: 'About Khushang', href: '/#about' },
  tools: { label: 'Tools and credentials', href: '/#credentials-and-stack' },
  studio: { label: 'Explore the studio', href: '/#studio' },
  contact: { label: 'Contact Khushang', href: '/#contact' },
  summary: { label: 'Portfolio summary', href: '/summary' },
  resume: { label: 'Design résumé (PDF)', href: designData.about.resumeUrl, external: true },
  devResume: { label: 'Developer résumé (PDF)', href: '/images/devResume.pdf', external: true },
};

export const tourStops = [
  { destination: destinations.hero, title: 'Meet Khushang', text: 'Meet the product designer and UX engineer behind the portfolio. He designs interfaces and brings them to life in code.' },
  { destination: destinations.process, title: 'Design process', text: 'See how he goes from research to design systems and production code.' },
  { destination: destinations.work, progress: 0.12, title: 'OtakuCircle', text: 'An anime community where people can discover shows, share reviews and track what they watch with friends.' },
  { destination: destinations.work, progress: 0.46, title: 'ClanForge', text: 'A place to find teammates for activities such as hackathons and sports. Hosts can create a team and review join requests.' },
  { destination: destinations.work, progress: 0.79, title: 'Ledgerly', text: 'A searchable library where designers and developers can discover tools and save them to their own collections.' },
  { destination: destinations.archive, title: 'Project archive', text: 'Browse more product design, design engineering and research projects by category.' },
  { destination: destinations.tools, title: 'Tools and credentials', text: 'Find the tools and skills he uses to design and build products.' },
  { destination: destinations.about, title: 'Beyond the work', text: 'Get to know his interests and the things that influence his work.' },
  { destination: destinations.studio, title: 'The studio', text: 'Follow the white pins to visit the bookshelf, sketch wall and thinking nook.' },
  { destination: destinations.contact, title: 'Get in touch', text: 'Have a role, project or question in mind? Send him a message here.' },
];

export const welcome = {
  text: 'Hi! Ask me about the work here or take a quick tour.',
};

const questions = [
  { match: /\b(resume|cv|download)\b/i, text: 'He has a design résumé and a developer résumé. Pick the one that fits the role you have in mind.', actions: [destinations.resume, destinations.devResume] },
  { match: /\b(contact|email|reach|hire|message|collaborat\w*|linkedin|opportunit\w*)\b/i, text: 'Use the contact section to tell him what you’re working on. There’s a form and links to his profiles.', actions: [destinations.contact] },
  { match: /\b(process|how (?:do|does|did) .*design|ux research|workflow|method\w*)\b/i, text: 'He starts by finding where people get stuck. He maps the flow, designs the experience and builds the interface in React.', actions: [destinations.process] },
  { match: /\b(stack|tools|skills|tech(?:nologies)?|figma|react|certificat\w*|certifications|credentials)\b/i, text: 'He uses Figma for product design and React for frontend development. His tools and credentials are listed in the portfolio.', actions: [destinations.tools] },
  { match: /\b(about khushang|education|student|college|degree|background|experience)\b|who (?:is|are)/i, text: 'Khushang Singh works across product design and UX engineering. He studies Computer Science and Engineering at Vellore Institute of Technology.', actions: [destinations.about, destinations.summary] },
  { match: /\b(studio|desk|bookshelf|vinyl|music)\b/i, text: 'The studio is the interactive part of the portfolio. Explore the desk to find his books and music.', actions: [destinations.studio] },
  { match: /\b(archive|all projects)\b/i, text: 'The project archive includes more product design, design engineering and research work.', actions: [destinations.archive] },
  { match: /\b(projects?|work|portfolio|case stud(?:y|ies)|built)\b/i, text: 'Start with OtakuCircle for a product design and development case study. Browse the selected work to see what else he’s built.', actions: [destinations.work, { label: 'OtakuCircle case study', href: OTAKU_CIRCLE_CASE_STUDY }] },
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
  const namedProject = projectNames.find(({ name }) => normalized.includes(name))?.project;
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
    text: 'Try asking about a project by name, the design process, either résumé or how to contact him.',
    actions: [destinations.work, destinations.contact],
    pose: 'think',
  };
}
