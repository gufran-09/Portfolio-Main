import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
    ArrowRight,
    ArrowUpRight,
    BookOpen,
    Calendar,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Cloud,
    Code2,
    Cpu,
    CreditCard,
    ExternalLink,
    Github,
    Info,
    Layers,
    LayoutGrid,
    Link2,
    Network,
    ShieldCheck,
    Target,
    User,
    UserCheck,
    Users,
    X,
    Zap,
    ZoomIn,
} from "lucide-react";
import ProjectVisual from "./ProjectVisual.jsx";
import TechLogo from "../TechLogo.jsx";

const HIGHLIGHT_ICONS = {
    users: Users,
    card: CreditCard,
    zap: Zap,
    cloud: Cloud,
};

const TABS = [
    { id: "overview", label: "Overview", icon: LayoutGrid },
    { id: "architecture", label: "Architecture", icon: Network },
    { id: "contribution", label: "My Contribution", icon: CheckCircle2 },
    { id: "tech-stack", label: "Tech Stack", icon: Layers },
    { id: "learnings", label: "Learnings", icon: BookOpen },
];

const TECH_CATEGORY_MAP = {
    react: "Frontend",
    nextjs: "Frontend",
    tailwindcss: "Frontend",
    html: "Frontend",
    css: "Frontend",
    typescript: "Frontend",
    nodejs: "Backend",
    expressjs: "Backend",
    springboot: "Backend",
    java: "Backend",
    python: "Backend",
    restapi: "Backend",
    postgresql: "Database",
    supabase: "Database",
    mongodb: "Database",
    chromadb: "Database",
    aws: "Cloud & Infrastructure",
    cloudflare: "Cloud & Infrastructure",
    docker: "DevOps & Tools",
    git: "DevOps & Tools",
    github: "DevOps & Tools",
};

const STACK_NAME_CATEGORY_MAP = {
    "Next.js": "Frontend",
    React: "Frontend",
    "Tailwind CSS": "Frontend",
    TypeScript: "Frontend",
    "Node.js": "Backend",
    "Express.js": "Backend",
    "Spring Boot": "Backend",
    Java: "Backend",
    Python: "Backend",
    "REST APIs": "Backend",
    Stripe: "Backend",
    PostgreSQL: "Database",
    Supabase: "Database",
    ChromaDB: "Database",
    AWS: "Cloud & Infrastructure",
    "AWS Lambda": "Cloud & Infrastructure",
    "API Gateway": "Cloud & Infrastructure",
    "Step Functions": "Cloud & Infrastructure",
    Cloudflare: "Cloud & Infrastructure",
    Docker: "DevOps & Tools",
    XGBoost: "AI / ML",
    SHAP: "AI / ML",
    Ollama: "AI / ML",
    RAG: "AI / ML",
};

function groupTechByPurpose(project) {
    const groups = {
        Frontend: [],
        Backend: [],
        Database: [],
        "Cloud & Infrastructure": [],
        "AI / ML": [],
        "DevOps & Tools": [],
    };
    const seen = new Set();

    (project.stackItems || []).forEach((tech) => {
        if (seen.has(tech.name.toLowerCase())) return;
        seen.add(tech.name.toLowerCase());
        const cat =
            STACK_NAME_CATEGORY_MAP[tech.name] ||
            TECH_CATEGORY_MAP[tech.id] ||
            "Backend";
        groups[cat].push({ id: tech.id, name: tech.name });
    });

    (project.stack || []).forEach((name) => {
        if (seen.has(name.toLowerCase())) return;
        seen.add(name.toLowerCase());
        const cat = STACK_NAME_CATEGORY_MAP[name] || "Backend";
        groups[cat].push({ id: name.toLowerCase().replace(/[^a-z0-9]/g, ""), name });
    });

    return Object.entries(groups)
        .filter(([, items]) => items.length > 0)
        .map(([category, items]) => ({ category, items }));
}

