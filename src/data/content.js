import { PROJECT_IMAGES, PROJECTS } from "./projects.js";

export const RESUME_URL = "/assets/Resume.pdf";

export const IMAGES = {
    heroSky: "/assets/images/hero-gufran.jpg",
    flyout: PROJECT_IMAGES.flyout,
    aegis: PROJECT_IMAGES.aegis,
    agentAscend: PROJECT_IMAGES.agentAscend,
    desk: "/assets/images/desk.jpeg",
    about: "/assets/images/about-gufran-v4.jpg",
};

export { PROJECTS };

export const PROFILE = {
    firstName: "Gufran",
    lastName: "Ahmed",
    title: "Software Engineer",
    line1: "I build software",
    line2: "that solves real problems.",
    eyebrow: "HEY, I'M GUFRAN",
    supporting:
        "Building practical software products, scalable web applications, and reliable digital experiences.",
    roleLabel: "Software Engineer @",
    company: "Flyout Tours",
    location: "Hyderabad, TS",
    motto: "Create > Consume",
    email: "gufranahmed0921@gmail.com",
    github: "https://github.com/gufran-09",
    linkedin: "https://www.linkedin.com/in/gufran-ahmed21/",
    x: "https://x.com/gufran_21",
    resume: RESUME_URL,
};

export const STATEMENT =
    "I build software that solves real problems — from reliable payment experiences to web applications designed around real users.";
export const STATEMENT_ACCENT = "real";

export const STATS = [
    {
        value: 4,
        suffix: "+",
        title: "Production Projects",
        desc: "Built and contributed to real-world applications across backend systems, cloud infrastructure, and AI.",
        testid: "stat-projects",
    },
    {
        value: 5,
        suffix: "+",
        title: "Engineering Domains",
        desc: "Backend engineering, databases, cloud, DevOps, and applied AI.",
        testid: "stat-domains",
    },
];

export const ABOUT_PROFILE = {
    intro:
        "I'm Gufran Ahmed, a Computer Science and Engineering undergraduate at Vardhaman College of Engineering, Hyderabad. I focus on building reliable, production-oriented software systems, backend services, cloud infrastructure, and practical AI solutions.",
    pillars: [
        {
            title: "Backend Engineering",
            desc: "Designing clean REST APIs, Java & Spring Boot services, PostgreSQL schemas, and idempotent payment workflows.",
        },
        {
            title: "Cloud & Infrastructure",
            desc: "Deploying serverless and containerized workloads with AWS (Lambda, API Gateway, Step Functions), Docker, and Cloudflare.",
        },
        {
            title: "AI Engineering",
            desc: "Integrating practical AI into software — from TreeSHAP-explained credit models to multi-model orchestration.",
        },
    ],
    principles: [
        "Write maintainable code with clear boundaries and predictable failure handling.",
        "Verify critical state transitions (such as webhooks and auth) before mutating data.",
        "Learn by shipping real systems and measuring how they behave in production.",
    ],
    journey: [
        { period: "2024 – 2028", label: "B.Tech CSE · Vardhaman College of Engineering (CGPA 8.75/10)" },
        { period: "Jan '26 – Present", label: "Software Engineer (Part-Time) · Flyout Tours LLC" },
        { period: "Jul '26 – Present", label: "AWS Student Builder Group Leader · VCE Hyderabad" },
        { period: "Aug '26 – Present", label: "Freelance Software Engineer · FreshTiffin" },
    ],
    community:
        "I lead the AWS Student Builder Group at Vardhaman College of Engineering — organizing hands-on cloud workshops, coordinating our student core team, and helping peers prepare for AWS certifications.",
    credentials: [
        {
            title: "AWS Certified Cloud Practitioner",
            detail: "Scored 100%",
            url: "", // TODO: Add verified Credly badge URL
        },
        {
            title: "Oracle Agentic AI Certified Foundations Associate",
            detail: "Oracle Credential",
            url: "", // TODO: Add verified Oracle credential URL
        },
        {
            title: "NPTEL Programming in Java (2025)",
            detail: "Scored 94%",
            url: "", // TODO: Add verified NPTEL certificate URL
        },
    ],
};

