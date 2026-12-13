import { ArrowDown, ArrowRight, CheckCircle2, Layers } from "lucide-react";

export default function ArchitectureDiagram({ architecture }) {
    if (!architecture?.lanes?.length) return null;

    return (
        <div className="rounded-2xl border border-[#EAEAEA] bg-[#F8FBFF] p-5 md:p-7">
            {architecture.summary ? (
                <p className="mb-6 text-sm leading-relaxed text-[#444444] md:text-[15px]">
                    {architecture.summary}
                </p>
            ) : null}

            {/* Lanes & Flow */}
            <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-center">
                {architecture.lanes.map((lane, idx) => (
                    <div key={lane.title} className="contents">
                        <div className="flex-1 rounded-2xl border border-[#DCEEFF] bg-white p-4 shadow-[0_6px_20px_rgba(0,132,255,0.05)]">
                            <div className="mb-3 flex items-center gap-2">
                                <Layers size={14} className="text-[#0084FF]" aria-hidden="true" />
                                <span className="font-mono-label text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0084FF]">
                                    {lane.title}
                                </span>
                            </div>

                            <div className="space-y-2.5">
                                {lane.nodes.map((node) => (
                                    <div
                                        key={node.name}
                                        className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] px-3.5 py-2.5"
                                    >
                                        <p className="font-display text-sm font-semibold text-[#111111]">
                                            {node.name}
                                        </p>
                                        <p className="mt-0.5 text-xs text-[#666666]">{node.role}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {idx < architecture.lanes.length - 1 && (
                            <div
                                className="flex items-center justify-center py-1 text-[#0084FF] md:px-1 md:py-0"
                                aria-hidden="true"
                            >
                                <ArrowRight size={18} className="hidden md:block" />
                                <ArrowDown size={18} className="block md:hidden" />
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Key Technical Decisions */}
            {architecture.decisions?.length ? (
                <div className="mt-6 border-t border-[#E2EEFC] pt-5">
                    <p className="mb-3 font-mono-label text-[11px] font-semibold uppercase tracking-[0.08em] text-[#666666]">
                        Key Technical Decisions
                    </p>
                    <ul className="space-y-2">
                        {architecture.decisions.map((decision, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-sm text-[#333333]">
                                <CheckCircle2
                                    size={15}
                                    className="mt-0.5 shrink-0 text-[#0084FF]"
                                    aria-hidden="true"
                                />
                                <span>{decision}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}
        </div>
    );
}
