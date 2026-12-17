// All personal content for the portfolio. Components take props and hold no
// personal text, so this is the only file to edit when details change.
// Facts and numbers come from the resume (public/Anuj_Srivastava_Resume.pdf).

export const PROFILE = {
  name: "Anuj Srivastava",
  firstName: "Anuj",
  lastName: "Srivastava",
  url: "https://www.anuj.tech",
  location: "Mumbai, India",
  timeZone: "Asia/Kolkata",
  tzLabel: "IST",
  tzOffset: "UTC+5:30",
  email: "anujsrivastava176@gmail.com",
  phone: "+91 89486 47937",
  resume: "/Anuj_Srivastava_Resume.pdf",
  avatar: "/images/anuj.jpg",
  status: "Software Engineer II at HERE Technologies",
  role: "Software Engineer",
  focus: ["Automation & data pipelines", "Full-stack products", "Websites for clients"],
  bio: "I work on ADAS map production at HERE Technologies. Outside work I build and run BankXL, a SaaS that turns bank statements into spreadsheets, and I design and build websites for clients.",
  description:
    "Anuj Srivastava is a software engineer at HERE Technologies in Mumbai. He builds automation for ADAS map production, runs the SaaS BankXL, and designs and builds websites for clients.",
} as const;

export type Social = { name: "GitHub" | "LinkedIn" | "LeetCode"; url: string; handle: string };

export const SOCIALS: Social[] = [
  { name: "GitHub", url: "https://github.com/anuj1o0", handle: "anuj1o0" },
  { name: "LinkedIn", url: "https://linkedin.com/in/anuj-srivastava090", handle: "anuj-srivastava090" },
  { name: "LeetCode", url: "https://leetcode.com/Anuj_098/", handle: "Anuj_098" },
];

export const GITHUB_USER = "anuj1o0";

/** Split-flap board messages, at most 12 characters per row. */
export const FLAPS: [string, string][] = [
  ["BUILDING", "ADAS MAPS"],
  ["SHIPPING", "BANKXL"],
  ["OPEN FOR", "WEB PROJECTS"],
  ["BASED IN", "MUMBAI · IN"],
];

export const CURRENT = {
  company: "HERE Technologies",
  title: "Software Engineer II",
  team: "ADAS map production",
  start: "Jul 2026",
  note: "6+ automotive programs",
  // Home city and the OEM programs from the resume, placed at their HQ cities.
  origin: { name: "Mumbai", lon: 72.88, lat: 19.07 },
  hubs: [
    { name: "BMW", lon: 11.58, lat: 48.14 },
    { name: "Continental", lon: 9.73, lat: 52.37 },
    { name: "GM", lon: -83.05, lat: 42.33 },
    { name: "Subaru", lon: 139.69, lat: 35.68 },
  ],
};

export const EDUCATION = {
  school: "Bennett University",
  degree: "B.Tech, CSE (AI & ML)",
  start: "Sep 2022",
  end: "May 2026",
  cgpa: 9.15,
};

export const LEETCODE = { solved: 650, rating: 1700 };

export type ProjectVisual = "bankxl" | "stock" | "quill" | "mood";

export type Project = {
  title: string;
  category: string;
  summary: string;
  points: string[];
  stack: string[];
  facts: { label: string; value: string }[];
  link?: { label: string; href: string };
  live?: boolean;
  visual: ProjectVisual;
};

