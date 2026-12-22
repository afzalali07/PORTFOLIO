import {
  ACHIEVEMENTS,
  CERTIFICATES,
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  PROJECTS,
  TOOLS,
} from '../data/portfolioData';

export interface ConciergeCitation {
  label: string;
  actionType: 'section' | 'project' | 'cert' | 'award' | 'resume';
  target: string;
}

export interface ConciergeAnswer {
  answer: string;
  citations: ConciergeCitation[];
}

export const SUGGESTED_QUESTIONS = [
  'What Gen AI & RAG projects has Afzal built?',
  'Tell me about his Prodigy Infotech internship & CGPA',
  'Which backend & Java Spring Boot systems has he shipped?',
  'List his top awards and NPTEL certifications',
];

export function askPortfolioConcierge(rawQuery: string): ConciergeAnswer {
  const q = rawQuery.toLowerCase().trim();
  if (!q) {
    return {
      answer:
        'Ask anything about Afzal’s full-stack systems, Generative AI pipelines, CGPA/education, Prodigy Infotech internship, certifications, or hackathon awards.',
      citations: [
        { label: 'View Projects', actionType: 'section', target: 'work' },
        { label: 'Download Résumé', actionType: 'resume', target: PROFILE.resumeUrl },
      ],
    };
  }

  // Match specific projects first
  const matchedProjects = PROJECTS.filter((p) => {
    const haystack = `${p.title} ${p.italicPart ?? ''} ${p.summary} ${p.techStack.join(' ')} ${p.highlights.join(' ')} ${p.categories.join(' ')}`.toLowerCase();
    return q.split(/\s+/).some((w) => w.length > 2 && haystack.includes(w));
  });

  if (q.includes('gen ai') || q.includes('genai') || q.includes('rag') || q.includes('llm') || /\bai\b/.test(q)) {
    return {
      answer:
        'Afzal specializes in applied Generative AI and anomaly detection: he extended Documind AI (RAG over PDF/Word/Excel with ChromaDB, FastAPI, AI Agents, and 29 pytest tests), engineered PayGuard AI (Isolation Forest pre-payment fraud layer in FastAPI + Next.js), and built 5 end-to-end Gen AI models (GPT-2 fine-tuning, Stable Diffusion, Pix2Pix cGAN, VGG19 Style Transfer, Markov Chain) as a Generative AI Intern at Prodigy Infotech.',
      citations: [
        { label: 'Documind AI', actionType: 'project', target: 'documind-ai' },
        { label: 'PayGuard AI', actionType: 'project', target: 'payguard-ai' },
        { label: 'Experience', actionType: 'section', target: 'journey' },
      ],
    };
  }

  if (q.includes('intern') || q.includes('prodigy') || q.includes('experience') || q.includes('cgpa') || q.includes('education') || q.includes('college')) {
    const edu = EDUCATION[0];
    const exp = EXPERIENCE[0];
    return {
      answer: `${PROFILE.fullName} is pursuing ${edu.degree} at ${edu.institution} (${edu.period}) with a ${edu.score}. He is currently working as a ${exp.role} at ${exp.company} (${exp.period}), building and testing 5 end-to-end Gen AI systems.`,
      citations: [
        { label: 'Journey & Education', actionType: 'section', target: 'journey' },
        { label: 'Résumé PDF', actionType: 'resume', target: PROFILE.resumeUrl },
      ],
    };
  }

  if (q.includes('java') || q.includes('spring') || q.includes('backend') || q.includes('api') || q.includes('sql')) {
    return {
      answer:
        'On the backend, Afzal builds with Java 17, Spring Boot, Spring Security (BCrypt & JWT), Spring Data JPA, Node.js/Express, and FastAPI across MySQL, MongoDB, SQLite, Prisma ORM, and ChromaDB. Highlighted backend systems include Expense Tracker (Spring Boot REST + Security), KR Mill Production (Prisma + MySQL), and the NEC COE & Feedback ERPs.',
      citations: [
        { label: 'Expense Tracker', actionType: 'project', target: 'expense-tracker' },
        { label: 'KR Mill Production', actionType: 'project', target: 'kr-mill' },
        { label: 'Tools & Stack', actionType: 'section', target: 'technologies' },
      ],
    };
  }

  if (q.includes('award') || q.includes('win') || q.includes('hackathon') || q.includes('cert') || q.includes('nptel')) {
    return {
      answer: `Afzal holds ${CERTIFICATES.length} verified certifications—including 5 NPTEL Elite certs (IoT 84%, IIoT 83%, Deep Learning 78%, Python 75%, Gen AI 69%), Oracle Academy Database Design, AlgoUniversity Graph Camp (17 problems), IEEE Hub Congress, and Infosys Springboard JS—plus ${ACHIEVEMENTS.length} major awards (1st in AI Relay Coding, 3rd in Enigma Cryptography @ SSN, and National Hackathon Recognition at CodeStorm 2k25).`,
      citations: [
        { label: 'Certifications', actionType: 'section', target: 'credentials' },
        { label: 'Achievements', actionType: 'section', target: 'achievements' },
      ],
    };
  }

  if (q.includes('skill') || q.includes('tech') || q.includes('stack') || q.includes('tool')) {
    const sampleTools = TOOLS.slice(0, 12).map((t) => t.name).join(', ');
    return {
      answer: `Afzal works across ${TOOLS.length} core technologies spanning Java, Python, TypeScript/JavaScript, C/C++, React/Next.js, Spring Boot, FastAPI, Node.js, MySQL/MongoDB/ChromaDB, Docker, Jenkins, and RAG/LLM pipelines—including ${sampleTools}, and more.`,
      citations: [{ label: 'Explore Tech Grid', actionType: 'section', target: 'technologies' }],
    };
  }

  if (q.includes('contact') || q.includes('hire') || q.includes('email') || q.includes('resume') || q.includes('leetcode') || q.includes('github')) {
    return {
      answer: `Afzal is ${PROFILE.availability.toLowerCase()} in ${PROFILE.location}. He has solved nearly 500 LeetCode problems (@${PROFILE.socials.leetcodeHandle}) and builds actively on GitHub (@${PROFILE.socials.githubHandle}). Reach him directly at ${PROFILE.email}.`,
      citations: [
        { label: 'Send a Note', actionType: 'section', target: 'contact' },
        { label: 'Coding Activity', actionType: 'section', target: 'github-activity' },
        { label: 'Résumé PDF', actionType: 'resume', target: PROFILE.resumeUrl },
      ],
    };
  }

  if (matchedProjects.length > 0) {
    const top = matchedProjects.slice(0, 3);
    return {
      answer: `Matched ${matchedProjects.length} project${matchedProjects.length > 1 ? 's' : ''}: ${top
        .map((p) => `${p.title}${p.italicPart ? ' ' + p.italicPart : ''} (${p.techStack.join(', ')})`)
        .join(' · ')}. Click any citation below to inspect its full gallery.`,
      citations: top.map((p) => ({
        label: `${p.title}${p.italicPart ? ' ' + p.italicPart : ''}`,
        actionType: 'project',
        target: p.slug,
      })),
    };
  }

  return {
    answer: `${PROFILE.fullName} is a ${PROFILE.eyebrow} (${EDUCATION[0].score}) with 8 shipped systems across institutional ERPs, IoT printing, fintech security, and RAG AI. Try asking about his Gen AI work, Spring Boot backend, or NPTEL certifications.`,
    citations: [
      { label: 'All 8 Projects', actionType: 'section', target: 'work' },
      { label: 'Profile & Bio', actionType: 'section', target: 'profile' },
    ],
  };
}
