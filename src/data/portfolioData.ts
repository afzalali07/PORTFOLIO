import type { BrandLogoKey } from '../components/BrandLogo';

export interface ProjectItem {
  slug: string;
  title: string;
  italicPart?: string;
  badge: string;
  tagline: string;
  summary: string;
  highlights: string[];
  categories: ('Full Stack' | 'Generative AI' | 'IoT & Campus' | 'Backend & Security')[];
  techStack: string[];
  githubUrl: string;
  liveUrl?: string;
  accentPastel: string;
  screenshots: { src: string; caption: string }[];
  interactiveDemo?: 'achuppori' | 'payguard' | 'documind';
}

export interface EducationItem {
  period: string;
  degree: string;
  institution: string;
  score: string;
  detail: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  institution: string;
  period: string;
  scoreOrBadge: string;
  image: string;
  tabColor: 'steel' | 'light' | 'red' | 'charcoal';
}

export interface AchievementItem {
  id: string;
  rankNumber: string;
  rankSuffix: string;
  title: string;
  event: string;
  organizer: string;
  date: string;
  image: string;
  isPodium: boolean;
}

export interface ToolItem {
  name: string;
  category:
    | 'Programming Languages'
    | 'Frontend'
    | 'Backend & APIs'
    | 'Databases'
    | 'Generative AI'
    | 'Tools & DevOps';
  logo: BrandLogoKey;
  row: 1 | 2;
}

export const PROFILE = {
  fullName: 'AFZAL ALI K A H',
  displayFirst: 'Afzal',
  displayLast: 'Ali',
  monogram: 'AA',
  eyebrow: 'Full Stack Developer & Generative AI Engineer',
  heroBio:
    'I develop scalable web applications for institutions, production systems and Gen AI.',
  aboutBio:
    'I am a Computer Science and Engineering undergraduate (9.54 CGPA) and Generative AI enthusiast focused on building systems people rely on every day. I design and ship institutional sites, campus ERP sites, and production management platforms—alongside intelligent document assistants and pre-payment safety layers—engineered for clarity, scale, and real-world reliability.',
  aboutInlineLinks: [
    { match: 'institutional sites', slug: 'feedback-ims' },
    { match: 'ERP sites', slug: 'coe-system' },
    { match: 'production', slug: 'kr-mill' },
    { match: 'document assistants', slug: 'documind-ai' },
  ],
  location: 'Tirunelveli, India',
  originCity: 'Tamil Nadu, India',
  timezone: 'Asia/Kolkata',
  availability: 'Open to internships & full-time roles',
  portrait: '/assets/portrait.jpg',
  profilePortrait: '/assets/profile-portrait.jpg',
  resumeUrl: '/assets/Afzal_Ali_Resume.pdf',
  email: 'afzalalikah@gmail.com',
  phone: '+91 97512 34707',
  socials: {
    github: 'https://github.com/afzalali07',
    githubHandle: 'afzalali07',
    linkedin: 'https://linkedin.com/in/afzal-ali-k-a-h-459047323',
    leetcode: 'https://leetcode.com/u/AFZAL2007/',
    leetcodeHandle: 'AFZAL2007',
    gfg: 'https://www.geeksforgeeks.org/profile/afzalafpnn',
    gfgHandle: 'afzalafpnn',
    skillrack:
      'https://www.skillrack.com/faces/resume.xhtml?id=493293&key=40a9f99f26d93e1d9c112484e5ae75ce8137b2e8',
  },
  flipBackHighlights: [
    '9.54 / 10 CGPA · B.E. CSE',
    '500+ LeetCode problems solved',
    '8 production & AI systems shipped',
    'Generative AI Intern @ Prodigy Infotech',
  ],
};

