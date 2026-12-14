import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Counter, EASE, ScrollScrubText, SectionLabel, Separator } from "./anim.jsx";
import { IMAGES, PROFILE, STATEMENT, STATEMENT_ACCENT, STATS } from "../data/content.js";

const FOCUS_PILLARS = [
    {
        title: "Backend Engineering",
        tech: "Next.js · PostgreSQL · Supabase · REST APIs",
        projectLabel: "Flyout Tours",
        to: "/projects/flyout-tours",
    },
    {
        title: "Cloud & Infrastructure",
        tech: "AWS Lambda · API Gateway · Step Functions",
        projectLabel: "Aegis Risk",
        to: "/projects/aegis-risk",
    },
    {
        title: "AI Engineering",
        tech: "TypeScript · Node.js · Python · TreeSHAP",
        projectLabel: "Agent Ascend",
        to: "/projects/agent-ascend",
    },
];

const METRIC_LINKS = {
    "stat-users": "/projects/flyout-tours",
    "stat-gateways": "/projects/flyout-tours",
};

export default function AboutMe() {
    const prefersReducedMotion = useReducedMotion();

    return (
        <section
            id="about"
            data-testid="about-me"
            className="font-inter relative scroll-mt-24 overflow-hidden bg-[#FAFBFD]"
        >
            <Separator bgClass="bg-[#FAFBFD]" />

            <div className="relative z-10 mx-auto max-w-[1160px] px-6 pb-14 pt-12 md:px-10 md:pb-20 md:pt-16">
                {/* Section label + refined opening statement */}
                <SectionLabel number="02">About Me</SectionLabel>

                <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.6, ease: EASE }}
                    className="mt-4"
                >
                    <ScrollScrubText
                        text={STATEMENT}
                        accentWord={STATEMENT_ACCENT}
                        className="font-inter max-w-5xl text-[clamp(28px,3.6vw,48px)] font-bold leading-[1.15] tracking-[-0.03em] text-[#111827]"
                    />
                </motion.div>

                {/* Two-column portrait + editorial profile */}
                <div className="mt-10 grid items-start gap-8 md:mt-12 md:grid-cols-[270px_1fr] md:gap-12">
                    {/* Left: Portrait */}
                    <motion.div
                        initial={prefersReducedMotion ? false : { opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.65, ease: EASE }}
                        className="mx-auto w-full max-w-[270px] md:mx-0"
                        data-testid="about-polaroid"
                    >
                        <div className="aspect-[4/5] overflow-hidden rounded-[20px] border border-black/5 bg-[#0E1626] shadow-[0_12px_32px_rgba(15,23,42,0.08)]">
                            <img
                                src={IMAGES.about}
                                alt={`${PROFILE.firstName} ${PROFILE.lastName}`}
                                loading="lazy"
                                className="h-full w-full object-cover object-[50%_18%]"
                            />
                        </div>
                    </motion.div>

                    {/* Right: Heading, intro, philosophy, and compact 3-column engineering focus */}
                    <motion.div
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.6, ease: EASE, delay: 0.05 }}
                        data-testid="about-text"
                        className="min-w-0"
                    >

                        <p className="max-w-2xl text-[17px] font-normal leading-[1.7] text-[#374151] sm:text-[18px] lg:text-[19px]">
                            I&apos;m Gufran Ahmed, a 3rd year Computer Science and Engineering undergraduate at Vardhaman College of Engineering, Hyderabad. I focus on backend engineering, cloud-native systems, payment integrations, and practical AI applications built for real-world reliability.
                        </p>

                        <p className="mt-4 max-w-2xl border-l-2 border-[#0084FF]/60 pl-3.5 text-[15px] font-normal italic leading-[1.65] text-[#374151] md:text-[16px]">
                            &ldquo;I believe good engineering is not just about writing code — it&apos;s about building systems people can depend on.&rdquo;
                        </p>

                        {/* Compact horizontal engineering focus */}
                        <div className="mt-7 grid gap-5 border-t border-[#EAEAEA] pt-5 sm:grid-cols-3 sm:gap-6">
                            {FOCUS_PILLARS.map((pillar) => (
                                <div key={pillar.title} className="min-w-0">
                                    <h5 className="font-inter text-[16px] font-semibold leading-[1.35] text-[#111827] md:text-[17px]">
                                        {pillar.title}
                                    </h5>
                                    <p className="mt-1 text-[14px] font-normal leading-[1.55] text-[#606B7A] md:text-[14.5px]">
                                        {pillar.tech}
                                    </p>
                                    <Link
                                        to={pillar.to}
                                        className="mt-1.5 inline-flex items-center gap-1 text-[13.5px] font-semibold text-[#0066CC] transition-colors hover:text-[#004C99]"
                                    >
                                        <span>{pillar.projectLabel}</span>
                                        <ArrowUpRight size={13} />
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* Bottom: Clickable measurable evidence + signature */}
                <div
                    className="mt-10 grid items-end gap-8 border-t border-[#EAEAEA] pt-8 md:mt-12 md:grid-cols-[1fr_1fr_auto] md:gap-10"
                    data-testid="stats"
                >
                    {STATS.map((s) => {
                        const targetUrl = METRIC_LINKS[s.testid] || "/projects/flyout-tours";
                        return (
                            <Link
                                key={s.title}
                                to={targetUrl}
                                data-testid={s.testid}
                                className="group block rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                            >
                                <div className="flex items-baseline gap-2.5">
                                    <Counter
                                        value={s.value}
                                        suffix={s.suffix}
                                        testid={`${s.testid}-counter`}
                                        className="font-inter text-4xl font-bold leading-none tracking-[-0.03em] text-[#0084FF] md:text-[46px]"
                                    />
                                    <span className="font-inter text-base font-semibold tracking-[-0.01em] text-[#111827] transition-colors group-hover:text-[#0084FF] md:text-[17px]">
                                        {s.title}
                                    </span>
                                    <ArrowUpRight
                                        size={14}
                                        className="text-[#606B7A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0084FF]"
                                    />
                                </div>
                                <p className="mt-1.5 text-[14px] font-normal leading-[1.6] text-[#606B7A] md:text-[15px]">
                                    {s.desc}
                                </p>
                            </Link>
                        );
                    })}

                    <div className="md:text-right">
                        <p className="font-inter text-2xl font-semibold italic tracking-[-0.02em] text-[#111827]">
                            {PROFILE.firstName}.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