export const ABOUT_GOAL =
    "My goal is simple: to become an engineer who can design, build, and scale intelligent software systems.";

export const EXPERIENCE_INTRO =
    "Hands-on software engineering across production web platforms, freelance client delivery, and cloud community leadership.";

export const EXPERIENCE = [
    {
        period: "Jan '26 — Present",
        category: "Part-Time Engineering",
        role: "Software Engineer (Part-Time)",
        org: "Flyout Tours LLC",
        loc: "Remote",
        icon: "plane",
        logoSrc: "/assets/images/flyout-logo.png",
        overview:
            "Sole engineer building and maintaining a live production travel booking platform.",
        bullets: [
            "Integrated three payment gateways (Ziina, Tabby, Tamara) with HMAC-SHA256 webhook verification and idempotent event handling.",
            "Built and maintained booking workflows, authentication, and 20+ REST API routes.",
            "Designed and maintained a 15+ table PostgreSQL schema with Row-Level Security, full-text search, and RBAC.",
        ],
        outcomes: [
            "4,700+ active users served in production",
            "23K+ tracked platform events",
        ],
        techItems: [
            { id: "nextjs", name: "Next.js" },
            { id: "react", name: "React" },
            { id: "typescript", name: "TypeScript" },
            { id: "postgresql", name: "PostgreSQL" },
            { id: "supabase", name: "Supabase" },
        ],
        evidence: [
            { type: "live", label: "flyouttours.com", url: "https://flyouttours.com/" },
        ],
        stack: "Next.js · React · TypeScript · PostgreSQL · Supabase",
    },
    {
        period: "Aug '26 — Present",
        category: "Freelance",
        role: "Freelance Software Engineer",
        org: "FreshTiffin",
        loc: "Remote",
        icon: "utensils",
        logoSrc: "/assets/images/freshtiffin-logo.png",
        overview:
            "Engineered core subscription, checkout, and admin workflows for a US-based meal-kit platform.",
        bullets: [
            "Integrated Stripe Checkout with webhook-driven payment and order fulfillment workflows.",
            "Implemented secure authentication, subscription and order management, and an authenticated admin dashboard.",
            "Configured Supabase Row-Level Security policies for multi-role data isolation.",
        ],
        outcomes: [
            "End-to-end subscription & order fulfillment running in production",
        ],
        techItems: [
            { id: "nextjs", name: "Next.js" },
            { id: "typescript", name: "TypeScript" },
            { id: "supabase", name: "Supabase" },
            { id: "postgresql", name: "PostgreSQL" },
        ],
        evidence: [
            { type: "live", label: "freshtiffin.us", url: "https://freshtiffin.us/" },
        ],
        stack: "Next.js · TypeScript · Supabase · Stripe",
    },
    {
        period: "July 2026 – December 2026",
        category: "Internship",
        role: "Training Intern",
        org: "MassMutual",
        loc: "",
        icon: "briefcase",
        logoSrc: "/assets/images/massmutual-logo.png",
        overview:
            "Participated in an employee-led technical training program, gaining exposure to industry software engineering practices across backend development, cloud technologies, DevOps, and Artificial Intelligence.",
        trainingDomains: [
            {
                num: "01",
                title: "Software Engineering",
                icon: "code",
                topics: [
                    "Backend Development",
                    "Software Architecture",
                    "REST APIs",
                    "Engineering Best Practices",
                ],
            },
            {
                num: "02",
                title: "Cloud Engineering & DevOps",
                icon: "cloud",
                topics: [
                    "Cloud Computing",
                    "AWS Fundamentals",
                    "Docker & Containerization",
                    "CI/CD Concepts",
                    "Deployment & Monitoring",
                ],
            },
            {
                num: "03",
                title: "Artificial Intelligence",
                icon: "cpu",
                topics: [
                    "AI/ML Fundamentals",
                    "Large Language Models (LLMs)",
                    "Generative AI Concepts",
                    "AI Engineering Fundamentals",
                ],
            },
        ],
        bullets: [],
        outcomes: [],
        techItems: [],
        evidence: [
            { type: "live", label: "loansentry.in", url: "https://loansentry.in/" },
        ],
        stack: "",
    },
    {
        period: "Jul '26 — Present",
        category: "Community Leadership",
        logoId: "aws",
        role: "AWS Student Builder Group Leader",
        org: "Vardhaman College of Engineering",
        loc: "Hyderabad",
        icon: "cloud",
        overview:
            "Leading student cloud education, hands-on AWS workshops, and core team coordination on campus.",
        bullets: [
            "Lead the AWS Student Builder Group, organizing hands-on cloud workshops and technical sessions.",
            "Coordinate the student core team and help peers explore cloud technologies and AWS certification paths.",
        ],
        outcomes: [
            "1-year leadership term guiding campus cloud initiatives",
        ],
        techItems: [
            { id: "aws", name: "AWS" },
            { id: "docker", name: "Docker" },
        ],
        evidence: [
            // TODO: Add official AWS Student Builder Group / campus event link
        ],
        stack: "AWS Cloud · Community Leadership",
    },
];