export const PROJECTS: ProjectItem[] = [
  {
    slug: 'kr-mill',
    title: 'KR Mill',
    italicPart: 'Production',
    badge: 'Production ERP',
    tagline: 'Spinning mill operations, structured into a clearer picture.',
    summary:
      'An internal production entry and analytics platform for KR Exports supporting preparatory & post-preparatory spinning mill workflows, machine masters, and shift reporting.',
    highlights: [
      'Built full-stack CRUD modules for department, machine, and supervisor masters across Carding, Drawing, Comber, Simplex, Spinning, and Autoconer stages.',
      'Implemented daily preparatory and post-preparatory production entry tracking with instant shift reports.',
      'Modeled relational mill schemas in Prisma ORM backed by MySQL with role-aware admin views.',
    ],
    categories: ['Full Stack'],
    techStack: ['Next.js', 'React.js', 'Prisma', 'MySQL'],
    githubUrl: 'https://github.com/Syed-git-07/KR-Mill-Exports',
    liveUrl: 'https://krexports.org/kr-production-app',
    accentPastel: '#e6ebf3',
    screenshots: [
      { src: '/assets/projects/kr-mill/1.png', caption: 'Module Launchpad — Masters, Preparatory & Post-Preparatory' },
      { src: '/assets/projects/kr-mill/2.png', caption: 'Machine & Department Configuration View' },
      { src: '/assets/projects/kr-mill/3.png', caption: 'Preparatory Production Entry Workflow' },
      { src: '/assets/projects/kr-mill/4.png', caption: 'Post-Preparatory Spinning & Autoconer Entry' },
      { src: '/assets/projects/kr-mill/5.png', caption: 'Production Summary & Shift Analytics' },
      { src: '/assets/projects/kr-mill/6.png', caption: 'Operational Reports & Export Table' },
    ],
  },
  {
    slug: 'documind-ai',
    title: 'Documind',
    italicPart: 'AI',
    badge: 'Gen AI · RAG',
    tagline: 'Answers, tables & charts grounded in exact document pages.',
    summary:
      'AI-powered document intelligence assistant supporting conversational RAG over PDF, Word, and Excel workbooks with table extraction, chart generation, and page-level citations.',
    highlights: [
      'Extended a RAG architecture using ChromaDB vector embeddings, semantic search, and AI agents for multi-document Q&A.',
      'Built Excel workbook analysis, structured table extraction, and automated chart-based report generation across FastAPI and React.',
      'Verified spreadsheet and chart generation pipelines with 29 automated pytest unit and API tests.',
    ],
    categories: ['Generative AI', 'Full Stack'],
    techStack: ['FastAPI', 'React.js', 'ChromaDB', 'RAG', 'AI Agents', 'Hugging Face Spaces'],
    githubUrl: 'https://github.com/afzalali07/RAG-DocumindAI',
    accentPastel: '#f7ead2',
    interactiveDemo: 'documind',
    screenshots: [
      { src: '/assets/projects/documind-ai/1.png', caption: 'RAG Chat Workspace with Grounded Entity Extraction' },
      { src: '/assets/projects/documind-ai/2.png', caption: 'Multi-Format Document Upload & Indexing' },
      { src: '/assets/projects/documind-ai/3.png', caption: 'Automated Table Extraction View' },
      { src: '/assets/projects/documind-ai/4.png', caption: 'Spreadsheet Feature & Workbook Analysis' },
      { src: '/assets/projects/documind-ai/5.png', caption: 'Chart-Based Report Generation' },
      { src: '/assets/projects/documind-ai/6.png', caption: 'Source Citation Verification & Context' },
      { src: '/assets/projects/documind-ai/7.png', caption: 'Chat History & Export Insights' },
    ],
  },
  {
    slug: 'payguard-ai',
    title: 'PayGuard',
    italicPart: 'AI',
    badge: 'AI Security',
    tagline: 'Pre-payment intelligence that thinks before money moves.',
    summary:
      'An AI-powered pre-payment fraud and anomaly detection layer built with Next.js, FastAPI, MongoDB Atlas, and scikit-learn Isolation Forest.',
    highlights: [
      'Scores every outgoing payment against historical user behaviour before settlement using an Isolation Forest anomaly model.',
      'Generates explainable AI risk signals (velocity spikes, amount deviation, device/merchant drift) so the user always makes the final call.',
      'Persists transaction telemetry and audit trails in MongoDB Atlas with low-latency FastAPI inference endpoints.',
    ],
    categories: ['Generative AI', 'Backend & Security', 'Full Stack'],
    techStack: ['Next.js', 'FastAPI', 'MongoDB Atlas', 'Isolation Forest'],
    githubUrl: 'https://github.com/afzalali07/PAYGAURD-AI-',
    accentPastel: '#ebe5d8',
    interactiveDemo: 'payguard',
    screenshots: [
      { src: '/assets/projects/payguard-ai/1.png', caption: 'Secure Access & Pre-Payment Intelligence Entry' },
      { src: '/assets/projects/payguard-ai/2.png', caption: 'Transaction Behaviour Dashboard' },
      { src: '/assets/projects/payguard-ai/3.png', caption: 'Isolation Forest Anomaly Evaluation' },
      { src: '/assets/projects/payguard-ai/4.png', caption: 'Explainable Risk Factors Breakdown' },
      { src: '/assets/projects/payguard-ai/5.png', caption: 'Pre-Payment Decision Gate & Alerts' },
      { src: '/assets/projects/payguard-ai/6.png', caption: 'Audit Trail & Security Telemetry' },
    ],
  },
  {
    slug: 'achuppori',
    title: 'Achuppori',
    italicPart: 'Printer',
    badge: 'IoT · Campus',
    tagline: 'Zero-queue autonomous campus document printing.',
    summary:
      'IoT-enabled automated printing network for National Engineering College: students upload documents remotely, pay online, and release pages via touchscreen OTP at department stations.',
    highlights: [
      'Eliminates physical print queues by coupling a web/Flutter upload portal with CUPS print-spooler hardware orchestration.',
      'Supports PDF, DOCX, JPG, and PNG uploads (up to 10 files per order) with live online/offline department station discovery.',
      'Integrates FastAPI/Flask backend services with MySQL order tracking and kiosk release verification.',
    ],
    categories: ['IoT & Campus', 'Full Stack'],
    techStack: ['Flutter', 'FastAPI', 'Flask', 'Python', 'CUPS', 'MySQL'],
    githubUrl: 'https://github.com/RamPrasathM-2005/Autonomous-Printer',
    liveUrl: 'https://nec.edu.in/achuppori/',
    accentPastel: '#f5e8cc',
    interactiveDemo: 'achuppori',
    screenshots: [
      { src: '/assets/projects/achuppori/1.png', caption: 'Live Document Upload & Department Station Selector' },
      { src: '/assets/projects/achuppori/2.png', caption: 'Print Settings & Page Configuration' },
      { src: '/assets/projects/achuppori/3.png', caption: 'Order Summary & Online Payment Flow' },
      { src: '/assets/projects/achuppori/4.png', caption: 'Touchscreen Pickup Code & Queue Status' },
      { src: '/assets/projects/achuppori/5.png', caption: 'Completed Print Order & Station Logs' },
    ],
  },
  {
    slug: 'coe-system',
    title: 'COE',
    italicPart: 'Portal',
    badge: 'Campus ERP',
    tagline: 'Pre-exam, on-exam & post-exam workflows unified.',
    summary:
      'Integrated Controller of Examinations portal for National Engineering College (Autonomous), Kovilpatti automating examiner allotment, seating, hall tickets, and result review.',
    highlights: [
      'Digitizes end-to-end semester examination operations across Practical Exam, Pre-Exam, On-Exam, and Post-Exam phases.',
      'Includes student verification, challan generation, hall allocation & invigilation, question paper rules, and malpractice registers.',
      'Engineered with a role-structured React frontend and Express/MySQL API layer.',
    ],
    categories: ['IoT & Campus', 'Full Stack'],
    techStack: ['React.js', 'Node.js', 'Express.js', 'MySQL'],
    githubUrl: 'https://github.com/HariMuthuGanesh/coe-system',
    accentPastel: '#f6eadf',
    screenshots: [
      { src: '/assets/projects/coe-system/1.png', caption: 'COE Session Dashboard — Pre, On & Post-Exam Workspaces' },
      { src: '/assets/projects/coe-system/2.png', caption: 'Practical Staff Allotment & Mark Entry' },
      { src: '/assets/projects/coe-system/3.png', caption: 'Pre-Exam Student Verification & Challan Module' },
      { src: '/assets/projects/coe-system/4.png', caption: 'Exam Timetable & Hall Allocation' },
      { src: '/assets/projects/coe-system/5.png', caption: 'Hall Ticket Generation & Preview' },
      { src: '/assets/projects/coe-system/6.png', caption: 'On-Exam Day Board & Hall Attendance' },
      { src: '/assets/projects/coe-system/7.png', caption: 'Question Paper & Booklet Front Pages' },
      { src: '/assets/projects/coe-system/8.png', caption: 'Post-Exam Script Upload & Evaluation' },
      { src: '/assets/projects/coe-system/9.png', caption: 'Result Review & Department Reports' },
    ],
  },
  {
    slug: 'feedback-ims',
    title: 'Institute',
    italicPart: 'Feedback',
    badge: 'Institutional',
    tagline: 'Structured academic surveys from draft to department analytics.',
    summary:
      'Academic feedback & exit-survey module inside the NEC Institute Management System supporting teaching-learning evaluations, scheduling, and teacher/subject analytics.',
    highlights: [
      'Allows administrators to configure feedback types, author question banks, schedule cycles, and inspect subject-wise ratings.',
      'Provides students with a streamlined responsive survey submission portal integrated into campus ERP.',
      'Generates aggregated teacher, subject, and department summary reports.',
    ],
    categories: ['IoT & Campus', 'Full Stack'],
    techStack: ['React.js', 'Node.js', 'Express.js', 'MySQL'],
    githubUrl: 'https://github.com/EsakkiDurai105/Eduvault-Ims-Project/tree/feature/academic-feedback',
    liveUrl: 'https://erp.nec.edu.in/ims/student/feedback',
    accentPastel: '#e4e9f2',
    screenshots: [
      { src: '/assets/projects/feedback-ims/1.png', caption: 'Admin Control Panel — Feedback Cycle Hub' },
      { src: '/assets/projects/feedback-ims/2.png', caption: 'Feedback Type & Question Bank Setup' },
      { src: '/assets/projects/feedback-ims/3.png', caption: 'Create & Schedule Feedback Drafts' },
      { src: '/assets/projects/feedback-ims/4.png', caption: 'Active Cycles & Cohort Mapping' },
      { src: '/assets/projects/feedback-ims/5.png', caption: 'Student Teaching-Learning Survey Interface' },
      { src: '/assets/projects/feedback-ims/6.png', caption: 'Teacher & Subject-Wise Rating Aggregates' },
      { src: '/assets/projects/feedback-ims/7.png', caption: 'Department Analytics & Exportable Reports' },
    ],
  },
  {
    slug: 'hill-charity',
    title: 'Hill',
    italicPart: 'Charity',
    badge: 'Social Impact',
    tagline: 'Connecting community donors to grassroots Tamil Nadu welfare.',
    summary:
      'Responsive bilingual-ready web platform for Hill Charity Organisation supporting education, food, shelter, and care initiatives across Tamil Nadu.',
    highlights: [
      'Designed an accessible, high-conversion hero donation flow with direct amount entry and program discovery.',
      'Built modular impact storytelling, updates feed, and volunteer involvement pages powered by Next.js and MySQL.',
    ],
    categories: ['Full Stack'],
    techStack: ['Next.js', 'React.js', 'MySQL'],
    githubUrl: 'https://github.com/Shadow-Protectors/HillCharity',
    liveUrl: 'https://www.hillcharity.com/',
    accentPastel: '#f5efd9',
    screenshots: [
      { src: '/assets/projects/hill-charity/1.png', caption: 'Hero Donation Ticker & Impact Carousel' },
      { src: '/assets/projects/hill-charity/2.png', caption: 'Core Programs & Community Initiatives' },
      { src: '/assets/projects/hill-charity/3.png', caption: 'Education & Welfare Focus Areas' },
      { src: '/assets/projects/hill-charity/4.png', caption: 'Impact Metrics & Beneficiary Stories' },
      { src: '/assets/projects/hill-charity/5.png', caption: 'Volunteer & Get Involved Flow' },
      { src: '/assets/projects/hill-charity/6.png', caption: 'Contact & Transparency Footer' },
    ],
  },
  {
    slug: 'expense-tracker',
    title: 'Expense',
    italicPart: 'Tracker',
    badge: 'Spring Boot',
    tagline: 'Personal finance backed by Spring Security & REST.',
    summary:
      'Full-stack personal finance and budget management application built with Java, Spring Boot, Spring Security, Spring Data JPA, and SQLite.',
    highlights: [
      'Engineered 5 REST API endpoints for expense CRUD with bean validation and global exception handling.',
      'Secured user accounts with Spring Security authentication and BCrypt password hashing.',
      'Visualizes income, expenses, and category budgets on an intuitive dark-accented dashboard.',
    ],
    categories: ['Backend & Security'],
    techStack: ['Java', 'Spring Boot', 'Spring Security', 'SQLite'],
    githubUrl: 'https://github.com/afzalali07/EXPENSE-TRACKER-',
    accentPastel: '#f2e8d5',
    screenshots: [
      { src: '/assets/projects/expense-tracker/1.png', caption: 'Spring Security Login & Account Access' },
      { src: '/assets/projects/expense-tracker/2.png', caption: 'Personal Finance Summary Dashboard' },
      { src: '/assets/projects/expense-tracker/3.png', caption: 'Expense Entry & Category Tagging' },
      { src: '/assets/projects/expense-tracker/4.png', caption: 'Monthly Category Budget Limits' },
      { src: '/assets/projects/expense-tracker/5.png', caption: 'Spending Pattern Breakdown' },
      { src: '/assets/projects/expense-tracker/6.png', caption: 'Transaction Ledger & Filtering' },
      { src: '/assets/projects/expense-tracker/7.png', caption: 'Account & Security Settings' },
    ],
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: 'Generative AI Intern',
    company: 'Prodigy Infotech',
    period: 'Dec 2026 — Present',
    location: 'Online',
    summary:
      'Built and tested 5 end-to-end Generative AI projects—GPT-2 fine-tuning, Stable Diffusion image generation, Markov Chain text generation, Pix2Pix cGAN translation, and VGG19 Neural Style Transfer—complete with notebooks, unit tests, generated outputs, and GitHub repositories.',
    highlights: [
      'GPT-2 Fine-Tuning',
      'Stable Diffusion',
      'Pix2Pix cGAN',
      'VGG19 Style Transfer',
      'Markov Chain NLP',
    ],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    period: '2024 — 2028',
    degree: 'Bachelor of Engineering (B.E.), Computer Science and Engineering',
    institution: 'National Engineering College, Kovilpatti',
    score: '9.54 / 10 CGPA (through 4th semester)',
    detail:
      'Coursework spanning Data Structures & Algorithms, DBMS, Operating Systems, Deep Learning, and full-stack campus engineering initiatives.',
  },
  {
    period: '2023 — 2024',
    degree: 'Higher Secondary (CBSE)',
    institution: 'India International School, Sharjah, UAE',
    score: '92.83%',
    detail: 'Senior Secondary Science & Computer Science stream.',
  },
  {
    period: '2021 — 2022',
    degree: 'Secondary (CBSE)',
    institution: 'Francis Xavier School, Tirunelveli',
    score: '94.3%',
    detail: 'Foundation in Mathematics, Science, and Computing.',
  },
];

