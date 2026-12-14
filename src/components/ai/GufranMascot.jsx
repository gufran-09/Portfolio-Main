import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import MascotCharacter from "./MascotCharacter.jsx";

const GufranChatWindow = lazy(() => import("./GufranChatWindow.jsx"));

const GREETING_SESSION_KEY = "gufran_ai_greeted";
const BEDROCK_API_URL = process.env.REACT_APP_GUFRAN_AI_API_URL || "";
const CHAT_API_BASE = BEDROCK_API_URL || process.env.REACT_APP_CHAT_API_URL || "";
const MAX_MESSAGE_LENGTH = 1000;

function createConversationId() {
    return `conv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatTimeNow() {
    try {
        return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
        return "";
    }
}

function trackOperationalEvent(event, meta = {}) {
    try {
        window.dispatchEvent(new CustomEvent("gufran_ai_event", { detail: { event, ...meta } }));
    } catch {
        // Ignore in non-browser test environments
    }
}

const INITIAL_ASSISTANT_MESSAGE = {
    id: "welcome",
    role: "assistant",
    content:
        "Hey! I'm Gufran AI 👋\n\nI'm Gufran Ahmed's personal AI companion. I can tell you about his engineering journey, projects, technical skills and experience.\n\nWhat would you like to know?",
};

const INTERESTING_KEYWORDS = ["architecture", "distributed", "aws", "spring", "kafka", "ai", "hackathon", "flyout", "loan sentry", "aegis"];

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
    const abortControllerRef = useRef(null);
    const conversationIdRef = useRef(createConversationId());
    const mountedRef = useRef(true);

    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
            if (stateTimerRef.current) clearTimeout(stateTimerRef.current);
            if (abortControllerRef.current) abortControllerRef.current.abort();
        };
    }, []);

    // Check backend AI service availability once
    useEffect(() => {
        let cancelled = false;
        const healthPath = BEDROCK_API_URL ? "/health" : "/api/chat/health";
        fetch(`${CHAT_API_BASE}${healthPath}`)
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
            const trimmed = String(text || "").trim();
            if (!trimmed) return;
            if (trimmed.length > MAX_MESSAGE_LENGTH) {
                setErrorMessage(`Please keep your message under ${MAX_MESSAGE_LENGTH} characters.`);
                return;
            }

            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
            const controller = new AbortController();
            abortControllerRef.current = controller;
            const startedAt = Date.now();

            setIsSending(true);
            setErrorMessage(null);
            setMascotState("thinking");
            trackOperationalEvent("message_submitted");

            const payload = JSON.stringify({
                conversationId: conversationIdRef.current,
                message: trimmed,
                history: historyToSend
                    .filter((m) => m.id !== "welcome" && m.content)
                    .slice(-8)
                    .map((m) => ({
                        role: m.role,
                        content: m.content,
                    })),
            });

            try {
                const primaryEndpoint = BEDROCK_API_URL ? "/chat" : "/api/chat/stream";
                const streamResp = await fetch(`${CHAT_API_BASE}${primaryEndpoint}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: payload,
                    signal: controller.signal,
                });

                const contentType = streamResp.headers?.get?.("content-type") || "";

                if (streamResp.ok && contentType.includes("text/event-stream") && streamResp.body) {
                    const assistantId = `a-${Date.now()}`;
                    const ts = formatTimeNow();
                    let accumulated = "";

                    setServiceOnline(true);
                    setMessages((prev) => [
                        ...prev,
                        { id: assistantId, role: "assistant", content: "", timestamp: ts },
                    ]);

                    const reader = streamResp.body.getReader();
                    const decoder = new TextDecoder();
                    let buffer = "";

                    while (true) {
                        const { value, done } = await reader.read();
                        if (done) break;
                        buffer += decoder.decode(value, { stream: true });
                        const lines = buffer.split("\n");
                        buffer = lines.pop() || "";

                        for (const line of lines) {
                            const cleanedLine = line.trim();
                            if (!cleanedLine.startsWith("data:")) continue;
                            const rawJson = cleanedLine.slice(5).trim();
                            if (!rawJson) continue;
                            let parsed;
                            try {
                                parsed = JSON.parse(rawJson);
                            } catch {
                                continue;
                            }
                            if (parsed.error) {
                                throw new Error(parsed.error);
                            }
                            if (parsed.delta) {
                                accumulated += parsed.delta;
                                if (mountedRef.current) {
                                    setMessages((prev) =>
                                        prev.map((m) =>
                                            m.id === assistantId ? { ...m, content: accumulated } : m
                                        )
                                    );
                                }
                            }
                        }
                    }

                    if (!mountedRef.current) return;
                    if (!accumulated.trim()) {
                        throw new Error("No response received from Gufran AI. Please try again.");
                    }

                    trackOperationalEvent("response_success", { latencyMs: Date.now() - startedAt });
                    const isInteresting = INTERESTING_KEYWORDS.some((kw) =>
                        trimmed.toLowerCase().includes(kw)
                    );
                    setMascotState(isInteresting ? "happy" : "speaking");
                    scheduleReturnToIdle(2600);
                    return;
                }

                // Fallback to standard JSON endpoint if SSE is unavailable
                const jsonResp =
                    streamResp.status === 404
                        ? await fetch(`${CHAT_API_BASE}/api/chat`, {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: payload,
                              signal: controller.signal,
                          })
                        : streamResp;

                const jsonType = jsonResp.headers?.get?.("content-type") || "";
                if (!jsonResp.ok) {
                    const errBody = jsonType.includes("application/json")
                        ? await jsonResp.json().catch(() => ({}))
                        : {};
                    throw new Error(
                        errBody?.detail || `Gufran AI service error (${jsonResp.status}).`
                    );
                }

                if (!jsonType.includes("application/json")) {
                    throw new Error(
                        "Gufran AI backend is not reachable at this URL. Configure REACT_APP_CHAT_API_URL."
                    );
                }

                const data = await jsonResp.json();
                if (!mountedRef.current) return;

                const replyText = data?.answer || data?.reply;
                if (!replyText) {
                    throw new Error("Empty response from Gufran AI. Please try again.");
                }

                setServiceOnline(true);
                setMessages((prev) => [
                    ...prev,
                    {
                        id: `a-${Date.now()}`,
                        role: "assistant",
                        content: replyText,
                        timestamp: formatTimeNow(),
                    },
                ]);

                trackOperationalEvent("response_success", { latencyMs: Date.now() - startedAt });
                const isInteresting = INTERESTING_KEYWORDS.some((kw) =>
                    trimmed.toLowerCase().includes(kw)
                );
                setMascotState(isInteresting ? "happy" : "speaking");
                scheduleReturnToIdle(2600);
            } catch (err) {
                if (err?.name === "AbortError") {
                    if (mountedRef.current) setMascotState("idle");
                    return;
                }
                if (!mountedRef.current) return;
                trackOperationalEvent("response_error", { latencyMs: Date.now() - startedAt });
                setServiceOnline(false);
                setMascotState("error");
                setErrorMessage(
                    err?.message ||
                        "I couldn't reach the Gufran AI backend right now. Please try again."
                );
            } finally {
                if (abortControllerRef.current === controller) {
                    abortControllerRef.current = null;
                }
                if (mountedRef.current) setIsSending(false);
            }
        },
        [scheduleReturnToIdle]
    );

    const handleStop = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
        }
        setIsSending(false);
        setMascotState("idle");
    }, []);

    const handleSendMessage = useCallback(
        (text) => {
            const trimmed = String(text || "").trim();
            if (!trimmed || isSending) return;
            const userMsg = {
                id: `u-${Date.now()}`,
                role: "user",
                content: trimmed,
                timestamp: formatTimeNow(),
            };
            const nextHistory = [...messages, userMsg];
            setMessages(nextHistory);
            setLastPrompt(trimmed);
            sendToBackend(trimmed, messages);
        },
        [isSending, messages, sendToBackend]
    );

    const handleRetry = useCallback(() => {
        if (!lastPrompt || isSending) return;
        sendToBackend(lastPrompt, messages);
    }, [lastPrompt, isSending, messages, sendToBackend]);

    const handleReset = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
        }
        conversationIdRef.current = createConversationId();
        setIsSending(false);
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
            trackOperationalEvent("chat_opened");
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
                            onStop={handleStop}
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
                            {bubbleText || "Chat with Gufran AI"}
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
