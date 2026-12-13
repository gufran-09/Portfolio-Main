import { motion } from "framer-motion";
import { Award, Cloud, Code2 } from "lucide-react";
import { EASE, InViewBlurLetters, SectionLabel, Separator } from "./anim.jsx";
import { BEYOND_THE_CODE } from "../data/content.js";

const ICONS = [Cloud, Award, Code2];

export default function BeyondTheCode() {
    return (
        <section id="beyond" data-testid="beyond-the-code" className="scroll-mt-24 bg-white pb-16 md:pb-24">
            <Separator />
            <div className="mx-auto max-w-[1320px] px-6 pt-14 md:px-12 md:pt-20">
                <div className="text-center">
                    <SectionLabel>Beyond the Code</SectionLabel>
                    <h4 className="mt-5 font-display text-[clamp(30px,4vw,52px)] font-semibold leading-[1.12] tracking-[-0.035em] text-[#111111]">
                        <InViewBlurLetters text="community, hackathons & growth" />
                    </h4>
                    <p className="mx-auto mt-3 max-w-xl text-base text-[#666666] md:text-lg">
                        How I learn, collaborate, and contribute outside day-to-day product engineering.
                    </p>
                </div>

                <div className="mt-12 grid gap-6 md:grid-cols-3">
                    {BEYOND_THE_CODE.map((item, idx) => {
                        const Icon = ICONS[idx % ICONS.length];
                        return (
                            <motion.article
                                key={item.title}
                                initial={{ opacity: 0, y: 24 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.25 }}
                                transition={{ duration: 0.65, ease: EASE, delay: idx * 0.06 }}
                                className="flex flex-col justify-between rounded-2xl border border-black/10 bg-[#FCFBF8] p-6 shadow-[0_12px_32px_rgba(0,0,0,0.04)]"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="font-mono-label text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0084FF]">
                                            {item.tag}
                                        </span>
                                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#EBF5FF] text-[#0084FF]">
                                            <Icon size={17} />
                                        </span>
                                    </div>
                                    <h5 className="mt-4 font-display text-xl font-semibold tracking-[-0.02em] text-[#111111]">
                                        {item.title}
                                    </h5>
                                    <p className="mt-3 text-sm leading-relaxed text-[#444444] md:text-[15px]">
                                        {item.desc}
                                    </p>
                                </div>
                                <p className="mt-5 border-t border-black/5 pt-3 font-mono-label text-[11px] uppercase tracking-[0.06em] text-neutral-400">
                                    {item.meta}
                                </p>
                            </motion.article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