export const PROJECTS: Project[] = [
  {
    title: "BankXL",
    category: "SaaS · Document parsing",
    summary: "A live SaaS that converts bank statement PDFs into Excel, CSV and JSON, with paying users.",
    points: [
      "Built and launched a production SaaS that converts bank statement PDFs into structured formats: Excel, CSV and JSON.",
      "Added tiered billing and Supabase auth. The product is live and has paying users.",
      "Evaluated Claude Vision and the Gemini API for document extraction, iterating on prompts, structured-output schemas and error handling.",
      "Engineered a hybrid parsing pipeline that supports 20+ Indian bank formats.",
    ],
    stack: ["Next.js 14", "TypeScript", "Supabase", "Razorpay", "Claude API", "Gemini API"],
    facts: [
      { label: "Bank formats", value: "20+" },
      { label: "Output formats", value: "3" },
    ],
    link: { label: "Visit BankXL", href: "https://banlxlai.com" },
    live: true,
    visual: "bankxl",
  },
  {
    title: "StockSwabhava",
    category: "Full-stack · Trading engine",
    summary: "A paper-trading app with a transactional order engine, built to scale horizontally.",
    points: [
      "Architected a full-stack paper-trading app with a transactional order engine, weighted-average buy price and virtual cash management.",
      "Secured accounts with bcrypt-based authentication.",
      "Wrote unit and integration tests for every critical trading path (buy, sell, portfolio), covering concurrent-user edge cases and ready for CI.",
    ],
    stack: ["React", "FastAPI", "PostgreSQL", "SQLAlchemy", "bcrypt"],
    facts: [
      { label: "Order engine", value: "Transactional" },
      { label: "Tested paths", value: "Buy · Sell · Portfolio" },
    ],
    link: { label: "GitHub profile", href: "https://github.com/anuj1o0" },
    visual: "stock",
  },
  {
    title: "QuillSense",
    category: "AI · Content extraction",
    summary: "Article extraction and YouTube video summaries, powered by the OpenAI API.",
    points: [
      "Built an article extraction and YouTube video summarisation platform on the OpenAI API.",
      "Cut research time by around 40% by turning long articles and videos into short summaries.",
    ],
    stack: ["React", "Node.js", "OpenAI API", "RapidAPI"],
    facts: [{ label: "Research time saved", value: "~40%" }],
    link: { label: "GitHub profile", href: "https://github.com/anuj1o0" },
    visual: "quill",
  },
  {
    title: "MoodSync",
    category: "Machine learning · Computer vision",
    summary: "Facial emotion detection with a CNN trained on the FER-2013 dataset.",
    points: [
      "Trained a convolutional neural network on the FER-2013 dataset to recognise facial expressions in real time.",
      "Reached 64.5% accuracy, a 20% improvement over the baseline methods.",
    ],
    stack: ["Python", "TensorFlow", "CNN", "Google Colab"],
    facts: [
      { label: "Accuracy", value: "64.5%" },
      { label: "Over baseline", value: "+20%" },
    ],
    link: { label: "GitHub profile", href: "https://github.com/anuj1o0" },
    visual: "mood",
  },
];

export type Site = {
  id: string;
  label: string;
  title: string;
  description: string;
  image: string;
  url: string;
  kind: string;
};

export const SITES: Site[] = [
  {
    id: "bankxl",
    label: "BankXL",
    title: "Marketing site and app",
    description: "Product site, pricing, guides and the converter app for my own SaaS. Light and dark themes.",
    image: "/images/sites/bankxl.png",
    url: "https://banlxlai.com",
    kind: "Own product",
  },
  {
    id: "s8ul",
    label: "S8UL",
    title: "Esports organisation concept",
    description: "A concept site for an esports organisation: bold display type, a dark arena look and motion throughout.",
    image: "/images/sites/s8ul.png",
    url: "https://s8ul-ashy.vercel.app/",
    kind: "Concept",
  },
];

export type Role = {
  company: string;
  href?: string;
  monogram: string;
  group: "engineering" | "freelance";
  title: string;
  start: string;
  end: string;
  location: string;
  /** Earlier titles at the same company, newest first. */
  timeline?: { title: string; dates: string }[];
  highlights: string[];
  points: { label?: string; text: string }[];
};

