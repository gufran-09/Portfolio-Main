import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { EASE } from "./anim.jsx";
import { PROFILE } from "../data/content.js";

export default function Navbar() {
    const { scrollY } = useScroll();
    const lastY = useRef(0);
    const [collapsed, setCollapsed] = useState(false);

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
                className="pointer-events-auto flex items-center gap-3 rounded-full border border-black/10 bg-white/80 px-2.5 py-2 shadow-[0_12px_36px_rgba(0,0,0,0.12)] backdrop-blur-xl"
            >
                <a
                    href="#top"
                    className="flex items-center gap-2.5 pr-1"
                    data-testid="navbar-brand"
                >
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-[#0084FF] to-[#0055B3] font-display text-xs font-bold text-white shadow-inner">
                        {PROFILE.firstName.charAt(0)}
                    </span>
                    <span className="font-expanded text-xs font-extrabold tracking-[0.04em] text-[#111111]">
                        {PROFILE.firstName.toUpperCase()}
                    </span>
                </a>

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
                            className="flex items-center gap-1 overflow-hidden pl-2 text-sm font-medium text-[#333333]"
                        >
                            <a
                                href="#work"
                                className="rounded-full px-3 py-1 transition-colors hover:bg-black/5 hover:text-[#111111]"
                            >
                                Work
                            </a>
                            <a
                                href="#about"
                                className="rounded-full px-3 py-1 transition-colors hover:bg-black/5 hover:text-[#111111]"
                            >
                                About
                            </a>
                            <a
                                href={PROFILE.resume}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-full px-3 py-1 transition-colors hover:bg-black/5 hover:text-[#0084FF]"
                            >
                                Resume
                            </a>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.nav>
        </motion.header>
    );
}