export const EDUCATION = [
    {
        id: "btech",
        monogram: "VCE",
        institution: "Vardhaman College of Engineering",
        degree: "Bachelor of Technology (B.Tech)",
        stream: "Computer Science and Engineering (CSE)",
        duration: "2024 – 2028",
        location: "Hyderabad, Telangana, India",
        status: "Currently Pursuing",
        description:
            "Currently pursuing my undergraduate degree in Computer Science and Engineering, developing a strong foundation in software engineering, programming, data structures, algorithms, databases, and modern computing technologies.",
        primary: true,
    },
    {
        id: "intermediate",
        monogram: "SCC",
        institution: "Sri Chaitanya College",
        degree: "Intermediate (Class XI – XII)",
        stream: "MPC (Mathematics, Physics and Chemistry)",
        score: "93%",
        description:
            "Completed my intermediate education in the MPC stream, building a strong foundation in mathematics, analytical thinking, physics, and problem-solving.",
        primary: false,
    },
    {
        id: "school",
        monogram: "SCS",
        institution: "Sri Chaitanya School",
        degree: "Secondary School Education",
        score: "95%",
        description:
            "Completed my schooling at Sri Chaitanya School, establishing the academic foundation that motivated my journey toward engineering and computer science.",
        primary: false,
    },
];

export const SKILL_CATEGORIES = [
    {
        category: "Languages",
        items: [
            { name: "TypeScript", focus: true },
            { name: "JavaScript", focus: true },
            { name: "Python" },
            { name: "SQL" },
            { name: "Java" },
        ],
    },
    {
        category: "Frontend",
        items: [
            { name: "React.js", focus: true },
            { name: "Next.js", focus: true },
            { name: "Tailwind CSS" },
            { name: "HTML" },
            { name: "CSS" },
        ],
    },
    {
        category: "Backend",
        items: [
            { name: "Node.js", focus: true },
            { name: "Express.js", focus: true },
            { name: "REST APIs" },
        ],
    },
    {
        category: "Databases",
        items: [
            { name: "MongoDB", focus: true },
            { name: "PostgreSQL" },
            { name: "Supabase" },
        ],
    },
    {
        category: "Cloud & Infrastructure",
        items: [
            { name: "AWS" },
            { name: "Docker" },
            { name: "Git" },
            { name: "GitHub" },
            { name: "Cloudflare" },
        ],
    },
];

export const BEYOND_THE_CODE = [
    {
        tag: "Community Leadership",
        title: "AWS Student Builder Group",
        desc: "Leading the student builder group at Vardhaman College of Engineering — organizing hands-on cloud workshops, coordinating the core team, and helping students prepare for AWS certifications.",
        meta: "Vardhaman College of Engineering · Hyderabad",
    },
    {
        tag: "Competitive Building",
        title: "Agent Ascend — Hackathon Runner-Up",
        desc: "Placed runner-up among 1,200+ applicants by designing and shipping a multi-model AI orchestration workflow under hackathon constraints.",
        meta: "1,200+ Applicants · Multi-Agent Systems",
    },
    {
        tag: "Current Focus",
        title: "TypeScript, MERN & Cloud Systems",
        desc: "Deepening hands-on expertise in TypeScript, React, Next.js, Node.js, Express, MongoDB, and AWS cloud infrastructure through production builds.",
        meta: "Active Development Focus",
    },
];
