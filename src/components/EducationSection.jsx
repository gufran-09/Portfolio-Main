import { useRef } from "react";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { EASE, InViewBlurLetters, ScrollBackdropWord, SectionLabel, Separator } from "./anim.jsx";
import { EDUCATION } from "../data/content.js";

function EducationCard({ item, index }) {
    return (
        <motion.article
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: EASE, delay: index * 0.08 }}
            data-testid={`education-card-${item.id}`}
            className={`flex h-full flex-col justify-between rounded-2xl border p-6 transition-all duration-300 md:hover:-translate-y-1 ${
                item.primary
                    ? "border-[#0084FF]/30 bg-[#F8FBFF] shadow-[0_18px_46px_rgba(0,132,255,0.08)]"
                    : "border-black/10 bg-white shadow-[0_12px_32px_rgba(0,0,0,0.05)]"
            }`}
        >
            <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                        className={`inline-flex items-center rounded-lg border px-2.5 py-1 font-mono-label text-[11px] font-semibold tracking-[0.08em] ${
                            item.primary
                                ? "border-[#0084FF]/30 bg-[#EBF5FF] text-[#0084FF]"
                                : "border-black/10 bg-[#FAFAFA] text-neutral-600"
                        }`}
                    >
                        {item.monogram}
                    </span>

                    {item.status ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0084FF]/25 bg-[#EBF5FF] px-3 py-1 font-mono-label text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0084FF]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#0084FF]" />
                            {item.status}
                        </span>
                    ) : null}

                    {item.score ? (
                        <span className="inline-flex items-center rounded-full border border-[#0084FF]/20 bg-[#F4F9FF] px-3 py-1 font-mono-label text-[11px] font-semibold text-[#0066CC]">
                            {item.score} Academic Score
                        </span>
                    ) : null}
                </div>

                <h3 className="mt-5 font-display text-xl font-semibold leading-snug tracking-[-0.02em] text-[#111111]">
                    {item.institution}
                </h3>

                <p className="mt-1.5 text-sm font-semibold text-[#222222]">{item.degree}</p>

                {item.stream ? (
                    <p className="mt-0.5 text-sm font-medium text-[#0084FF]">{item.stream}</p>
                ) : null}

                {item.duration || item.location ? (
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-label text-[11px] uppercase tracking-[0.06em] text-neutral-500">
                        {item.duration ? <span>{item.duration}</span> : null}
                        {item.location ? (
                            <span className="inline-flex items-center gap-1">
                                <MapPin size={11} aria-hidden="true" />
                                {item.location}
                            </span>
                        ) : null}
                    </div>
                ) : null}

                <p className="mt-4 text-sm leading-relaxed text-[#444444]">
                    {item.description}
                </p>
            </div>
        </motion.article>
    );
}

export default function EducationSection() {
    const sectionRef = useRef(null);

    return (
        <section
            ref={sectionRef}
            id="education"
            aria-labelledby="education-heading"
            data-testid="education"
            className="relative scroll-mt-24 overflow-hidden bg-white"
        >
            <Separator />
            <ScrollBackdropWord
                word="EDUCATION"
                targetRef={sectionRef}
                className="top-12"
                sizeClass="text-[68px] sm:text-[120px] md:text-[180px] lg:text-[240px] xl:text-[300px]"
            />
            <div className="relative z-10 mx-auto max-w-[1320px] px-6 pb-16 pt-14 md:px-12 md:pb-24 md:pt-20">
                <div className="text-center">
                    <SectionLabel>EDUCATION</SectionLabel>
                    <h2
                        id="education-heading"
                        className="mt-5 font-display text-[clamp(30px,4vw,52px)] font-semibold leading-[1.12] tracking-[-0.035em] text-[#111111]"
                    >
                        <InViewBlurLetters text="The journey behind my learning." />
                    </h2>
                    <p className="mx-auto mt-3 max-w-2xl text-base text-[#666666] md:text-lg">
                        Every stage has shaped the way I think, learn, and approach problems — from
                        school fundamentals to engineering and software development.
                    </p>
                </div>

                {/* Desktop: Horizontal 3-stage timeline */}
                <div className="relative mt-14 hidden md:block">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-[8%] right-[8%] top-[11px] h-[2px] bg-gradient-to-r from-[#0084FF]/60 via-[#0084FF]/35 to-[#0084FF]/15"
                    />
                    <div className="grid grid-cols-[1.2fr_1fr_1fr] gap-6">
                        {EDUCATION.map((item, idx) => (
                            <div key={item.id} className="flex flex-col">
                                <div className="mb-6 flex flex-col items-center">
                                    <span
                                        className={`relative z-10 grid h-6 w-6 place-items-center rounded-full border-2 border-white shadow-sm ${
                                            item.primary
                                                ? "bg-[#0084FF] ring-4 ring-[#0084FF]/15"
                                                : "bg-[#66B5FF]"
                                        }`}
                                    >
                                        <span className="h-2 w-2 rounded-full bg-white" />
                                    </span>
                                </div>
                                <EducationCard item={item} index={idx} />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Mobile: Vertical timeline */}
                <div className="relative mt-10 pl-7 md:hidden">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-4 left-[11px] top-2 w-[2px] bg-gradient-to-b from-[#0084FF]/60 via-[#0084FF]/35 to-[#0084FF]/15"
                    />
                    <div className="flex flex-col gap-6">
                        {EDUCATION.map((item, idx) => (
                            <div key={item.id} className="relative">
                                <span
                                    aria-hidden="true"
                                    className={`absolute -left-[25px] top-6 z-10 grid h-5 w-5 place-items-center rounded-full border-2 border-white shadow-sm ${
                                        item.primary
                                            ? "bg-[#0084FF] ring-4 ring-[#0084FF]/15"
                                            : "bg-[#66B5FF]"
                                    }`}
                                >
                                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                </span>
                                <EducationCard item={item} index={idx} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
