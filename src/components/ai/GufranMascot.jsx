import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import MascotCharacter from "./MascotCharacter.jsx";
import { buildGufranSystemPrompt } from "../../lib/ai/gufran-system-prompt.js";

const GufranChatWindow = lazy(() => import("./GufranChatWindow.jsx"));

const GREETING_SESSION_KEY = "gufran_ai_greeted";
const CHAT_API_BASE = process.env.REACT_APP_CHAT_API_URL || "";

const INITIAL_ASSISTANT_MESSAGE = {
    id: "welcome",
    role: "assistant",
    content:
        "Hey! I'm **Gufran AI** — your interactive guide to Gufran's work, backend systems, cloud projects, and journey. What would you like to know?",
};

const INTERESTING_KEYWORDS = ["architecture", "distributed", "aws", "spring", "kafka", "ai", "hackathon", "flyout", "aegis"];

export default function GufranMascot() {
    const prefersReducedMotion = useReducedMotion();
    const [mascotState, setMascotState] = useState("idle");
    const [chatOpen, setChatOpen] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [lookOffset, setLookOffset] = useState({ x: 0, y: 0 });
    const [bubbleText, setBubbleText] = useState(null);

    const [messages, setMessages] = useState([INITIAL_ASSISTANT_MESSAGE]);
    const [isSending, setIsSending] = useState(false);
    const [serviceOnline, setServiceOnline] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);
    const [lastPrompt, setLastPrompt] = useState(null);

    const stateTimerRef = useRef(null);
    const mountedRef = useRef(true);

    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
            if (stateTimerRef.current) clearTimeout(stateTimerRef.current);
        };
    }, []);

    // Check backend AI service availability once
    useEffect(() => {
        let cancelled = false;
        fetch(`${CHAT_API_BASE}/api/chat/health`)
            .then((r) => (r.ok ? r.json() : Promise.reject()))
            .then((data) => {
                if (!cancelled) setServiceOnline(Boolean(data?.ok));
            })
            .catch(() => {
                if (!cancelled) setServiceOnline(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    // Once-per-session greeting sequence
    useEffect(() => {
        try {
            if (sessionStorage.getItem(GREETING_SESSION_KEY)) return;
            sessionStorage.setItem(GREETING_SESSION_KEY, "1");
        } catch {
            // Ignore storage restrictions
        }

        const t1 = setTimeout(() => {
            if (!mountedRef.current || chatOpen) return;
            setMascotState("greeting");
            setBubbleText("Hey! I'm Gufran AI 👋");
        }, 900);

        const t2 = setTimeout(() => {
            if (!mountedRef.current || chatOpen) return;
            setBubbleText("Curious about Gufran? Ask me anything!");
        }, 3600);

        const t3 = setTimeout(() => {
            if (!mountedRef.current) return;
            setBubbleText(null);
            setMascotState((prev) => (prev === "greeting" ? "idle" : prev));
        }, 7200);

        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
            clearTimeout(t3);
        };
    }, [chatOpen]);

    // Subtle periodic attention / curious behavior while idle
    useEffect(() => {
        if (prefersReducedMotion || chatOpen) return;
        const interval = setInterval(() => {
            if (!mountedRef.current || isHovered || isSending) return;
            setMascotState((prev) => {
                if (prev !== "idle") return prev;
                return "curious";
            });
            setTimeout(() => {
                if (mountedRef.current) {
                    setMascotState((prev) => (prev === "curious" ? "idle" : prev));
                }
            }, 2400);
        }, 16000);
        return () => clearInterval(interval);
    }, [prefersReducedMotion, chatOpen, isHovered, isSending]);

    const scheduleReturnToIdle = useCallback((delay = 2200) => {
        if (stateTimerRef.current) clearTimeout(stateTimerRef.current);
        stateTimerRef.current = setTimeout(() => {
            if (mountedRef.current) {
                setMascotState((prev) =>
                    prev === "speaking" || prev === "happy" ? "idle" : prev
                );
            }
        }, delay);
    }, []);

    const sendToBackend = useCallback(
        async (text, historyToSend) => {
            setIsSending(true);
            setErrorMessage(null);
            setMascotState("thinking");

            try {
                const response = await fetch(`${CHAT_API_BASE}/api/chat`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        message: text,
                        history: historyToSend.slice(-8).map((m) => ({
                            role: m.role,
                            content: m.content,
                        })),
                        systemPrompt: buildGufranSystemPrompt(),
                    }),
                });

                if (!response.ok) {
                    const errBody = await response.json().catch(() => ({}));
                    throw new Error(errBody?.detail || `Service error (${response.status})`);
                }

                const data = await response.json();
                if (!mountedRef.current) return;

                const replyText =
                    data?.reply ||
                    "I received your question, though I didn't get a full response back. Please try again!";

                setServiceOnline(true);
                setMessages((prev) => [
                    ...prev,
                    { id: `a-${Date.now()}`, role: "assistant", content: replyText },
                ]);

                const isInteresting = INTERESTING_KEYWORDS.some((kw) =>
                    text.toLowerCase().includes(kw)
                );
                setMascotState(isInteresting ? "happy" : "speaking");
                scheduleReturnToIdle(2600);
            } catch (err) {
                if (!mountedRef.current) return;
                setServiceOnline(false);
                setMascotState("error");
                setErrorMessage(
                    err?.message ||
                        "I couldn't reach the Gufran AI backend right now. Please try again."
                );
            } finally {
                if (mountedRef.current) setIsSending(false);
            }
        },
        [scheduleReturnToIdle]
    );

    const handleSendMessage = useCallback(
        (text) => {
            if (isSending) return;
            const userMsg = { id: `u-${Date.now()}`, role: "user", content: text };
            const nextHistory = [...messages, userMsg];
            setMessages(nextHistory);
            setLastPrompt(text);
            sendToBackend(text, nextHistory);
        },
        [isSending, messages, sendToBackend]
    );

    const handleRetry = useCallback(() => {
        if (!lastPrompt || isSending) return;
        sendToBackend(lastPrompt, messages);
    }, [lastPrompt, isSending, messages, sendToBackend]);

    const handleReset = useCallback(() => {
        setMessages([INITIAL_ASSISTANT_MESSAGE]);
        setErrorMessage(null);
        setLastPrompt(null);
        setMascotState("idle");
    }, []);

    const handleMascotClick = () => {
        setBubbleText(null);
        if (chatOpen) {
            setChatOpen(false);
            setMascotState("minimized");
            setTimeout(() => {
                if (mountedRef.current) setMascotState("idle");
            }, 600);
        } else {
            setMascotState("happy");
            setChatOpen(true);
            scheduleReturnToIdle(1200);
        }
    };

    const handleMouseMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        setLookOffset({ x: nx, y: ny });
    };

    return (
        <>
            <AnimatePresence>
                {chatOpen && (
                    <Suspense
                        fallback={
                            <div className="fixed bottom-24 right-6 z-[80] rounded-2xl border border-[#EAEAEA] bg-white px-5 py-4 text-xs font-medium text-[#666666] shadow-xl">
                                Waking up Gufran AI…
                            </div>
                        }
                    >
                        <GufranChatWindow
                            messages={messages}
                            isSending={isSending}
                            serviceOnline={serviceOnline}
                            errorMessage={errorMessage}
                            mascotState={mascotState}
                            onSendMessage={handleSendMessage}
                            onRetry={handleRetry}
                            onReset={handleReset}
                            onMinimize={() => {
                                setChatOpen(false);
                                setMascotState("minimized");
                                setTimeout(() => {
                                    if (mountedRef.current) setMascotState("idle");
                                }, 500);
                            }}
                            onClose={() => {
                                setChatOpen(false);
                                setMascotState("idle");
                            }}
                        />
                    </Suspense>
                )}
            </AnimatePresence>

            <div className="fixed bottom-4 right-4 z-[75] flex flex-col items-end gap-2 sm:bottom-6 sm:right-6">
                <AnimatePresence>
                    {(bubbleText || (isHovered && !chatOpen)) && (
                        <motion.div
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 6, scale: 0.94 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 4, scale: 0.94 }}
                            transition={{ duration: 0.18 }}
                            className="pointer-events-none max-w-[230px] rounded-2xl rounded-br-sm border border-[#DCEEFF] bg-white px-3.5 py-2 text-xs font-medium text-[#111111] shadow-[0_12px_30px_rgba(0,132,255,0.16)]"
                        >
                            {bubbleText || "Talk to me!"}
                        </motion.div>
                    )}
                </AnimatePresence>

                <motion.button
                    type="button"
                    onClick={handleMascotClick}
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => {
                        setIsHovered(false);
                        setLookOffset({ x: 0, y: 0 });
                    }}
                    onMouseMove={handleMouseMove}
                    aria-label={chatOpen ? "Minimize Gufran AI chat" : "Open Gufran AI assistant"}
                    aria-expanded={chatOpen}
                    data-testid="gufran-mascot-button"
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.7, y: 20 }}
                    animate={{ opacity: 1, scale: isHovered ? 1.06 : 1, y: 0 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="group relative grid h-[82px] w-[82px] cursor-pointer place-items-center rounded-full bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF] focus-visible:ring-offset-2"
                >
                    {/* Soft radial blue halo */}
                    <motion.span
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-3 rounded-full"
                        animate={
                            prefersReducedMotion
                                ? undefined
                                : {
                                      scale: isHovered ? 1.08 : [1, 1.05, 1],
                                      opacity: isHovered ? 1 : [0.82, 1, 0.82],
                                  }
                        }
                        transition={
                            prefersReducedMotion
                                ? { duration: 0 }
                                : isHovered
                                    ? { duration: 0.25 }
                                    : { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
                        }
                        style={{
                            background: isHovered
                                ? "radial-gradient(circle, rgba(0, 132, 255, 0.24) 0%, rgba(0, 132, 255, 0.11) 46%, transparent 72%)"
                                : "radial-gradient(circle, rgba(0, 132, 255, 0.16) 0%, rgba(0, 132, 255, 0.08) 45%, transparent 72%)",
                        }}
                    />

                    {/* Meaningful status indicator when service is online or greeting is active */}
                    {(serviceOnline === true || bubbleText) && !chatOpen && (
                        <span
                            aria-hidden="true"
                            title={serviceOnline ? "Gufran AI is online" : "New greeting"}
                            className="absolute right-2 top-2 z-10 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#0084FF] shadow-sm"
                        />
                    )}

                    <span className="relative z-[1]">
                        <MascotCharacter
                            state={mascotState}
                            size={74}
                            lookOffset={lookOffset}
                            isHovered={isHovered}
                        />
                    </span>
                </motion.button>
            </div>
        </>
    );
}
