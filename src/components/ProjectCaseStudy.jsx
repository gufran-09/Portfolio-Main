import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Github } from "lucide-react";
import { PROJECTS } from "../data/projects.js";
import ArchitectureDiagram from "./ArchitectureDiagram.jsx";
import EvidenceLinks from "./EvidenceLinks.jsx";
import TechLogo from "./TechLogo.jsx";
import ProjectVisual from "./projects/ProjectVisual.jsx";
import { SectionLabel, Separator } from "./anim.jsx";

function CaseBlock({ id, label, title, children }) {
    return (
        <section id={id} className="scroll-mt-24 py-10">
            <SectionLabel>{label}</SectionLabel>
            {title ? (
                <h2 className="mt-3 font-display text-2xl font-semibold tracking-[-0.025em] text-[#111111] md:text-3xl">
                    {title}
                </h2>
            ) : null}
            <div className="mt-5">{children}</div>
        </section>
    );
}

export default function ProjectCaseStudy() {
    const { slug } = useParams();
    const project = PROJECTS.find((p) => p.slug === slug);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, [slug]);

    if (!project) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center">
                <p className="font-mono-label text-xs font-semibold uppercase tracking-[0.12em] text-[#0084FF]">
                    Case Study
                </p>
                <h1 className="mt-3 font-display text-3xl font-semibold text-[#111111]">
                    Project not found
                </h1>
                <Link
                    to="/#work"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0084FF] px-5 py-2.5 text-sm font-semibold text-white"
                >
                    <ArrowLeft size={16} /> Back to Selected Work
                </Link>
            </div>
        );
    }

    const cs = project.caseStudy || {};

    return (
        <div className="min-h-screen bg-white text-[#111111]">
            {/* Sticky top navigation bar */}
            <header className="sticky top-0 z-40 border-b border-[#EAEAEA] bg-white/85 backdrop-blur-xl">
                <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-6 py-4 md:px-10">
                    <Link
                        to="/#work"
                        className="inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-[#F8FBFF] px-4 py-2 text-sm font-medium text-[#111111] transition-colors hover:border-[#0084FF]/40 hover:text-[#0084FF]"
                    >
                        <ArrowLeft size={15} /> Back to Selected Work
                    </Link>

                    <div className="flex items-center gap-2.5">
                        {project.link ? (
                            <a
                                href={project.link}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-4 py-2 text-sm font-medium text-[#111111] transition-colors hover:border-[#0084FF]/40 hover:text-[#0084FF]"
                            >
                                <Github size={15} /> GitHub
                            </a>
                        ) : null}
                        {project.liveLink ? (
                            <a
                                href={project.liveLink}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 rounded-full bg-[#0084FF] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0070E0]"
                            >
                                Live Demo <ExternalLink size={14} />
                            </a>
                        ) : null}
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-[1120px] px-6 pb-24 pt-12 md:px-10 md:pt-16">
                {/* Hero header */}
                <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F4F9FF] font-mono-label text-xs font-semibold text-[#0084FF]">
                        {project.num}
                    </span>
                    <span className="font-mono-label text-xs font-semibold uppercase tracking-[0.1em] text-[#666666]">
                        {project.name} · {project.year}
                    </span>
                    {project.status ? (
                        <span className="rounded-full bg-[#EBF5FF] px-3 py-1 font-mono-label text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0084FF]">
                            {project.status}
                        </span>
                    ) : null}
                    {project.role ? (
                        <span className="text-xs font-medium text-[#666666]">
                            Role: <strong className="text-[#111111]">{project.role}</strong>
                        </span>
                    ) : null}
                </div>

                <h1 className="mt-5 font-display text-[clamp(32px,4.5vw,56px)] font-semibold leading-[1.08] tracking-[-0.035em] text-[#111111]">
                    {project.title}
                </h1>

                <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#555555] md:text-lg">
                    {project.desc}
                </p>

                {project.evidence?.length ? (
                    <div className="mt-5">
                        <EvidenceLinks items={project.evidence} />
                    </div>
                ) : null}

                {/* Cover visual */}
                <div className="mt-8 aspect-[16/8] overflow-hidden rounded-[20px] bg-[#F8FBFF] shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
                    <ProjectVisual project={project} />
                </div>

                {/* Results / Impact strip */}
                {cs.results?.length ? (
                    <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {cs.results.map((r) => (
                            <div
                                key={r.label}
                                className="rounded-2xl bg-[#F8FBFF] p-5 shadow-[0_6px_20px_rgba(15,23,42,0.03)]"
                            >
                                <div className="font-display text-2xl font-bold tracking-[-0.02em] text-[#0084FF]">
                                    {r.value}
                                </div>
                                <div className="mt-1 text-xs font-semibold uppercase tracking-[0.06em] text-[#666666]">
                                    {r.label}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : null}

                {/* 1. Overview */}
                {cs.overview ? (
                    <>
                        <Separator />
                        <CaseBlock label="Overview" title="Project Context">
                            <p className="max-w-3xl text-base leading-[1.75] text-[#444444]">
                                {cs.overview}
                            </p>
                        </CaseBlock>
                    </>
                ) : null}

                {/* 2 & 3. Problem Statement & Proposed Solution */}
                {cs.problem || cs.solution ? (
                    <>
                        <Separator />
                        <div className="grid gap-6 py-10 md:grid-cols-2">
                            {cs.problem ? (
                                <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6">
                                    <SectionLabel>Problem Statement</SectionLabel>
                                    <p className="mt-4 text-sm leading-relaxed text-[#444444] md:text-[15px]">
                                        {cs.problem}
                                    </p>
                                </div>
                            ) : null}
                            {cs.solution ? (
                                <div className="rounded-2xl border border-[#DCEEFF] bg-[#F8FBFF] p-6">
                                    <SectionLabel>Proposed Solution</SectionLabel>
                                    <p className="mt-4 text-sm leading-relaxed text-[#333333] md:text-[15px]">
                                        {cs.solution}
                                    </p>
                                </div>
                            ) : null}
                        </div>
                    </>
                ) : null}

                {/* 4. Key Features */}
                {cs.features?.length ? (
                    <>
                        <Separator />
                        <CaseBlock label="Key Features" title="What It Delivers">
                            <ul className="grid gap-3 md:grid-cols-2">
                                {cs.features.map((feat, i) => (
                                    <li
                                        key={i}
                                        className="rounded-xl bg-[#FAFBFD] px-4 py-3 text-sm leading-relaxed text-[#333333]"
                                    >
                                        {feat}
                                    </li>
                                ))}
                            </ul>
                        </CaseBlock>
                    </>
                ) : null}

                {/* 5. Technical Architecture */}
                {cs.architecture ? (
                    <>
                        <Separator />
                        <CaseBlock id="architecture" label="Technical Architecture" title="System Design & Data Flow">
                            <ArchitectureDiagram architecture={cs.architecture} />
                        </CaseBlock>
                    </>
                ) : null}

                {/* 5b. Implementation Details */}
                {cs.implementationDetails?.length ? (
                    <>
                        <Separator />
                        <CaseBlock label="Implementation Details" title="How It Was Built">
                            <ul className="list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-[#444444] md:text-[15px]">
                                {cs.implementationDetails.map((detail, i) => (
                                    <li key={i}>{detail}</li>
                                ))}
                            </ul>
                        </CaseBlock>
                    </>
                ) : null}

                {/* 6. Technology Stack with Logos */}
                {project.stackItems?.length ? (
                    <>
                        <Separator />
                        <CaseBlock label="Technology Stack" title="Core Tools & Infrastructure">
                            <div className="flex flex-wrap gap-2.5">
                                {project.stackItems.map((tech) => (
                                    <span
                                        key={tech.id}
                                        className="inline-flex items-center gap-2 rounded-xl bg-[#FAFBFD] px-3.5 py-2 text-sm font-medium text-[#111111] shadow-[0_2px_8px_rgba(15,23,42,0.04)]"
                                    >
                                        <TechLogo id={tech.id} className="h-4 w-4" />
                                        <span>{tech.name}</span>
                                    </span>
                                ))}
                            </div>
                        </CaseBlock>
                    </>
                ) : null}

                {/* 7. Individual Contributions */}
                {cs.contributions?.length ? (
                    <>
                        <Separator />
                        <CaseBlock label="Individual Contributions" title="Engineering Ownership">
                            <ul className="list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-[#444444] md:text-[15px]">
                                {cs.contributions.map((item, i) => (
                                    <li key={i}>{item}</li>
                                ))}
                            </ul>
                        </CaseBlock>
                    </>
                ) : null}

                {/* 8. Engineering Challenges & Solutions */}
                {cs.challenges?.length ? (
                    <>
                        <Separator />
                        <CaseBlock label="Engineering Challenges" title="Problems Solved in Production">
                            <div className="space-y-4">
                                {cs.challenges.map((c, i) => (
                                    <div
                                        key={i}
                                        className="rounded-2xl border border-[#EAEAEA] bg-white p-6"
                                    >
                                        <h3 className="font-display text-base font-semibold text-[#111111]">
                                            {c.challenge}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-[#444444]">
                                            {c.solution}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </CaseBlock>
                    </>
                ) : null}

                {/* Footer CTA */}
                <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DCEEFF] bg-[#F8FBFF] p-6">
                    <div>
                        <p className="font-display text-lg font-semibold text-[#111111]">
                            Explore the repository
                        </p>
                        <p className="text-sm text-[#666666]">
                            Inspect the source code, architecture, and implementation details.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        {project.link ? (
                            <a
                                href={project.link}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 rounded-full bg-[#0084FF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0070E0]"
                            >
                                <Github size={16} /> View on GitHub
                            </a>
                        ) : null}
                        <Link
                            to="/#work"
                            className="inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-5 py-2.5 text-sm font-semibold text-[#111111] transition-colors hover:border-[#0084FF]/40"
                        >
                            All Projects
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}
