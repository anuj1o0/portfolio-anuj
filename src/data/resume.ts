// All personal content for the portfolio. Components take props and hold no
// personal text, so this is the only file to edit when details change.
// Facts and numbers come from the resume (public/Anuj_Srivastava_Resume.pdf).

export const PROFILE = {
  name: "Anuj Srivastava",
  firstName: "Anuj",
  lastName: "Srivastava",
  url: "https://portfolio-anuj-seven.vercel.app",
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

export const CURRENT = {
  company: "HERE Technologies",
  title: "Software Engineer II",
  team: "ADAS map production",
  start: "Jul 2026",
  note: "6+ automotive programs",
  programs: ["BMW", "Continental", "GM", "Subaru", "Suzuki"],
};

export const EDUCATION = {
  school: "Bennett University",
  degree: "B.Tech, CSE (AI & ML)",
  start: "Sep 2022",
  end: "May 2026",
  cgpa: 9.15,
};

export const LEETCODE = { solved: 750, rating: 1700, handle: "Anuj_098", url: "https://leetcode.com/Anuj_098/" };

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
    id: "team-soul",
    label: "Team SouL",
    title: "The 2026 Run",
    description:
      "A fan-made tribute to Team SouL's 2026 BGMI season: a particle wordmark, a page for every player, a trophy cabinet and an 80-second film that plays in the browser.",
    image: "/images/sites/team-soul.webp",
    url: "https://team-soul-app.vercel.app/",
    kind: "Fan project",
  },
  {
    id: "bankxl",
    label: "BankXL",
    title: "Marketing site and app",
    description: "Product site, pricing, guides and the converter app for my own SaaS. Light and dark themes.",
    image: "/images/sites/bankxl-full.png",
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
    text: `${LEETCODE.solved}+ problems solved with a ${LEETCODE.rating}+ contest rating.`,
  },
];

export const CONTACT_NOTE =
  "I take on freelance work for websites and web products, and I'm always happy to talk about software. Email is the quickest way to reach me, or send a message from here.";

/** Turn-by-turn lines for the hero's navigation banner. */
export const DIRECTIONS = [
  { turn: "straight", text: "Continue on ADAS map production at HERE" },
  { turn: "right", text: "Ship BankXL updates to paying users" },
  { turn: "left", text: "Design and build websites for clients" },
  { turn: "straight", text: "Solve a LeetCode problem or two" },
] as const;

export type Stop = {
  id: string;
  date: string;
  kind: "education" | "work" | "freelance" | "milestone";
  place: string;
  title: string;
  location: string;
  summary: string;
  points?: { label?: string; text: string }[];
  tags?: string[];
  stat?: { value: number; decimals?: number; suffix?: string; label: string };
  href?: string;
  here?: boolean;
};

/** The drive: every stop on the way here, oldest first. */
export const JOURNEY: Stop[] = [
  {
    id: "bennett",
    date: "Sep 2022",
    kind: "education",
    place: "Bennett University",
    title: "B.Tech, Computer Science (AI & ML)",
    location: "Greater Noida",
    summary: "Started a computer science degree specialising in artificial intelligence and machine learning.",
    tags: ["Computer science", "AI & ML"],
  },
  {
    id: "ssl",
    date: "Nov 2023",
    kind: "freelance",
    place: "School of Simple Living",
    title: "Web Developer, freelance",
    location: "Remote · Nov 2023 – Jan 2024",
    summary: "My first client website, designed and built in React, improving the organisation's user experience and online presence.",
    tags: ["React", "Client work"],
  },
  {
    id: "amazon",
    date: "Jul 2024",
    kind: "education",
    place: "Amazon ML Summer School",
    title: "Mentee",
    location: "Virtual · Jul – Aug 2024",
    summary: "Selected among the top 3,000 students in India and trained by Amazon Applied Scientists.",
    points: [
      { text: "Studied deep learning, probabilistic graphical models, dimensionality reduction and NLP." },
      { text: "Analysed industry practice for building, training and deploying scalable ML systems." },
    ],
    tags: ["Deep learning", "NLP", "Graphical models"],
    href: "https://www.amazon.science",
  },
  {
    id: "here-intern",
    date: "Jul 2025",
    kind: "work",
    place: "HERE Technologies",
    title: "Software Development Engineer Intern",
    location: "Mumbai · Jul 2025 – Jul 2026",
    summary: "Joined the ADAS map production team, working on the automation and quality checks behind map releases for automotive customers.",
    tags: ["ADAS maps", "Automation"],
    href: "https://www.here.com",
  },
  {
    id: "graduated",
    date: "May 2026",
    kind: "milestone",
    place: "Bennett University",
    title: "Graduated, B.Tech CSE (AI & ML)",
    location: "Greater Noida",
    summary: "Finished the degree with a 9.15 CGPA.",
    stat: { value: 9.15, decimals: 2, label: "CGPA" },
  },
  {
    id: "here",
    date: "Jul 2026",
    kind: "work",
    place: "HERE Technologies",
    title: "Software Engineer II",
    location: "Mumbai · Jul 2026 – present",
    summary: "Full-time on ADAS map production. What I've built at HERE:",
    points: [
      {
        label: "Pipeline automation",
        text: "An end-to-end automation framework for ADAS map production across 6+ automotive programs (BMW, Continental, Subaru, GM-ISA), replacing manual end-of-day reporting and saving 90+ hours a month.",
      },
      {
        label: "Deviation analysis",
        text: "An attribute deviation pipeline on AWS S3 that flags threshold breaches across 4 classification dimensions and produces stakeholder-ready Excel reports, gating quality before customer map releases.",
      },
      {
        label: "Root cause analysis",
        text: "Led 30+ root cause analyses of map attribute deviations across Tier-1 OEM releases (BMW, Continental, Suzuki), separating source defects from software defects across EU and NA regions.",
      },
      {
        label: "Regulatory specifications",
        text: "Wrote ISA speed limit specifications with exception rules for 4 countries and vehicle-type fallback logic, for Continental's ADAS map production.",
      },
    ],
    tags: ["GitLab CI/CD", "Splunk", "AWS S3", "Confluence APIs"],
    href: "https://www.here.com",
    here: true,
  },
];

