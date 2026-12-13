import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { EASE, InViewBlurLetters, ScrollBackdropWord, SectionLabel, Separator } from "./anim.jsx";
import { ABOUT_GOAL, ABOUT_PARAGRAPHS, IMAGES, PROFILE } from "../data/content.js";

export default function AboutMe() {
    const sectionRef = useRef(null);
    const prefersReducedMotion = useReducedMotion();

    return (
        <section
            ref={sectionRef}
            id="about"
            data-testid="about-me"
            className="relative scroll-mt-24 overflow-hidden bg-white"
        >
            <Separator />
            <ScrollBackdropWord
                word="ABOUT"
                targetRef={sectionRef}
                sizeClass="text-[96px] sm:text-[170px] md:text-[240px] lg:text-[320px] xl:text-[380px]"
            />

            <div className="relative z-10 mx-auto max-w-[1320px] px-6 pb-16 pt-14 md:px-12 md:pb-24 md:pt-20">
                <div className="grid items-center gap-12 md:grid-cols-[minmax(0,360px)_1fr] md:gap-16">
                    <motion.div
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 40, rotate: -6 }}
                        whileInView={{ opacity: 1, y: 0, rotate: -2 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.9, ease: EASE }}
                        className="relative mx-auto w-full max-w-[340px]"
                        data-testid="about-polaroid"
                    >
                        <div className="rounded-md border border-black/5 bg-white p-4 pb-12 shadow-[0_24px_60px_rgba(0,0,0,0.12)] transition-transform duration-500 hover:rotate-0">
                            <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-[#0E1626]">
                                <img
                                    src={IMAGES.desk}
                                    alt={`${PROFILE.firstName} ${PROFILE.lastName} workspace`}
                                    loading="lazy"
                                    className="h-full w-full object-cover"
                                />
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 32 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
                        data-testid="about-text"
                    >
                        <SectionLabel>About Me</SectionLabel>
                        <h4 className="mt-4 font-display text-[clamp(28px,3.6vw,48px)] font-semibold leading-[1.15] tracking-[-0.03em] text-[#111111]">
                            <InViewBlurLetters text="The engineer behind the systems." />
                        </h4>

                        <div className="mt-6 max-w-2xl space-y-4">
                            {ABOUT_PARAGRAPHS.map((p, i) => (
                                <p
                                    key={i}
                                    className="text-base leading-[1.7] text-[#333333] md:text-[17px]"
                                >
                                    {p}
                                </p>
                            ))}
                            <p className="text-base font-semibold leading-[1.7] text-[#111111] md:text-[17px]">
                                {ABOUT_GOAL}
                            </p>
                        </div>

                        <div
                            className="font-hand mt-7 text-5xl font-semibold text-[#0084FF]"
                            data-testid="about-signature"
                        >
                            {PROFILE.firstName}.
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
