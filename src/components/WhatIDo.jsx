import { Counter, ScrollScrubText, SectionLabel, Separator } from "./anim.jsx";
import { STATS, STATEMENT, STATEMENT_ACCENT } from "../data/content.js";

export default function WhatIDo() {
    return (
        <section id="intro" data-testid="what-i-do" className="scroll-mt-24 bg-white">
            <Separator />
            <div className="mx-auto max-w-[1320px] px-6 pb-16 pt-14 md:px-12 md:pb-22 md:pt-20">
                <div className="grid gap-8 md:grid-cols-[220px_1fr] md:gap-12">
                    <div className="pt-2">
                        <SectionLabel>What I Do</SectionLabel>
                    </div>

                    <div>
                        <ScrollScrubText
                            text={STATEMENT}
                            accentWord={STATEMENT_ACCENT}
                            className="max-w-4xl font-display text-[clamp(26px,3.2vw,42px)] font-semibold leading-[1.18] tracking-[-0.025em] text-[#111111]"
                        />

                        <div
                            className="mt-16 grid gap-12 md:mt-24 md:grid-cols-2 md:gap-16"
                            data-testid="stats"
                        >
                            {STATS.map((s) => (
                                <div key={s.title} data-testid={s.testid}>
                                    <Counter
                                        value={s.value}
                                        suffix={s.suffix}
                                        testid={`${s.testid}-counter`}
                                        className="block font-display text-6xl font-semibold leading-[1.1] tracking-[-0.03em] text-[#0084FF] md:text-[64px]"
                                    />
                                    <div className="mt-5 h-px bg-[#EAEAEA]" />
                                    <p className="mt-5 font-display text-xl font-semibold tracking-[-0.02em] text-[#111111] md:text-2xl">
                                        {s.title}
                                    </p>
                                    <p className="mt-1.5 text-base text-[#666666] md:text-lg md:leading-[26px]">
                                        {s.desc}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
