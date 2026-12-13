import { motion } from "framer-motion";
import { Download, Github, Linkedin } from "lucide-react";
import { Cloud, EASE } from "./anim.jsx";
import { IMAGES, PROFILE } from "../data/content.js";
import ContactForm from "./ContactForm.jsx";

export default function Footer() {
    return (
        <footer
            id="contact"
            data-testid="footer"
            className="relative overflow-hidden bg-gradient-to-b from-white via-[#5FB0FF] to-[#007AFF] text-white"
        >
            <motion.div
                className="pointer-events-none absolute -left-24 top-28 w-[380px] text-white md:w-[580px]"
                animate={{ x: [0, 50, 0] }}
                transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
                aria-hidden="true"
            >
                <Cloud className="w-full opacity-25" />
            </motion.div>
            <motion.div
                className="pointer-events-none absolute -right-24 bottom-24 w-[420px] text-white md:w-[640px]"
                animate={{ x: [0, -55, 0] }}
                transition={{ duration: 26, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                aria-hidden="true"
            >
                <Cloud className="w-full opacity-25" />
            </motion.div>

            <div className="relative z-10 mx-auto max-w-[1320px] px-6 pt-24 md:px-12 md:pt-32">
                <div className="grid items-start gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
                    {/* Left column: Headline, intro, email, social, resume & workspace card */}
                    <div className="space-y-10">
                        <div data-testid="footer-heading">
                            <h2 className="font-display text-[clamp(36px,4.8vw,66px)] font-semibold leading-[1.06] tracking-[-0.035em] drop-shadow-sm">
                                Let&apos;s build something{" "}
                                <span className="font-hand px-1.5 text-[1.15em] font-medium">
                                    meaningful
                                </span>{" "}
                                together.
                            </h2>
                            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/90 md:text-lg">
                                Have an interesting idea, engineering opportunity, or project in
                                mind? I&apos;d be glad to connect.
                            </p>
                        </div>

                        <div className="grid gap-8 border-t border-white/25 pt-8 sm:grid-cols-2">
                            <div data-testid="footer-email-block">
                                <p className="font-mono-label text-xs uppercase tracking-[0.1em] text-white/80">
                                    Email
                                </p>
                                <a
                                    href={`mailto:${PROFILE.email}`}
                                    data-testid="footer-email"
                                    className="mt-2 inline-block break-all text-base font-medium underline-offset-4 transition-colors hover:underline md:text-lg"
                                >
                                    {PROFILE.email}
                                </a>
                            </div>

                            <div data-testid="footer-social-block">
                                <p className="font-mono-label text-xs uppercase tracking-[0.1em] text-white/80">
                                    Connect
                                </p>
                                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                                    <a
                                        href={PROFILE.github}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="GitHub Profile"
                                        data-testid="footer-github"
                                        className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#111111] shadow-md transition-transform duration-300 hover:-translate-y-0.5"
                                    >
                                        <Github size={17} />
                                    </a>
                                    <a
                                        href={PROFILE.linkedin}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="LinkedIn Profile"
                                        data-testid="footer-linkedin"
                                        className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#111111] shadow-md transition-transform duration-300 hover:-translate-y-0.5"
                                    >
                                        <Linkedin size={17} />
                                    </a>
                                    <a
                                        href={PROFILE.x}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="X Profile"
                                        data-testid="footer-x"
                                        className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#111111] shadow-md transition-transform duration-300 hover:-translate-y-0.5"
                                    >
                                        <svg
                                            width="15"
                                            height="15"
                                            viewBox="0 0 24 24"
                                            fill="currentColor"
                                            aria-hidden="true"
                                        >
                                            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                        </svg>
                                    </a>
                                    <a
                                        href={PROFILE.resume}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="Download Resume"
                                        data-testid="footer-resume"
                                        className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-[#111111] shadow-md transition-transform duration-300 hover:-translate-y-0.5"
                                    >
                                        <Download size={15} /> Resume
                                    </a>
                                </div>
                            </div>
                        </div>

                        <motion.div
                            initial={{ opacity: 0, y: 28, rotate: -3 }}
                            whileInView={{ opacity: 1, y: 0, rotate: 1.5 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{ duration: 0.85, ease: EASE }}
                            className="w-full max-w-[380px] overflow-hidden rounded-[22px] border-4 border-white/40 bg-white/20 shadow-[0_24px_60px_rgba(0,40,100,0.28)] backdrop-blur-md"
                            data-testid="footer-media-card"
                        >
                            <img
                                src={IMAGES.desk}
                                alt="Engineering workspace"
                                loading="lazy"
                                className="aspect-[16/9] w-full object-cover"
                            />
                        </motion.div>
                    </div>

                    {/* Right column: Compact Contact Form */}
                    <div>
                        <ContactForm />
                    </div>
                </div>

                <div
                    className="mt-14 border-t border-white/20 py-6 text-xs font-semibold text-white/85"
                    data-testid="footer-copyright"
                >
                    © 2026 {PROFILE.firstName} {PROFILE.lastName} · {PROFILE.title}
                </div>
            </div>

            <div
                aria-hidden="true"
                className="pointer-events-none relative w-full select-none overflow-hidden px-4 pb-2 text-center font-expanded text-[clamp(44px,13.2vw,200px)] font-extrabold leading-[0.9] tracking-[-0.02em]"
                data-testid="footer-giant-name"
            >
                <span className="inline-block bg-gradient-to-t from-white/10 via-white/30 to-white/55 bg-clip-text text-transparent">
                    {PROFILE.firstName.toUpperCase()}
                </span>
            </div>
        </footer>
    );
}