/** Countries covered by the ISA speed limit specifications. */
export const ISA_COUNTRIES = ["ES", "PT", "TR", "UK"];

export type Skill = { name: string; used?: string };
export type SkillLayer = { id: string; label: string; color: string; skills: Skill[] };

/** Skills as map layers. "used" only names places the resume puts them. */
export const SKILL_LAYERS: SkillLayer[] = [
  {
    id: "languages",
    label: "Languages",
    color: "#38bdf8",
    skills: [
      { name: "Python", used: "MoodSync" },
      { name: "TypeScript", used: "BankXL, this site" },
      { name: "JavaScript" },
      { name: "Java" },
      { name: "SQL", used: "StockSwabhava" },
    ],
  },
  {
    id: "frontend",
    label: "Frontend",
    color: "#a78bfa",
    skills: [
      { name: "Next.js", used: "BankXL, this site" },
      { name: "React", used: "StockSwabhava, QuillSense, client sites" },
      { name: "HTML5" },
      { name: "CSS3" },
      { name: "Tailwind CSS", used: "This site" },
    ],
  },
  {
    id: "backend",
    label: "Backend & data",
    color: "#34d399",
    skills: [
      { name: "FastAPI", used: "StockSwabhava" },
      { name: "Node.js", used: "QuillSense" },
      { name: "PostgreSQL", used: "StockSwabhava" },
      { name: "SQLAlchemy", used: "StockSwabhava" },
      { name: "Supabase", used: "BankXL" },
      { name: "MongoDB" },
      { name: "Razorpay", used: "BankXL billing" },
    ],
  },
  {
    id: "platform",
    label: "Cloud & tooling",
    color: "#fbbf24",
    skills: [
      { name: "AWS S3", used: "HERE Technologies" },
      { name: "GitLab CI/CD", used: "HERE Technologies" },
      { name: "Splunk", used: "HERE Technologies" },
      { name: "Confluence APIs", used: "HERE Technologies" },
      { name: "Git & GitHub" },
      { name: "Automated tests", used: "StockSwabhava" },
    ],
  },
  {
    id: "ai",
    label: "AI & ML",
    color: "#f472b6",
    skills: [
      { name: "Claude API", used: "BankXL" },
      { name: "Gemini API", used: "BankXL" },
      { name: "OpenAI API", used: "QuillSense" },
      { name: "TensorFlow", used: "MoodSync" },
      { name: "CNNs", used: "MoodSync" },
      { name: "Claude Code" },
    ],
  },
];

export type Photo = { src: string; thumb: string; w: number; h: number; alt: string };

/** The slideshow in the photo tile of "At a glance". */
export const ME_PHOTOS: Photo[] = [
    { src: "/images/me/me-01.webp", thumb: "/images/me/me-01-sm.webp", w: 1355, h: 1800, alt: "Anuj smiling below a golden Buddha statue" },
    { src: "/images/me/me-02.webp", thumb: "/images/me/me-02-sm.webp", w: 1800, h: 1350, alt: "Anuj adjusting his glasses against a hillside" },
    { src: "/images/me/me-03.webp", thumb: "/images/me/me-03-sm.webp", w: 1355, h: 1800, alt: "Anuj at a railing above city lights at night" },
    { src: "/images/me/me-04.webp", thumb: "/images/me/me-04-sm.webp", w: 1800, h: 1350, alt: "Anuj looking out over hazy hills" },
    { src: "/images/me/me-05.webp", thumb: "/images/me/me-05-sm.webp", w: 1355, h: 1800, alt: "Anuj waving below a golden Buddha statue" },
];

export type Trip = {
  id: string;
  place: string;
  region: string;
  when: string;
  /** Where the trip's photo stack sits on the "Now" map (map units, off the route). */
  pin: { x: number; y: number };
  photos: Photo[];
};

