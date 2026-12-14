import { useEffect, useState } from "react";

const CHAPTERS = [
    { id: "top", label: "Hero" },
    { id: "about", label: "About" },
    { id: "experience", label: "Experience" },
    { id: "work", label: "Projects" },
    { id: "education", label: "Education" },
    { id: "coding-journey", label: "Coding" },
    { id: "skills", label: "Stack" },
    { id: "beyond", label: "Credentials" },
    { id: "contact", label: "Contact" },
];

export default function ScrollProgressNav() {
    const [activeId, setActiveId] = useState("top");

    useEffect(() => {
        if (typeof IntersectionObserver === "undefined") return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActiveId(entry.target.id);
                    }
                });
            },
            {
                rootMargin: "-35% 0px -45% 0px",
                threshold: 0.01,
            }
        );

        CHAPTERS.forEach(({ id }) => {
            const el = document.getElementById(id);
            if (el) observer.observe(el);
        });

        return () => observer.disconnect();
    }, []);

    return (
        <nav
            aria-label="Section scroll progress"
            className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-2.5 lg:flex"
        >
            {CHAPTERS.map((chapter) => {
                const isActive = activeId === chapter.id;
                return (
                    <a
                        key={chapter.id}
                        href={`#${chapter.id}`}
                        onClick={(e) => {
                            e.preventDefault();
                            const target = document.getElementById(chapter.id);
                            if (target) {
                                target.scrollIntoView({ behavior: "smooth" });
                            }
                            if (window.location.hash) {
                                window.history.replaceState(
                                    null,
                                    "",
                                    window.location.pathname + window.location.search
                                );
                            }
                        }}
                        aria-label={`Jump to ${chapter.label}`}
                        aria-current={isActive ? "location" : undefined}
                        className="group flex items-center gap-2.5 rounded-full py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                    >
                        <span
                            className={`font-mono-label text-[10px] font-semibold uppercase tracking-[0.08em] transition-all duration-200 ${
                                isActive
                                    ? "translate-x-0 text-[#0084FF] opacity-100"
                                    : "translate-x-1 text-neutral-500 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                            }`}
                        >
                            {chapter.label}
                        </span>
                        <span
                            className={`block rounded-full transition-all duration-200 ${
                                isActive
                                    ? "h-5 w-1.5 bg-[#0084FF] shadow-[0_0_8px_rgba(0,132,255,0.4)]"
                                    : "h-1.5 w-1.5 bg-neutral-300 group-hover:scale-125 group-hover:bg-[#60A5FA]"
                            }`}
                        />
                    </a>
                );
            })}
        </nav>
    );
}
