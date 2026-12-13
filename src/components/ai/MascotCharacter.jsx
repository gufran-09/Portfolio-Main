import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export default function MascotCharacter({
    state = "idle",
    size = 76,
    lookOffset = { x: 0, y: 0 },
    isHovered = false,
}) {
    const prefersReducedMotion = useReducedMotion();
    const [isBlinking, setIsBlinking] = useState(false);

    useEffect(() => {
        if (prefersReducedMotion) return;
        let timeoutId;
        const scheduleBlink = () => {
            const delay = 2600 + Math.random() * 2800;
            timeoutId = setTimeout(() => {
                setIsBlinking(true);
                setTimeout(() => {
                    setIsBlinking(false);
                    scheduleBlink();
                }, 140);
            }, delay);
        };
        scheduleBlink();
        return () => clearTimeout(timeoutId);
    }, [prefersReducedMotion]);

    const eyeX =
        state === "thinking"
            ? 2.2
            : state === "curious"
                ? -1.8
                : Math.max(-2.5, Math.min(2.5, lookOffset.x * 2.4));

    const eyeY =
        state === "thinking"
            ? -1.8
            : Math.max(-2, Math.min(2, lookOffset.y * 2));

    const bodyAnimate = prefersReducedMotion
        ? {}
        : state === "happy"
            ? { y: [0, -7, 0, -4, 0], rotate: [0, -3, 3, 0] }
            : state === "greeting"
                ? { y: [0, -5, 0], rotate: [0, -4, 2, 0] }
                : state === "curious"
                    ? { y: [0, -3, 0], rotate: -6 }
                    : state === "speaking"
                        ? { y: [0, -3, 0], scale: [1, 1.02, 1] }
                        : state === "thinking"
                            ? { y: [0, -2, 0], rotate: [0, 3, 0] }
                            : state === "error"
                                ? { x: [0, -2, 2, 0] }
                                : {
                                      y: [0, -5, 0],
                                      rotate: [0, -1.5, 1.5, 0],
                                  };

    const bodyTransition = prefersReducedMotion
        ? { duration: 0 }
        : state === "happy" || state === "greeting"
            ? { duration: 0.9, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" }
            : state === "speaking"
                ? { duration: 0.55, repeat: Infinity, ease: "easeInOut" }
                : state === "error"
                    ? { duration: 0.45, repeat: 1, ease: "easeInOut" }
                    : { duration: 3.4, repeat: Infinity, ease: "easeInOut" };

    const isHappyEyes = state === "happy" || state === "greeting";
    const isErrorEyes = state === "error";

    return (
        <motion.svg
            width={size}
            height={size}
            viewBox="0 0 96 96"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            animate={bodyAnimate}
            transition={bodyTransition}
            style={{
                filter: isHovered
                    ? "drop-shadow(0 12px 26px rgba(0, 132, 255, 0.36))"
                    : "drop-shadow(0 8px 18px rgba(0, 132, 255, 0.22))",
                transition: prefersReducedMotion ? "none" : "filter 0.25s ease",
            }}
            aria-hidden="true"
        >
            <defs>
                <linearGradient id="gufranBodyGrad" x1="18" y1="16" x2="78" y2="84" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="65%" stopColor="#F2F7FF" />
                    <stop offset="100%" stopColor="#DCEEFF" />
                </linearGradient>
                <linearGradient id="gufranVisorGrad" x1="24" y1="28" x2="72" y2="62" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#0F233D" />
                    <stop offset="100%" stopColor="#071324" />
                </linearGradient>
                <linearGradient id="gufranAccentGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#38BDF8" />
                    <stop offset="100%" stopColor="#0084FF" />
                </linearGradient>
            </defs>

            {/* Happy sparkles */}
            {state === "happy" && !prefersReducedMotion && (
                <motion.g
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: [0.3, 1, 0.3], scale: [0.85, 1.1, 0.85] }}
                    transition={{ duration: 1.2, repeat: Infinity }}
                >
                    <path d="M16 18L17.5 22L21.5 23.5L17.5 25L16 29L14.5 25L10.5 23.5L14.5 22L16 18Z" fill="#0084FF" />
                    <path d="M80 14L81.2 17L84.2 18.2L81.2 19.4L80 22.4L78.8 19.4L75.8 18.2L78.8 17L80 14Z" fill="#38BDF8" />
                </motion.g>
            )}

            {/* Antenna */}
            <line x1="48" y1="18" x2="48" y2="10" stroke="#9ECBFF" strokeWidth="3" strokeLinecap="round" />
            <motion.circle
                cx="48"
                cy="8.5"
                r="4"
                fill={isErrorEyes ? "#F59E0B" : "url(#gufranAccentGrad)"}
                animate={
                    prefersReducedMotion
                        ? {}
                        : { scale: [1, 1.25, 1], opacity: [0.85, 1, 0.85] }
                }
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Left Arm */}
            <motion.rect
                x="11"
                y="48"
                width="9"
                height="18"
                rx="4.5"
                fill="url(#gufranBodyGrad)"
                stroke="#7DD3FC"
                strokeWidth="1.8"
                animate={
                    prefersReducedMotion
                        ? {}
                        : state === "greeting" || state === "happy"
                            ? { rotate: [-14, 18, -14], y: [0, -2, 0] }
                            : { rotate: [0, -5, 0] }
                }
                transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
                style={{ originX: "15.5px", originY: "48px" }}
            />

            {/* Right Arm (waves in greeting/curious) */}
            <motion.rect
                x="76"
                y="48"
                width="9"
                height="18"
                rx="4.5"
                fill="url(#gufranBodyGrad)"
                stroke="#7DD3FC"
                strokeWidth="1.8"
                animate={
                    prefersReducedMotion
                        ? {}
                        : state === "greeting"
                            ? { rotate: [-35, -75, -35], y: [-3, -6, -3] }
                            : state === "curious"
                                ? { rotate: [-18, -32, -18] }
                                : { rotate: [0, 5, 0] }
                }
                transition={{
                    duration: state === "greeting" ? 0.55 : 2.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                style={{ originX: "80.5px", originY: "48px" }}
            />

            {/* Main Rounded Body */}
            <rect
                x="20"
                y="18"
                width="56"
                height="62"
                rx="24"
                fill="url(#gufranBodyGrad)"
                stroke="#60A5FA"
                strokeWidth="2.4"
            />

            {/* Subtle chest accent pill */}
            <rect x="39" y="69" width="18" height="4" rx="2" fill="#0084FF" opacity="0.28" />

            {/* Dark Navy Face Visor */}
            <rect
                x="26"
                y="28"
                width="44"
                height="32"
                rx="14"
                fill="url(#gufranVisorGrad)"
                stroke="#1E3A5F"
                strokeWidth="1.5"
            />

            {/* Eyes */}
            <g transform={`translate(${eyeX}, ${eyeY})`}>
                {isHappyEyes ? (
                    <>
                        <path
                            d="M35 43C36.5 39.5 40.5 39.5 42 43"
                            stroke="#38BDF8"
                            strokeWidth="2.8"
                            strokeLinecap="round"
                        />
                        <path
                            d="M54 43C55.5 39.5 59.5 39.5 61 43"
                            stroke="#38BDF8"
                            strokeWidth="2.8"
                            strokeLinecap="round"
                        />
                    </>
                ) : isErrorEyes ? (
                    <>
                        <path d="M35 39L42 44" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
                        <path d="M42 39L35 44" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
                        <path d="M54 39L61 44" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
                        <path d="M61 39L54 44" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
                    </>
                ) : (
                    <>
                        <motion.rect
                            x="35"
                            y="37"
                            width="6.5"
                            height="9"
                            rx="3.25"
                            fill="#38BDF8"
                            animate={{ scaleY: isBlinking ? 0.12 : 1 }}
                            transition={{ duration: 0.08 }}
                            style={{ originY: "41.5px" }}
                        />
                        <motion.rect
                            x="54.5"
                            y="37"
                            width="6.5"
                            height="9"
                            rx="3.25"
                            fill="#38BDF8"
                            animate={{ scaleY: isBlinking ? 0.12 : 1 }}
                            transition={{ duration: 0.08 }}
                            style={{ originY: "41.5px" }}
                        />
                    </>
                )}
            </g>

            {/* Mouth / Thinking / Speaking expression */}
            {state === "thinking" ? (
                <g>
                    <circle cx="43" cy="52" r="1.6" fill="#93C5FD" />
                    <circle cx="48" cy="52" r="1.6" fill="#38BDF8" />
                    <circle cx="53" cy="52" r="1.6" fill="#93C5FD" />
                </g>
            ) : state === "speaking" ? (
                <motion.rect
                    x="43"
                    y="50"
                    width="10"
                    height="4.5"
                    rx="2.25"
                    fill="#38BDF8"
                    animate={prefersReducedMotion ? {} : { scaleY: [0.6, 1.35, 0.7, 1.2, 0.6] }}
                    transition={{ duration: 0.45, repeat: Infinity }}
                    style={{ originY: "52px" }}
                />
            ) : state === "error" ? (
                <path
                    d="M43 53C45.5 50.5 50.5 50.5 53 53"
                    stroke="#FBBF24"
                    strokeWidth="2"
                    strokeLinecap="round"
                />
            ) : (
                <path
                    d="M43 50.5C45.5 53.5 50.5 53.5 53 50.5"
                    stroke="#7DD3FC"
                    strokeWidth="2"
                    strokeLinecap="round"
                />
            )}
        </motion.svg>
    );
}
