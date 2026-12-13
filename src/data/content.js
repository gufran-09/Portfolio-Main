import { PROJECT_IMAGES, PROJECTS } from "./projects.js";

export const RESUME_URL = "/assets/Resume.pdf";

export const IMAGES = {
    heroSky: "/assets/images/hero-gufran.jpg",
    flyout: PROJECT_IMAGES.flyout,
    aegis: PROJECT_IMAGES.aegis,
    agentAscend: PROJECT_IMAGES.agentAscend,
    desk: "/assets/images/desk.jpeg",
};

export { PROJECTS };

export const PROFILE = {
    firstName: "Gufran",
    lastName: "Ahmed",
    title: "Software Engineer",
    line1: "software",
    line2: "engineer",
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
        value: 4700,
        suffix: "+",
        title: "Active Users",
        desc: "Contributed to engineering and maintaining a production travel platform serving thousands of users.",
        testid: "stat-users",
    },
    {
        value: 3,
        suffix: "",
        title: "Payment Gateways",
        desc: "Integrated payment workflows with webhook verification and reliable transaction handling.",
        testid: "stat-gateways",
    },
];

export const ABOUT_PARAGRAPHS = [
    "I'm Gufran Ahmed, a Computer Science and Engineering undergraduate at Vardhaman College of Engineering, passionate about software engineering and building technology that solves real-world problems.",
    "My primary focus is backend engineering — designing robust APIs, developing scalable services, managing databases, and understanding how distributed systems operate in production. I enjoy working with Java and Spring Boot to build reliable backend applications with clean architecture and maintainable code.",
    "I'm particularly interested in cloud-native engineering and modern infrastructure. From deploying applications on AWS to working with Docker, containerization, and distributed architectures, I enjoy understanding what makes software reliable, scalable, and production-ready.",
    "I'm also exploring the intersection of backend engineering and artificial intelligence, building applications that integrate AI capabilities into practical software solutions.",
    "Beyond development, I enjoy exploring system design, contributing to technical communities, solving algorithmic problems, and continuously strengthening my engineering fundamentals.",
];

export const ABOUT_GOAL =
    "My goal is simple: to become an engineer who can design, build, and scale intelligent software systems.";

export const EXPERIENCE_INTRO =
    "Hands-on software engineering across production web platforms, cloud community leadership, and Computer Science fundamentals.";

export const EXPERIENCE = [
    {
        period: "Jan '26 — Present",
        role: "Software Engineer (Part-Time)",
        org: "Flyout Tours LLC",
        loc: "Remote",
        icon: "plane",
        bullets: [
            "Integrated three payment gateways (Ziina, Tabby, Tamara) with HMAC-SHA256 webhook verification and idempotent event handling.",
            "Built and maintained booking workflows, authentication, and 20+ REST API routes for a production platform serving 4,700+ active users.",
            "Designed and maintained PostgreSQL database structures with Row-Level Security and transactional workflows.",
        ],
        stack: "Next.js · React · TypeScript · PostgreSQL · Supabase",
    },
    {
        period: "Aug '26 — Present",
        role: "Freelance Software Engineer",
        org: "FreshTiffin",
        loc: "Remote",
        icon: "utensils",
        bullets: [
            "Built core workflows for a live subscription meal-kit platform, including Stripe Checkout and webhook-driven order fulfillment.",
            "Implemented secure authentication, subscription and order management, and an authenticated admin dashboard.",
            "Configured database security and Row-Level Security policies for multi-role access.",
        ],
        stack: "Next.js · TypeScript · Supabase · Stripe",
    },
    {
        period: "Jul '26 — Present",
        role: "AWS Student Builder Group Leader",
        org: "Vardhaman College of Engineering",
        loc: "Hyderabad",
        icon: "cloud",
        bullets: [
            "Lead the AWS Student Builder Group, organizing hands-on cloud workshops and technical sessions.",
            "Coordinate the student core team and help peers explore cloud technologies and AWS certification paths.",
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
