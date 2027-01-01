/** Courses that are open for joining now. The Courses page and the chat assistant both read this list. */
export type LiveCourseKey = "fullstack" | "saas" | "agents" | "react" | "jobsearch";

export type LiveCourse = {
  id: string;
  key: LiveCourseKey;
  title: string;
  tagline: string;
  price: number;
  /** Regular price, shown crossed out when the course is on offer */
  oldPrice?: number;
  duration: string;
  /** Help after the classes, for courses that have it */
  support?: string;
  /** What a student must know before joining */
  needs?: string;
  level: string;
  includes: string[];
  syllabus: { label: string; title: string; topics: string }[];
  projects?: string;
  /** The full syllabus page. It opens for visitors only after it is shared on claude.ai. */
  syllabusUrl: string;
};

export const LiveCourses: LiveCourse[] = [
  {
    id: "ai-powered-full-stack-development",
    key: "fullstack",
    title: "AI Powered Full Stack Development",
    tagline:
      "Start at HTML and finish with a deployed Next.js app that runs its own AI agent.",
    price: 7999,
    oldPrice: 10000,
    duration: "4 months",
    support: "2 months of AI Career Launchpad (months 4 and 5)",
    level: "Beginner to Advanced",
    includes: [
      "1 hour daily class",
      "12 projects",
      "Weekly performance evaluation",
      "Daily live Q&A",
      "Course certificate",
    ],
    syllabus: [
      {
        label: "Month 1",
        title: "Web Foundations",
        topics: "HTML5, CSS3, Tailwind CSS, JavaScript ES6+, TypeScript basics, Git",
      },
      {
        label: "Month 2",
        title: "React 19",
        topics: "Hooks, React Router, Zustand, TanStack Query, React Compiler, Vitest",
      },
      {
        label: "Month 3",
        title: "Backend with Express and MongoDB",
        topics: "REST APIs, Mongoose, JWT authentication, Socket.IO, cloud deployment",
      },
      {
        label: "Month 4",
        title: "Next.js 16 and AI Integration",
        topics: "Server Components, AI SDK, Groq API, RAG, AI agents, MCP, Claude Code",
      },
    ],
    syllabusUrl: "https://claude.ai/artifact/9GX7rY5zha1HaA4Ghu1PW5",
    projects: "2 major AI projects, 1 SaaS product and 9 small projects",
  },
  {
    id: "ai-saas-with-nextjs",
    key: "saas",
    title: "AI SaaS with Next.js",
    tagline: "Build and launch your own AI product, with login, teams, payments and an admin dashboard.",
    price: 4999,
    oldPrice: 5999,
    duration: "2 months",
    needs: "HTML, CSS and JavaScript needed",
    level: "Intermediate",
    includes: [
      "1 hour daily class",
      "Your own AI SaaS on a live link",
      "Login, payments and AI in one product",
      "Daily live Q&A",
      "Course certificate",
    ],
    syllabus: [
      {
        label: "Week 1",
        title: "React Basics: Components",
        topics: "JSX, components, props, state, events, TypeScript basics",
      },
      {
        label: "Week 2",
        title: "React Basics: Hooks and UI",
        topics: "useEffect, forms, custom hooks, Tailwind CSS, shadcn/ui",
      },
      {
        label: "Week 3",
        title: "Next.js App Router",
        topics: "Server Components, layouts, dynamic routes, Server Actions, caching",
      },
      {
        label: "Week 4",
        title: "Database and Login",
        topics: "PostgreSQL, Prisma, Better Auth, Google login, protected pages",
      },
      {
        label: "Week 5",
        title: "Teams and Roles",
        topics: "Multi-tenant data, team invites, roles, admin dashboard",
      },
      {
        label: "Week 6",
        title: "AI Features",
        topics: "AI SDK, streaming chat, structured output, RAG, usage limits for each plan",
      },
      {
        label: "Week 7",
        title: "Payments",
        topics: "Razorpay subscriptions, plans, test mode, webhooks, billing emails",
      },
      {
        label: "Week 8",
        title: "Launch",
        topics: "Testing, security, rate limits, SEO, analytics, Vercel, custom domain",
      },
    ],
    syllabusUrl: "https://claude.ai/artifact/HoquMWGH3jhx8crN6TPXN6",
    projects: "One AI SaaS, built week by week, then launched as your own product",
  },
  {
    id: "ai-agents-building",
    key: "agents",
    title: "AI Agents Building",
    tagline: "Build AI agents that use tools, read your documents and finish tasks by themselves.",
    price: 3999,
    oldPrice: 4999,
    duration: "6 weeks",
    needs: "Basic JavaScript needed",
    level: "Intermediate",
    includes: [
      "1 hour daily class",
      "6 projects",
      "Runs on free AI models and tools",
      "Daily live Q&A",
      "Course certificate",
    ],
    syllabus: [
      {
        label: "Week 1",
        title: "LLM Basics and Prompting",
        topics: "Tokens, context window, system prompts, structured output, Groq and Gemini API",
      },
      {
        label: "Week 2",
        title: "Tool Calling",
        topics: "Tool schemas with Zod, web search tool, error handling, user approval",
      },
      {
        label: "Week 3",
        title: "RAG",
        topics: "Chunking, embeddings, vector search, Supabase pgvector, Chroma",
      },
      {
        label: "Week 4",
        title: "Memory and Multi-step Agents",
        topics: "Agent loop, AI SDK agents, short and long-term memory, LangGraph",
      },
      {
        label: "Week 5",
        title: "MCP, Multi-agent and Automation",
        topics: "MCP servers, agent teams, n8n workflows",
      },
      {
        label: "Week 6",
        title: "Safety, Deployment and Final Project",
        topics: "Testing agents, guardrails, prompt injection, Vercel",
      },
    ],
    syllabusUrl: "https://claude.ai/artifact/KUi4eSdSSdNiTPQFJRFxiq",
    projects: "5 weekly projects and 1 final project, a research or job application agent",
  },
  {
    id: "react-19-with-typescript",
    key: "react",
    title: "React 19 with TypeScript",
    tagline: "Go from your first component to a tested app on a live link.",
    price: 4999,
    duration: "2 months",
    support: "1 month of job placement assistance",
    level: "Beginner to Intermediate",
    includes: [
      "1 hour daily class",
      "9 projects",
      "Daily live Q&A",
      "Course certificate",
    ],
    syllabus: [
      {
        label: "Month 1",
        title: "React and TypeScript core",
        topics: "Types, components, typed props, state, events, effects, custom hooks",
      },
      {
        label: "Month 2",
        title: "Advanced React 19",
        topics:
          "React Router, forms with Zod, TanStack Query, Zustand, Actions, testing, deployment",
      },
    ],
    syllabusUrl: "https://claude.ai/artifact/WZk7PPSNzwsQfkC4yeXqQ2",
    projects: "8 weekly projects and 1 major project, a Job Tracker Dashboard",
  },
  {
    id: "ai-powered-job-search",
    key: "jobsearch",
    title: "AI Powered Job Search",
    tagline: "Find jobs, build your resume and face HR with the help of AI.",
    price: 3500,
    duration: "15 days",
    support: "1 month of live job search assistance",
    syllabusUrl: "https://claude.ai/artifact/Xg2d5wA32BiA8j8RdXyhcy",
    level: "Students, freshers and job seekers",
    includes: ["1 hour daily class", "Daily live Q&A", "Course certificate"],
    syllabus: [
      {
        label: "Days 1 to 3",
        title: "Job search with AI",
        topics: "Target roles, search prompts, career pages, fake job check",
      },
      {
        label: "Days 4 to 6",
        title: "LinkedIn and job portals",
        topics: "LinkedIn profile, recruiter search, Naukri, Indeed, Foundit",
      },
      {
        label: "Days 7 to 9",
        title: "Resume building",
        topics: "ATS resume, resume with AI, a version for each job",
      },
      {
        label: "Days 10 to 12",
        title: "Communication",
        topics: "Self introduction, HR email and calls, clear answers",
      },
      {
        label: "Days 13 to 15",
        title: "HR mock interview",
        topics: "HR questions, AI mock interview, live HR mock interview",
      },
    ],
  },
];

export const CourseContact = {
  phone: "+91 90253 77342",
  phoneHref: "tel:+919025377342",
  whatsapp: "https://wa.me/919025377342",
  email: "vairaacoders@gmail.com",
  instagram: "https://www.instagram.com/vairaacoders/",
  youtube: "https://www.youtube.com/@VairaaCoders",
  linkedin: "https://www.linkedin.com/in/rakkeshit/",
};

export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

export const whatsappFor = (title: string) =>
  `${CourseContact.whatsapp}?text=${encodeURIComponent(`Hi, I want to join the ${title} course.`)}`;
