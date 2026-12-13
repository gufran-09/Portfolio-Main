import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Cloud, MapPin, Plane, UtensilsCrossed } from "lucide-react";
import { InViewBlurLetters, ScrollBackdropWord, SectionLabel, Separator } from "./anim.jsx";
import { EXPERIENCE, EXPERIENCE_INTRO } from "../data/content.js";

const ICONS = {
    plane: Plane,
    utensils: UtensilsCrossed,
    cloud: Cloud,
};

function TimelineCard({ e, index }) {
    const Icon = ICONS[e.icon] || Cloud;
    const isCurrent = e.period.toLowerCase().includes("present");
    const tilt = index % 2 === 0 ? "-rotate-[1deg]" : "rotate-[1deg]";

    return (
        <div
            className="flex w-[320px] shrink-0 flex-col items-center md:w-[375px]"
            data-testid={`experience-row-${index + 1}`}
        >
            <div
                className={`mb-2 inline-flex items-center rounded-full border px-3.5 py-1 font-mono-label text-[11px] font-semibold uppercase tracking-[0.06em] ${
                    isCurrent
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-sky-200 bg-sky-50 text-[#0084FF]"
                }`}
            >
                {e.period}
            </div>

            <div className="flex flex-col items-center">
                <div className="h-4 w-px bg-[#D8D8D8]" />
                <div
                    className={`h-2.5 w-2.5 rounded-full border-2 border-white shadow-sm ${
                        isCurrent ? "bg-emerald-500" : "bg-[#0084FF]"
                    }`}
                />
                <div className="h-4 w-px bg-[#D8D8D8]" />
            </div>

            <div
                className={`w-full rounded-2xl border border-black/10 bg-white p-6 shadow-[0_16px_40px_rgba(0,0,0,0.07)] transition-transform duration-300 hover:rotate-0 ${tilt}`}
            >
                <div className="flex items-start gap-3.5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-dashed border-[#0084FF]/30 bg-[#F4F9FF] text-[#0084FF]">
                        <Icon size={19} />
                    </span>
                    <div className="min-w-0">
                        <h3 className="font-display text-lg font-semibold leading-snug tracking-[-0.02em] text-[#111111]">
                            {e.role}
                        </h3>
                        <p className="text-sm font-medium text-[#555555]">{e.org}</p>
                        {e.loc ? (
                            <p className="mt-1 flex items-center gap-1 text-xs text-neutral-400">
                                <MapPin size={11} /> {e.loc}
                            </p>
                        ) : null}
                    </div>
                </div>

                <ul className="mt-4 list-disc space-y-2 pl-4 text-sm leading-relaxed text-[#444444]">
                    {e.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                    ))}
                </ul>

                {e.stack ? (
                    <p className="mt-4 border-t border-[#F0F0F0] pt-3 font-mono-label text-[11px] uppercase tracking-[0.06em] text-neutral-400">
                        {e.stack}
                    </p>
                ) : null}
            </div>
        </div>
    );
}

export default function Experience() {
    const sectionRef = useRef(null);
    const trackRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: trackRef,
        offset: ["start start", "end end"],
    });
    const x = useTransform(scrollYProgress, [0, 1], ["2%", "-46%"]);

    return (
        <section
            ref={sectionRef}
            id="experience"
            data-testid="experience"
            className="relative scroll-mt-24 overflow-x-clip bg-white"
        >
            <Separator />
            <ScrollBackdropWord
                word="EXPERIENCE"
                targetRef={sectionRef}
                className="top-10"
                sizeClass="text-[64px] sm:text-[116px] md:text-[170px] lg:text-[230px] xl:text-[280px]"
            />
            <div className="relative z-10 mx-auto max-w-[1320px] px-6 pt-14 text-center md:px-12 md:pt-20">
                <SectionLabel>Experience</SectionLabel>
                <h4 className="mt-5 font-display text-[clamp(30px,4vw,52px)] font-semibold leading-[1.12] tracking-[-0.035em] text-[#111111]">
                    <InViewBlurLetters text="the journey so far" />
                </h4>
                <p className="mx-auto mt-3 max-w-xl text-base text-[#666666] md:text-lg">
                    {EXPERIENCE_INTRO}
                </p>
            </div>

            <div ref={trackRef} className="relative hidden md:block md:h-[185vh]">
                <div className="sticky top-24 flex h-[74vh] flex-col justify-center overflow-hidden">
                    <div className="pointer-events-none absolute inset-x-0 top-[20%] h-px bg-[#EAEAEA]" />
                    <motion.div style={{ x }} className="flex gap-8 px-12 will-change-transform">
                        {EXPERIENCE.map((e, i) => (
                            <TimelineCard key={e.role} e={e} index={i} />
                        ))}
                    </motion.div>
                </div>
            </div>

            <div className="mt-10 flex flex-col items-center gap-8 px-6 pb-16 md:hidden">
                {EXPERIENCE.map((e, i) => (
                    <TimelineCard key={e.role} e={e} index={i} />
                ))}
            </div>
        </section>
    );
}
