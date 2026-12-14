import { useState } from "react";
import { z } from "zod";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";

const contactSchema = z.object({
    name: z.string().trim().min(2, "Please enter your full name.").max(100),
    email: z.string().trim().email("Please enter a valid email address.").max(160),
    subject: z.string().trim().min(2, "Please enter a subject or inquiry type.").max(150),
    message: z
        .string()
        .trim()
        .min(10, "Message must be at least 10 characters.")
        .max(2000, "Message must be under 2,000 characters."),
});

const API_BASE = process.env.REACT_APP_CHAT_API_URL || "";

const INITIAL_VALUES = {
    name: "",
    email: "",
    subject: "",
    message: "",
    website: "", // honeypot
};

export default function ContactForm() {
    const [values, setValues] = useState(INITIAL_VALUES);
    const [errors, setErrors] = useState({});
    const [status, setStatus] = useState("idle"); // idle | submitting | success | error
    const [serverMessage, setServerMessage] = useState("");

    const handleChange = (field) => (e) => {
        const nextVal = e.target.value;
        setValues((prev) => ({ ...prev, [field]: nextVal }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: undefined }));
        }
        if (status === "error" || status === "success") {
            setStatus("idle");
            setServerMessage("");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (status === "submitting") return;

        const parsed = contactSchema.safeParse(values);
        if (!parsed.success) {
            const fieldErrors = {};
            parsed.error.issues.forEach((issue) => {
                const key = issue.path[0];
                if (key && !fieldErrors[key]) {
                    fieldErrors[key] = issue.message;
                }
            });
            setErrors(fieldErrors);
            return;
        }

        setStatus("submitting");
        setServerMessage("");

        try {
            const response = await fetch(`${API_BASE}/api/contact`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...parsed.data,
                    website: values.website,
                }),
            });

            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(
                    data?.detail || "Unable to send your message right now. Please try again."
                );
            }

            setStatus("success");
            setServerMessage(
                data?.message || "Thanks for reaching out! Your message has been delivered."
            );
            setValues(INITIAL_VALUES);
            setErrors({});
        } catch (err) {
            setStatus("error");
            setServerMessage(
                err?.message ||
                    "Delivery failed. You can also email me directly at gufranahmed0921@gmail.com."
            );
        }
    };

    const inputClass =
        "w-full rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-white/65 backdrop-blur-md transition-all duration-200 hover:border-white/40 focus:border-[#93C5FD] focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#0084FF]/30";

    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            data-testid="contact-form"
            className="rounded-[24px] border border-white/25 bg-[#062447]/30 p-6 shadow-[0_24px_60px_rgba(0,40,100,0.22)] backdrop-blur-xl md:p-7"
        >
            <div className="mb-5">
                <p className="font-mono-label text-xs uppercase tracking-[0.1em] text-white/80">
                    Send a Message
                </p>
                <p className="mt-1 text-sm text-white/85">
                    Share a role, project, or engineering question.
                </p>
            </div>

            {/* Honeypot field for basic spam protection */}
            <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                    id="contact-website"
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.website}
                    onChange={handleChange("website")}
                />
            </div>

            <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="contact-name" className="mb-1.5 block text-xs font-medium text-white/90">
                            Full name
                        </label>
                        <input
                            id="contact-name"
                            name="name"
                            type="text"
                            required
                            value={values.name}
                            onChange={handleChange("name")}
                            placeholder="Gufran Ahmed"
                            className={inputClass}
                        />
                        {errors.name ? (
                            <p className="mt-1 text-xs text-amber-200">{errors.name}</p>
                        ) : null}
                    </div>

                    <div>
                        <label htmlFor="contact-email" className="mb-1.5 block text-xs font-medium text-white/90">
                            Email address
                        </label>
                        <input
                            id="contact-email"
                            name="email"
                            type="email"
                            required
                            value={values.email}
                            onChange={handleChange("email")}
                            placeholder="you@example.com"
                            className={inputClass}
                        />
                        {errors.email ? (
                            <p className="mt-1 text-xs text-amber-200">{errors.email}</p>
                        ) : null}
                    </div>
                </div>

                <div>
                    <label htmlFor="contact-subject" className="mb-1.5 block text-xs font-medium text-white/90">
                        Subject or inquiry type
                    </label>
                    <input
                        id="contact-subject"
                        name="subject"
                        type="text"
                        required
                        value={values.subject}
                        onChange={handleChange("subject")}
                        placeholder="Software Engineering Opportunity / Project Inquiry"
                        className={inputClass}
                    />
                    {errors.subject ? (
                        <p className="mt-1 text-xs text-amber-200">{errors.subject}</p>
                    ) : null}
                </div>

                <div>
                    <label htmlFor="contact-message" className="mb-1.5 block text-xs font-medium text-white/90">
                        Message
                    </label>
                    <textarea
                        id="contact-message"
                        name="message"
                        rows={4}
                        required
                        value={values.message}
                        onChange={handleChange("message")}
                        placeholder="Tell me a bit about what you're building or looking for..."
                        className={`${inputClass} resize-y`}
                    />
                    {errors.message ? (
                        <p className="mt-1 text-xs text-amber-200">{errors.message}</p>
                    ) : null}
                </div>

                {status === "success" && (
                    <div
                        role="status"
                        className="flex items-start gap-2.5 rounded-xl border border-emerald-300/40 bg-emerald-500/20 px-3.5 py-2.5 text-xs text-white"
                    >
                        <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-200" />
                        <span>{serverMessage}</span>
                    </div>
                )}

                {status === "error" && (
                    <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-xl border border-amber-300/40 bg-amber-500/20 px-3.5 py-2.5 text-xs text-white"
                    >
                        <AlertCircle size={15} className="mt-0.5 shrink-0 text-amber-200" />
                        <span>{serverMessage}</span>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={status === "submitting"}
                    data-testid="contact-submit"
                    className="ui-btn-lift group inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#111111] shadow-lg hover:bg-white/95 hover:shadow-[0_12px_28px_rgba(0,65,145,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {status === "submitting" ? (
                        <>
                            <Loader2 size={16} className="animate-spin" />
                            Sending Message…
                        </>
                    ) : (
                        <>
                            <Send
                                size={15}
                                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                            />
                            Send Message
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}