/** Trips this year. Scenery and group photos; open them from the map. */
export const TRIPS: Trip[] = [
  {
    id: "harsil",
    place: "Harsil",
    region: "Uttarakhand",
    when: "Oct 2026",
    pin: { x: 885, y: 575 },
    photos: [
      { src: "/images/trips/harsil/harsil-01.webp", thumb: "/images/trips/harsil/harsil-01-sm.webp", w: 1800, h: 1355, alt: "A river valley below snow-capped peaks" },
      { src: "/images/trips/harsil/harsil-03.webp", thumb: "/images/trips/harsil/harsil-03-sm.webp", w: 1800, h: 1355, alt: "Snowy peaks framed by pine trees" },
      { src: "/images/trips/harsil/harsil-06.webp", thumb: "/images/trips/harsil/harsil-06-sm.webp", w: 1355, h: 1800, alt: "A bridge strung with prayer flags over a mountain stream" },
      { src: "/images/trips/harsil/harsil-04.webp", thumb: "/images/trips/harsil/harsil-04-sm.webp", w: 1800, h: 1355, alt: "A snow-dusted ridge behind deodar branches" },
      { src: "/images/trips/harsil/harsil-02.webp", thumb: "/images/trips/harsil/harsil-02-sm.webp", w: 1800, h: 1013, alt: "A wide river valley seen from a hillside café" },
      { src: "/images/trips/harsil/harsil-07.webp", thumb: "/images/trips/harsil/harsil-07-sm.webp", w: 1800, h: 1355, alt: "Clouds gathering over a snow-capped peak" },
      { src: "/images/trips/harsil/harsil-08.webp", thumb: "/images/trips/harsil/harsil-08-sm.webp", w: 1800, h: 1355, alt: "A white temple with a golden roof below a forested cliff" },
      { src: "/images/trips/harsil/harsil-05.webp", thumb: "/images/trips/harsil/harsil-05-sm.webp", w: 1800, h: 1355, alt: "Forested slopes rising to a snowy ridge" },
      { src: "/images/trips/harsil/harsil-09.webp", thumb: "/images/trips/harsil/harsil-09-sm.webp", w: 1800, h: 1355, alt: "Snow-topped mountains above a pine forest" },
    ],
  },
  {
    id: "mussoorie",
    place: "Mussoorie",
    region: "Uttarakhand",
    when: "Dec 2026",
    pin: { x: 1245, y: 800 },
    photos: [
      { src: "/images/trips/mussoorie/mussoorie-01.webp", thumb: "/images/trips/mussoorie/mussoorie-01-sm.webp", w: 1800, h: 1350, alt: "The Himalayan range above a sea of haze" },
      { src: "/images/trips/mussoorie/mussoorie-03.webp", thumb: "/images/trips/mussoorie/mussoorie-03-sm.webp", w: 1800, h: 1350, alt: "Friends on a rocky ledge above the town" },
      { src: "/images/trips/mussoorie/mussoorie-08.webp", thumb: "/images/trips/mussoorie/mussoorie-08-sm.webp", w: 1800, h: 1355, alt: "Last light over the hills" },
      { src: "/images/trips/mussoorie/mussoorie-05.webp", thumb: "/images/trips/mussoorie/mussoorie-05-sm.webp", w: 1350, h: 1800, alt: "The group at a Buddhist temple gate" },
      { src: "/images/trips/mussoorie/mussoorie-04.webp", thumb: "/images/trips/mussoorie/mussoorie-04-sm.webp", w: 1800, h: 1355, alt: "Deodar silhouettes against an orange sunset" },
      { src: "/images/trips/mussoorie/mussoorie-07.webp", thumb: "/images/trips/mussoorie/mussoorie-07-sm.webp", w: 1800, h: 1350, alt: "Friends at a terrace café in the hills" },
      { src: "/images/trips/mussoorie/mussoorie-06.webp", thumb: "/images/trips/mussoorie/mussoorie-06-sm.webp", w: 1350, h: 1800, alt: "The sun breaking through cloud between buildings" },
      { src: "/images/trips/mussoorie/mussoorie-10.webp", thumb: "/images/trips/mussoorie/mussoorie-10-sm.webp", w: 1800, h: 1350, alt: "A night selfie with friends" },
      { src: "/images/trips/mussoorie/mussoorie-02.webp", thumb: "/images/trips/mussoorie/mussoorie-02-sm.webp", w: 1800, h: 1355, alt: "The sun setting over layered hills" },
      { src: "/images/trips/mussoorie/mussoorie-09.webp", thumb: "/images/trips/mussoorie/mussoorie-09-sm.webp", w: 1800, h: 1355, alt: "Lights of the valley at night" },
      { src: "/images/trips/mussoorie/mussoorie-11.webp", thumb: "/images/trips/mussoorie/mussoorie-11-sm.webp", w: 1800, h: 1355, alt: "Watching the sunset from a hilltop shelter" },
    ],
  },
];

/** Roles that flip in the hero line "I build …". */
export const BUILDS = ["map data pipelines at HERE", "BankXL, a live SaaS", "websites for clients", "tools that save hours"];
