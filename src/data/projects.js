export const projects = [
    {
      title: "ShikshaSathi AI",
      summary: "Voice tools for multilingual classroom lessons.",
      technologies: ["React", "TypeScript", "Tailwind", "Node.js", "ElevenLabs"],
      description: "Designed voice-first AI teaching platform generating multilingual lessons, quizzes, visual learning flows, and AI narration with Gemini, ElevenLabs, structured prompt engineering, and speech recognition. Engineered a resilient AI pipeline with 3-tier provider fallback, Zod schema validation, smart-board optimized UI, session management, and modular component architecture for reliable classroom delivery.",
      image: "shikshasathi",
      links: [
        { url: "https://github.com/harshitSingh1/ShikshaSathi", text: "Code" },
        { url: "https://shiksha-sathi-seven.vercel.app/", text: "Live" }
      ]
    },
    {
      title: "EligibleIQ",
      summary: "Check eligibility for an opportunity and track the application through its deadline.",
      technologies: ["Next.js", "React", "TypeScript", "PostgreSQL", "Supabase", "Firestore"],
      description: "I built an eligibility passport for students and early-career applicants. SQL migrations and row-level security isolate workspaces. I added DNS checks, rate limits and validation before importing listings.",
      image: "eligibleiq",
      features: ["Eligibility passport", "Application tracker", "Deadline calendar"],
      links: [{ url: "https://github.com/harshitSingh1/EligibleIQ", text: "Code" }]
    },
    {
      title: "ZUSTUDY",
      summary: "Plan study sessions, practise under time pressure and revisit mistakes.",
      technologies: ["React", "TypeScript", "Tailwind", "Zustand", "Supabase", "Cloudflare Workers"],
      description: "I built multilingual timed assessments and adaptive practice with Radix UI and Zustand. Supabase stores study progress, and the focus timer syncs after a connection drops.",
      image: "zustudy",
      features: ["Study planner", "Timed practice", "Spaced revision"],
      links: [{ url: "https://github.com/harshitSingh1/zustudy", text: "Code" }]
    },
    {
      title: "SpendSense AI",
      summary: "Personal finance tools and spending insights.",
      technologies: ["Next.js", "Tailwind", "Node.js", "Express", "MongoDB"],
      description: "Built a scalable AI-powered financial intelligence platform with 15+ wealth planning tools, modular REST APIs, secure authentication, and MongoDB-backed architecture for personalized financial insights. Developed backend services featuring OTP protection, API rate limiting, payload sanitization, AI powered recommendations, and scalable database workflows for secure financial management.",
      image: "spendsense",
      links: [
        { url: "https://github.com/harshitSingh1/SpendSense", text: "Code" },
        { url: "https://spendsense-kzv9.onrender.com/", text: "Live" }
      ]
    },
    {
      title: "First30.ai",
      summary: "Voice guidance for the first minutes of an emergency.",
      technologies: ["React", "TypeScript", "Tailwind", "ElevenLabs", "Supabase"],
      description: "A voice-guided emergency assistance platform designed for the critical first 30 minutes before professional help arrives. It provides step by step guidance for 15+ emergency types, multilingual voice narration powered by ElevenLabs, and location based help to find nearby hospitals, transforming bystanders into capable first responders.",
      image: "first30ai",
      links: [
        { url: "https://github.com/harshitSingh1/First30.ai", text: "Code" },
        { url: "https://first30-ai.vercel.app/", text: "Live" }
      ]
    },
    {
      title: "PuzzleLogicHub",
      summary: "Daily puzzle walkthroughs with step-by-step solutions.",
      technologies: ["Next.js", "TypeScript", "Tailwind", "React Query", "REST API"],
      description: "A modern Next.js web application delivering daily step-by-step solutions for LinkedIn puzzle games. Features Server-Side Rendering (SSR) and Static Site Generation (SSG) for optimal SEO, seamlessly integrated with a decoupled backend REST API to fetch daily puzzle guides, videos, and dynamic content.",
      image: "puzzlelogichub",
      links: [
        { url: "https://github.com/harshitSingh1/DailyPuzzleSolve", text: "Code" },
        { url: "https://www.logicpuzzlehub.xyz/", text: "Live" }
      ]
    },
    {
      title: "CivicLens",
      summary: "Role-based workflows for managing civic records.",
      technologies: ["React", "TypeScript", "Node.js", "Express", "MongoDB"],
      description: "I built a civic reporting platform where residents can report, verify, upvote and track local issues. Role-based permissions control who can update each report through the REST API.",
      image: "civiclens",
      links: [
        { url: "https://github.com/harshitSingh1/CivicLens", text: "Code" },
        { url: "https://civiclens-frontend.onrender.com/", text: "Live" }
      ]
    },
    {
      title: "CodeMentor AI",
      summary: "Progressive hints for coding challenges in the browser.",
      technologies: ["Chrome Extension (MV3)", "JavaScript", "AI APIs", "DOM Mutation"],
      description: "An AI-powered DSA mentor Chrome Extension that guides users through LeetCode, Codeforces, and HackerRank problems. Features a progressive hint ladder, stuck detector, real-time approach comparator, and mistake pattern radar—all designed to coach algorithm solving skills without ever spoiling the final solution.",
      image: "codementor",
      links: [
        { url: "https://github.com/harshitSingh1/CodeMentor", text: "Code" },
      ]
    }
  ];