export const TOOLS: ToolItem[] = [
  // Row 1
  { name: 'Java', category: 'Programming Languages', logo: 'java', row: 1 },
  { name: 'Python', category: 'Programming Languages', logo: 'python', row: 1 },
  { name: 'TypeScript', category: 'Programming Languages', logo: 'typescript', row: 1 },
  { name: 'JavaScript', category: 'Programming Languages', logo: 'javascript', row: 1 },
  { name: 'C', category: 'Programming Languages', logo: 'c', row: 1 },
  { name: 'C++', category: 'Programming Languages', logo: 'cpp', row: 1 },
  { name: 'SQL', category: 'Programming Languages', logo: 'sql', row: 1 },
  { name: 'React.js', category: 'Frontend', logo: 'react', row: 1 },
  { name: 'Next.js', category: 'Frontend', logo: 'nextjs', row: 1 },
  { name: 'Tailwind CSS', category: 'Frontend', logo: 'tailwind', row: 1 },
  { name: 'HTML5', category: 'Frontend', logo: 'html5', row: 1 },
  { name: 'CSS3', category: 'Frontend', logo: 'css3', row: 1 },
  { name: 'Spring Boot', category: 'Backend & APIs', logo: 'springboot', row: 1 },
  { name: 'Spring Security', category: 'Backend & APIs', logo: 'springsecurity', row: 1 },
  { name: 'Spring Data JPA', category: 'Backend & APIs', logo: 'springdata', row: 1 },
  { name: 'Node.js', category: 'Backend & APIs', logo: 'nodejs', row: 1 },
  { name: 'Express.js', category: 'Backend & APIs', logo: 'express', row: 1 },
  // Row 2
  { name: 'FastAPI', category: 'Backend & APIs', logo: 'fastapi', row: 2 },
  { name: 'RESTful APIs', category: 'Backend & APIs', logo: 'openapi', row: 2 },
  { name: 'JWT Auth', category: 'Backend & APIs', logo: 'jwt', row: 2 },
  { name: 'MySQL', category: 'Databases', logo: 'mysql', row: 2 },
  { name: 'MongoDB', category: 'Databases', logo: 'mongodb', row: 2 },
  { name: 'SQLite', category: 'Databases', logo: 'sqlite', row: 2 },
  { name: 'Prisma ORM', category: 'Databases', logo: 'prisma', row: 2 },
  { name: 'ChromaDB', category: 'Databases', logo: 'chromadb', row: 2 },
  { name: 'Hugging Face', category: 'Generative AI', logo: 'huggingface', row: 2 },
  { name: 'LangChain', category: 'Generative AI', logo: 'langchain', row: 2 },
  { name: 'PyTorch', category: 'Generative AI', logo: 'pytorch', row: 2 },
  { name: 'Scikit-learn', category: 'Generative AI', logo: 'scikitlearn', row: 2 },
  { name: 'Docker', category: 'Tools & DevOps', logo: 'docker', row: 2 },
  { name: 'Jenkins', category: 'Tools & DevOps', logo: 'jenkins', row: 2 },
  { name: 'Git', category: 'Tools & DevOps', logo: 'git', row: 2 },
  { name: 'GitHub', category: 'Tools & DevOps', logo: 'github', row: 2 },
  { name: 'Maven', category: 'Tools & DevOps', logo: 'maven', row: 2 },
  { name: 'pytest', category: 'Tools & DevOps', logo: 'pytest', row: 2 },
  { name: 'Postman', category: 'Tools & DevOps', logo: 'postman', row: 2 },
  { name: 'VS Code', category: 'Tools & DevOps', logo: 'vscode', row: 2 },
];

