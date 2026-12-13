import { motion, useReducedMotion } from "framer-motion";
import { EASE, InViewBlurLetters, SectionLabel, Separator } from "./anim.jsx";
import { TECH_STACK_CATEGORIES } from "../data/techStack.js";
import TechLogo from "./TechLogo.jsx";

export default function Skills() {
    const prefersReducedMotion = useReducedMotion();

    return (
        <section id="skills" data-testid="skills" className="scroll-mt-24 bg-white">
            <Separator />
            <div className="mx-auto max-w-[1320px] px-6 pb-16 pt-14 md:px-12 md:pb-24 md:pt-20">
                <div className="grid gap-8 md:grid-cols-[220px_1fr] md:gap-12">
                    <div className="pt-2">
                        <SectionLabel>Technical Focus</SectionLabel>
                    </div>

                    <div>
                        <div className="max-w-2xl">
                            <h2 className="font-display text-[clamp(28px,3.6vw,46px)] font-semibold leading-[1.12] tracking-[-0.03em] text-[#111111]">
                                <InViewBlurLetters text="Tools & Active Stack" />
                            </h2>
                            <p className="mt-3 text-base leading-relaxed text-[#666666] md:text-lg">
                                Technologies I use to design, build, and engineer software systems.
                            </p>
                            <p className="mt-3 border-l-2 border-[#0084FF] pl-3.5 text-sm font-medium text-[#333333]">
                                Primary focus across backend engineering, Java &amp; Spring Boot,
                                TypeScript/React web platforms, and AWS cloud infrastructure.
                            </p>
                        </div>

                        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-6">
                            {TECH_STACK_CATEGORIES.map((group, idx) => (
                                <motion.article
                                    key={group.id}
                                    initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.2 }}
                                    transition={
                                        prefersReducedMotion
                                            ? { duration: 0 }
                                            : { duration: 0.55, ease: EASE, delay: idx * 0.05 }
                                    }
                                    className={`rounded-2xl border p-6 transition-colors duration-300 ${
                                        group.featured
                                            ? "border-[#DCEEFF] bg-[#F8FBFF] shadow-[0_12px_32px_rgba(0,132,255,0.05)]"
                                            : "border-[#EAEAEA] bg-white shadow-[0_10px_28px_rgba(0,0,0,0.03)]"
                                    } ${group.spanClass}`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-[#111111]">
                                                {group.title}
                                            </h3>
                                            <p className="mt-1 text-xs leading-relaxed text-[#666666]">
                                                {group.subtitle}
                                            </p>
                                        </div>
                                        <span className="font-mono-label shrink-0 text-[11px] font-semibold text-[#0084FF]">
                                            {String(group.items.length).padStart(2, "0")}
                                        </span>
                                    </div>

                                    <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-2 xl:grid-cols-3">
                                        {group.items.map((item) => (
                                            <div
                                                key={item.id}
                                                className="group flex items-center gap-2.5 rounded-xl border border-[#EAEAEA] bg-white px-3 py-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0084FF]/40 hover:bg-[#F4F9FF] hover:shadow-[0_6px_18px_rgba(0,132,255,0.08)]"
                                            >
                                                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#FAFAFA] transition-transform duration-200 group-hover:scale-110 group-hover:bg-white">
                                                    <TechLogo id={item.id} className="h-4.5 w-4.5" />
                                                </span>
                                                <span className="truncate text-sm font-medium text-[#111111]">
                                                    {item.name}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </motion.article>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
