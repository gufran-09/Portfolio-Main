import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CheckCircle2, ChevronDown, Cloud, MapPin, Plane, UtensilsCrossed } from "lucide-react";
import { EASE, InViewBlurLetters, SectionLabel, Separator } from "./anim.jsx";
import { EXPERIENCE, EXPERIENCE_INTRO } from "../data/content.js";
import TechLogo from "./TechLogo.jsx";
import EvidenceLinks from "./EvidenceLinks.jsx";

gsap.registerPlugin(ScrollTrigger);

const ICONS = {
    plane: Plane,
    utensils: UtensilsCrossed,
    cloud: Cloud,
};

function ExperienceCard({ item, index, compact = false }) {
    const prefersReducedMotion = useReducedMotion();
    const [expanded, setExpanded] = useState(false);
    const Icon = ICONS[item.icon] || Cloud;
    const isCurrent = item.period.toLowerCase().includes("present");

    return (
        <article className="w-full rounded-[24px] border border-[#EAEFF5] bg-white p-6 shadow-[0_14px_36px_rgba(15,23,42,0.06)] transition-shadow duration-300 hover:shadow-[0_20px_48px_rgba(0,132,255,0.10)] md:p-8 lg:p-10">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#F4F9FF] text-[#0084FF]">
                        {item.logoId ? (
                            <TechLogo id={item.logoId} className="h-6 w-6" />
                        ) : (
                            <Icon size={22} aria-hidden="true" />
                        )}
                    </span>
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono-label text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0084FF]">
                                {String(index + 1).padStart(2, "0")}
                                {item.category ? ` · ${item.category}` : ""}
                            </span>
                        </div>
                        <h3 className="mt-1 font-display text-xl font-semibold leading-snug tracking-[-0.02em] text-[#111111] md:text-2xl">
                            {item.role}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#555555]">
                            <span className="font-semibold text-[#111111]">{item.org}</span>
                            {item.loc ? (
                                <span className="inline-flex items-center gap-1 text-neutral-500">
                                    <MapPin size={12} aria-hidden="true" />
                                    {item.loc}
                                </span>
                            ) : null}
                        </div>
                    </div>
                </div>

                <span
                    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono-label text-[11px] font-semibold uppercase tracking-[0.06em] ${
                        isCurrent ? "bg-[#EBF5FF] text-[#0066CC]" : "bg-[#F4F6F9] text-neutral-600"
                    }`}
                >
                    <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${
                            isCurrent ? "bg-[#0084FF]" : "bg-neutral-400"
                        }`}
                    />
                    {item.period}
                </span>
            </div>

            {item.overview ? (
                <p
                    className={`mt-4 max-w-3xl leading-relaxed text-[#374151] ${
                        compact ? "text-sm" : "text-sm md:text-base"
                    }`}
                >
                    {item.overview}
                </p>
            ) : null}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F2F5F9] pt-4">
                {item.techItems?.length ? (
                    <div className="flex flex-wrap items-center gap-2">
                        {item.techItems.map((tech) => (
                            <span
                                key={tech.id}
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#EAEFF5] bg-[#FAFBFD] px-3 py-1 text-xs font-medium text-[#222222]"
                            >
                                <TechLogo id={tech.id} className="h-3.5 w-3.5" />
                                <span>{tech.name}</span>
                            </span>
                        ))}
                    </div>
                ) : null}

                <button
                    type="button"
                    onClick={() => setExpanded((v) => !v)}
                    aria-expanded={expanded}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F9FF] px-3.5 py-1.5 text-xs font-semibold text-[#0066CC] transition-colors hover:bg-[#EBF5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                >
                    <span>{expanded ? "Hide details" : "Details"}</span>
                    <ChevronDown
                        size={14}
                        className={`transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
                        aria-hidden="true"
                    />
                </button>
            </div>

            <AnimatePresence initial={false}>
                {expanded && (
                    <motion.div
                        initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
                        transition={{ duration: 0.22, ease: EASE }}
                        className="overflow-hidden"
                    >
                        <div className="mt-4 space-y-3 border-t border-[#F0F2F5] pt-4">
                            {item.bullets?.length ? (
                                <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[#444444] md:text-sm">
                                    {item.bullets.map((b, i) => (
                                        <li key={i}>{b}</li>
                                    ))}
                                </ul>
                            ) : null}

                            {item.outcomes?.length ? (
                                <div className="flex flex-wrap gap-2">
                                    {item.outcomes.map((o, i) => (
                                        <span
                                            key={i}
                                            className="inline-flex items-center gap-1.5 rounded-full bg-[#F8FBFF] px-3 py-1 text-xs font-medium text-[#111111]"
                                        >
                                            <CheckCircle2
                                                size={13}
                                                className="text-[#0084FF]"
                                                aria-hidden="true"
                                            />
                                            {o}
                                        </span>
                                    ))}
                                </div>
                            ) : null}

                            {item.evidence?.some((e) => Boolean(e?.url)) ? (
                                <EvidenceLinks items={item.evidence} />
                            ) : null}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </article>
    );
}

export default function Experience() {
    const prefersReducedMotion = useReducedMotion();
    const sectionRef = useRef(null);
    const pinContainerRef = useRef(null);
    const trackRef = useRef(null);
    const progressLineRef = useRef(null);
    const activeIndexRef = useRef(0);
    const scrollTriggerRef = useRef(null);
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        if (prefersReducedMotion) return undefined;

        const mm = gsap.matchMedia();

        mm.add("(min-width: 768px)", () => {
            const pinEl = pinContainerRef.current;
            const trackEl = trackRef.current;
            if (!pinEl || !trackEl) return;

            const getDistance = () => Math.max(0, trackEl.scrollWidth - pinEl.clientWidth);

            const tween = gsap.to(trackEl, {
                x: () => -getDistance(),
                ease: "none",
                scrollTrigger: {
                    trigger: pinEl,
                    start: "top top",
                    end: () => `+=${getDistance()}`,
                    pin: true,
                    scrub: 0.75,
                    invalidateOnRefresh: true,
                    anticipatePin: 1,
                    onUpdate: (self) => {
                        if (progressLineRef.current) {
                            progressLineRef.current.style.transform = `scaleX(${self.progress})`;
                        }
                        const nextIdx = Math.min(
                            EXPERIENCE.length - 1,
                            Math.max(0, Math.round(self.progress * (EXPERIENCE.length - 1)))
                        );
                        if (nextIdx !== activeIndexRef.current) {
                            activeIndexRef.current = nextIdx;
                            setActiveIndex(nextIdx);
                        }
                    },
                },
            });

            scrollTriggerRef.current = tween.scrollTrigger;

            return () => {
                scrollTriggerRef.current = null;
            };
        });

        return () => {
            mm.revert();
        };
    }, [prefersReducedMotion]);

    const jumpToExperience = (idx) => {
        const st = scrollTriggerRef.current;
        if (!st || EXPERIENCE.length <= 1) return;
        const progress = idx / (EXPERIENCE.length - 1);
        const targetScroll = st.start + (st.end - st.start) * progress;
        window.scrollTo({ top: targetScroll, behavior: "smooth" });
    };

    return (
        <section
            id="experience"
            ref={sectionRef}
            data-testid="experience"
            className="relative scroll-mt-24 overflow-x-clip bg-white"
        >
            <Separator />

            {/* Desktop & Tablet: GSAP ScrollTrigger Pinned Horizontal Timeline */}
            {!prefersReducedMotion && (
                <div
                    ref={pinContainerRef}
                    className="hidden min-h-screen flex-col justify-center overflow-hidden pt-20 pb-10 md:flex"
                >
                    {/* Section Header */}
                    <div className="mx-auto w-full max-w-[1160px] px-8 text-center">
                        <SectionLabel number="03">Experience</SectionLabel>
                        <h2 className="mt-3 font-display text-[clamp(30px,3.6vw,48px)] font-semibold leading-[1.12] tracking-[-0.035em] text-[#111111]">
                            <InViewBlurLetters text="the journey so far" />
                        </h2>
                        <p className="mx-auto mt-2 max-w-xl text-sm text-[#666666] md:text-base">
                            {EXPERIENCE_INTRO}
                        </p>
                    </div>

                    {/* Horizontal Milestone Indicator & Animated Progress Line */}
                    <div className="mx-auto mt-7 w-full max-w-[1040px] px-8">
                        <div className="mb-3 flex items-center justify-between">
                            <span className="font-mono-label text-[11px] font-semibold uppercase tracking-[0.1em] text-neutral-500">
                                Career Timeline
                            </span>
                            <span
                                className="font-mono-label text-xs font-semibold tracking-[0.08em] text-[#0084FF]"
                                aria-live="polite"
                            >
                                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                                {String(EXPERIENCE.length).padStart(2, "0")}
                            </span>
                        </div>

                        <div className="relative flex items-center justify-between">
                            {/* Base track */}
                            <div
                                aria-hidden="true"
                                className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-[#E5EAF2]"
                            >
                                <div
                                    ref={progressLineRef}
                                    style={{ transform: "scaleX(0)" }}
                                    className="h-full origin-left bg-[#0084FF] will-change-transform"
                                />
                            </div>

                            {EXPERIENCE.map((item, idx) => {
                                const isActive = idx === activeIndex;
                                const isPassed = idx < activeIndex;
                                return (
                                    <button
                                        key={item.role}
                                        type="button"
                                        onClick={() => jumpToExperience(idx)}
                                        aria-label={`Jump to Experience ${idx + 1}: ${item.role}`}
                                        aria-current={isActive ? "step" : undefined}
                                        className="group relative z-10 flex items-center gap-2 rounded-full bg-white px-2.5 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                                    >
                                        <span
                                            className={`grid h-5 w-5 place-items-center rounded-full border-2 border-white transition-all duration-300 ${
                                                isActive
                                                    ? "bg-[#0084FF] ring-4 ring-[#0084FF]/20"
                                                    : isPassed
                                                    ? "bg-[#60A5FA]"
                                                    : "bg-[#CBD5E1]"
                                            }`}
                                        >
                                            <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                        </span>
                                        <span
                                            className={`font-mono-label text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors ${
                                                isActive
                                                    ? "text-[#0084FF]"
                                                    : "text-neutral-500 group-hover:text-[#111111]"
                                            }`}
                                        >
                                            Exp {String(idx + 1).padStart(2, "0")}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Horizontal Track: ONE Experience visible at a time (~86-88vw card width) */}
                    <div className="mt-6 w-full overflow-hidden">
                        <div
                            ref={trackRef}
                            className="flex w-max items-stretch will-change-transform"
                        >
                            {EXPERIENCE.map((item, idx) => (
                                <div
                                    key={item.role}
                                    data-testid={`experience-row-${idx + 1}`}
                                    className="flex w-screen shrink-0 justify-center px-[6vw]"
                                >
                                    <div className="w-full max-w-[1040px]">
                                        <ExperienceCard item={item} index={idx} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Mobile (and Reduced Motion fallback): Clean Vertical Timeline */}
            <div className={prefersReducedMotion ? "block" : "md:hidden"}>
                <div className="mx-auto max-w-[1160px] px-6 pt-14 text-center md:px-12 md:pt-20">
                    <SectionLabel number="03">Experience</SectionLabel>
                    <h2 className="mt-4 font-display text-[clamp(30px,4vw,48px)] font-semibold leading-[1.12] tracking-[-0.035em] text-[#111111]">
                        <InViewBlurLetters text="the journey so far" />
                    </h2>
                    <p className="mx-auto mt-3 max-w-xl text-base text-[#666666]">
                        {EXPERIENCE_INTRO}
                    </p>
                </div>

                <div className="relative mx-auto mt-10 max-w-3xl px-6 pb-16">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-16 left-[35px] top-4 w-[2px] bg-gradient-to-b from-[#0084FF]/60 via-[#0084FF]/30 to-[#0084FF]/10"
                    />
                    <div className="space-y-6">
                        {EXPERIENCE.map((item, idx) => {
                            const isCurrent = item.period.toLowerCase().includes("present");
                            return (
                                <div
                                    key={item.role}
                                    className="relative pl-9"
                                    data-testid={`experience-mobile-row-${idx + 1}`}
                                >
                                    <span
                                        aria-hidden="true"
                                        className={`absolute left-0 top-6 z-10 grid h-5 w-5 place-items-center rounded-full border-2 border-[#FAFBFD] shadow-sm ${
                                            isCurrent
                                                ? "bg-[#0084FF] ring-4 ring-[#0084FF]/15"
                                                : "bg-[#60A5FA]"
                                        }`}
                                    >
                                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                    </span>
                                    <ExperienceCard item={item} index={idx} compact />
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
