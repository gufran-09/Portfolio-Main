import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ExternalLink, Github, Lock } from "lucide-react";
import { EASE, InViewBlurLetters, ScrollBackdropWord, SectionLabel, Separator } from "./anim.jsx";
import { PROJECTS } from "../data/content.js";

function StickyProjectCard({ p, index, total, containerProgress }) {
    const prefersReducedMotion = useReducedMotion();
    const cardRef = useRef(null);

    const { scrollYProgress: cardEnterProgress } = useScroll({
        target: cardRef,
        offset: ["start end", "start 0.25"],
    });

    const startRange = index / total;
    const endScale = 1 - (total - index) * 0.064;
    const scale = useTransform(containerProgress, [startRange, 1], [1, endScale]);
    const shiftY = useTransform(
        containerProgress,
        [startRange, 1],
        [0, -(total - 1 - index) * 26]
    );

    const tiltX = useTransform(cardEnterProgress, [0, 1], [index === 0 ? 0 : 8, 0]);
    const stickyTop = index * 50;

    return (
        <div
            ref={cardRef}
            className="sticky pb-[14vh] last:pb-0"
            style={{
                top: `${stickyTop}px`,
                zIndex: index + 1,
            }}
        >
            <motion.article
                style={
                    prefersReducedMotion
                        ? undefined
                        : {
                              scale,
                              y: shiftY,
                              boxShadow:
                                  index > 0
                                      ? "0 -4px 24px -4px rgba(78, 110, 128, 0.28)"
                                      : "none",
                          }
                }
                className="relative flex min-h-[640px] w-full origin-top items-center overflow-hidden rounded-[24px] bg-[#1C84F2] md:h-[92vh] md:min-h-[680px]"
                data-testid={`project-card-${p.num}`}
            >
                {/* Clean sky & wispy clouds background */}
                <img
                    src="/assets/images/project-sky-bg.jpg"
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />

                {/* Right-side project visual bleeding off bottom/right edges */}
                <div className="pointer-events-none absolute inset-x-4 bottom-0 top-[52%] z-[1] overflow-hidden rounded-t-[24px] border border-white/25 bg-black/15 shadow-2xl md:inset-x-auto md:bottom-0 md:right-0 md:top-12 md:w-[54%] md:rounded-none md:rounded-tl-[28px]">
                    <img
                        src={p.image}
                        alt={p.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#1A84EE]/45 via-transparent to-transparent md:w-1/3" />
                </div>

                {/* Left frosted-glass Service Content Card */}
                <div className="relative z-10 w-full px-4 py-8 md:px-[72px] md:py-10">
                    <motion.div
                        style={
                            prefersReducedMotion
                                ? undefined
                                : {
                                      rotateX: tiltX,
                                      transformPerspective: 1200,
                                  }
                        }
                        className="flex w-full max-w-[740px] flex-col gap-6 rounded-[32px] border border-white/25 bg-white/[0.06] p-7 text-white backdrop-blur-[28px] md:gap-8 md:p-12"
                    >
                        {/* Header row: 42x42 circular badge + year */}
                        <div className="flex items-center justify-between">
                            <span className="grid h-[42px] w-[42px] place-items-center rounded-full bg-white/10 font-display text-base font-normal text-white backdrop-blur-[35px]">
                                {p.num}
                            </span>
                            <span className="text-base font-normal text-white/55">{p.year}</span>
                        </div>

                        {/* Title + thin bottom divider */}
                        <div className="border-b border-white/[0.14] pb-5">
                            <h3 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.04em] text-white md:text-[46px] md:leading-[50px]">
                                {p.title}
                            </h3>
                        </div>

                        {/* Pill tags */}
                        <div className="flex flex-wrap gap-2">
                            {p.tags.map((t) => (
                                <span
                                    key={t}
                                    className="rounded-full border border-white/[0.14] bg-white/[0.06] px-3 py-2 text-xs font-medium text-white/90"
                                >
                                    {t}
                                </span>
                            ))}
                        </div>

                        {/* Concise description */}
                        <p className="max-w-xl text-base leading-[1.45] text-white/90 md:text-[18px] md:leading-[25.2px]">
                            {p.desc}
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            {p.comingSoon ? (
                                <span className="inline-flex items-center gap-3 rounded-full bg-black/[0.08] py-[7px] pl-[7px] pr-6 text-[16px] font-medium text-white backdrop-blur-md">
                                    <span className="grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white">
                                        <Lock size={16} />
                                    </span>
                                    Coming Soon
                                </span>
                            ) : (
                                <Link
                                    to={`/projects/${p.slug}`}
                                    data-testid={`project-link-${p.num}`}
                                    className="group inline-flex items-center gap-3 rounded-full bg-white py-[7px] pl-[7px] pr-6 text-[16px] font-medium text-[#090909] shadow-lg transition-transform duration-300 hover:-translate-y-0.5"
                                >
                                    <span className="grid h-10 w-10 place-items-center rounded-full bg-[#111111] text-white transition-transform duration-300 group-hover:scale-105">
                                        <ArrowRight size={16} />
                                    </span>
                                    {p.cta || "View Case Study"}
                                </Link>
                            )}

                            {p.link ? (
                                <a
                                    href={p.link}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label={`${p.name} GitHub repository`}
                                    className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-3 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20"
                                >
                                    <Github size={15} /> GitHub
                                </a>
                            ) : null}

                            {p.liveLink ? (
                                <a
                                    href={p.liveLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20"
                                >
                                    Live Demo <ExternalLink size={15} />
                                </a>
                            ) : null}
                        </div>
                    </motion.div>
                </div>
            </motion.article>
        </div>
    );
}

export default function Projects() {
    const sectionRef = useRef(null);
    const stackRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: stackRef,
        offset: ["start start", "end end"],
    });

    return (
        <section
            ref={sectionRef}
            id="work"
            data-testid="selected-work"
            className="relative scroll-mt-24 overflow-x-clip bg-white"
        >
            <Separator />
            <ScrollBackdropWord
                word="PROJECTS"
                targetRef={sectionRef}
                className="top-10"
                sizeClass="text-[72px] sm:text-[130px] md:text-[190px] lg:text-[260px] xl:text-[320px]"
            />
            <div className="relative z-10 mx-auto max-w-[1320px] px-6 pb-10 pt-14 text-center md:px-12 md:pt-20">
                <SectionLabel>Selected Work</SectionLabel>
                <h4 className="mt-5 font-display text-[clamp(30px,4vw,52px)] font-semibold leading-[1.12] tracking-[-0.035em] text-[#111111]">
                    <InViewBlurLetters text="check out some of my work" />
                </h4>
                <motion.p
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}
                    className="mx-auto mt-3 max-w-xl text-base text-[#666666] md:text-lg"
                >
                    A few products I&apos;ve helped shape, and the thinking behind them.
                </motion.p>
            </div>

            <div ref={stackRef} className="mx-auto max-w-[1520px] px-2 pb-16 md:px-4 md:pb-24">
                {PROJECTS.map((p, i) => (
                    <StickyProjectCard
                        key={p.num}
                        p={p}
                        index={i}
                        total={PROJECTS.length}
                        containerProgress={scrollYProgress}
                    />
                ))}
            </div>
        </section>
    );
}
