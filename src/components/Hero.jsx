import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { MapPin, Plane } from "lucide-react";
import { BlurLetters, EASE } from "./anim.jsx";
import { IMAGES, PROFILE } from "../data/content.js";

export default function Hero({ started }) {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
    const skyY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
    const fade = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

    return (
        <>
            <section
                ref={ref}
                id="top"
                data-testid="hero"
                className="relative flex min-h-[92vh] flex-col overflow-hidden bg-[#4CA6FF]"
            >
                <motion.div style={{ y: skyY }} className="absolute inset-0" aria-hidden="true">
                    <motion.img
                        src={IMAGES.heroSky}
                        alt=""
                        initial={{ scale: 1.08 }}
                        animate={started ? { scale: 1 } : {}}
                        transition={{ duration: 2.2, ease: EASE }}
                        className="h-full w-full object-cover object-[78%_center] md:object-center"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0066CC]/35 via-transparent to-transparent" />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent via-white/65 to-white" />
                </motion.div>

                <motion.div
                    style={{ opacity: fade }}
                    className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-center px-6 pb-24 pt-32 md:px-12 md:pt-36"
                >
                    <motion.p
                        initial={{ opacity: 0.001, y: 14 }}
                        animate={started ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: 0.1, duration: 0.7, ease: EASE }}
                        className="font-display text-base font-normal text-white drop-shadow-sm md:text-[22px] md:tracking-[-0.02em]"
                        data-testid="hero-intro"
                    >
                        👋 Hey, I&apos;m <span className="font-semibold">{PROFILE.firstName}</span>
                    </motion.p>

                    <h1 className="mt-3 max-w-2xl text-white md:mt-4 md:max-w-[64%]" data-testid="hero-title">
                        <span className="block font-display font-medium leading-[0.96] tracking-[-0.04em] text-[clamp(40px,6.6vw,96px)] drop-shadow-sm">
                            <BlurLetters text={PROFILE.line1} started={started} delay={0.2} />
                        </span>
                        <span className="mt-1 block pl-[4%] font-hand font-medium leading-[0.92] tracking-[-0.02em] text-[clamp(42px,7vw,106px)] drop-shadow-sm sm:pl-[8%]">
                            <BlurLetters text={PROFILE.line2} started={started} delay={0.5} />
                        </span>
                    </h1>

                    <motion.div
                        initial={{ opacity: 0.001, y: 16 }}
                        animate={started ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: 0.85, duration: 0.7, ease: EASE }}
                        className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-3 font-display text-base font-medium text-white drop-shadow-sm md:mt-10 md:text-[22px] md:tracking-[-0.02em]"
                        data-testid="hero-tagline"
                    >
                        <span>{PROFILE.roleLabel}</span>
                        <a
                            href="https://flyouttours.com/"
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/25 py-1.5 pl-1.5 pr-4 text-white shadow-[0_10px_30px_rgba(0,0,0,0.14)] backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5 hover:bg-white/35"
                            data-testid="hero-company-chip"
                        >
                            <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#0084FF]">
                                <Plane size={15} strokeWidth={2.2} />
                            </span>
                            <span className="text-sm font-semibold lowercase md:text-base">{PROFILE.company}</span>
                        </a>
                    </motion.div>
                </motion.div>
            </section>

            <div className="bg-white" data-testid="hero-banner">
                <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-3 px-6 py-5 sm:flex-row md:px-12">
                    <div className="flex items-center gap-4">
                        <span className="font-mono-label text-xs font-semibold uppercase tracking-[0.1em] text-neutral-400">
                            Based in
                        </span>
                        <span className="flex items-center gap-1.5">
                            <MapPin size={14} className="text-[#111111]" fill="#111111" />
                            <span className="font-mono-label text-xs font-semibold uppercase tracking-[0.08em] text-[#111111]">
                                {PROFILE.location}
                            </span>
                        </span>
                    </div>
                    <span className="font-mono-label text-xs font-semibold uppercase tracking-[0.1em] text-neutral-400">
                        {PROFILE.motto}
                    </span>
                </div>
            </div>
        </>
    );
}
