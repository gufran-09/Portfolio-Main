import { motion, useReducedMotion } from "framer-motion";
import { Award, Cloud, ExternalLink, FileText, Rocket, Trophy } from "lucide-react";
import { EASE, InViewBlurLetters, SectionLabel, Separator } from "./anim.jsx";
import { ACHIEVEMENTS, CERTIFICATIONS } from "../data/credentials.js";
import EvidenceLinks from "./EvidenceLinks.jsx";
import TechLogo from "./TechLogo.jsx";

const CATEGORY_ICONS = {
    Hackathon: Trophy,
    Leadership: Cloud,
    "Engineering Impact": Rocket,
};

function AchievementCard({ item, index }) {
    const prefersReducedMotion = useReducedMotion();
    const Icon = CATEGORY_ICONS[item.category] || Trophy;

    return (
        <motion.article
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: EASE, delay: index * 0.06 }}
            className="group flex flex-col justify-between rounded-[20px] bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(0,132,255,0.08)]"
        >
            <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F4F9FF] text-[#0084FF] transition-transform duration-200 group-hover:scale-105">
                            <Icon size={17} aria-hidden="true" />
                        </span>
                        <span className="font-mono-label text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0084FF]">
                            {item.category}
                        </span>
                    </div>

                    {item.date ? (
                        <span className="font-mono-label text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-400">
                            {item.date}
                        </span>
                    ) : null}
                </div>

                <h3 className="mt-4 font-display text-xl font-semibold tracking-[-0.02em] text-[#111111]">
                    {item.title}
                </h3>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#555555]">
                    <span>{item.organization}</span>
                    {item.recognition ? (
                        <span className="rounded-full bg-[#EBF5FF] px-2.5 py-0.5 font-semibold text-[#0066CC]">
                            {item.recognition}
                        </span>
                    ) : null}
                </div>

                <p className="mt-3.5 text-sm leading-relaxed text-[#444444] md:text-[15px]">
                    {item.description}
                </p>
            </div>

            {item.evidence?.some((e) => Boolean(e?.url)) ? (
                <div className="mt-5 border-t border-[#F0F2F5] pt-4">
                    <EvidenceLinks items={item.evidence} />
                </div>
            ) : null}
        </motion.article>
    );
}

function CertificationCard({ cert, index }) {
    const prefersReducedMotion = useReducedMotion();

    return (
        <motion.article
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: EASE, delay: index * 0.06 }}
            className="group flex flex-col justify-between rounded-[20px] bg-white p-6 shadow-[0_10px_28px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(0,132,255,0.08)]"
        >
            <div>
                <div className="flex items-start justify-between gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#F4F9FF] text-[#0084FF] transition-transform duration-200 group-hover:scale-105">
                        {cert.logoId ? (
                            <TechLogo id={cert.logoId} className="h-5 w-5" />
                        ) : (
                            <Award size={19} aria-hidden="true" />
                        )}
                    </span>

                    {cert.score ? (
                        <span className="rounded-full bg-[#EBF5FF] px-3 py-1 font-mono-label text-[11px] font-semibold text-[#0066CC]">
                            Score: {cert.score}
                        </span>
                    ) : null}
                </div>

                <h4 className="mt-4 font-display text-base font-semibold leading-snug text-[#111111]">
                    {cert.title}
                </h4>

                <p className="mt-1 text-xs font-medium text-[#666666]">{cert.organization}</p>

                {(cert.date || cert.credentialId) && (
                    <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 font-mono-label text-[11px] text-neutral-500">
                        {cert.date ? <span>Issued {cert.date}</span> : null}
                        {cert.credentialId ? <span>ID: {cert.credentialId}</span> : null}
                    </div>
                )}
            </div>

            {(cert.verificationUrl || cert.certificateUrl) && (
                <div className="mt-5 flex flex-wrap gap-2 border-t border-[#F0F2F5] pt-4">
                    {cert.verificationUrl ? (
                        <a
                            href={cert.verificationUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#0084FF] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0070E0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                        >
                            <span>Verify Credential</span>
                            <ExternalLink size={12} aria-hidden="true" />
                        </a>
                    ) : null}

                    {cert.certificateUrl ? (
                        <a
                            href={cert.certificateUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F9FF] px-3.5 py-1.5 text-xs font-semibold text-[#0066CC] transition-colors hover:bg-[#EBF5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                        >
                            <FileText size={12} aria-hidden="true" />
                            <span>View Certificate</span>
                        </a>
                    ) : null}
                </div>
            )}
        </motion.article>
    );
}

export default function AchievementsCredentials() {
    return (
        <section
            id="beyond"
            aria-labelledby="credentials-heading"
            data-testid="achievements-credentials"
            className="scroll-mt-24 bg-[#FAFBFD] pb-20 md:pb-28"
        >
            <Separator bgClass="bg-[#FAFBFD]" />
            <div className="mx-auto max-w-[1320px] px-6 pt-14 md:px-12 md:pt-20">
                <div className="text-center">
                    <SectionLabel number="08">Achievements &amp; Credentials</SectionLabel>
                    <h2
                        id="credentials-heading"
                        className="mt-5 font-display text-[clamp(30px,4vw,52px)] font-semibold leading-[1.12] tracking-[-0.035em] text-[#111111]"
                    >
                        <InViewBlurLetters text="Recognition earned. Skills validated." />
                    </h2>
                    <p className="mx-auto mt-3 max-w-2xl text-base text-[#666666] md:text-lg">
                        A record of milestones, technical achievements, leadership, and
                        certifications that reflect my engineering journey.
                    </p>
                </div>

                {/* Achievements Subsection */}
                <div className="mt-14">
                    <p className="mb-5 font-mono-label text-xs font-semibold uppercase tracking-[0.1em] text-neutral-500">
                        Key Achievements &amp; Leadership
                    </p>
                    <div className="grid gap-5 md:grid-cols-2">
                        {ACHIEVEMENTS.map((item, idx) => (
                            <AchievementCard key={item.id} item={item} index={idx} />
                        ))}
                    </div>
                </div>

                {/* Certifications Subsection */}
                <div className="mt-14">
                    <p className="mb-5 font-mono-label text-xs font-semibold uppercase tracking-[0.1em] text-neutral-500">
                        Verified Certifications
                    </p>
                    <div className="grid gap-5 md:grid-cols-3">
                        {CERTIFICATIONS.map((cert, idx) => (
                            <CertificationCard key={cert.id} cert={cert} index={idx} />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
