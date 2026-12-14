export const PROJECT_IMAGES = {
    aegis: "/assets/images/aegis-overview.png",
    aegisAlt: "/assets/images/aegis.jpeg",
    aegisRiskLegacy: "/assets/images/aegis-risk.jpg",
    aegisArchitecture: "/assets/images/aegis-architecture.jpg",
    cortexOverview: "/assets/images/cortex-flow-overview.png",
    cortexArchitecture: "/assets/images/cortex-flow-architecture.jpg",
    vaaniOverview: "/assets/images/vaani-overview.jpg",
    vaaniArchitecture: "/assets/images/vaani-architecture.jpg",
    collegeFaqOverview: "/assets/images/college-faq-overview.jpg",
    collegeFaqArchitecture: "/assets/images/college-faq-architecture.jpg",
};

export const PROJECTS = [
    {
        slug: "loan-sentry",
        num: "01",
        name: "Loan Sentry",
        year: "2026",
        status: "Completed",
        projectType: "ML & Cloud System",
        category: "Explainable AI · AWS",
        role: "ML & Cloud Backend Engineer",
        screenshots: [
            {
                src: PROJECT_IMAGES.aegis,
                alt: "Loan Sentry credit and actuarial concentration analysis dashboard",
            },
            {
                src: PROJECT_IMAGES.aegisRiskLegacy,
                alt: "Loan Sentry portfolio analytics and expected loss dashboard",
            },
            {
                src: PROJECT_IMAGES.aegisAlt,
                alt: "Loan Sentry credit risk scoring and feature attribution view",
            },
        ],
        highlights: [
            {
                title: "100-Tree XGBoost + TreeSHAP",
                subtitle: "36-feature credit default scoring with local TreeSHAP & LIME explanations",
                icon: "zap",
            },
            {
                title: "Payslip OCR & Reconciliation",
                subtitle: "Multi-page PDF splitting + Amazon Textract 6-month income verification",
                icon: "users",
            },
            {
                title: "GenAI Credit Memos & STP",
                subtitle: "Amazon Bedrock (Claude 3.5 Haiku), Step Functions & RDS PostgreSQL 16",
                icon: "cloud",
            },
        ],
        metadata: {
            duration: "2026",
            role: "Full-Stack, ML & Cloud Engineer",
            category: "Credit-Risk AI · AWS",
            deployment: "Next.js 16 · ECS Fargate · RDS · Bedrock",
        },
        title: "AI-assisted credit-risk underwriting, explainability & surveillance.",
        tags: ["Explainable AI", "AWS", "Next.js"],
        stack: ["Next.js", "TypeScript", "PostgreSQL", "AWS", "Python", "XGBoost"],
        stackItems: [
            { id: "nextjs", name: "Next.js" },
            { id: "typescript", name: "TypeScript" },
            { id: "postgresql", name: "PostgreSQL" },
            { id: "aws", name: "AWS" },
            { id: "python", name: "Python" },
        ],
        desc: "Credit-risk underwriting and portfolio-surveillance platform combining 100-tree XGBoost scoring, TreeSHAP explainability, Amazon Textract payslip OCR, and Bedrock credit memos.",
        image: PROJECT_IMAGES.aegis,
        cta: "View Case Study",
        link: "https://github.com/gufran-09/Loan-Default-Prediction-System",
        liveLink: "https://loansentry.in/",
        evidence: [
            {
                type: "github",
                label: "GitHub Repo",
                url: "https://github.com/gufran-09/Loan-Default-Prediction-System",
            },
            { type: "architecture", label: "AWS Architecture", url: "#architecture" },
        ],
        caseStudy: {
            overview:
                "Loan Sentry is an AI-assisted credit-risk underwriting, explainability, and portfolio-surveillance platform built with Next.js 16, React 19, TypeScript, Amazon RDS PostgreSQL 16, and AWS services.",
            problem:
                "Credit underwriters need transparent risk decisions, automated income verification from multi-page payslips, counterfactual restructuring analysis, and continuous post-disbursement risk surveillance.",
            solution:
                "Built a full-stack underwriting cockpit combining deterministic 100-tree, 36-feature XGBoost inference, TreeSHAP/LIME attributions, Amazon Textract payslip OCR, Bedrock Claude 3.5 Haiku credit memos, and AWS Step Functions STP orchestration.",
            features: [
                "Single-applicant & bulk CSV/JSON scoring via deterministic 100-tree, 36-feature XGBoost model",
                "Multi-page PDF splitting and 6-month payslip OCR reconciliation via Amazon Textract",
                "TreeSHAP & LIME local explanations plus CFPB/ECOA Model Form C-1 Adverse Action Notices",
                "Interactive counterfactual restructuring simulator, Bedrock credit memos, and Step Functions STP workflows",
                "Portfolio Expected Loss (EL = PD × LGD × EAD) analytics with +200 bps stagflation stress testing",
            ],
            implementationDetails: [
                "24 REST API route handlers in Next.js 16 running on AWS ECS Fargate (ap-southeast-2) with RDS PostgreSQL 16 and Supabase fallback.",
                "Remote API Gateway/Lambda scoring with a 2,500 ms timeout and automatic fallback to in-process TypeScript XGBoost traversal.",
                "Risk-tiered surveillance cadence with CloudWatch OCC SR 11-7 logging, Amazon SNS alerts, and circuit-breaker wrapped notifications.",
            ],
            architecture: {
                diagramImage: PROJECT_IMAGES.aegisArchitecture,
                diagramAlt: "Loan Sentry high-level AWS system architecture diagram",
                summary:
                    "Next.js 16 and 24 REST API routes run on ECS Fargate, orchestrating RDS PostgreSQL 16, Textract OCR, Bedrock credit memos, Step Functions STP workflows, and API Gateway/Lambda scoring.",
                lanes: [
                    {
                        title: "Application & API",
                        nodes: [
                            { name: "Next.js 16 / React 19", role: "Underwriting cockpit, simulator & 24 API routes" },
                            { name: "TS XGBoost + TreeSHAP", role: "Deterministic 100-tree scoring & local attribution" },
                        ],
                    },
                    {
                        title: "AWS AI & Orchestration",
                        nodes: [
                            { name: "Amazon Textract & Bedrock", role: "Payslip OCR & Claude 3.5 Haiku credit memos" },
                            { name: "AWS Step Functions & Lambda", role: "STP decision workflow & remote scoring" },
                        ],
                    },
                    {
                        title: "Data & Surveillance",
                        nodes: [
                            { name: "Amazon RDS PostgreSQL 16", role: "Borrowers, scoring snapshots & alerts" },
                            { name: "CloudWatch & SNS", role: "OCC SR 11-7 audit logs & risk escalation alerts" },
                        ],
                    },
                ],
                decisions: [
                    "Added in-process TypeScript XGBoost inference as a deterministic fallback if remote API Gateway/Lambda scoring exceeds 2,500 ms.",
                    "Excluded protected demographic fields (Age, Gender, Race) from live underwriting scoring rules.",
                ],
            },
            contributions: [
                "Built the Next.js 16 / TypeScript underwriting cockpit and 24 REST API route handlers",
                "Implemented deterministic TypeScript XGBoost scoring, TreeSHAP/LIME attributions, and restructuring simulator",
                "Integrated Amazon Textract payslip OCR, Bedrock credit memos, Step Functions STP, and RDS PostgreSQL 16",
            ],
            challenges: [
                {
                    challenge: "Keeping underwriting latency low and resilient when remote scoring is unavailable",
                    solution:
                        "Enforced a 2,500 ms timeout on remote API Gateway/Lambda scoring with seamless fallback to deterministic in-process TypeScript model traversal.",
                },
                {
                    challenge: "Reconciling noisy multi-page payslip PDFs against declared borrower income",
                    solution:
                        "Split PDFs in memory with pdf-lib, extracted monthly net/gross pay via Amazon Textract, and enforced a 6-month reconciliation tolerance.",
                },
            ],
            testingAndResults:
                "Evaluated on 255K loan records (0.71 AUC-ROC) with 100-tree deterministic inference, payslip OCR reconciliation, and stress-tested portfolio analytics.",
            results: [
                { label: "Model", value: "100-Tree XGBoost" },
                { label: "Dataset / AUC", value: "255K / 0.71" },
                { label: "API Routes", value: "24 Endpoints" },
            ],
        },
    },
    {
        slug: "cortex-flow",
        num: "02",
        name: "Cortex Flow",
        year: "2026",
        status: "Completed",
        projectType: "AI Orchestration Platform",
        category: "BYO-LLM · Multi-Agent",
        role: "Full-Stack & Systems Engineer",
        screenshots: [
            {
                src: PROJECT_IMAGES.cortexOverview,
                alt: "Cortex Flow multi-model AI orchestration landing interface",
            },
        ],
        highlights: [
            {
                title: "Dependency-Aware Waves",
                subtitle: "Decomposes prompts into subtasks executed concurrently by dependency wave",
                icon: "zap",
            },
            {
                title: "AES-256-GCM Key Vault",
                subtitle: "Encrypted storage & validation for OpenAI, Anthropic, and Gemini API keys",
                icon: "card",
            },
            {
                title: "Live SSE & React Flow",
                subtitle: "Real-time execution streaming and interactive @xyflow/react DAG visualization",
                icon: "cloud",
            },
        ],
        metadata: {
            duration: "2026",
            role: "Full-Stack & Systems Engineer",
            category: "BYO-LLM · Multi-Agent",
            deployment: "Next.js 16 · Express 5 · Supabase",
        },
        title: "Bring-Your-Own-LLM orchestration with dependency-aware execution waves.",
        tags: ["AI Orchestration", "Full-Stack", "SSE Streaming"],
        stack: ["Next.js", "React", "Node.js", "Express.js", "Supabase", "PostgreSQL"],
        stackItems: [
            { id: "nextjs", name: "Next.js" },
            { id: "react", name: "React" },
            { id: "nodejs", name: "Node.js" },
            { id: "expressjs", name: "Express.js" },
            { id: "supabase", name: "Supabase" },
        ],
        desc: "BYO-LLM orchestration platform where users connect OpenAI, Anthropic, and Gemini keys to plan, decompose, and execute dependency-aware subtask waves with live SSE & React Flow graphs.",
        image: PROJECT_IMAGES.cortexOverview,
        cta: "View Case Study",
        link: "https://github.com/Owais010/Cortex-Flow",
        liveLink: "https://cortex-flow-nu.vercel.app",
        evidence: [
            { type: "github", label: "GitHub Repo", url: "https://github.com/Owais010/Cortex-Flow" },
            { type: "architecture", label: "Execution Architecture", url: "#architecture" },
        ],
        caseStudy: {
            overview:
                "Cortex Flow is a Bring-Your-Own-LLM (BYO-LLM) orchestration application built with Next.js 16, React 19, Express 5, Supabase, and React Flow (@xyflow/react).",
            problem:
                "Single-model chat interfaces cannot coordinate multiple LLM providers, estimate execution cost/latency upfront, or execute dependent subtasks concurrently.",
            solution:
                "Built a multi-provider orchestration engine that encrypts user API keys with AES-256-GCM, classifies and decomposes prompts into dependency waves, executes subtasks with fallback routing, and streams live progress over Server-Sent Events (SSE).",
            features: [
                "Supabase Auth (email/password, Google, GitHub) with protected /chat and /settings routes",
                "AES-256-GCM encrypted provider key vault supporting OpenAI, Anthropic, and Google Gemini",
                "LLM-assisted prompt classification, task decomposition, and cost/token/latency estimation",
                "Live subtask execution progress via SSE (POST /api/execute/stream) and React Flow DAG view",
                "Session facts/decisions memory reused across turns and persistent chat threads",
            ],
            implementationDetails: [
                "Express 5 backend with modular core engine (router.js, decomposer.js, executor.js, memory.js) and AES-256-GCM vault.",
                "Next.js 16 App Router frontend with proxy session refresh, React Flow dependency graph, and guest localStorage fallback.",
            ],
            architecture: {
                diagramImage: PROJECT_IMAGES.cortexArchitecture,
                diagramAlt: "Cortex Flow BYO-LLM orchestration system architecture diagram",
                diagramImage: PROJECT_IMAGES.cortexArchitecture,
                diagramAlt: "Cortex Flow BYO-LLM orchestration system architecture diagram",
                summary:
                    "Authenticated Next.js requests hit the Express 5 orchestration backend, which decrypts provider keys from the vault, decomposes prompts into dependency waves, and streams wave execution back via SSE.",
                lanes: [
                    {
                        title: "Frontend & Graph UI",
                        nodes: [
                            { name: "Next.js 16 / React 19", role: "Protected /chat & /settings routes, SSE client" },
                            { name: "React Flow (@xyflow/react)", role: "Interactive plan & wave execution graph" },
                        ],
                    },
                    {
                        title: "Orchestration Backend",
                        nodes: [
                            { name: "Express 5 Engine", role: "Router, decomposer, wave executor & memory" },
                            { name: "AES-256-GCM Vault", role: "Encrypted OpenAI, Anthropic & Gemini keys" },
                        ],
                    },
                    {
                        title: "Auth & Persistence",
                        nodes: [
                            { name: "Supabase Auth & PostgreSQL", role: "Sessions, threads, plans & analytics" },
                        ],
                    },
                ],
                decisions: [
                    "Encrypted all user-supplied provider API keys with AES-256-GCM before persisting to PostgreSQL.",
                    "Used Server-Sent Events (SSE) for low-overhead streaming of concurrent execution wave progress.",
                ],
            },
            contributions: [
                "Designed and built the Express 5 orchestration engine (router, decomposer, wave executor, memory)",
                "Implemented AES-256-GCM provider key vault and multi-provider fallback routing",
                "Built the Next.js 16 frontend, Supabase auth integration, and React Flow DAG visualization",
            ],
            testingAndResults:
                "Supports multi-provider key validation, wave-based parallel execution, and live SSE graph updates across OpenAI, Anthropic, and Gemini.",
            results: [
                { label: "Providers", value: "OpenAI / Claude / Gemini" },
                { label: "Key Security", value: "AES-256-GCM" },
                { label: "Streaming", value: "SSE + React Flow" },
            ],
        },
    },
    {
        slug: "vaani-voice-agent",
        num: "03",
        name: "Vaani Voice Agent",
        year: "2026",
        status: "Completed",
        projectType: "Conversational AI & Voice",
        category: "Voice AI · Hospitality",
        role: "Full-Stack & AI Engineer",
        screenshots: [
            {
                src: PROJECT_IMAGES.vaaniOverview,
                alt: "Vaani Voice Agent multilingual cafe voice ordering interface",
            },
        ],
        highlights: [
            {
                title: "Voice & Telephony Ordering",
                subtitle: "Browser audio (faster-whisper STT) + Twilio/SIP TwiML call webhooks",
                icon: "zap",
            },
            {
                title: "Tool-Calling Order Engine",
                subtitle: "Menu lookup, spoken-alias matching, draft orders & atomic PostgreSQL commits",
                icon: "card",
            },
            {
                title: "Kitchen Display & Stock",
                subtitle: "Live ticket progression (received → completed) & open-order stock-out replanning",
                icon: "cloud",
            },
        ],
        metadata: {
            duration: "2026",
            role: "Full-Stack & AI Engineer",
            category: "Voice AI · Hospitality",
            deployment: "Next.js 13 · PostgreSQL · Cognito · Bedrock/Ollama",
        },
        title: "Conversational voice ordering & kitchen operations for hospitality.",
        tags: ["Voice AI", "Next.js", "PostgreSQL", "AWS"],
        stack: ["Next.js", "TypeScript", "PostgreSQL", "Python", "AWS"],
        stackItems: [
            { id: "nextjs", name: "Next.js" },
            { id: "typescript", name: "TypeScript" },
            { id: "postgresql", name: "PostgreSQL" },
            { id: "python", name: "Python" },
            { id: "aws", name: "AWS" },
        ],
        desc: "Full-stack voice and chat ordering agent for cafes and hospitality venues with faster-whisper speech-to-text, Twilio/SIP webhooks, atomic PostgreSQL order commits, and a live Kitchen Display System.",
        image: PROJECT_IMAGES.vaaniOverview,
        cta: "View Case Study",
        link: "https://github.com/gufran-09/Vaani-Voice-Agent",
        liveLink: "",
        evidence: [
            { type: "github", label: "GitHub Repo", url: "https://github.com/gufran-09/Vaani-Voice-Agent" },
            { type: "architecture", label: "Voice & Kitchen Flow", url: "#architecture" },
        ],
        caseStudy: {
            overview:
                "Vaani Voice Agent is a Next.js full-stack application enabling guests to place food and beverage orders via browser voice/chat or Twilio/SIP phone webhooks, paired with a live Kitchen Display System.",
            problem:
                "Hospitality venues struggle to synchronize incoming voice/phone orders with real-time menu stock and kitchen ticket queues.",
            solution:
                "Built a multi-turn tool-calling ordering agent backed by PostgreSQL, faster-whisper STT, interchangeable Ollama/Amazon Bedrock LLM providers, and a real-time kitchen ticket & stock-out replanning board.",
            features: [
                "Multi-turn voice/chat ordering with spoken-alias matching and queue-aware ETA calculation",
                "Speech-to-text transcription proxy to Python Flask + faster-whisper (large-v3-turbo)",
                "Twilio/SIP-compatible inbound and speech-turn TwiML webhook endpoints",
                "Live Kitchen Display System with ticket status progression and stock-out order replanning",
                "Organization/property-scoped database gateway with explicit table allowlisting",
            ],
            implementationDetails: [
                "Next.js 13.5 App Router BFF with Amazon Cognito / JWT auth and allowlisted PostgreSQL data gateway (/api/data).",
                "Pluggable LLM abstraction (lib/agent/llm-provider.ts) supporting local Ollama (qwen3.5) and Amazon Bedrock.",
            ],
            architecture: {
                diagramImage: PROJECT_IMAGES.vaaniArchitecture,
                diagramAlt: "Vaani Voice Agent system architecture diagram",
                summary:
                    "Audio/phone turns flow through faster-whisper or TwiML webhooks into /api/agent/chat, which executes menu/order tools against PostgreSQL and updates the live Kitchen Display System.",
                lanes: [
                    {
                        title: "Voice & Telephony",
                        nodes: [
                            { name: "Browser Voice & TTS", role: "Audio capture + speech synthesis" },
                            { name: "Flask + faster-whisper / Twilio", role: "STT transcription & TwiML call webhooks" },
                        ],
                    },
                    {
                        title: "Agent & LLM Layer",
                        nodes: [
                            { name: "POST /api/agent/chat", role: "Multi-turn history & tool execution" },
                            { name: "Ollama / Amazon Bedrock", role: "Conversational reasoning & order tools" },
                        ],
                    },
                    {
                        title: "Operations & Data",
                        nodes: [
                            { name: "PostgreSQL (Amazon RDS)", role: "Menus, atomic orders, tickets & audit logs" },
                            { name: "Kitchen Display System", role: "Live ticket queue & stock-out replanner" },
                        ],
                    },
                ],
                decisions: [
                    "Enforced an explicit table allowlist and organization/property membership checks in /api/data.",
                    "Abstracted LLM inference behind llm-provider.ts so local Ollama and Amazon Bedrock share the same tool-calling contract.",
                ],
            },
            contributions: [
                "Built the Next.js full-stack application, /api/agent/chat tool-calling engine, and atomic order commit logic",
                "Integrated faster-whisper STT proxy, TTS fallback, and Twilio/SIP telephony webhooks",
                "Implemented the Kitchen Display System and stock-out open-order replanner",
            ],
            results: [
                { label: "Channels", value: "Web Voice + Phone" },
                { label: "Database", value: "PostgreSQL / RDS" },
                { label: "LLM Runtime", value: "Ollama / Bedrock" },
            ],
        },
    },
    {
        slug: "college-faq-assistant",
        num: "04",
        name: "College FAQ Assistant",
        year: "2026",
        status: "Completed",
        projectType: "RAG AI Application",
        category: "Spring Boot · RAG · ChromaDB",
        role: "Full-Stack & Java Backend Engineer",
        screenshots: [
            {
                src: PROJECT_IMAGES.collegeFaqOverview,
                alt: "College FAQ Assistant (VCE Assist) student RAG chat interface",
            },
        ],
        highlights: [
            {
                title: "Document Ingestion Pipeline",
                subtitle: "Automated PDF & DOCX extraction, text chunking, and vector indexing",
                icon: "zap",
            },
            {
                title: "Semantic RAG Retrieval",
                subtitle: "nomic-embed-text embeddings + ChromaDB similarity search grounded in docs",
                icon: "cloud",
            },
            {
                title: "Spring Boot & Docker Stack",
                subtitle: "Java REST backend, React UI, PostgreSQL, ChromaDB & Ollama (gemma3:4b)",
                icon: "users",
            },
        ],
        metadata: {
            duration: "2026",
            role: "Full-Stack & Java Backend Engineer",
            category: "Spring Boot · RAG · ChromaDB",
            deployment: "Spring Boot · React · Docker · Ollama",
        },
        title: "RAG-powered institutional knowledge assistant for students.",
        tags: ["Java", "Spring Boot", "RAG", "Docker"],
        stack: ["Java", "Spring Boot", "React", "PostgreSQL", "ChromaDB", "Docker", "Ollama"],
        stackItems: [
            { id: "java", name: "Java" },
            { id: "springboot", name: "Spring Boot" },
            { id: "react", name: "React" },
            { id: "postgresql", name: "PostgreSQL" },
            { id: "docker", name: "Docker" },
        ],
        desc: "Retrieval-Augmented Generation (RAG) chatbot using Spring Boot, React, PostgreSQL, ChromaDB, and Ollama (gemma3:4b + nomic-embed-text) to answer student questions from college PDFs and DOCX handbooks.",
        image: PROJECT_IMAGES.collegeFaqOverview,
        cta: "View Case Study",
        link: "https://github.com/gufran-09/College-FAQ-Chatbot",
        liveLink: "",
        evidence: [
            { type: "github", label: "GitHub Repo", url: "https://github.com/gufran-09/College-FAQ-Chatbot" },
            { type: "architecture", label: "RAG Pipeline", url: "#architecture" },
        ],
        caseStudy: {
            overview:
                "College FAQ Assistant is a full-stack RAG application that lets students query institutional handbooks, fee structures, examination guidelines, and academic calendars in natural language.",
            problem:
                "Students spend significant time manually searching across disconnected PDF and DOCX institutional documents to find accurate academic and administrative policies.",
            solution:
                "Built a Spring Boot REST backend and React frontend with an automated document ingestion pipeline that chunks PDF/DOCX files, indexes embeddings in ChromaDB via nomic-embed-text, and generates grounded answers using Gemma 3 (gemma3:4b) on Ollama.",
            features: [
                "PDF and DOCX upload with automatic text extraction, chunking, and processing status tracking",
                "Semantic vector search via nomic-embed-text embeddings and ChromaDB",
                "Document-grounded question answering with source-document attribution",
                "Session-based chat history, feedback collection, and persistent PostgreSQL storage",
            ],
            implementationDetails: [
                "Spring Boot / Java REST API orchestrating document ingestion, relational metadata in PostgreSQL, and vector queries to ChromaDB.",
                "Dockerized supporting services (PostgreSQL, ChromaDB, Ollama) for reproducible local deployment.",
            ],
            architecture: {
                diagramImage: PROJECT_IMAGES.collegeFaqArchitecture,
                diagramAlt: "College FAQ Assistant RAG system architecture diagram",
                summary:
                    "Uploaded PDF/DOCX documents are extracted, chunked, embedded with nomic-embed-text, and stored in ChromaDB; student queries retrieve top chunks to ground Gemma 3 responses.",
                lanes: [
                    {
                        title: "Frontend & API",
                        nodes: [
                            { name: "React Frontend", role: "Chat UI, session history & document upload" },
                            { name: "Spring Boot (Java)", role: "REST API, ingestion pipeline & RAG orchestration" },
                        ],
                    },
                    {
                        title: "Storage & Vector Search",
                        nodes: [
                            { name: "PostgreSQL", role: "Document metadata, chat sessions & feedback" },
                            { name: "ChromaDB", role: "Vector storage & semantic similarity search" },
                        ],
                    },
                    {
                        title: "Local LLM Runtime",
                        nodes: [
                            { name: "Ollama (gemma3:4b)", role: "Context-grounded answer generation" },
                            { name: "nomic-embed-text", role: "Document & query embedding generation" },
                        ],
                    },
                ],
                decisions: [
                    "Grounded generation in retrieved ChromaDB document chunks with source attribution to reduce unsupported answers.",
                    "Containerized PostgreSQL, ChromaDB, and Ollama with Docker for consistent setup.",
                ],
            },
            contributions: [
                "Built the Spring Boot REST backend and automated PDF/DOCX ingestion pipeline",
                "Integrated ChromaDB semantic retrieval with Ollama (nomic-embed-text & gemma3:4b)",
                "Developed the React chat interface and PostgreSQL persistence layer",
            ],
            results: [
                { label: "Backend", value: "Spring Boot / Java" },
                { label: "Vector Store", value: "ChromaDB" },
                { label: "Models", value: "gemma3:4b + nomic" },
            ],
        },
    },
];
