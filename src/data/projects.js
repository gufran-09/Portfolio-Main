export const PROJECT_IMAGES = {
    flyout: "/assets/images/flyout.jpeg",
    aegis: "/assets/images/aegis-risk.jpg",
    agentAscend: "/assets/images/agent-ascend.png",
};

export const PROJECTS = [
    {
        slug: "flyout-tours",
        num: "01",
        name: "Flyout Tours",
        year: "2026",
        status: "Production",
        category: "Web Platform · Payments",
        role: "Sole Software Engineer (Part-Time)",
        title: "A production travel platform, engineered with ownership.",
        tags: ["Production Web Application", "Payments", "Software Engineering"],
        stack: ["Next.js", "React", "TypeScript", "PostgreSQL", "Supabase", "REST APIs"],
        stackItems: [
            { id: "nextjs", name: "Next.js" },
            { id: "react", name: "React" },
            { id: "typescript", name: "TypeScript" },
            { id: "postgresql", name: "PostgreSQL" },
            { id: "supabase", name: "Supabase" },
            { id: "restapi", name: "REST APIs" },
        ],
        desc: "Production travel platform serving 4,700+ active users with multi-gateway checkout, webhook verification, and 20+ booking & payment REST APIs.",
        image: PROJECT_IMAGES.flyout,
        cta: "View Case Study",
        link: "https://github.com/gufran-09/flyout-tours-hub",
        liveLink: "", // TODO: Add verified production URL if public
        evidence: [
            { type: "github", label: "GitHub Repo", url: "https://github.com/gufran-09/flyout-tours-hub" },
            { type: "architecture", label: "System Architecture", url: "#architecture" },
            // TODO: Add live, docs, and tests URLs when available
        ],
        caseStudy: {
            overview:
                "Flyout Tours is a live travel booking platform engineered to handle end-to-end trip discovery, customer bookings, invoicing, and multi-provider checkout in production.",
            problem:
                "Travelers needed a reliable booking and checkout flow supporting multiple regional payment providers without risking duplicate charges, dropped webhook events, or inconsistent booking states.",
            solution:
                "Built a unified booking and payment backend with 20+ REST API routes, HMAC-SHA256 webhook signature verification, idempotent event processing, and a normalized PostgreSQL schema protected by Row-Level Security.",
            features: [
                "End-to-end travel booking workflows with transactional email notifications and PDF invoicing",
                "Multi-gateway checkout supporting Ziina, Tabby, and Tamara",
                "Cryptographic webhook signature verification and idempotent event handling",
                "Role-based access control (RBAC) and full-text search across PostgreSQL",
            ],
            implementationDetails: [
                "20+ REST API routes handling booking creation, payment intent initialization, and webhook verification.",
                "Normalized 15+ PostgreSQL tables with Row-Level Security (RLS) policies and full-text search indexes.",
                "Automated PDF invoice generation and transactional email dispatch triggered on verified payment events.",
            ],
            architecture: {
                summary:
                    "Client requests flow through Next.js API routes to PostgreSQL/Supabase and external payment gateways, with asynchronous webhook callbacks verified via HMAC-SHA256 before updating booking state.",
                lanes: [
                    {
                        title: "Client & Application",
                        nodes: [
                            { name: "Next.js / React UI", role: "Booking flows, search & checkout" },
                            { name: "20+ REST API Routes", role: "Validation, auth & order orchestration" },
                        ],
                    },
                    {
                        title: "Data & Security Layer",
                        nodes: [
                            { name: "PostgreSQL (15+ Tables)", role: "Bookings, payments, full-text search" },
                            { name: "Supabase Auth & RLS", role: "RBAC & row-level access policies" },
                        ],
                    },
                    {
                        title: "External Integrations",
                        nodes: [
                            { name: "Ziina / Tabby / Tamara", role: "Payment gateways & async webhooks" },
                            { name: "Invoicing & Email", role: "PDF generation & transactional alerts" },
                        ],
                    },
                ],
                decisions: [
                    "Verified all incoming payment webhooks with HMAC-SHA256 signatures before mutating booking records.",
                    "Enforced idempotent webhook event processing so retried gateway callbacks never double-confirm or corrupt transactions.",
                    "Modeled 15+ PostgreSQL tables with Row-Level Security and RBAC to isolate customer and admin operations.",
                ],
            },
            contributions: [
                "Sole engineer responsible for building and maintaining the production web platform",
                "Integrated three payment gateways (Ziina, Tabby, Tamara) end-to-end",
                "Implemented HMAC-SHA256 webhook verification and idempotent event processing",
                "Designed the PostgreSQL schema (15+ tables) with RLS, full-text search, and RBAC",
                "Built PDF invoicing, transactional email, and analytics tracking",
            ],
            challenges: [
                {
                    challenge: "Preventing duplicate state updates from retried payment gateway webhooks",
                    solution:
                        "Added HMAC-SHA256 signature validation paired with idempotent event processing so duplicate callbacks are safely ignored.",
                },
                {
                    challenge: "Securing multi-role booking and payment data in a shared database",
                    solution:
                        "Structured PostgreSQL Row-Level Security policies and RBAC rules directly around booking ownership and operational roles.",
                },
            ],
            testingAndResults:
                "Verified in production across 4,700+ active users and 23K+ tracked events with reliable multi-gateway webhook processing.",
            results: [
                { label: "Active Users", value: "4,700+" },
                { label: "Tracked Events", value: "23K+" },
                { label: "Payment Gateways", value: "3 Integrated" },
                { label: "REST API Routes", value: "20+" },
            ],
        },
    },
    {
        slug: "aegis-risk",
        num: "02",
        name: "Aegis Risk",
        year: "2026",
        status: "Completed",
        category: "Explainable AI · AWS",
        role: "ML & Cloud Backend Engineer",
        title: "Making credit risk decisions more explainable with AI.",
        tags: ["Machine Learning", "Explainable AI", "AWS"],
        stack: ["Python", "XGBoost", "SHAP", "AWS Lambda", "API Gateway", "Step Functions"],
        stackItems: [
            { id: "python", name: "Python" },
            { id: "aws", name: "AWS" },
            { id: "restapi", name: "API Gateway" },
        ],
        desc: "An explainable credit-risk assessment system trained on 255K loan records with TreeSHAP attribution, served serverless on AWS.",
        image: PROJECT_IMAGES.aegis,
        cta: "View Case Study",
        link: "https://github.com/gufran-09/Loan-Default-Prediction-System",
        liveLink: "", // TODO: Add live endpoint or demo URL if deployed
        evidence: [
            {
                type: "github",
                label: "GitHub Repo",
                url: "https://github.com/gufran-09/Loan-Default-Prediction-System",
            },
            { type: "architecture", label: "Serverless Architecture", url: "#architecture" },
        ],
        caseStudy: {
            overview:
                "Aegis Risk is a serverless credit-risk prediction and explainability system designed to evaluate loan default probability while surfacing transparent feature-level reasoning for each decision.",
            problem:
                "Traditional black-box credit models output a risk score without explaining which applicant factors drove the prediction, making decisions difficult to audit or trust.",
            solution:
                "Trained an XGBoost classifier on 255K loan records and paired it with TreeSHAP explainability inside a serverless AWS workflow orchestrated via API Gateway, Step Functions, and AWS Lambda.",
            features: [
                "Loan default risk scoring powered by XGBoost (0.71 AUC-ROC)",
                "Per-prediction feature attribution using TreeSHAP explainability",
                "Serverless inference and workflow orchestration on AWS",
            ],
            implementationDetails: [
                "Trained XGBoost on 255K loan records with structured preprocessing and evaluation.",
                "Computed TreeSHAP values alongside risk predictions for transparent decision attribution.",
                "Orchestrated serverless execution via Amazon API Gateway, AWS Step Functions, and AWS Lambda.",
            ],
            architecture: {
                summary:
                    "Loan evaluation requests enter through Amazon API Gateway, trigger an AWS Step Functions workflow, and execute Python model inference + TreeSHAP attribution inside AWS Lambda.",
                lanes: [
                    {
                        title: "API Entry",
                        nodes: [
                            { name: "Amazon API Gateway", role: "HTTP request ingress & validation" },
                        ],
                    },
                    {
                        title: "Orchestration",
                        nodes: [
                            { name: "AWS Step Functions", role: "Multi-step inference workflow" },
                        ],
                    },
                    {
                        title: "Compute & Explainability",
                        nodes: [
                            { name: "AWS Lambda (Python)", role: "XGBoost scoring & TreeSHAP attribution" },
                        ],
                    },
                ],
                decisions: [
                    "Paired XGBoost with TreeSHAP so every risk score includes interpretable feature-level explanations.",
                    "Used AWS Step Functions + Lambda to decouple workflow orchestration from stateless inference execution.",
                ],
            },
            contributions: [
                "Trained and evaluated the XGBoost credit-risk model on 255K loan records",
                "Integrated TreeSHAP to compute per-prediction feature explanations",
                "Architected the serverless execution path using API Gateway, Step Functions, and Lambda",
            ],
            challenges: [
                {
                    challenge: "Balancing predictive accuracy with interpretable risk explanations",
                    solution:
                        "Used TreeSHAP on top of the trained XGBoost model to generate fast, exact feature attributions for individual loan predictions.",
                },
            ],
            testingAndResults:
                "Evaluated on 255K loan records, achieving 0.71 AUC-ROC with per-prediction TreeSHAP explainability.",
            results: [
                { label: "Training Dataset", value: "255K Records" },
                { label: "Model Evaluation", value: "0.71 AUC-ROC" },
                { label: "Deployment", value: "Serverless AWS" },
            ],
        },
    },
    {
        slug: "agent-ascend",
        num: "03",
        name: "Agent Ascend",
        year: "2026",
        status: "Hackathon Runner-Up",
        category: "AI Engineering · Multi-Agent",
        role: "Backend & AI Orchestration Engineer",
        title: "Multi-model AI orchestration.",
        tags: ["AI Engineering", "Hackathon", "Multi-Agent Systems"],
        stack: ["TypeScript", "Node.js", "AI Orchestration", "REST APIs"],
        stackItems: [
            { id: "typescript", name: "TypeScript" },
            { id: "nodejs", name: "Node.js" },
            { id: "restapi", name: "REST APIs" },
        ],
        desc: "A multi-model AI orchestration system built for a competitive hackathon, placing runner-up among 1,200+ applicants.",
        image: PROJECT_IMAGES.agentAscend,
        cta: "View Case Study",
        link: "https://github.com/gufran-09/Agent_Ascend",
        liveLink: "", // TODO: Add official hackathon submission / demo URL
        evidence: [
            { type: "github", label: "GitHub Repo", url: "https://github.com/gufran-09/Agent_Ascend" },
            { type: "architecture", label: "Orchestration Flow", url: "#architecture" },
            // TODO: Add official event announcement URL when available
        ],
        caseStudy: {
            overview:
                "Agent Ascend explores structured coordination between multiple AI models, routing specialized subtasks across agents rather than relying on a single monolithic prompt.",
            problem:
                "Single-model prompts often degrade on multi-step workflows that require distinct reasoning, verification, or specialized task handoffs.",
            solution:
                "Built a TypeScript and Node.js orchestration layer with REST APIs to coordinate multi-model workflows and structured task routing.",
            features: [
                "Structured task routing across multiple AI models",
                "TypeScript & Node.js orchestration API layer",
                "Designed and shipped under competitive hackathon constraints",
            ],
            implementationDetails: [
                "Built a TypeScript/Node.js REST API layer for task intake and structured multi-step routing.",
                "Separated prompt/model execution steps so outputs can be verified and composed cleanly.",
            ],
            architecture: {
                summary:
                    "Incoming tasks are received by a Node.js/TypeScript REST API, decomposed by the orchestration router, and dispatched across specialized AI model steps before aggregating the output.",
                lanes: [
                    {
                        title: "API Layer",
                        nodes: [
                            { name: "Node.js / TypeScript API", role: "Task intake & response formatting" },
                        ],
                    },
                    {
                        title: "Orchestration",
                        nodes: [
                            { name: "Workflow Router", role: "Structured multi-step task routing" },
                        ],
                    },
                    {
                        title: "Model Execution",
                        nodes: [
                            { name: "Multi-Model Agents", role: "Specialized reasoning & synthesis" },
                        ],
                    },
                ],
                decisions: [
                    "Separated task routing from individual model calls so steps can be composed and inspected independently.",
                ],
            },
            contributions: [
                "Designed the multi-model orchestration workflow and task routing structure",
                "Implemented the TypeScript and Node.js REST API layer",
            ],
            testingAndResults:
                "Placed Runner-Up in a competitive hackathon among 1,200+ applicants.",
            results: [
                { label: "Hackathon Result", value: "Runner-Up" },
                { label: "Applicant Pool", value: "1,200+ Applicants" },
            ],
        },
    },
    {
        slug: "cloud-catering",
        num: "04",
        name: "Cloud Catering",
        year: "2026",
        status: "Production",
        category: "Subscription Platform · Stripe",
        role: "Freelance Software Engineer",
        title: "Subscription meal-kit checkout & order fulfillment.",
        tags: ["Web Platform", "Stripe", "Row-Level Security"],
        stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Stripe"],
        stackItems: [
            { id: "nextjs", name: "Next.js" },
            { id: "typescript", name: "TypeScript" },
            { id: "supabase", name: "Supabase" },
            { id: "postgresql", name: "PostgreSQL" },
        ],
        desc: "US-based subscription meal-kit and catering platform with Stripe Checkout, webhook-driven order fulfillment, and an authenticated admin dashboard.",
        image: "",
        visualType: "catering",
        cta: "View Case Study",
        link: "", // TODO: Add verified repository link if public
        liveLink: "", // TODO: Add verified live deployment URL
        evidence: [
            { type: "architecture", label: "System Architecture", url: "#architecture" },
        ],
        caseStudy: {
            overview:
                "Built core customer and admin workflows for FreshTiffin (Cloud Catering), a live US-based subscription meal-kit and catering platform.",
            problem:
                "Recurring meal-kit subscriptions require reliable checkout, automated fulfillment updates from payment webhooks, and strict role isolation between customers and kitchen admins.",
            solution:
                "Integrated Stripe Checkout with webhook-driven order fulfillment, secure authentication, subscription management, and an authenticated admin dashboard backed by Supabase Row-Level Security.",
            features: [
                "Stripe Checkout integration with webhook-driven order fulfillment",
                "Customer authentication, subscription management, and order tracking",
                "Authenticated admin dashboard for managing menus and add-ons",
                "Supabase Row-Level Security policies for multi-role access control",
            ],
            implementationDetails: [
                "Implemented webhook handlers to synchronize Stripe payment events with subscription and order states.",
                "Built an admin interface for menu and add-on management isolated via Supabase RLS.",
            ],
            architecture: {
                summary:
                    "Customer and admin requests flow through Next.js to Supabase/PostgreSQL with Row-Level Security, while Stripe Checkout dispatches webhook events to update order fulfillment.",
                lanes: [
                    {
                        title: "Client & Admin UI",
                        nodes: [
                            { name: "Next.js / TypeScript", role: "Subscription storefront & admin dashboard" },
                        ],
                    },
                    {
                        title: "Data & Auth",
                        nodes: [
                            { name: "Supabase / PostgreSQL", role: "Auth, menus, orders & Row-Level Security" },
                        ],
                    },
                    {
                        title: "Payments",
                        nodes: [
                            { name: "Stripe Checkout", role: "Checkout sessions & fulfillment webhooks" },
                        ],
                    },
                ],
                decisions: [
                    "Enforced database-level Row-Level Security in Supabase so admin and customer queries remain isolated.",
                    "Drove order fulfillment state from verified Stripe webhook events rather than client redirects.",
                ],
            },
            contributions: [
                "Integrated Stripe Checkout and webhook-driven order fulfillment",
                "Built authentication, subscription workflows, and the admin dashboard",
                "Configured Supabase Row-Level Security policies",
            ],
            testingAndResults:
                "Delivered production subscription, checkout, and admin workflows for a live US-based meal-kit platform.",
            results: [
                { label: "Status", value: "Production" },
                { label: "Role", value: "Freelance Engineer" },
            ],
        },
    },
];
