import {
    Award,
    BadgeCheck,
    BookOpen,
    ExternalLink,
    FileCheck2,
    Github,
    Layers,
    Trophy,
} from "lucide-react";

const EVIDENCE_META = {
    github: { label: "GitHub Repository", Icon: Github },
    live: { label: "Live Application", Icon: ExternalLink },
    docs: { label: "Technical Docs", Icon: BookOpen },
    architecture: { label: "Architecture", Icon: Layers },
    tests: { label: "Test Report", Icon: FileCheck2 },
    certificate: { label: "Certificate", Icon: Award },
    event: { label: "Event Reference", Icon: Trophy },
    credential: { label: "Credential", Icon: BadgeCheck },
};

export default function EvidenceLinks({ items = [], dark = false }) {
    const verified = items.filter((item) => Boolean(item?.url));
    if (!verified.length) return null;

    return (
        <div className="flex flex-wrap gap-2" aria-label="Verified evidence and credentials">
            {verified.map((item, idx) => {
                const meta = EVIDENCE_META[item.type] || EVIDENCE_META.credential;
                const Icon = meta.Icon;
                const isInternalAnchor = item.url.startsWith("#");

                return (
                    <a
                        key={`${item.type}-${idx}`}
                        href={item.url}
                        target={isInternalAnchor ? undefined : "_blank"}
                        rel={isInternalAnchor ? undefined : "noreferrer"}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                            dark
                                ? "bg-white/15 text-white hover:bg-white/25"
                                : "bg-[#F4F9FF] text-[#0066CC] hover:bg-[#EBF5FF]"
                        }`}
                    >
                        <Icon size={13} aria-hidden="true" />
                        <span>{item.label || meta.label}</span>
                    </a>
                );
            })}
        </div>
    );
}
