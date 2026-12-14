import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
    ArrowRight,
    Briefcase,
    CheckCircle2,
    Cloud,
    Code2,
    Cpu,
    MapPin,
    Plane,
    UtensilsCrossed,
} from "lucide-react";
import { InViewBlurLetters, SectionLabel, Separator } from "./anim.jsx";
import { EXPERIENCE, EXPERIENCE_INTRO } from "../data/content.js";
import TechLogo from "./TechLogo.jsx";
import EvidenceLinks from "./EvidenceLinks.jsx";

gsap.registerPlugin(ScrollTrigger);

const ICONS = {
    plane: Plane,
    utensils: UtensilsCrossed,
    cloud: Cloud,
    briefcase: Briefcase,
};

const TRAINING_ICONS = {
    code: Code2,
    cloud: Cloud,
    cpu: Cpu,
};

function StampLogo({ item }) {
    const Icon = ICONS[item.icon] || Cloud;
    if (item.logoSrc) {
        return (
            <span className="relative grid h-20 w-24 shrink-0 place-items-center overflow-hidden rounded-2xl border border-dashed border-[#BFDBFE] bg-white p-1 shadow-[inset_0_0_0_2px_#F4F9FF]">
                <img
                    src={item.logoSrc}
                    alt={`${item.org} logo`}
                    className="h-full w-full object-contain"
                />
            </span>
        );
    }
    return (
        <span className="relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-dashed border-[#BFDBFE] bg-white p-1.5 text-[#0084FF] shadow-[inset_0_0_0_2px_#F4F9FF]">
            {item.logoId ? (
                <TechLogo id={item.logoId} className="h-9 w-9" />
            ) : (
                <Icon size={22} aria-hidden="true" />
            )}
        </span>
    );
}

function formatIndex(num) {
    return String(num).padStart(2, "0");
}

