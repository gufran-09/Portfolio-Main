import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
    ArrowUpRight,
    Award,
    ChevronLeft,
    ChevronRight,
    Cloud,
    Code2,
    ExternalLink,
    FileText,
    Image as ImageIcon,
    Rocket,
    Trophy,
    X,
    ZoomIn,
} from "lucide-react";
import { EASE, InViewBlurLetters, SectionLabel, Separator } from "./anim.jsx";
import { ACHIEVEMENTS, CERTIFICATIONS } from "../data/credentials.js";
import TechLogo from "./TechLogo.jsx";

const CATEGORY_ICONS = {
    trophy: Trophy,
    code: Code2,
    cloud: Cloud,
    Competition: Trophy,
    Hackathon: Code2,
    Leadership: Cloud,
    "Engineering Impact": Rocket,
};

function collectImages(item) {
    const raw = [
        item.previewImage
            ? { src: item.previewImage, alt: item.previewAlt || item.title }
            : null,
        item.certificateImage
            ? { src: item.certificateImage, alt: `${item.title} certificate` }
            : null,
        ...(item.additionalImages || []).map((img, i) =>
            typeof img === "string"
                ? { src: img, alt: `${item.title} visual ${i + 2}` }
                : img
        ),
    ].filter((x) => x && x.src);

    const seen = new Set();
    return raw.filter((img) => {
        if (seen.has(img.src)) return false;
        seen.add(img.src);
        return true;
    });
}

function EvidenceLightbox({ viewer, onClose }) {
    const prefersReducedMotion = useReducedMotion();
    const closeRef = useRef(null);
    const prevFocusRef = useRef(null);
    const [idx, setIdx] = useState(0);

    useEffect(() => {
        setIdx(0);
    }, [viewer?.title]);

    useEffect(() => {
        if (!viewer) return undefined;
        prevFocusRef.current = document.activeElement;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 20);
        const onKey = (e) => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowRight" && viewer.images.length > 1) {
                setIdx((p) => (p + 1) % viewer.images.length);
            }
            if (e.key === "ArrowLeft" && viewer.images.length > 1) {
                setIdx((p) => (p - 1 + viewer.images.length) % viewer.images.length);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => {
            window.clearTimeout(focusTimer);
            window.removeEventListener("keydown", onKey);
            document.body.style.overflow = prevOverflow;
            if (prevFocusRef.current && typeof prevFocusRef.current.focus === "function") {
                prevFocusRef.current.focus();
            }
        };
    }, [viewer, onClose]);

    if (!viewer || !viewer.images?.length) return null;
    const active = viewer.images[idx] || viewer.images[0];

    return (
        <AnimatePresence>
            <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={`${viewer.title} visual evidence`}
                data-testid="evidence-lightbox"
                data-lenis-prevent
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={onClose}
                className="fixed inset-0 z-[95] flex items-center justify-center bg-[#061830]/80 p-4 backdrop-blur-md"
            >
                <div
                    onClick={(e) => e.stopPropagation()}
                    className="relative max-w-4xl overflow-hidden rounded-2xl border border-white/20 bg-white p-3 shadow-2xl sm:p-4"
                >
                    <div className="mb-3 flex items-center justify-between gap-4 px-1">
                        <div>
                            <p className="font-mono-label text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0084FF]">
                                {viewer.category}
                            </p>
                            <h3 className="font-display text-sm font-semibold text-[#111111] sm:text-base">
                                {viewer.title}
                            </h3>
                        </div>
                        <button
                            ref={closeRef}
                            type="button"
                            onClick={onClose}
                            aria-label="Close image viewer"
                            data-testid="lightbox-close"
                            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#F4F6F9] text-[#111111] transition-colors hover:bg-[#E5EAF2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                        >
                            <X size={17} />
                        </button>
                    </div>

                    <div className="relative overflow-hidden rounded-xl bg-[#F4F8FD] p-2">
                        <img
                            src={active.src}
                            alt={active.alt}
                            className="max-h-[75vh] w-full object-contain object-center"
                        />
                        {viewer.images.length > 1 && (
                            <>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setIdx((p) => (p - 1 + viewer.images.length) % viewer.images.length)
                                    }
                                    aria-label="Previous image"
                                    className="absolute left-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#111111] shadow-md"
                                >
                                    <ChevronLeft size={17} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIdx((p) => (p + 1) % viewer.images.length)}
                                    aria-label="Next image"
                                    className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#111111] shadow-md"
                                >
                                    <ChevronRight size={17} />
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}

