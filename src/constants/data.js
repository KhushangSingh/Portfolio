import { OTAKU_CIRCLE_ACCENT, OTAKU_CIRCLE_CASE_STUDY, OTAKU_CIRCLE_LIVE, OTAKU_CIRCLE_PREVIEW_VIDEO, OTAKU_CIRCLE_TIMELINE } from './otakuCircle';
import { favoriteTrack } from './favoriteTrack';

const LEDGERLY_PREVIEW_VIDEO = '/videos/ledgerly-preview.mp4';
const LEDGERLY_ACCENT = '#0055ff';

export const designData = {
  hero: {
    titlePrefix: "Product Designer",
    titleSuffix: "UX Engineer",
    bio: "I am a Product Designer who bridges the gap between user empathy and technical execution, specializing in problem-driven UX solutions and end-to-end application development.",
    steps: [
      {
        id: "01",
        number: "01",
        title: "UX Research",
        tagline: "User Empathy & Discovery",
        desc: "Uncovering user pain points, mapping user flows and conducting usability audits to inform evidence-backed UX decisions."
      },
      {
        id: "02",
        number: "02",
        title: "Product Design",
        tagline: "Architecture & Visual Systems",
        desc: "Crafting end-to-end SaaS workflows, high-fidelity UI and unified design token architectures in Figma."
      },
      {
        id: "03",
        number: "03",
        title: "Design Engineering",
        tagline: "Interactive Components & Code",
        desc: "Translating design systems into modular, production-ready React components with Tailwind CSS & Framer Motion."
      },
      {
        id: "04",
        number: "04",
        title: "Scalable Systems",
        tagline: "Production & Scale",
        desc: "Ensuring WCAG accessibility, fluid responsive breakpoints and seamless engineering hand-off."
      }
    ]
  },

  favoriteMusic: favoriteTrack,

  about: {
    title: "About Me",
    description: "Hey, glad you're here. If you're building a product that needs to feel **thoughtful**, **fast** and engineered with **real craft** rather than generic templates, this is where we connect.\n\nI don't just hand off static **Figma frames** and hope for the best. I build **scalable design systems**, obsess over **user friction** and write the **production React code** that brings complex software to life.",
    resumeUrl: "/images/Khushang%20Singh%20-%20Resume.pdf",
    portraitUrl: "/images/orange_geometric_portrait.svg",
    portraitPngUrl: "/images/orange_geometric_portrait.png",
    portraitDarkUrl: "/images/neon_thermal_portrait.webp",
    education: {
      degree: "B.Tech in Computer Science & Engineering",
      college: "Vellore Institute of Technology (VIT)", 
      year: "2023 - 2027 (Currently Pursuing)"
    }
  },

  services: [
    { 
      id: 1,
      title: "Product Design", 
      desc: "Designing scalable end-to-end solutions, complex SaaS workflows and user-centric web applications." 
    },
    { 
      id: 2,
      title: "Design Engineering", 
      desc: "Building production-ready design systems, accessible component libraries and frontend architecture in React." 
    },
    { 
      id: 3,
      title: "UX Research & Systems", 
      desc: "Conducting heuristic evaluations, user flows and usability audits to validate real user needs." 
    }
  ],

  sections: [
    {
      id: "product-design",
      label: "Product Design",
      projects: [
        {
          id: 1,
          title: "OtakuCircle",
          accent: OTAKU_CIRCLE_ACCENT,
          subCat: "Web Applications",
          role: "Product Designer & Full Stack Dev",
          image: "/images/otakucircle/landing.webp",
          desc: "A social platform for anime enthusiasts to browse, review and track their journey with friends.",
          longDesc: "OtakuCircle bridges the gap between cataloging and social interaction. Designed an immersive obsidian dark UI with frosted glassmorphism, 2:3 aspect ratio poster dynamics and AI vibe-based recommendation architecture.",
          tools: "Figma, React, Tailwind CSS",
          timeline: OTAKU_CIRCLE_TIMELINE,
          live: OTAKU_CIRCLE_LIVE,
          caseStudy: OTAKU_CIRCLE_CASE_STUDY,
          previewVideo: OTAKU_CIRCLE_PREVIEW_VIDEO,
          github: "",
          tags: ["Web Applications", "SaaS", "Product Design"],
          gallery: ["/images/otakucircle/landing.webp"]
        },
        {
          id: 3,
          title: "Ledgerly",
          caseStudy: "/work/ledgerly",
          accent: LEDGERLY_ACCENT,
          subCat: "Web Applications",
          role: "Product Designer & Full Stack Dev",
          desc: "A centralized digital library designed for curating and managing high-utility professional resources.",
          longDesc: "Ledgerly is a comprehensive 'LinkHub' built to eliminate the chaos of scattered bookmarks. It provides a structured environment where developers and designers can discover domain-specific tools (ranging from Generative AI to UI kits) and maintain secure, personalized repositories for instant access. The platform focuses on high-speed retrieval and a clean, clutter-free user experience.",
          tools: "Figma, React, Framer Motion, Tailwind CSS",
          timeline: "2 Weeks",
          github: "https://github.com/KhushangSingh/Ledgerly",
          live: "https://ledgerly-ks.vercel.app/",
          previewVideo: LEDGERLY_PREVIEW_VIDEO,
          image: "/images/case-studies/ledgerly/landing.webp",
          study: {
            context: "Useful links were scattered across bookmarks and messages. Ledgerly gives developers and designers a personal place to save resources and find them again.",
            flow: "Save a resource and find it again",
            steps: [
              ["Save the link", "Paste the URL and give it a title."],
              ["Pick a category", "File the resource in My Vault for later."],
              ["Find it again", "Search by title or filter by category in My Vault."]
            ],
            decision: "My Vault keeps personal organization separate from community discovery. Sharing is a choice people can make for each link.",
            recovery: "If the URL is already saved, the form names the existing link so the user can find that entry in My Vault.",
            nextTest: "Ask someone to save a resource and find it again later without help."
          },
          tags: ["Web Applications", "SaaS", "Product Design"],
          gallery: [
            "/images/case-studies/ledgerly/landing.webp",
            "/images/case-studies/ledgerly/link-hub.webp",
            "/images/case-studies/ledgerly/categories.webp",
            "/images/case-studies/ledgerly/vault.webp",
          ]
        },
        {
          id: 4,
          title: "ClanForge",
          caseStudy: "/work/clanforge",
          accent: "#ff6f00",
          accentInk: "#241307",
          subCat: "SaaS",
          role: "Product Designer & Frontend Engineer",
          desc: "Discover local hackathons, sports and other activities, then find a clan to join.",
          longDesc: "Members can browse clans by category and request to join. Hosts can create clans, review requests and manage their roster.",
          tools: "Figma, React, Tailwind CSS",
          timeline: "3 Weeks",
          live: "https://clanforge.vercel.app/",
          previewVideo: "/videos/clanforge-preview.mp4",
          image: "/images/clanforge-live.webp",
          study: {
            context: "Students without an established network can struggle to find teammates for an event. ClanForge gives them a place to discover groups with open spots.",
            flow: "Find a clan and request to join",
            steps: [
              ["Browse clans", "Pick a category that fits the activity."],
              ["Check the details", "Open a clan to see what the host is looking for."],
              ["Send a request", "Add an introduction and send it to the host for review."]
            ],
            decision: "Joining starts with a request. The introduction gives hosts context for reviewing applicants and adds a step before the applicant can join.",
            recovery: "If a category is empty, choose All Clans to see the wider list.",
            nextTest: "Watch a participant find and request a clan. Then check whether a host can locate and respond to the request without help."
          },
          tags: ["SaaS", "Web Applications", "Product Design"],
          gallery: ["/images/clanforge-live.webp"]
        }
      ]
    },
    {
      id: "design-engineering",
      label: "Design Engineering",
      projects: [
        {
          id: 101,
          title: "Glasio UI",
          caseStudy: "/work/glasio-ui",
          accent: "#4bc5c9",
          accentInk: "#071a1b",
          subCat: "Design Systems",
          role: "Design Systems Engineer",
          image: "/images/case-studies/glasio-ui/landing.webp",
          desc: "A dark-mode glassmorphic design system and React component library built with accessibility-first tokens and fluid micro-interactions.",
          longDesc: "Glasio UI bridges Figma design tokens with production code. Features a 60-30-10 dark canvas hierarchy, 8pt spatial grid, WCAG 2.1 AA compliant contrast ratios, accessible form controls and hardware-accelerated Framer Motion interactions.",
          tools: "Figma, React, Tailwind CSS, Framer Motion",
          timeline: "4 Weeks",
          tags: ["Design Systems", "Component Libraries", "Design Engineering"],
          gallery: [
            "/images/case-studies/glasio-ui/landing.webp",
            "/images/case-studies/glasio-ui/signup-form.webp",
            "/images/case-studies/glasio-ui/footer.webp",
            "/images/case-studies/glasio-ui/documentation.webp",
            "/images/case-studies/glasio-ui/signup-form-code.webp"
          ]
        },
        {
          id: 102,
          title: "OtakuCircle Design System (OS-DS)",
          caseStudy: "/work/otakucircle-design-system",
          accent: OTAKU_CIRCLE_ACCENT,
          subCat: "Component Libraries",
          role: "Design Engineer",
          image: "/images/otakucircle/friend-recommendations.webp",
          desc: "Production-grade design system specification and component suite powering the OtakuCircle social platform.",
          longDesc: "Centralized token architecture connecting Tailwind CSS with custom React molecules: optimistic WatchStatusDropdown, snap carousel AnimeSection and real-time NotificationProvider toasts.",
          tools: "Figma, React, Tailwind CSS, Lucide Icons",
          timeline: "Production Standard",
          tags: ["Component Libraries", "Design Systems", "Design Engineering"],
          gallery: [
            "/images/otakucircle/friend-recommendations.webp"
          ]
        },
        {
          id: 103,
          title: "Ledgerly UI Architecture",
          caseStudy: "/work/ledgerly-ui-architecture",
          accent: LEDGERLY_ACCENT,
          subCat: "Frontend Development",
          role: "Frontend & UX Engineer",
          image: "/images/case-studies/ledgerly/landing.webp",
          archiveImage: "/images/case-studies/ledgerly/link-hub.webp",
          desc: "High-performance frontend architecture featuring optimistic state caching, responsive glass grid views and quick-save APIs.",
          longDesc: "Built with React and Tailwind CSS, focusing on micro-interactions, low-latency search filtering and seamless desktop-to-mobile drawer transitions.",
          tools: "React, Framer Motion, Tailwind CSS, Express",
          timeline: "2 Weeks",
          github: "https://github.com/KhushangSingh/Ledgerly",
          live: "https://ledgerly-ks.vercel.app/",
          previewVideo: LEDGERLY_PREVIEW_VIDEO,
          tags: ["Frontend Development", "Design Engineering"],
          gallery: [
            "/images/case-studies/ledgerly/landing.webp",
            "/images/case-studies/ledgerly/link-hub.webp"
          ]
        }
      ]
    },
    {
      id: "research",
      label: "UX Research & Evaluation",
      projects: [
        {
          id: 201,
          title: "McDelivery UX Redesign",
          caseStudy: "/work/mcdelivery",
          accent: "#ffbc0d",
          accentInk: "#271808",
          subCat: "Heuristic Evaluation",
          role: "UX Researcher & Designer",
          image: "/images/case-studies/mcdelivery/menu-redesign.webp",
          desc: "I audited McDelivery India’s desktop ordering flow and redesigned how customers browse the menu, check item details and review their cart.",
          tools: "Figma",
          timeline: "2 Weeks",
          tags: ["Heuristic Evaluation", "UX Research"]
        },
        {
          id: 202,
          title: "Hitwicket Player Development",
          caseStudy: "/work/hitwicket",
          accent: "#41fa35",
          accentInk: "#102409",
          subCat: "User Flows",
          role: "UX Researcher & Designer",
          image: "/images/case-studies/hitwicket/overview.webp",
          desc: "A first-play evaluation and design exercise focused on player details, training and upgrade decisions.",
          tools: "Figma",
          tags: ["User Flows", "UX Research"]
        }
      ]
    },
    {
      id: "playground",
      label: "Playground",
      projects: [
        {
          id: 301,
          title: "EV Club Website",
          caseStudy: "/work/ev-club",
          accent: "#7fff00",
          accentInk: "#172407",
          subCat: "Identity",
          role: "Visual Designer",
          image: "/images/EVClubWebCover.png",
          desc: "Established the visual strategy and developed a cohesive club identity for The Electric Vehicle Club.",
          longDesc: "Created brand guidelines, color palettes, vector assets and promotional materials that communicate sustainability and futuristic engineering.",
          tools: "Illustrator, Photoshop, Figma",
          timeline: "1 Month",
          tags: ["Identity", "Branding", "Visual Design"],
          gallery: [
            "/images/EVClubWebCover.png"
          ]
        },
        {
          id: 302,
          title: "Anime Key Visual Concepts",
          caseStudy: "/work/anime-key-visuals",
          accent: "#b084ff",
          accentInk: "#201135",
          subCat: "Visual Design",
          role: "Visual & Concept Designer",
          image: "/images/keyvisuals_cover.jpg",
          desc: "Explorations in cinematic typography, lighting and key visual poster design inspired by modern anime aesthetics.",
          longDesc: "Personal design playground exploring composition, texture overlays and dual-tone lighting techniques.",
          tools: "Photoshop, Figma",
          timeline: "Ongoing",
          tags: ["Visual Design", "Concepts"],
          gallery: ["/images/keyvisuals_cover.jpg"]
        }
      ]
    }
  ],

  certifications: [
    {
      id: 1,
      title: "Google UX Design Professional Certification",
      issuer: "Coursera",
      date: "June 22nd, 2024",
      image: "/images/Google UX Design Professional Certificate.png",
      desc: "A comprehensive professional certificate program by Google covering the full UX design process: empathizing with users, defining pain points, ideating solutions, creating wireframes and prototypes and iterating on designs. Includes building a professional portfolio.",
      skills: [
        "User Experience (UX) Design",
        "Figma",
        "Wireframing",
        "Prototyping",
        "UX Research",
        "Usability Testing",
        "User-Centered Design",
        "Responsive Web Design",
        "Accessibility",
        "Design Systems"],
      credentialLink: "https://coursera.org/verify/professional-cert/CZ3FPEDRYFT2"
    },
    {
      id: 2,
      title: "Accenture Product Design Job Simulation",
      issuer: "Forage",
      date: "Feb 3rd, 2025",
      image: "/images/Accenture - Product Design Job Simulation.png",
      desc: "Completed a simulation focused on how the Product Design team can transform a user's experience. Added a new feature, iterated on an existing product screen and communicated design decisions.",
      skills: ["Product Design", 
        "Figma", "UI/UX Design", 
        "Product Strategy", 
        "Design Rationale", 
        "Product Thinking", 
        "Critical Thinking"],
      credentialLink: "https://www.theforage.com/verify/8GQZENY763oZnLQQY"
    },
    {
      id: 3,
      title: "Responsive Web Design",
      issuer: "freeCodeCamp",
      date: "April 13th, 2024",
      image: "images/Responsive Web Design.jpeg",
      desc: "Successfully completed the Developer Certification representing approximately 300 hours of coursework. Mastered responsive web design principles using HTML5 and CSS3 to build mobile-friendly interfaces.",
      skills: ["HTML5", "CSS3", "Responsive Design", "Flexbox", "CSS Grid", "Accessibility", "Media Queries"],
      credentialLink: "https://freecodecamp.org/certification/KhushangSingh/responsive-web-design"
    }
  ],

  footer: {
    email: "khushang8508@gmail.com",
    mainActionLink: "https://www.linkedin.com/in/khushangsingh2004",
    socials: [
        { label: "Behance", url: "https://www.behance.net/Khushangsingh" },
        { label: "Dribbble", url: "https://dribbble.com/khushangSingh" },
        { label: "Medium", url: "https://medium.com/@khushangsingh" },
        { label: "LinkedIn", url: "https://www.linkedin.com/in/khushangsingh2004" }
    ],
    navLinks: [
        { label: "Home", url: "#hero-page" },
        { label: "Projects", url: "projects" },
        { label: "About", url: "#about" }
    ]
  }
};

// Backwards-compatibility export to prevent import resolution errors
export const devData = {};

export const portfolioProjects = designData.sections.flatMap(({ id, projects }) =>
  projects.map((project) => ({ ...project, sectionId: id }))
);

export const featuredProjects = [
  OTAKU_CIRCLE_CASE_STUDY,
  '/work/mcdelivery',
  '/work/clanforge',
].map(findCaseStudy);

export function findCaseStudy(pathname) {
  const path = pathname.replace(/\/+$/, '').toLowerCase();
  return portfolioProjects.find((project) => project.caseStudy === path);
}
