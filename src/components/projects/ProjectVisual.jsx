function FlyoutIllustration({ className = "" }) {
    return (
        <svg
            viewBox="0 0 160 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`h-full w-full ${className}`}
            aria-label="Flyout Tours booking and payment interface illustration"
        >
            <rect width="160" height="160" rx="20" fill="url(#flyBg)" />
            <defs>
                <linearGradient id="flyBg" x1="0" y1="0" x2="160" y2="160" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#EFF6FF" />
                    <stop offset="100%" stopColor="#DCEBFF" />
                </linearGradient>
            </defs>
            <rect x="20" y="24" width="110" height="106" rx="14" fill="#FFFFFF" stroke="#CFE3FC" strokeWidth="1.5" />
            <rect x="20" y="24" width="110" height="22" rx="14" fill="#F4F9FF" />
            <circle cx="34" cy="35" r="3" fill="#60A5FA" />
            <circle cx="44" cy="35" r="3" fill="#93C5FD" />
            <circle cx="54" cy="35" r="3" fill="#BFDBFE" />

            <path d="M34 62L38 66L45 59" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="52" y="60" width="58" height="6" rx="3" fill="#CBD5E1" />
            <path d="M34 84L38 88L45 81" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="52" y="82" width="48" height="6" rx="3" fill="#CBD5E1" />
            <path d="M34 106L38 110L45 103" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="52" y="104" width="38" height="6" rx="3" fill="#CBD5E1" />

            <rect x="100" y="96" width="40" height="40" rx="12" fill="#2563EB" />
            <path d="M112 116L117.5 121.5L128 110.5" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

function AegisIllustration({ className = "" }) {
    return (
        <svg
            viewBox="0 0 160 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`h-full w-full ${className}`}
            aria-label="Loan Sentry explainable AI scoring illustration"
        >
            <rect width="160" height="160" rx="20" fill="url(#aegisBg)" />
            <defs>
                <linearGradient id="aegisBg" x1="0" y1="0" x2="160" y2="160" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#EFF6FF" />
                    <stop offset="100%" stopColor="#DCEBFF" />
                </linearGradient>
            </defs>
            <rect x="18" y="24" width="84" height="112" rx="14" fill="#FFFFFF" stroke="#CFE3FC" strokeWidth="1.5" />
            <circle cx="34" cy="46" r="4" fill="#2563EB" />
            <rect x="44" y="43" width="42" height="6" rx="3" fill="#CBD5E1" />
            <circle cx="34" cy="68" r="4" fill="#93C5FD" />
            <rect x="44" y="65" width="46" height="6" rx="3" fill="#E2E8F0" />
            <circle cx="34" cy="90" r="4" fill="#2563EB" />
            <rect x="44" y="87" width="36" height="6" rx="3" fill="#CBD5E1" />
            <circle cx="34" cy="112" r="4" fill="#93C5FD" />
            <rect x="44" y="109" width="44" height="6" rx="3" fill="#E2E8F0" />

            <rect x="86" y="42" width="56" height="76" rx="14" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="1.5" />
            <rect x="98" y="56" width="32" height="32" rx="10" fill="#EFF6FF" />
            <path d="M114 63L123 67V74C123 79.5 119.2 84.4 114 86C108.8 84.4 105 79.5 105 74V67L114 63Z" fill="#2563EB" />
            <rect x="98" y="96" width="32" height="6" rx="3" fill="#93C5FD" />
        </svg>
    );
}

function AgentAscendIllustration({ className = "" }) {
    return (
        <svg
            viewBox="0 0 160 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`h-full w-full ${className}`}
            aria-label="Agent Ascend multi-model AI orchestration illustration"
        >
            <rect width="160" height="160" rx="20" fill="url(#agentBg)" />
            <defs>
                <linearGradient id="agentBg" x1="0" y1="0" x2="160" y2="160" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#EFF6FF" />
                    <stop offset="100%" stopColor="#DCEBFF" />
                </linearGradient>
            </defs>
            {/* Connector lines */}
            <path d="M68 80H86M86 42V118M86 42H98M86 80H98M86 118H98" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />

            {/* Left AI Agent Node */}
            <rect x="20" y="56" width="48" height="48" rx="14" fill="#2563EB" />
            <rect x="31" y="69" width="26" height="20" rx="7" fill="#FFFFFF" />
            <circle cx="39" cy="79" r="2.8" fill="#2563EB" />
            <circle cx="49" cy="79" r="2.8" fill="#2563EB" />
            <line x1="44" y1="64" x2="44" y2="69" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />

            {/* Right Orchestrated Step Nodes */}
            <rect x="98" y="26" width="42" height="32" rx="10" fill="#FFFFFF" stroke="#CFE3FC" strokeWidth="1.5" />
            <path d="M115 37L125 42L115 47V37Z" fill="#2563EB" />

            <rect x="98" y="64" width="42" height="32" rx="10" fill="#FFFFFF" stroke="#CFE3FC" strokeWidth="1.5" />
            <circle cx="119" cy="80" r="6" stroke="#2563EB" strokeWidth="2.2" />

            <rect x="98" y="102" width="42" height="32" rx="10" fill="#FFFFFF" stroke="#CFE3FC" strokeWidth="1.5" />
            <rect x="111" y="113" width="16" height="4" rx="2" fill="#2563EB" />
            <rect x="111" y="120" width="12" height="4" rx="2" fill="#93C5FD" />
        </svg>
    );
}

function CateringIllustration({ className = "" }) {
    return (
        <svg
            viewBox="0 0 160 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`h-full w-full ${className}`}
            aria-label="Cloud Catering storefront and subscription interface illustration"
        >
            <rect width="160" height="160" rx="20" fill="url(#catBg)" />
            <defs>
                <linearGradient id="catBg" x1="0" y1="0" x2="160" y2="160" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#EFF6FF" />
                    <stop offset="100%" stopColor="#DCEBFF" />
                </linearGradient>
            </defs>
            <rect x="18" y="22" width="124" height="116" rx="14" fill="#FFFFFF" stroke="#CFE3FC" strokeWidth="1.5" />
            <rect x="18" y="22" width="124" height="20" rx="14" fill="#F4F9FF" />
            <circle cx="30" cy="32" r="2.8" fill="#60A5FA" />
            <circle cx="39" cy="32" r="2.8" fill="#93C5FD" />
            <circle cx="48" cy="32" r="2.8" fill="#BFDBFE" />

            {/* Main featured meal card */}
            <rect x="28" y="52" width="60" height="74" rx="10" fill="#EFF6FF" />
            <rect x="40" y="66" width="36" height="32" rx="8" fill="#60A5FA" />
            <rect x="38" y="106" width="40" height="5" rx="2.5" fill="#93C5FD" />
            <rect x="44" y="114" width="28" height="4" rx="2" fill="#BFDBFE" />

            {/* Side add-on tiles */}
            <rect x="96" y="52" width="36" height="34" rx="9" fill="#F4F9FF" stroke="#DCEBFF" />
            <circle cx="114" cy="69" r="8" fill="#93C5FD" />
            <rect x="96" y="92" width="36" height="34" rx="9" fill="#F4F9FF" stroke="#DCEBFF" />
            <rect x="106" y="102" width="16" height="14" rx="4" fill="#2563EB" />
        </svg>
    );
}

function VaaniIllustration({ className = "" }) {
    return (
        <svg
            viewBox="0 0 160 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`h-full w-full ${className}`}
            aria-label="Vaani Voice Agent conversational ordering illustration"
        >
            <rect width="160" height="160" rx="20" fill="url(#vaaniBg)" />
            <defs>
                <linearGradient id="vaaniBg" x1="0" y1="0" x2="160" y2="160" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#EFF6FF" />
                    <stop offset="100%" stopColor="#DCEBFF" />
                </linearGradient>
            </defs>
            <rect x="24" y="28" width="112" height="104" rx="16" fill="#FFFFFF" stroke="#CFE3FC" strokeWidth="1.5" />
            <rect x="44" y="64" width="8" height="32" rx="4" fill="#93C5FD" />
            <rect x="60" y="50" width="8" height="60" rx="4" fill="#2563EB" />
            <rect x="76" y="42" width="8" height="76" rx="4" fill="#0084FF" />
            <rect x="92" y="54" width="8" height="52" rx="4" fill="#2563EB" />
            <rect x="108" y="68" width="8" height="24" rx="4" fill="#93C5FD" />
        </svg>
    );
}

function CollegeFaqIllustration({ className = "" }) {
    return (
        <svg
            viewBox="0 0 160 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`h-full w-full ${className}`}
            aria-label="College FAQ Assistant RAG chatbot illustration"
        >
            <rect width="160" height="160" rx="20" fill="url(#faqBg)" />
            <defs>
                <linearGradient id="faqBg" x1="0" y1="0" x2="160" y2="160" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#EFF6FF" />
                    <stop offset="100%" stopColor="#DCEBFF" />
                </linearGradient>
            </defs>
            <rect x="22" y="24" width="76" height="92" rx="12" fill="#FFFFFF" stroke="#CFE3FC" strokeWidth="1.5" />
            <rect x="34" y="40" width="44" height="6" rx="3" fill="#2563EB" />
            <rect x="34" y="54" width="52" height="5" rx="2.5" fill="#CBD5E1" />
            <rect x="34" y="66" width="48" height="5" rx="2.5" fill="#E2E8F0" />
            <rect x="34" y="78" width="38" height="5" rx="2.5" fill="#E2E8F0" />
            <rect x="64" y="74" width="74" height="58" rx="14" fill="#2563EB" />
            <rect x="78" y="92" width="46" height="6" rx="3" fill="#FFFFFF" />
            <rect x="78" y="105" width="32" height="6" rx="3" fill="#BFDBFE" />
        </svg>
    );
}

const ILLUSTRATION_MAP = {
    "flyout-tours": FlyoutIllustration,
    "aegis-risk": AegisIllustration,
    "cortex-flow": AgentAscendIllustration,
    "agent-ascend": AgentAscendIllustration,
    "cloud-catering": CateringIllustration,
    "vaani-voice-agent": VaaniIllustration,
    "college-faq-assistant": CollegeFaqIllustration,
};

export default function ProjectVisual({ project, className = "" }) {
    const Illustration = ILLUSTRATION_MAP[project.slug] || CateringIllustration;
    return <Illustration className={className} />;
}