function ExperiencePanel({ item, index, total, isDesktop = false }) {
    const isCurrent = item.period.toLowerCase().includes("present");
    const panelNumber = formatIndex(index + 1);
    const totalCount = formatIndex(total);
    const hasEvidence = item.evidence?.some((e) => Boolean(e?.url));

    return (
        <div
            className={
                isDesktop
                    ? "flex w-screen shrink-0 items-center justify-center px-6 md:px-12"
                    : "w-full"
            }
            data-testid={
                isDesktop
                    ? `experience-row-${index + 1}`
                    : `experience-mobile-row-${index + 1}`
            }
        >
            <article className="relative w-full max-w-[1040px] overflow-hidden rounded-[24px] border border-[#EAEFF5] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] md:p-8 lg:p-10">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#0084FF]/[0.04] blur-3xl"
                />

                <div className="relative grid gap-6 md:grid-cols-12 md:gap-8 lg:gap-10">
                    {/* LEFT SIDE: Identity, Role, Org, Location, Duration, Summary */}
                    <div className="flex flex-col justify-between md:col-span-5 md:border-r md:border-[#F1F5F9] md:pr-8">
                        <div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-mono-label text-xs font-bold tracking-[0.14em] text-[#0084FF]">
                                    {panelNumber}
                                </span>
                                {item.category ? (
                                    <span className="rounded-full bg-[#F4F9FF] px-3 py-1 font-mono-label text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0066CC]">
                                        {item.category}
                                    </span>
                                ) : null}
                            </div>

                            <div className="mt-5 flex items-start gap-3.5">
                                <StampLogo item={item} />
                                <div className="min-w-0">
                                    <h3 className="font-display text-xl font-bold leading-snug tracking-[-0.025em] text-[#111827] lg:text-[22px]">
                                        {item.role}
                                    </h3>
                                    <p className="mt-1 text-sm font-semibold text-[#1E293B]">
                                        {item.org}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center gap-2">
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-label text-[11px] font-semibold uppercase tracking-[0.06em] ${
                                        isCurrent
                                            ? "bg-emerald-50 text-emerald-700"
                                            : "bg-[#EBF5FF] text-[#0066CC]"
                                    }`}
                                >
                                    {isCurrent ? (
                                        <span
                                            aria-hidden="true"
                                            className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                                        />
                                    ) : null}
                                    {item.period}
                                </span>

                                {item.loc ? (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#606B7A]">
                                        <MapPin size={12} aria-hidden="true" />
                                        {item.loc}
                                    </span>
                                ) : null}
                            </div>

                            {item.overview ? (
                                <p className="mt-5 text-sm leading-relaxed text-[#4B5563] md:text-[15px]">
                                    {item.overview}
                                </p>
                            ) : null}
                        </div>
                    </div>

                    {/* RIGHT SIDE: Technical Training & Exposure OR Responsibilities & Tech Stack */}
                    <div className="flex flex-col justify-between gap-5 md:col-span-7">
                        {item.trainingDomains?.length ? (
                            <div>
                                <p className="font-mono-label text-[10px] font-semibold uppercase tracking-[0.12em] text-[#606B7A]">
                                    Technical Training &amp; Exposure
                                </p>
                                <div className="mt-3 space-y-2.5">
                                    {item.trainingDomains.map((domain) => {
                                        const DomainIcon =
                                            TRAINING_ICONS[domain.icon] || Code2;
                                        return (
                                            <div
                                                key={domain.num}
                                                className="rounded-2xl border border-[#EAEFF5] bg-[#F8FBFF]/80 p-3.5"
                                            >
                                                <div className="flex items-center gap-2.5">
                                                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#EBF5FF] text-[#0084FF]">
                                                        <DomainIcon
                                                            size={14}
                                                            aria-hidden="true"
                                                        />
                                                    </span>
                                                    <h4 className="font-display text-sm font-semibold text-[#111827]">
                                                        <span className="mr-1.5 font-mono-label text-xs font-semibold text-[#0084FF]">
                                                            {domain.num}.
                                                        </span>
                                                        {domain.title}
                                                    </h4>
                                                </div>
                                                <div className="mt-2.5 flex flex-wrap gap-1.5 pl-0 sm:pl-9">
                                                    {domain.topics.map((topic) => (
                                                        <span
                                                            key={topic}
                                                            className="rounded-lg border border-[#E5ECF4] bg-white px-2.5 py-1 text-xs font-medium text-[#374151]"
                                                        >
                                                            {topic}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ) : null}

                        {item.bullets?.length ? (
                            <div>
                                <p className="font-mono-label text-[10px] font-semibold uppercase tracking-[0.12em] text-[#606B7A]">
                                    Key Contributions
                                </p>
                                <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#374151]">
                                    {item.bullets.map((bullet, i) => (
                                        <li key={i} className="flex items-start gap-2.5">
                                            <span
                                                aria-hidden="true"
                                                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0084FF]"
                                            />
                                            <span>{bullet}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ) : null}

                        <div className="space-y-4">
                            {item.outcomes?.length ? (
                                <div>
                                    <p className="font-mono-label text-[10px] font-semibold uppercase tracking-[0.12em] text-[#606B7A]">
                                        Verified Outcomes
                                    </p>
                                    <div className="mt-2 flex flex-wrap gap-2">
                                        {item.outcomes.map((outcome, i) => (
                                            <span
                                                key={i}
                                                className="inline-flex items-center gap-1.5 rounded-full border border-[#E0EEFF] bg-[#F8FBFF] px-3 py-1 text-xs font-medium text-[#111827]"
                                            >
                                                <CheckCircle2
                                                    size={13}
                                                    className="text-[#0084FF]"
                                                    aria-hidden="true"
                                                />
                                                {outcome}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ) : null}

                            {item.techItems?.length ? (
                                <div>
                                    <p className="font-mono-label text-[10px] font-semibold uppercase tracking-[0.12em] text-[#606B7A]">
                                        Technologies Used
                                    </p>
                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                        {item.techItems.map((tech) => (
                                            <span
                                                key={tech.id}
                                                className="inline-flex items-center gap-1.5 rounded-full border border-[#EEF2F7] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#1E293B]"
                                            >
                                                <TechLogo id={tech.id} className="h-3.5 w-3.5" />
                                                <span>{tech.name}</span>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ) : null}

                            {hasEvidence ? <EvidenceLinks items={item.evidence} /> : null}
                        </div>
                    </div>
                </div>

                {/* BOTTOM BAR: Progress indicator & scroll cue on first panel */}
                <div className="relative mt-6 flex items-center justify-between border-t border-[#F1F5F9] pt-4">
                    <div className="flex items-center gap-2 font-mono-label text-[11px] font-semibold tracking-[0.1em] text-[#606B7A]">
                        <span className="text-[#111827]">{panelNumber}</span>
                        <span>/</span>
                        <span>{totalCount}</span>
                    </div>

                    {isDesktop && index === 0 ? (
                        <span className="inline-flex items-center gap-1.5 font-mono-label text-[10px] font-semibold uppercase tracking-[0.1em] text-[#0084FF]">
                            <span>Scroll to explore</span>
                            <ArrowRight size={12} aria-hidden="true" />
                        </span>
                    ) : (
                        <span className="font-mono-label text-[10px] uppercase tracking-[0.1em] text-[#94A3B8]">
                            {item.org}
                        </span>
                    )}
                </div>
            </article>
        </div>
    );
}

export default function Experience() {
    const prefersReducedMotion = useReducedMotion();
    const pinRef = useRef(null);
    const viewportRef = useRef(null);
    const trackRef = useRef(null);
    const progressRef = useRef(null);

    useEffect(() => {
        if (prefersReducedMotion) return undefined;

        const mm = gsap.matchMedia();
        let cancelled = false;

        mm.add("(min-width: 768px)", () => {
            const pinEl = pinRef.current;
            const viewportEl = viewportRef.current;
            const trackEl = trackRef.current;
            if (!pinEl || !viewportEl || !trackEl) return;

            const getDistance = () =>
                Math.max(0, trackEl.scrollWidth - viewportEl.clientWidth);

            gsap.to(trackEl, {
                x: () => -getDistance(),
                ease: "none",
                scrollTrigger: {
                    trigger: pinEl,
                    start: "top top",
                    end: () => `+=${getDistance()}`,
                    pin: true,
                    pinSpacing: true,
                    scrub: 0.8,
                    invalidateOnRefresh: true,
                    anticipatePin: 1,
                    onUpdate: (self) => {
                        if (progressRef.current) {
                            progressRef.current.style.transform = `scaleX(${self.progress})`;
                        }
                    },
                },
            });

            if (document.fonts?.ready) {
                document.fonts.ready.then(() => {
                    if (!cancelled) ScrollTrigger.refresh();
                });
            }
        });

        return () => {
            cancelled = true;
            mm.revert();
        };
    }, [prefersReducedMotion]);

    return (
        <section
            id="experience"
            data-testid="experience"
            className="relative scroll-mt-24 overflow-x-clip bg-white"
        >
            <Separator />

            {/* Desktop & Tablet: GSAP ScrollTrigger Pinned Horizontal Storytelling */}
            {!prefersReducedMotion && (
                <div
                    ref={pinRef}
                    className="hidden min-h-screen flex-col justify-center bg-gradient-to-b from-white via-[#F9FCFF] to-white pb-8 pt-20 md:flex"
                >
                    <div className="mx-auto w-full max-w-[1320px] px-6 text-center md:px-12">
                        <SectionLabel number="03">Experience</SectionLabel>
                        <h2 className="mt-3 font-display text-[clamp(28px,3.6vw,44px)] font-semibold leading-[1.12] tracking-[-0.035em] text-[#111111]">
                            <InViewBlurLetters text="the journey so far" />
                        </h2>
                        <p className="mx-auto mt-2 max-w-xl text-sm text-[#666666] md:text-[15px]">
                            {EXPERIENCE_INTRO}
                        </p>

                        {/* Overall horizontal scroll progress bar */}
                        <div className="mx-auto mt-4 h-[3px] w-48 overflow-hidden rounded-full bg-[#E5EAF2]">
                            <div
                                ref={progressRef}
                                style={{ transform: "scaleX(0)" }}
                                className="h-full origin-left rounded-full bg-[#0084FF] will-change-transform"
                            />
                        </div>
                    </div>

                    <div ref={viewportRef} className="mt-6 w-full overflow-hidden">
                        <div
                            ref={trackRef}
                            className="flex w-max items-center will-change-transform"
                        >
                            {EXPERIENCE.map((item, idx) => (
                                <ExperiencePanel
                                    key={item.role}
                                    item={item}
                                    index={idx}
                                    total={EXPERIENCE.length}
                                    isDesktop
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Mobile & Reduced Motion fallback: Clean vertical stacked panels */}
            <div className={prefersReducedMotion ? "block" : "md:hidden"}>
                <div className="mx-auto max-w-[1320px] px-6 pt-14 text-center md:px-12 md:pt-20">
                    <SectionLabel number="03">Experience</SectionLabel>
                    <h2 className="mt-5 font-display text-[clamp(30px,4vw,52px)] font-semibold leading-[1.12] tracking-[-0.035em] text-[#111111]">
                        <InViewBlurLetters text="the journey so far" />
                    </h2>
                    <p className="mx-auto mt-3 max-w-xl text-base text-[#666666] md:text-lg">
                        {EXPERIENCE_INTRO}
                    </p>
                </div>

                <div className="mx-auto mt-10 max-w-[1040px] space-y-6 px-6 pb-16">
                    {EXPERIENCE.map((item, idx) => (
                        <ExperiencePanel
                            key={item.role}
                            item={item}
                            index={idx}
                            total={EXPERIENCE.length}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
