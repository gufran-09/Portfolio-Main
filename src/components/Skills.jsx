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
                        <SectionLabel number="07">Technical Focus</SectionLabel>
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
                                    className={`rounded-[20px] p-6 transition-colors duration-300 ${
                                        group.featured
                                            ? "bg-[#F8FBFF] shadow-[0_10px_30px_rgba(0,132,255,0.05)]"
                                            : "bg-[#FAFBFD] shadow-[0_8px_24px_rgba(15,23,42,0.04)]"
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

                                    <div
                                        className={`mt-5 grid gap-2.5 ${
                                            group.featured
                                                ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
                                                : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
                                        }`}
                                    >
                                        {group.items.map((item) => (
                                            <div
                                                key={item.id}
                                                className="group flex min-h-[54px] min-w-0 items-center gap-2.5 overflow-hidden rounded-xl border border-[#EAEFF5] bg-white px-3 py-2.5 shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#60A5FA]/70 hover:shadow-[0_10px_24px_rgba(0,132,255,0.10)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                                            >
                                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#F8FAFC] p-1 transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                                                    <TechLogo id={item.id} className="h-7 w-7" />
                                                </span>
                                                <span className="min-w-0 flex-1 break-words text-[13.5px] font-semibold leading-snug text-[#111827]">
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
