import TechLogo from "../TechLogo.jsx";

export default function TechnologyBadge({ tech }) {
    return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCEEFF] bg-[#F4F9FF] px-2.5 py-1 text-[11px] font-medium text-[#0066CC] transition-colors duration-200 hover:border-[#0084FF]/40 hover:bg-[#EBF5FF]">
            <TechLogo id={tech.id} className="h-3 w-3" />
            <span>{tech.name}</span>
        </span>
    );
}