function ArchitectureDiagram({ lanes, summary, diagramImage, diagramAlt, onEnlarge }) {
    if (!lanes?.length && !diagramImage) {
        return summary ? (
            <p className="text-sm leading-relaxed text-[#4B5563]">{summary}</p>
        ) : (
            <p className="text-sm text-[#64748B]">
                Architecture details are documented in the project overview and implementation notes.
            </p>
        );
    }

    return (
        <div className="space-y-4">
            {summary ? (
                <p className="text-sm leading-relaxed text-[#4B5563]">{summary}</p>
            ) : null}
            {diagramImage ? (
                <div className="relative overflow-hidden rounded-xl border border-[#DCE8F5] bg-[#F8FBFF] p-2">
                    <img
                        src={diagramImage}
                        alt={diagramAlt || "System architecture diagram"}
                        loading="lazy"
                        className="max-h-[420px] w-full rounded-lg object-contain object-center"
                    />
                    {onEnlarge ? (
                        <button
                            type="button"
                            onClick={() =>
                                onEnlarge({
                                    src: diagramImage,
                                    alt: diagramAlt || "System architecture diagram",
                                })
                            }
                            aria-label="Enlarge architecture diagram"
                            title="View larger architecture diagram"
                            className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/95 text-[#111827] shadow-md transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                        >
                            <ZoomIn size={15} />
                        </button>
                    ) : null}
                </div>
            ) : null}
            {lanes?.length ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
                {lanes.map((lane, idx) => (
                    <div key={lane.title} className="flex flex-1 items-center gap-2">
                        <div className="h-full w-full rounded-xl border border-[#DCE8F5] bg-white p-3.5 text-center shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                            <p className="font-mono-label text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0084FF]">
                                {lane.title}
                            </p>
                            <div className="mt-2 space-y-2">
                                {lane.nodes.map((node) => (
                                    <div
                                        key={node.name}
                                        className="rounded-lg bg-[#F8FBFF] px-2.5 py-2"
                                    >
                                        <p className="text-xs font-semibold text-[#111827]">
                                            {node.name}
                                        </p>
                                        <p className="mt-0.5 text-[11px] leading-snug text-[#606B7A]">
                                            {node.role}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                        {idx < lanes.length - 1 && (
                            <ArrowRight
                                size={16}
                                className="hidden shrink-0 text-[#60A5FA] sm:block"
                                aria-hidden="true"
                            />
                        )}
                    </div>
                ))}
                </div>
            ) : null}
        </div>
    );
}

export default function ProjectDetailsModal({ project, onClose }) {
    const prefersReducedMotion = useReducedMotion();
    const closeBtnRef = useRef(null);
    const previousFocusRef = useRef(null);
    const [activeTab, setActiveTab] = useState("overview");
    const [slideIdx, setSlideIdx] = useState(0);
    const [zoomedMedia, setZoomedMedia] = useState(null);

    const screenshots = project?.screenshots || [];
    const activeShot = screenshots[slideIdx] || null;
    const groupedTech = useMemo(() => (project ? groupTechByPurpose(project) : []), [project]);

    useEffect(() => {
        setActiveTab("overview");
        setSlideIdx(0);
        setZoomedMedia(null);
    }, [project?.slug]);

    useEffect(() => {
        if (!project) return undefined;

        previousFocusRef.current = document.activeElement;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const focusTimer = window.setTimeout(() => {
            closeBtnRef.current?.focus();
        }, 20);

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                if (zoomedMedia) {
                    setZoomedMedia(null);
                } else {
                    onClose();
                }
            } else if (e.key === "ArrowRight" && activeTab === "overview" && screenshots.length > 1) {
                setSlideIdx((prev) => (prev + 1) % screenshots.length);
            } else if (e.key === "ArrowLeft" && activeTab === "overview" && screenshots.length > 1) {
                setSlideIdx((prev) => (prev - 1 + screenshots.length) % screenshots.length);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            window.clearTimeout(focusTimer);
            window.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = prevOverflow;
            if (previousFocusRef.current && typeof previousFocusRef.current.focus === "function") {
                previousFocusRef.current.focus();
            }
        };
    }, [project, onClose, zoomedMedia, activeTab, screenshots.length]);

    if (!project) return null;

    const contributions = project.caseStudy?.contributions || [];
    const lanes = project.caseStudy?.architecture?.lanes || [];
    const decisions = project.caseStudy?.architecture?.decisions || [];
    const features = project.caseStudy?.features || [];
    const implementationDetails = project.caseStudy?.implementationDetails || [];
    const challenges = project.caseStudy?.challenges || [];
    const results = project.caseStudy?.results || [];
    const highlights = project.highlights || [];
    const metadata = project.metadata || {};
    const isProduction = project.status?.toLowerCase().includes("production");

    const handleTabKeyDown = (e, idx) => {
        if (e.key === "ArrowRight") {
            e.preventDefault();
            setActiveTab(TABS[(idx + 1) % TABS.length].id);
        } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            setActiveTab(TABS[(idx - 1 + TABS.length) % TABS.length].id);
        }
    };

    return (
        <AnimatePresence>
            <motion.div
                key="project-modal-backdrop"
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={onClose}
                data-lenis-prevent
                data-testid="project-details-backdrop"
                className="fixed inset-0 z-[90] flex items-center justify-center bg-[#061830]/60 p-0 backdrop-blur-md sm:p-5"
            >
                <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="project-modal-title"
                    data-testid="project-details-modal"
                    data-lenis-prevent
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97, y: 10 }}
                    transition={
                        prefersReducedMotion
                            ? { duration: 0 }
                            : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
                    }
                    onClick={(e) => e.stopPropagation()}
                    className="relative flex h-[100dvh] w-full max-w-[1380px] flex-col overflow-hidden bg-white shadow-[0_32px_90px_rgba(0,25,70,0.32)] sm:h-auto sm:max-h-[92vh] sm:rounded-[24px] sm:border sm:border-[#E2E8F0]"
                >
                    {/* 1. Fixed Project Header */}
                    <div className="shrink-0 border-b border-[#EAEFF5] bg-white px-5 pb-4 pt-5 sm:px-7 sm:pt-6">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div className="flex items-start gap-4">
                                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-[#DCEEFF] bg-[#F4F9FF] sm:h-16 sm:w-16">
                                    <ProjectVisual project={project} />
                                </div>
                                <div className="min-w-0">
                                    {project.category || project.projectType ? (
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF5FF] px-2.5 py-0.5 font-mono-label text-[10px] font-semibold uppercase tracking-[0.06em] text-[#0066CC]">
                                            {project.category || project.projectType}
                                        </span>
                                    ) : null}

                                    <div className="mt-1 flex flex-wrap items-center gap-2">
                                        <h2
                                            id="project-modal-title"
                                            className="font-display text-2xl font-bold tracking-[-0.025em] text-[#111827] sm:text-[28px]"
                                        >
                                            {project.name}
                                        </h2>
                                        <Link
                                            to={`/projects/${project.slug}`}
                                            onClick={onClose}
                                            aria-label={`Open full ${project.name} case study page`}
                                            title="Open full case study page"
                                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#606B7A] transition-colors hover:bg-[#EBF5FF] hover:text-[#0084FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                                        >
                                            <ArrowUpRight size={16} />
                                        </Link>
                                    </div>
                                    <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#4B5563]">
                                        {project.desc}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5 self-start lg:shrink-0">
                                {project.status ? (
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                                            isProduction
                                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                                : "border-[#DCEEFF] bg-[#F4F9FF] text-[#0066CC]"
                                        }`}
                                    >
                                        <span
                                            className={`h-1.5 w-1.5 rounded-full ${
                                                isProduction ? "bg-emerald-500" : "bg-[#0084FF]"
                                            }`}
                                        />
                                        {project.status}
                                    </span>
                                ) : null}

                                {project.link ? (
                                    <a
                                        href={project.link}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#111827] shadow-xs transition-colors hover:border-[#0084FF]/50 hover:text-[#0066CC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                                    >
                                        <Github size={14} />
                                        <span>View Code</span>
                                    </a>
                                ) : null}

                                {project.liveLink ? (
                                    <a
                                        href={project.liveLink}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0084FF] px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(0,132,255,0.28)] transition-colors hover:bg-[#0070E0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                                    >
                                        <ExternalLink size={14} />
                                        <span>Live Demo</span>
                                        <ArrowUpRight size={13} />
                                    </a>
                                ) : null}

                                <button
                                    ref={closeBtnRef}
                                    type="button"
                                    onClick={onClose}
                                    aria-label="Close project details"
                                    data-testid="project-modal-close"
                                    className="grid h-9 w-9 place-items-center rounded-full border border-[#E5EAF2] bg-[#F8FAFC] text-[#334155] transition-colors hover:bg-[#EEF2F6] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                                >
                                    <X size={17} />
                                </button>
                            </div>
                        </div>

                        {/* 2. Accessible Horizontal Tab Bar */}
                        <div
                            role="tablist"
                            aria-label="Project case study sections"
                            className="-mb-4 mt-4 flex items-center gap-1 overflow-x-auto"
                        >
                            {TABS.map((tab, idx) => {
                                const TabIcon = tab.icon;
                                const isActive = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        role="tab"
                                        type="button"
                                        aria-selected={isActive}
                                        data-testid={`project-tab-${tab.id}`}
                                        onClick={() => setActiveTab(tab.id)}
                                        onKeyDown={(e) => handleTabKeyDown(e, idx)}
                                        className={`relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap px-3.5 py-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF] sm:text-[13px] ${
                                            isActive
                                                ? "text-[#0084FF]"
                                                : "text-[#64748B] hover:text-[#111827]"
                                        }`}
                                    >
                                        <TabIcon size={14} aria-hidden="true" />
                                        <span>{tab.label}</span>
                                        {isActive ? (
                                            <span
                                                aria-hidden="true"
                                                className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[#0084FF]"
                                            />
                                        ) : null}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* 3. Single Primary Scrollable Content Area */}
                    <div
                        role="tabpanel"
                        className="flex-1 overflow-y-auto overscroll-contain bg-[#FAFBFD] p-5 sm:p-7"
                    >
                        {activeTab === "overview" && (
                            <div className="space-y-5">
                                {/* Top 2-column: Gallery + Key Highlights */}
                                <div className="grid gap-5 lg:grid-cols-[1.35fr_0.95fr]">
                                    <div className="rounded-2xl border border-[#E5ECF4] bg-white p-3 shadow-xs">
                                        {activeShot ? (
                                            <div className="relative overflow-hidden rounded-xl bg-[#F4F8FD]">
                                                <div className="aspect-[16/10] w-full overflow-hidden">
                                                    <img
                                                        src={activeShot.src}
                                                        alt={activeShot.alt}
                                                        loading="lazy"
                                                        className="h-full w-full object-contain object-center"
                                                    />
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => setZoomedMedia(activeShot)}
                                                    aria-label="Enlarge screenshot"
                                                    title="View larger screenshot"
                                                    className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/95 text-[#111827] shadow-md transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                                                >
                                                    <ZoomIn size={15} />
                                                </button>

                                                {screenshots.length > 1 && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setSlideIdx(
                                                                    (prev) =>
                                                                        (prev - 1 + screenshots.length) %
                                                                        screenshots.length
                                                                )
                                                            }
                                                            aria-label="Previous screenshot"
                                                            className="absolute left-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-[#111827] shadow-md transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                                                        >
                                                            <ChevronLeft size={16} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setSlideIdx(
                                                                    (prev) =>
                                                                        (prev + 1) % screenshots.length
                                                                )
                                                            }
                                                            aria-label="Next screenshot"
                                                            className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-[#111827] shadow-md transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                                                        >
                                                            <ChevronRight size={16} />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="flex aspect-[16/10] flex-col items-center justify-center rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FBFF] p-6 text-center">
                                                <div className="h-24 w-24 overflow-hidden rounded-2xl">
                                                    <ProjectVisual project={project} />
                                                </div>
                                                <p className="mt-3 text-sm font-semibold text-[#1E293B]">
                                                    {project.name}
                                                </p>
                                                <p className="mt-1 max-w-xs text-xs text-[#64748B]">
                                                    Production screenshots for this client platform are not yet uploaded to the repository.
                                                </p>
                                            </div>
                                        )}

                                        {screenshots.length > 1 && (
                                            <div className="mt-2.5 flex items-center justify-center gap-1.5">
                                                {screenshots.map((shot, i) => (
                                                    <button
                                                        key={shot.src}
                                                        type="button"
                                                        onClick={() => setSlideIdx(i)}
                                                        aria-label={`View screenshot ${i + 1}`}
                                                        className={`h-2 rounded-full transition-all ${
                                                            i === slideIdx
                                                                ? "w-5 bg-[#0084FF]"
                                                                : "w-2 bg-[#CBD5E1] hover:bg-[#93C5FD]"
                                                        }`}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="rounded-2xl border border-[#E5ECF4] bg-white p-5 shadow-xs">
                                        <h3 className="font-display text-base font-bold text-[#111827]">
                                            Key Highlights
                                        </h3>
                                        <div className="mt-4 space-y-3.5">
                                            {highlights.map((item) => {
                                                const Icon = HIGHLIGHT_ICONS[item.icon] || Zap;
                                                return (
                                                    <div key={item.title} className="flex items-start gap-3">
                                                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#EBF5FF] text-[#0084FF]">
                                                            <Icon size={17} />
                                                        </span>
                                                        <div>
                                                            <p className="text-sm font-semibold text-[#111827]">
                                                                {item.title}
                                                            </p>
                                                            <p className="text-xs leading-relaxed text-[#606B7A]">
                                                                {item.subtitle}
                                                            </p>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>

                                {/* Middle 3-column: Project Overview + My Contribution + Tech Stack */}
                                <div className="grid gap-5 md:grid-cols-3">
                                    <div className="rounded-2xl border border-[#E5ECF4] bg-white p-5 shadow-xs">
                                        <div className="flex items-center gap-2">
                                            <Target size={16} className="text-[#0084FF]" />
                                            <h3 className="font-display text-sm font-bold text-[#111827]">
                                                Project Overview
                                            </h3>
                                        </div>
                                        <p className="mt-3 text-xs leading-relaxed text-[#4B5563] sm:text-[13px]">
                                            {project.caseStudy?.overview || project.desc}
                                        </p>
                                    </div>

                                    <div className="rounded-2xl border border-[#E5ECF4] bg-white p-5 shadow-xs">
                                        <div className="flex items-center gap-2">
                                            <User size={16} className="text-[#0084FF]" />
                                            <h3 className="font-display text-sm font-bold text-[#111827]">
                                                My Contribution
                                            </h3>
                                        </div>
                                        <ul className="mt-3 space-y-2">
                                            {contributions.slice(0, 4).map((item, idx) => (
                                                <li
                                                    key={idx}
                                                    className="flex items-start gap-2 text-xs leading-relaxed text-[#4B5563]"
                                                >
                                                    <CheckCircle2
                                                        size={14}
                                                        className="mt-0.5 shrink-0 text-[#0084FF]"
                                                        aria-hidden="true"
                                                    />
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <div className="rounded-2xl border border-[#E5ECF4] bg-white p-5 shadow-xs">
                                        <div className="flex items-center gap-2">
                                            <Layers size={16} className="text-[#0084FF]" />
                                            <h3 className="font-display text-sm font-bold text-[#111827]">
                                                Tech Stack
                                            </h3>
                                        </div>
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            {(project.stackItems || []).map((tech) => (
                                                <span
                                                    key={tech.id}
                                                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5ECF4] bg-[#F8FBFF] px-2.5 py-1.5 text-xs font-semibold text-[#111827]"
                                                >
                                                    <TechLogo id={tech.id} className="h-3.5 w-3.5" />
                                                    <span>{tech.name}</span>
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Bottom 2-column: System Architecture + Project Details */}
                                <div className="grid gap-5 lg:grid-cols-[1.35fr_0.85fr]">
                                    <div className="rounded-2xl border border-[#E5ECF4] bg-white p-5 shadow-xs">
                                        <div className="flex items-center gap-2">
                                            <Network size={16} className="text-[#0084FF]" />
                                            <h3 className="font-display text-sm font-bold text-[#111827]">
                                                System Architecture
                                            </h3>
                                        </div>
                                        <div className="mt-4">
                                            <ArchitectureDiagram
                                                lanes={lanes}
                                                diagramImage={project.caseStudy?.architecture?.diagramImage}
                                                diagramAlt={project.caseStudy?.architecture?.diagramAlt}
                                                onEnlarge={setZoomedMedia}
                                            />
                                        </div>
                                    </div>

                                    <div className="rounded-2xl border border-[#E5ECF4] bg-white p-5 shadow-xs">
                                        <div className="flex items-center gap-2">
                                            <Info size={16} className="text-[#0084FF]" />
                                            <h3 className="font-display text-sm font-bold text-[#111827]">
                                                Project Details
                                            </h3>
                                        </div>
                                        <dl className="mt-4 space-y-2.5 text-xs sm:text-[13px]">
                                            {metadata.duration && (
                                                <div className="flex items-center justify-between gap-3">
                                                    <dt className="inline-flex items-center gap-2 text-[#606B7A]">
                                                        <Calendar size={14} className="text-[#0084FF]" />
                                                        Duration
                                                    </dt>
                                                    <dd className="text-right font-semibold text-[#111827]">
                                                        {metadata.duration}
                                                    </dd>
                                                </div>
                                            )}
                                            {metadata.role && (
                                                <div className="flex items-center justify-between gap-3">
                                                    <dt className="inline-flex items-center gap-2 text-[#606B7A]">
                                                        <UserCheck size={14} className="text-[#0084FF]" />
                                                        My Role
                                                    </dt>
                                                    <dd className="text-right font-semibold text-[#111827]">
                                                        {metadata.role}
                                                    </dd>
                                                </div>
                                            )}
                                            {metadata.category && (
                                                <div className="flex items-center justify-between gap-3">
                                                    <dt className="inline-flex items-center gap-2 text-[#606B7A]">
                                                        <Code2 size={14} className="text-[#0084FF]" />
                                                        Category
                                                    </dt>
                                                    <dd className="text-right font-semibold text-[#111827]">
                                                        {metadata.category}
                                                    </dd>
                                                </div>
                                            )}
                                            {metadata.deployment && (
                                                <div className="flex items-center justify-between gap-3">
                                                    <dt className="inline-flex items-center gap-2 text-[#606B7A]">
                                                        <Link2 size={14} className="text-[#0084FF]" />
                                                        Environment
                                                    </dt>
                                                    <dd className="text-right font-semibold text-[#111827]">
                                                        {metadata.deployment}
                                                    </dd>
                                                </div>
                                            )}
                                            {project.link && (
                                                <div className="flex items-center justify-between gap-3 pt-1">
                                                    <dt className="inline-flex items-center gap-2 text-[#606B7A]">
                                                        <Github size={14} className="text-[#0084FF]" />
                                                        Repository
                                                    </dt>
                                                    <dd>
                                                        <a
                                                            href={project.link}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex items-center gap-1 font-semibold text-[#0084FF] hover:underline"
                                                        >
                                                            <span>GitHub</span>
                                                            <ExternalLink size={12} />
                                                        </a>
                                                    </dd>
                                                </div>
                                            )}
                                        </dl>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "architecture" && (
                            <div className="space-y-5">
                                <div className="rounded-2xl border border-[#E5ECF4] bg-white p-6 shadow-xs">
                                    <div className="flex items-center gap-2">
                                        <Network size={18} className="text-[#0084FF]" />
                                        <h3 className="font-display text-base font-bold text-[#111827]">
                                            System Architecture &amp; Data Flow
                                        </h3>
                                    </div>
                                    <div className="mt-4">
                                        <ArchitectureDiagram
                                            lanes={lanes}
                                            summary={project.caseStudy?.architecture?.summary}
                                            diagramImage={project.caseStudy?.architecture?.diagramImage}
                                            diagramAlt={project.caseStudy?.architecture?.diagramAlt}
                                            onEnlarge={setZoomedMedia}
                                        />
                                    </div>
                                </div>

                                {(decisions.length > 0 || implementationDetails.length > 0) && (
                                    <div className="grid gap-5 md:grid-cols-2">
                                        {decisions.length > 0 && (
                                            <div className="rounded-2xl border border-[#E5ECF4] bg-white p-5 shadow-xs">
                                                <h4 className="font-display text-sm font-bold text-[#111827]">
                                                    Architectural Decisions
                                                </h4>
                                                <ul className="mt-3 space-y-2.5">
                                                    {decisions.map((d, i) => (
                                                        <li
                                                            key={i}
                                                            className="flex items-start gap-2.5 text-sm leading-relaxed text-[#4B5563]"
                                                        >
                                                            <ShieldCheck
                                                                size={16}
                                                                className="mt-0.5 shrink-0 text-[#0084FF]"
                                                            />
                                                            <span>{d}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {implementationDetails.length > 0 && (
                                            <div className="rounded-2xl border border-[#E5ECF4] bg-white p-5 shadow-xs">
                                                <h4 className="font-display text-sm font-bold text-[#111827]">
                                                    Implementation Details
                                                </h4>
                                                <ul className="mt-3 space-y-2.5">
                                                    {implementationDetails.map((detail, i) => (
                                                        <li
                                                            key={i}
                                                            className="flex items-start gap-2.5 text-sm leading-relaxed text-[#4B5563]"
                                                        >
                                                            <Cpu
                                                                size={16}
                                                                className="mt-0.5 shrink-0 text-[#0084FF]"
                                                            />
                                                            <span>{detail}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === "contribution" && (
                            <div className="space-y-5">
                                <div className="rounded-2xl border border-[#E5ECF4] bg-white p-6 shadow-xs">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h3 className="font-display text-base font-bold text-[#111827]">
                                            Individual Engineering Contributions
                                        </h3>
                                        {project.role && (
                                            <span className="rounded-full bg-[#EBF5FF] px-3 py-1 text-xs font-semibold text-[#0066CC]">
                                                {project.role}
                                            </span>
                                        )}
                                    </div>
                                    <ul className="mt-4 space-y-3">
                                        {contributions.map((item, idx) => (
                                            <li
                                                key={idx}
                                                className="flex items-start gap-3 text-sm leading-relaxed text-[#374151]"
                                            >
                                                <CheckCircle2
                                                    size={17}
                                                    className="mt-0.5 shrink-0 text-[#0084FF]"
                                                />
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {(features.length > 0 || results.length > 0) && (
                                    <div className="grid gap-5 md:grid-cols-2">
                                        {features.length > 0 && (
                                            <div className="rounded-2xl border border-[#E5ECF4] bg-white p-5 shadow-xs">
                                                <h4 className="font-display text-sm font-bold text-[#111827]">
                                                    Key Features Implemented
                                                </h4>
                                                <ul className="mt-3 space-y-2">
                                                    {features.map((f, i) => (
                                                        <li
                                                            key={i}
                                                            className="flex items-start gap-2 text-sm leading-relaxed text-[#4B5563]"
                                                        >
                                                            <Zap
                                                                size={14}
                                                                className="mt-1 shrink-0 text-[#0084FF]"
                                                            />
                                                            <span>{f}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {results.length > 0 && (
                                            <div className="rounded-2xl border border-[#E5ECF4] bg-white p-5 shadow-xs">
                                                <h4 className="font-display text-sm font-bold text-[#111827]">
                                                    Measured Impact &amp; Scope
                                                </h4>
                                                <div className="mt-3 grid grid-cols-2 gap-3">
                                                    {results.map((r) => (
                                                        <div
                                                            key={r.label}
                                                            className="rounded-xl border border-[#E5ECF4] bg-[#F8FBFF] p-3"
                                                        >
                                                            <p className="font-display text-base font-bold text-[#0084FF]">
                                                                {r.value}
                                                            </p>
                                                            <p className="mt-0.5 text-xs text-[#606B7A]">
                                                                {r.label}
                                                            </p>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === "tech-stack" && (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {groupedTech.map((group) => (
                                    <div
                                        key={group.category}
                                        className="rounded-2xl border border-[#E5ECF4] bg-white p-5 shadow-xs"
                                    >
                                        <h3 className="font-mono-label text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0084FF]">
                                            {group.category}
                                        </h3>
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            {group.items.map((tech) => (
                                                <span
                                                    key={tech.name}
                                                    className="inline-flex items-center gap-2 rounded-xl border border-[#E5ECF4] bg-[#F8FBFF] px-3 py-2 text-xs font-semibold text-[#111827]"
                                                >
                                                    <TechLogo id={tech.id} className="h-4 w-4" />
                                                    <span>{tech.name}</span>
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {activeTab === "learnings" && (
                            <div className="space-y-5">
                                {challenges.length > 0 && (
                                    <div className="rounded-2xl border border-[#E5ECF4] bg-white p-5 shadow-xs">
                                        <h3 className="font-display text-base font-bold text-[#111827]">
                                            Engineering Challenges &amp; Solutions
                                        </h3>
                                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                            {challenges.map((item, idx) => (
                                                <div
                                                    key={idx}
                                                    className="rounded-xl border border-[#DCEEFF] bg-[#F8FBFF] p-4"
                                                >
                                                    <p className="text-xs font-semibold text-[#111827]">
                                                        Problem: {item.challenge}
                                                    </p>
                                                    <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
                                                        Solution: {item.solution}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {decisions.length > 0 && (
                                    <div className="rounded-2xl border border-[#E5ECF4] bg-white p-5 shadow-xs">
                                        <h3 className="font-display text-base font-bold text-[#111827]">
                                            Key Architectural Trade-Offs &amp; Decisions
                                        </h3>
                                        <ul className="mt-3 space-y-2.5">
                                            {decisions.map((d, i) => (
                                                <li
                                                    key={i}
                                                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[#4B5563]"
                                                >
                                                    <ShieldCheck
                                                        size={16}
                                                        className="mt-0.5 shrink-0 text-[#0084FF]"
                                                    />
                                                    <span>{d}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {project.caseStudy?.testingAndResults && (
                                    <div className="rounded-2xl border border-[#E5ECF4] bg-white p-5 shadow-xs">
                                        <h3 className="font-display text-base font-bold text-[#111827]">
                                            Validation &amp; Outcomes
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                                            {project.caseStudy.testingAndResults}
                                        </p>
                                    </div>
                                )}

                                {!challenges.length &&
                                    !decisions.length &&
                                    !project.caseStudy?.testingAndResults && (
                                        <div className="rounded-2xl border border-[#E5ECF4] bg-white p-5 text-sm text-[#4B5563] shadow-xs">
                                            {project.caseStudy?.problem
                                                ? `Core problem tackled: ${project.caseStudy.problem}`
                                                : "Project learnings are captured in the architecture and contribution notes."}
                                        </div>
                                    )}
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* Lightbox Zoom Preview */}
                {zoomedMedia && (
                    <div
                        onClick={(e) => {
                            e.stopPropagation();
                            setZoomedMedia(null);
                        }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-[#061830]/85 p-4 backdrop-blur-sm"
                    >
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                setZoomedMedia(null);
                            }}
                            aria-label="Close enlarged screenshot"
                            className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white text-[#111827] shadow-lg"
                        >
                            <X size={18} />
                        </button>
                        <img
                            src={zoomedMedia.src}
                            alt={zoomedMedia.alt}
                            onClick={(e) => e.stopPropagation()}
                            className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
                        />
                    </div>
                )}
            </motion.div>
        </AnimatePresence>
    );
}