export const ROLES: Role[] = [
  {
    company: "HERE Technologies",
    href: "https://www.here.com",
    monogram: "HERE",
    group: "engineering",
    title: "Software Engineer II",
    start: "July 2026",
    end: "Present",
    location: "Mumbai, India",
    timeline: [
      { title: "Software Engineer II", dates: "Jul 2026 — Present" },
      { title: "Software Development Engineer Intern", dates: "Jul 2025 — Jul 2026" },
    ],
    highlights: ["GitLab CI/CD", "Splunk", "AWS S3", "Confluence APIs", "90+ hours saved a month"],
    points: [
      {
        label: "Pipeline automation",
        text: "Built an end-to-end automation framework for ADAS map production across 6+ automotive programs (BMW, Continental, Subaru, GM-ISA), replacing manual end-of-day reporting and saving 90+ hours a month.",
      },
      {
        label: "Deviation analysis",
        text: "Developed an automated attribute deviation pipeline on AWS S3 that flags threshold breaches across 4 classification dimensions and produces stakeholder-ready Excel reports, so quality is gated before customer map releases.",
      },
      {
        label: "Root cause analysis",
        text: "Led 30+ root cause analyses of map attribute deviations across Tier-1 OEM releases (BMW, Continental, Suzuki), separating source defects from software defects across EU and NA regions.",
      },
      {
        label: "Regulatory specifications",
        text: "Wrote ISA speed limit specifications defining exception rules for 4 countries (Spain, Portugal, Turkey, UK), with vehicle-type fallback logic, for Continental's ADAS map production.",
      },
    ],
  },
  {
    company: "Amazon ML Summer School",
    href: "https://www.amazon.science",
    monogram: "AM",
    group: "engineering",
    title: "Mentee",
    start: "July 2024",
    end: "August 2024",
    location: "Virtual",
    highlights: ["Deep Learning", "NLP", "Graphical Models", "Dimensionality Reduction"],
    points: [
      {
        label: "Selection",
        text: "Selected for an intensive mentorship programme from a highly competitive national pool, trained directly by Amazon Applied Scientists.",
      },
      {
        label: "Core ML",
        text: "Studied Deep Learning, Probabilistic Graphical Models, Dimensionality Reduction and Natural Language Processing.",
      },
      {
        label: "Production ML",
        text: "Analysed industry practice for building, training and deploying scalable machine learning systems.",
      },
    ],
  },
  {
    company: "School of Simple Living",
    monogram: "SSL",
    group: "freelance",
    title: "Web Developer",
    start: "November 2023",
    end: "January 2024",
    location: "Remote",
    highlights: ["React", "Client work"],
    points: [
      {
        label: "Website",
        text: "Designed and developed the organisation's website in React, improving its user experience and online presence.",
      },
    ],
  },
];

export const IDE_FILES = [
  {
    name: "languages.ts",
    code: `// What I write day to day
export const languages = [
  "Java",
  "Python",       // automation and ML
  "JavaScript",
  "TypeScript",   // BankXL, this site
  "SQL",
] as const;`,
  },
  {
    name: "backend.ts",
    code: `export const backend = {
  frameworks: ["FastAPI", "Node.js", "REST APIs"],
  databases: ["PostgreSQL", "MongoDB", "Supabase"],
  orm: ["SQLAlchemy"],
  payments: ["Razorpay"],
};`,
  },
  {
    name: "frontend.ts",
    code: `export const frontend = {
  frameworks: ["React.js", "Next.js"],
  markup: ["HTML5", "CSS3"],
  // landing pages, dashboards, SaaS apps
  ships: ["websites", "web apps"],
};`,
  },
  {
    name: "devops.ts",
    code: `export const devops = {
  pipelines: ["GitLab CI/CD", "GitHub"],
  // used daily at HERE Technologies
  platform: ["AWS S3", "Splunk", "Confluence APIs"],
  testing: ["Unit tests", "Integration tests", "Automated test suites"],
};`,
  },
  {
    name: "ai.ts",
    code: `export const ai = {
  apis: ["Anthropic API", "OpenAI API", "Gemini API"],
  models: ["CNN", "Deep Learning"],
  workflow: ["Claude Code", "GitHub Copilot"],
  practice: ["Prompt engineering", "AI code review", "System context design"],
};`,
  },
];

export const TERMINAL = [
  { cmd: "whoami", out: ["software engineer II @ HERE technologies · mumbai"] },
  { cmd: "leetcode --stats", out: ["650+ problems solved", "contest rating 1700+"] },
  { cmd: "cat now.txt", out: ["running bankxl · building websites for clients"] },
];

export type Achievement = { org: string; title: string; metric: string; metricLabel: string; text: string };

export const ACHIEVEMENTS: Achievement[] = [
  {
    org: "Amazon",
    title: "Amazon ML Summer School 2024",
    metric: "Top 3,000",
    metricLabel: "students nationwide",
    text: "Selected among the top 3,000 students in India for Amazon's machine learning programme.",
  },
  {
    org: "Google",
    title: "Google AI Campus Fest: LegalEase",
    metric: "Top 10",
    metricLabel: "teams nationally",
    text: "An AI-powered legal document assistant, placed in the top 10 teams nationally.",
  },
  {
    org: "Hackathons",
    title: "Smart India Hackathon and HackCBS",
    metric: "1st",
    metricLabel: "university showcase",
    text: "1st in the University Project Showcase at Smart India Hackathon, and top 15 at HackCBS among 10,000+ participants.",
  },
  {
    org: "LeetCode",
    title: "Competitive programming",
    metric: "1700+",
    metricLabel: "contest rating",
    text: "650+ problems solved with a 1700+ contest rating.",
  },
];

export const CONTACT_NOTE =
  "I take on freelance work for websites and web products, and I'm always happy to talk about software. Email is the quickest way to reach me, or send a message from here.";
