import { InViewBlurLetters } from "../anim.jsx";

export default function ProjectsHeader() {
    return (
        <div className="relative z-10 text-center">
            <p className="font-mono-label inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-white/95 drop-shadow-sm sm:text-sm">
                <span aria-hidden="true">👋</span>
                <span>My Work</span>
            </p>
            <h2 className="mt-3.5 font-display text-[clamp(40px,5.5vw,68px)] font-bold leading-[1.04] tracking-[-0.04em] text-white drop-shadow-[0_2px_12px_rgba(0,45,105,0.2)]">
                <InViewBlurLetters text="Projects" />
            </h2>
            <svg
                className="mx-auto mt-1.5 h-3.5 w-40 text-[#005BB5]"
                viewBox="0 0 200 18"
                fill="none"
                aria-hidden="true"
            >
                <path
                    d="M6 12C54 4 128 3 194 9"
                    stroke="currentColor"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                />
            </svg>
            <p className="mx-auto mt-3 max-w-xl text-sm font-medium leading-relaxed text-white/95 drop-shadow-[0_1px_6px_rgba(0,45,105,0.18)] md:text-base">
                Production platforms, serverless AI systems, and multi-agent workflows built with end-to-end engineering ownership.
            </p>
        </div>
    );
}
