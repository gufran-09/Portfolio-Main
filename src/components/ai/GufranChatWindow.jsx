import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertCircle, Minus, RotateCcw, Send, Square, X } from "lucide-react";
import MascotCharacter from "./MascotCharacter.jsx";
import ChatMessage from "./ChatMessage.jsx";
import SuggestedQuestions from "./SuggestedQuestions.jsx";
import { SUGGESTED_QUESTIONS } from "../../lib/ai/gufran-knowledge.js";

export default function GufranChatWindow({
    messages,
    isSending,
    serviceOnline,
    errorMessage,
    mascotState,
    onSendMessage,
    onStop,
    onRetry,
    onReset,
    onMinimize,
    onClose,
}) {
    const prefersReducedMotion = useReducedMotion();
    const [input, setInput] = useState("");
    const endRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    }, [messages, isSending, errorMessage, prefersReducedMotion]);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    useEffect(() => {
        const onEsc = (e) => {
            if (e.key === "Escape") onClose?.();
        };
        window.addEventListener("keydown", onEsc);
        return () => window.removeEventListener("keydown", onEsc);
    }, [onClose]);

    // Lock background scroll on mobile modal viewpacks
    useEffect(() => {
        const isMobile = window.innerWidth < 640;
        if (!isMobile) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = prev;
        };
    }, []);

    const handleSubmit = (e) => {
        e?.preventDefault();
        const trimmed = input.trim();
        if (!trimmed || isSending) return;
        setInput("");
        onSendMessage(trimmed);
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    return (
        <motion.section
            role="dialog"
            aria-label="Gufran AI Chat Assistant"
            data-testid="gufran-chat-window"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 14, scale: 0.95 }}
            transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-3 bottom-3 top-14 z-[80] flex flex-col overflow-hidden rounded-[24px] border border-[#EAEAEA] bg-white shadow-[0_24px_70px_rgba(11,25,44,0.2)] sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[560px] sm:max-h-[calc(100vh-120px)] sm:w-[400px]"
        >
            {/* Header */}
            <header className="flex items-center justify-between gap-3 border-b border-[#EAEAEA] bg-gradient-to-r from-[#F8FBFF] to-white px-4 py-3">
                <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[#DCEEFF] bg-[#EBF5FF]">
                        <MascotCharacter state={mascotState} size={38} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="font-display text-sm font-semibold text-[#111111]">
                                Gufran AI
                            </h3>
                            <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono-label text-[10px] font-semibold ${
                                    serviceOnline === true
                                        ? "bg-emerald-50 text-emerald-700"
                                        : serviceOnline === false
                                            ? "bg-amber-50 text-amber-700"
                                            : "bg-neutral-100 text-neutral-500"
                                }`}
                            >
                                <span
                                    className={`h-1.5 w-1.5 rounded-full ${
                                        serviceOnline === true
                                            ? "bg-emerald-500"
                                            : serviceOnline === false
                                                ? "bg-amber-500"
                                                : "bg-neutral-400"
                                    }`}
                                />
                                {serviceOnline === true
                                    ? "Online"
                                    : serviceOnline === false
                                        ? "Offline"
                                        : "Checking"}
                            </span>
                        </div>
                        <p className="text-xs text-[#666666]">Your guide to Gufran&apos;s world.</p>
                    </div>
                </div>

                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={onReset}
                        aria-label="Start new conversation"
                        title="New conversation"
                        className="grid h-8 w-8 place-items-center rounded-full text-neutral-500 transition-colors hover:bg-black/5 hover:text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                    >
                        <RotateCcw size={15} />
                    </button>
                    <button
                        type="button"
                        onClick={onMinimize}
                        aria-label="Minimize chat"
                        title="Minimize"
                        className="grid h-8 w-8 place-items-center rounded-full text-neutral-500 transition-colors hover:bg-black/5 hover:text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                    >
                        <Minus size={16} />
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close chat"
                        title="Close"
                        className="grid h-8 w-8 place-items-center rounded-full text-neutral-500 transition-colors hover:bg-black/5 hover:text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                    >
                        <X size={16} />
                    </button>
                </div>
            </header>

            {/* Messages */}
            <div
                data-lenis-prevent
                className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4"
            >
                {messages.map((msg) => (
                    <ChatMessage key={msg.id} message={msg} />
                ))}

                {messages.length <= 1 && !isSending && (
                    <div className="pt-2">
                        <p className="mb-2 font-mono-label text-[10px] font-semibold uppercase tracking-[0.08em] text-[#888888]">
                            Suggested questions
                        </p>
                        <SuggestedQuestions
                            questions={SUGGESTED_QUESTIONS}
                            onSelect={onSendMessage}
                            disabled={isSending}
                        />
                    </div>
                )}

                {isSending && (
                    <div className="flex justify-start" aria-live="polite">
                        <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-[#EAEAEA] bg-[#F8FBFF] px-4 py-3">
                            <span className="h-2 w-2 animate-bounce rounded-full bg-[#0084FF] [animation-delay:-0.2s]" />
                            <span className="h-2 w-2 animate-bounce rounded-full bg-[#0084FF] [animation-delay:-0.1s]" />
                            <span className="h-2 w-2 animate-bounce rounded-full bg-[#0084FF]" />
                        </div>
                    </div>
                )}

                {errorMessage && (
                    <div
                        role="alert"
                        className="flex items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
                    >
                        <div className="flex items-start gap-2">
                            <AlertCircle size={15} className="mt-0.5 shrink-0 text-amber-600" />
                            <span>{errorMessage}</span>
                        </div>
                        <button
                            type="button"
                            onClick={onRetry}
                            className="shrink-0 rounded-full bg-white px-3 py-1 font-semibold text-amber-900 shadow-sm transition-colors hover:bg-amber-100"
                        >
                            Retry
                        </button>
                    </div>
                )}

                <div ref={endRef} />
            </div>

            {/* Input */}
            <form
                onSubmit={handleSubmit}
                className="border-t border-[#EAEAEA] bg-white px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
            >
                <div className="flex items-end gap-2 rounded-2xl border border-[#EAEAEA] bg-[#F8FBFF] p-2 focus-within:border-[#0084FF]">
                    <textarea
                        ref={inputRef}
                        rows={1}
                        maxLength={1000}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask anything about Gufran..."
                        aria-label="Message Gufran AI"
                        className="max-h-24 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-[#111111] placeholder:text-[#888888] focus:outline-none"
                    />
                    {isSending && onStop ? (
                        <button
                            type="button"
                            onClick={onStop}
                            aria-label="Stop generating"
                            title="Stop generating"
                            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-neutral-200 text-[#111111] shadow-sm transition-colors hover:bg-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                        >
                            <Square size={13} fill="currentColor" />
                        </button>
                    ) : (
                        <button
                            type="submit"
                            disabled={!input.trim() || isSending}
                            aria-label="Send message"
                            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#0084FF] text-white shadow-sm transition-colors hover:bg-[#0070E0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <Send size={15} />
                        </button>
                    )}
                </div>
                {input.length > 800 && (
                    <p className="mt-1 text-right font-mono-label text-[10px] text-neutral-400">
                        {input.length} / 1000
                    </p>
                )}
            </form>
        </motion.section>
    );
}