function EvidencePreviewPanel({ item, images, logoId, Icon, onOpenLightbox, imgClassName }) {
    const primaryImage = images[0];

    if (primaryImage) {
        return (
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    onOpenLightbox({
                        title: item.title,
                        category: item.category || "Evidence",
                        images,
                    });
                }}
                aria-label={`Enlarge ${primaryImage.alt}`}
                className="group/img relative block w-full overflow-hidden rounded-xl text-left shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
            >
                <img
                    src={primaryImage.src}
                    alt={primaryImage.alt}
                    loading="lazy"
                    className={
                        imgClassName ||
                        "block h-auto max-h-[280px] w-full object-contain object-center transition-transform duration-300 group-hover/img:scale-[1.02] motion-reduce:transition-none"
                    }
                />
                <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#111111] shadow-sm backdrop-blur-sm">
                    <ZoomIn size={12} className="text-[#0084FF]" />
                    <span>Enlarge</span>
                </span>
            </button>
        );
    }

    return (
        <div className="flex h-full min-h-[160px] w-full flex-col items-center justify-center bg-gradient-to-br from-[#EEF6FF] via-[#E4F0FF] to-[#D6E9FF] p-4 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-[#0084FF] shadow-sm">
                {logoId ? (
                    <TechLogo id={logoId} className="h-7 w-7" />
                ) : (
                    <Icon size={22} aria-hidden="true" />
                )}
            </span>
            <p className="mt-2.5 text-xs font-semibold text-[#111827]">
                {item.verificationUrl ? "Verified Credential" : "Visual Evidence"}
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#606B7A]">
                <ImageIcon size={11} />
                <span>{item.verificationUrl ? "External verification linked" : "Photo upload pending"}</span>
            </p>
        </div>
    );
}

function AchievementCard({ item, index, onOpenLightbox }) {
    const prefersReducedMotion = useReducedMotion();
    const Icon = CATEGORY_ICONS[item.icon] || CATEGORY_ICONS[item.category] || Trophy;
    const images = useMemo(() => collectImages(item), [item]);
    const actionUrl = item.externalVerificationUrl || item.repositoryUrl || "";

    return (
        <motion.article
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE, delay: index * 0.05 }}
            data-testid={`achievement-card-${item.id}`}
            className="group relative overflow-hidden rounded-[20px] border border-[#EAEFF5] bg-white shadow-[0_10px_28px_rgba(15,23,42,0.04)] transition-all duration-250 hover:border-[#60A5FA]/80 hover:shadow-[0_18px_40px_rgba(0,132,255,0.12)] motion-reduce:transition-none"
        >
            <div className="flex flex-col md:flex-row md:items-center">
                {/* Left Content Column */}
                <div className="flex min-w-0 flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#F4F9FF] text-[#0084FF] transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none">
                                    <Icon size={17} aria-hidden="true" />
                                </span>
                                <span className="font-mono-label text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0084FF]">
                                    {item.category}
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                {item.date ? (
                                    <span className="font-mono-label text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-400">
                                        {item.date}
                                    </span>
                                ) : null}
                            </div>
                        </div>

                        <h3 className="mt-3.5 font-display text-lg font-semibold leading-snug tracking-[-0.02em] text-[#111827] sm:text-xl">
                            {item.title}
                        </h3>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#555555]">
                            <span>{item.organization}</span>
                            {item.recognition ? (
                                <span className="rounded-full bg-[#EBF5FF] px-2.5 py-0.5 font-semibold text-[#0066CC]">
                                    {item.recognition}
                                </span>
                            ) : null}
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
                            {item.description}
                        </p>
                    </div>

                    {/* Contextual Action Row */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-2">
                        {images.length > 0 ? (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onOpenLightbox({
                                        title: item.title,
                                        category: item.category,
                                        images,
                                    });
                                }}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066CC] transition-colors hover:text-[#004C99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                            >
                                <span>View Achievement</span>
                                <ArrowUpRight size={13} />
                            </button>
                        ) : actionUrl ? (
                            <a
                                href={actionUrl}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066CC] transition-colors hover:text-[#004C99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                            >
                                <span>View Repository</span>
                                <ArrowUpRight size={13} />
                            </a>
                        ) : (
                            <span className="text-[11px] font-medium text-[#606B7A]">
                                Verified milestone
                            </span>
                        )}
                    </div>
                </div>

                {/* Right Evidence Image Panel (Always Visible) */}
                <div className="flex w-full items-center justify-center px-5 pb-5 md:w-[46%] md:py-4 md:pl-0 md:pr-4">
                    <EvidencePreviewPanel
                        item={item}
                        images={images}
                        Icon={Icon}
                        onOpenLightbox={onOpenLightbox}
                    />
                </div>
            </div>
        </motion.article>
    );
}

