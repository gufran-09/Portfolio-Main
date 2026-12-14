import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { EASE } from "./anim.jsx";
import { PROFILE } from "../data/content.js";

const NAV_ITEMS = [
    { label: "About", href: "#about" },
    { label: "Experience", href: "#experience" },
    { label: "Projects", href: "#work" },
    { label: "Achievement", href: "#beyond" },
    { label: "Resume", href: PROFILE.resume, external: true },
    { label: "Contact", href: "#contact" },
];

export default function Navbar() {
    const { scrollY } = useScroll();
    const lastY = useRef(0);
    const [collapsed, setCollapsed] = useState(false);
    const [activeHref, setActiveHref] = useState("");

    useMotionValueEvent(scrollY, "change", (latest) => {
        if (latest < 60) {
            setCollapsed(false);
        } else if (latest > lastY.current + 6) {
            setCollapsed(true);
        } else if (latest < lastY.current - 6) {
            setCollapsed(false);
        }
        lastY.current = latest;
    });

    useEffect(() => {
        lastY.current = window.scrollY || 0;
    }, []);

    useEffect(() => {
        if (typeof IntersectionObserver === "undefined") return undefined;

        const sectionIds = ["top", ...NAV_ITEMS.filter((i) => !i.external).map((i) => i.href.slice(1))];
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActiveHref(entry.target.id === "top" ? "" : `#${entry.target.id}`);
                    }
                });
            },
            {
                rootMargin: "-35% 0px -45% 0px",
                threshold: 0.01,
            }
        );

        sectionIds.forEach((id) => {
            const el = document.getElementById(id);
            if (el) observer.observe(el);
        });

        return () => observer.disconnect();
    }, []);

    return (
        <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.25 }}
            className="fixed inset-x-0 top-5 z-50 flex justify-center px-4 pointer-events-none"
        >
            <motion.nav
                layout
                transition={{ duration: 0.35, ease: EASE }}
                aria-label="Primary navigation"
                data-testid="floating-navbar"
                className="pointer-events-auto flex max-w-full items-center gap-2 rounded-full border border-black/10 bg-white/80 px-2.5 py-2 shadow-[0_12px_36px_rgba(0,0,0,0.12)] backdrop-blur-xl sm:gap-3"
            >
                <Link
                    to="/"
                    onClick={() => {
                        window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="flex items-center gap-2.5 pr-1 transition-transform duration-200 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF] rounded-full motion-reduce:transition-none motion-reduce:hover:scale-100"
                    data-testid="navbar-brand"
                >
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-[#0084FF] to-[#0055B3] font-display text-xs font-bold text-white shadow-inner">
                        {PROFILE.firstName.charAt(0)}
                    </span>
                    <span className="font-expanded text-xs font-extrabold tracking-[0.04em] text-[#111111]">
                        {PROFILE.firstName.toUpperCase()}
                    </span>
                </Link>

                <AnimatePresence mode="popLayout" initial={false}>
                    {collapsed ? (
                        <motion.button
                            key="dots"
                            type="button"
                            onClick={() => setCollapsed(false)}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ duration: 0.2 }}
                            aria-label="Expand navigation"
                            className="flex items-center gap-1 rounded-full px-2.5 py-1.5 text-neutral-500 transition-colors hover:bg-black/5 hover:text-[#111111]"
                        >
                            <span className="h-1 w-1 rounded-full bg-current" />
                            <span className="h-1 w-1 rounded-full bg-current" />
                            <span className="h-1 w-1 rounded-full bg-current" />
                        </motion.button>
                    ) : (
                        <motion.div
                            key="links"
                            initial={{ opacity: 0, width: 0 }}
                            animate={{ opacity: 1, width: "auto" }}
                            exit={{ opacity: 0, width: 0 }}
                            transition={{ duration: 0.25, ease: EASE }}
                            className="flex items-center gap-0.5 overflow-x-auto pl-1.5 text-[13px] font-medium text-[#333333] lg:gap-1 lg:pl-2 lg:text-sm"
                        >
                            {NAV_ITEMS.map((item) => {
                                const isActive = !item.external && activeHref === item.href;
                                return (
                                    <a
                                        key={item.label}
                                        href={item.href}
                                        data-active={isActive ? "true" : "false"}
                                        aria-current={isActive ? "location" : undefined}
                                        target={item.external ? "_blank" : undefined}
                                        rel={item.external ? "noreferrer" : undefined}
                                        onClick={
                                            item.external
                                                ? undefined
                                                : (e) => {
                                                      e.preventDefault();
                                                      setActiveHref(item.href);
                                                      const target = document.querySelector(item.href);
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
                                                  }
                                        }
                                        className={`ui-nav-link shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 hover:bg-black/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF] lg:px-3 ${
                                            item.external
                                                ? "hover:text-[#0084FF]"
                                                : isActive
                                                  ? "text-[#111111]"
                                                  : "hover:text-[#111111]"
                                        }`}
                                    >
                                        {item.label}
                                    </a>
                                );
                            })}
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.nav>
        </motion.header>
    );
}
