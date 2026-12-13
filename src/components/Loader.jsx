import { useEffect } from "react";
import { motion } from "framer-motion";
import { EASE } from "./anim.jsx";

export default function Loader({ onDone }) {
    useEffect(() => {
        const t = setTimeout(onDone, 2050);
        return () => clearTimeout(t);
    }, [onDone]);

    return (
        <div className="fixed inset-0 z-[100] flex overflow-hidden" data-testid="loader">
            {[0, 1, 2, 3].map((i) => (
                <motion.div
                    key={i}
                    className="h-full flex-1 border-r border-black/[0.04] bg-[#F9FDFF] last:border-r-0"
                    initial={{ y: 0 }}
                    animate={{ y: "-100%" }}
                    transition={{ delay: 1.15 + i * 0.09, duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
                />
            ))}
            <motion.div
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4"
                initial={{ opacity: 1, y: 0 }}
                animate={{ y: "-110%" }}
                transition={{ delay: 1.05, duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            >
                <div className="font-expanded flex items-center gap-2 text-[clamp(22px,4vw,32px)] font-black tracking-[-0.01em] text-[#1E1E1E]">
                    {"GUFRAN".split("").map((c, i) => (
                        <motion.span
                            key={i}
                            initial={{ opacity: 0.001, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.12 + i * 0.06, duration: 0.5, ease: EASE }}
                        >
                            {c}
                        </motion.span>
                    ))}
                </div>
                <div className="flex items-center gap-1.5" aria-hidden="true">
                    {[0.5, 1, 0.7].map((o, i) => (
                        <motion.span
                            key={i}
                            className="h-2 w-2 rounded-full bg-[#0281E0]"
                            style={{ opacity: o }}
                            animate={{ y: [-2, 3, -2] }}
                            transition={{ duration: 0.7, repeat: Infinity, ease: "easeInOut", delay: i * 0.12 }}
                        />
                    ))}
                </div>
                <div className="font-expanded flex items-center gap-2 text-[clamp(22px,4vw,32px)] font-black tracking-[-0.01em] text-[#1E1E1E]">
                    {"AHMED".split("").map((c, i) => (
                        <motion.span
                            key={i}
                            initial={{ opacity: 0.001, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 + i * 0.06, duration: 0.5, ease: EASE }}
                        >
                            {c}
                        </motion.span>
                    ))}
                </div>
            </motion.div>
        </div>
    );
}