function CertificationCard({ cert, index, onOpenLightbox }) {
    const prefersReducedMotion = useReducedMotion();
    const images = useMemo(() => collectImages(cert), [cert]);

    return (
        <motion.article
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE, delay: index * 0.05 }}
            data-testid={`certification-card-${cert.id}`}
            className="group relative overflow-hidden rounded-[20px] border border-[#EAEFF5] bg-white shadow-[0_10px_28px_rgba(15,23,42,0.04)] transition-all duration-250 hover:border-[#60A5FA]/80 hover:shadow-[0_16px_38px_rgba(0,132,255,0.12)] motion-reduce:transition-none"
        >
            <div className="flex flex-col sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                        <div className="flex items-start justify-between gap-3">
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#F4F9FF] text-[#0084FF] transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none">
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

                        <h4 className="mt-3.5 font-display text-base font-semibold leading-snug text-[#111827]">
                            {cert.title}
                        </h4>

                        <p className="mt-1 text-xs font-medium text-[#606B7A]">{cert.organization}</p>

                        {(cert.date || cert.credentialId) && (
                            <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 font-mono-label text-[11px] text-neutral-500">
                                {cert.date ? <span>Issued {cert.date}</span> : null}
                                {cert.credentialId ? <span>ID: {cert.credentialId}</span> : null}
                            </div>
                        )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0F2F5] pt-3.5">
                        <div className="flex flex-wrap gap-2">
                            {cert.verificationUrl ? (
                                <a
                                    href={cert.verificationUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0084FF] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0070E0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                                >
                                    <span>Verify Credential</span>
                                    <ExternalLink size={12} aria-hidden="true" />
                                </a>
                            ) : null}

                            {images.length > 0 ? (
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onOpenLightbox({
                                            title: cert.title,
                                            category: "Certification",
                                            images,
                                        });
                                    }}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F9FF] px-3.5 py-1.5 text-xs font-semibold text-[#0066CC] transition-colors hover:bg-[#EBF5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                                >
                                    <FileText size={12} aria-hidden="true" />
                                    <span>View Badge</span>
                                </button>
                            ) : null}
                        </div>
                    </div>
                </div>

                {/* Right Badge / Certificate Panel (Always Visible) */}
                <div className="flex w-full items-center justify-center px-5 pb-5 sm:w-[40%] sm:py-4 sm:pl-0 sm:pr-4">
                    <EvidencePreviewPanel
                        item={cert}
                        images={images}
                        logoId={cert.logoId}
                        Icon={Award}
                        onOpenLightbox={onOpenLightbox}
                    />
                </div>
            </div>
        </motion.article>
    );
}

export default function AchievementsCredentials() {
    const [lightboxViewer, setLightboxViewer] = useState(null);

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
                            <AchievementCard
                                key={item.id}
                                item={item}
                                index={idx}
                                onOpenLightbox={setLightboxViewer}
                            />
                        ))}
                    </div>
                </div>

                {/* Certifications Subsection */}
                <div className="mt-14">
                    <p className="mb-5 font-mono-label text-xs font-semibold uppercase tracking-[0.1em] text-neutral-500">
                        Verified Certifications
                    </p>
                    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {CERTIFICATIONS.map((cert, idx) => (
                            <CertificationCard
                                key={cert.id}
                                cert={cert}
                                index={idx}
                                onOpenLightbox={setLightboxViewer}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <EvidenceLightbox
                viewer={lightboxViewer}
                onClose={() => setLightboxViewer(null)}
            />
        </section>
    );
}
