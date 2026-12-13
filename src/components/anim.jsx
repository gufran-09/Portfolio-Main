import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";

export const EASE = [0.22, 1, 0.36, 1];

export function Separator() {
    return (
        <div className="relative mx-auto max-w-[1400px] px-6 md:px-12">
            <div className="relative flex items-center justify-center">
                <div className="h-px w-full bg-[#EAEAEA]" />
                <span
                    aria-hidden="true"
                    className="absolute bg-white px-2 font-mono-label text-xs text-neutral-300 select-none"
                >
                    +
                </span>
            </div>
        </div>
    );
}

export function SectionLabel({ children }) {
    return (
        <span className="font-mono-label inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-neutral-500">
            <svg
                width="12"
                height="12"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="text-[#0084FF]"
            >
                <path
                    d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z"
                    fill="currentColor"
                />
            </svg>
            {children}
        </span>
    );
}

export function BlurLetters({ text = "", started = true, delay = 0 }) {
    return (
        <span className="inline-block">
            {text.split("").map((char, i) => (
                <motion.span
                    key={i}
                    className="inline-block"
                    initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
                    animate={started ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
                    transition={{
                        duration: 0.65,
                        ease: EASE,
                        delay: delay + i * 0.035,
                    }}
                >
                    {char === " " ? "\u00A0" : char}
                </motion.span>
            ))}
        </span>
    );
}

export function InViewBlurLetters({ text = "" }) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.35 });

    return (
        <span ref={ref} className="inline-block">
            {text.split("").map((char, i) => (
                <motion.span
                    key={i}
                    className="inline-block"
                    initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
                    animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
                    transition={{
                        duration: 0.6,
                        ease: EASE,
                        delay: i * 0.025,
                    }}
                >
                    {char === " " ? "\u00A0" : char}
                </motion.span>
            ))}
        </span>
    );
}

function ScrubWord({ word, progress, range, isAccent }) {
    const opacity = useTransform(progress, range, [0.22, 1]);
    return (
        <motion.span
            style={{ opacity }}
            className={`inline-block mr-[0.26em] ${
                isAccent
                    ? "font-hand font-semibold text-[1.18em] leading-[0.8] text-[#0084FF]"
                    : ""
            }`}
        >
            {word}
        </motion.span>
    );
}

export function ScrollScrubText({ text = "", accentWord = "", className = "" }) {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start 0.85", "end 0.45"],
    });
    const words = text.split(" ");

    return (
        <p ref={ref} className={className}>
            {words.map((word, i) => {
                const start = i / words.length;
                const end = (i + 1) / words.length;
                const clean = word.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
                const isAccent = Boolean(accentWord && clean === accentWord.toLowerCase());

                return (
                    <ScrubWord
                        key={i}
                        word={word}
                        progress={scrollYProgress}
                        range={[start, end]}
                        isAccent={isAccent}
                    />
                );
            })}
        </p>
    );
}

export function Counter({ value = 0, suffix = "", testid, className = "" }) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.5 });
    const [display, setDisplay] = useState(0);

    useEffect(() => {
        if (!inView) return;
        const controls = animate(0, value, {
            duration: 1.4,
            ease: EASE,
            onUpdate: (latest) => setDisplay(Math.round(latest)),
        });
        return () => controls.stop();
    }, [inView, value]);

    return (
        <span ref={ref} data-testid={testid} className={className}>
            {display}
            {suffix}
        </span>
    );
}

export function Cloud({ className = "" }) {
    return (
        <svg
            viewBox="0 0 640 240"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            <path d="M510 210H120C70 210 30 172 30 125C30 82 63 47 105 42C122 17 152 0 186 0C226 0 261 23 277 56C291 49 307 45 324 45C368 45 405 76 413 117C423 113 434 111 445 111C492 111 530 147 530 192C530 198 529 204 527 210H510Z" />
        </svg>
    );
}

export function ScrollBackdropWord({
    word,
    targetRef,
    sizeClass = "text-[88px] sm:text-[150px] md:text-[220px] lg:text-[300px] xl:text-[350px]",
    className = "top-1/2 -translate-y-1/2",
}) {
    const prefersReducedMotion = useReducedMotion();
    const { scrollYProgress } = useScroll({
        target: targetRef,
        offset: ["start end", "end start"],
    });
    const x = useTransform(scrollYProgress, [0, 1], ["24%", "-28%"]);

    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 z-0 flex justify-center overflow-hidden select-none ${className}`}
        >
            <motion.span
                style={prefersReducedMotion ? undefined : { x }}
                className={`font-expanded whitespace-nowrap font-extrabold uppercase leading-none tracking-[-0.04em] text-[#D6E8FA] will-change-transform ${sizeClass}`}
            >
                {word}
            </motion.span>
        </div>
    );
}