export const CONCEPT_SKILLS = [
  'Large Language Models (LLM)',
  'Retrieval-Augmented Generation (RAG)',
  'AI Agents',
  'Embeddings',
  'Vector Search',
  'Responsive Web Design',
  'Docker Compose',
];

export const CERTIFICATES: CertificateItem[] = [
  {
    id: 'nptel-iot',
    title: 'Introduction to Internet of Things',
    issuer: 'NPTEL Elite',
    institution: 'IIT Kharagpur',
    period: 'Jul — Oct 2025',
    scoreOrBadge: '84% · Elite',
    image: '/assets/certs/nptel-iot.png',
    tabColor: 'steel',
  },
  {
    id: 'nptel-iiot',
    title: 'Introduction to Industry 4.0 & Industrial IoT',
    issuer: 'NPTEL Elite',
    institution: 'IIT Kharagpur',
    period: 'Jan — Apr 2026',
    scoreOrBadge: '83% · Elite',
    image: '/assets/certs/nptel-iiot.png',
    tabColor: 'light',
  },
  {
    id: 'nptel-dl',
    title: 'Foundations of Deep Learning: Concepts & Applications',
    issuer: 'NPTEL Elite',
    institution: 'IISc Bangalore',
    period: 'Jan — Apr 2026',
    scoreOrBadge: '78% · Elite',
    image: '/assets/certs/nptel-deep-learning.png',
    tabColor: 'red',
  },
  {
    id: 'nptel-python',
    title: 'The Joy of Computing using Python',
    issuer: 'NPTEL Elite',
    institution: 'IIT Madras',
    period: 'Jan — Apr 2025',
    scoreOrBadge: '75% · Elite',
    image: '/assets/certs/nptel-python.png',
    tabColor: 'charcoal',
  },
  {
    id: 'nptel-genai',
    title: 'Programming with Generative AI',
    issuer: 'NPTEL Elite',
    institution: 'IISc Bangalore',
    period: 'Aug — Oct 2026',
    scoreOrBadge: '69% · Elite',
    image: '/assets/certs/nptel-genai.png',
    tabColor: 'steel',
  },
  {
    id: 'oracle-db',
    title: 'Database Design',
    issuer: 'Oracle Academy',
    institution: 'Oracle',
    period: 'March 2026',
    scoreOrBadge: 'Award of Completion',
    image: '/assets/certs/oracle-db.png',
    tabColor: 'red',
  },
  {
    id: 'algouniversity-graph',
    title: 'Graph Theory Programming Camp',
    issuer: 'AlgoUniversity',
    institution: 'Mentored by Manas Kumar Verma',
    period: '2025',
    scoreOrBadge: '17 Advanced Graph Problems',
    image: '/assets/certs/algouniversity-graph.jpg',
    tabColor: 'charcoal',
  },
  {
    id: 'ieee-hub',
    title: "IEEE Hub Congress — Student Branch Officers' Meet",
    issuer: 'IEEE Madras Section',
    institution: 'Francis Xavier Engineering College',
    period: 'June 2026',
    scoreOrBadge: 'SB Representative',
    image: '/assets/certs/ieee-hub.jpg',
    tabColor: 'light',
  },
  {
    id: 'infosys-js',
    title: 'JavaScript',
    issuer: 'Infosys Springboard',
    institution: 'Infosys',
    period: 'August 2025',
    scoreOrBadge: 'Completed',
    image: '/assets/certs/infosys-js.png',
    tabColor: 'steel',
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ai-relay',
    rankNumber: '1',
    rankSuffix: 'st',
    title: 'AI Relay Coding',
    event: 'First Place · AI Relay Coding',
    organizer: 'AI Club, National Engineering College, Kovilpatti',
    date: 'Aug 2025',
    image: '/assets/awards/ai-relay.jpg',
    isPodium: true,
  },
  {
    id: 'enigma-ssn',
    rankNumber: '3',
    rankSuffix: 'rd',
    title: 'Enigma · Cryptography',
    event: "Third Place · Enigma @ Invente'25",
    organizer: 'SSN College of Engineering & Shiv Nadar University, Chennai',
    date: 'Sep 2025',
    image: '/assets/awards/enigma-ssn.jpg',
    isPodium: true,
  },
  {
    id: 'codestorm-2k25',
    rankNumber: '★',
    rankSuffix: '',
    title: "Freshers' CodeStorm 2k25",
    event: 'Certificate of Recognition · 8-Hour National Hackathon',
    organizer: 'Narasimha Reddy Engineering College, Hyderabad',
    date: 'Apr 2025',
    image: '/assets/awards/codestorm.jpg',
    isPodium: true,
  },
];
