export default function SuggestedQuestions({ questions, onSelect, disabled }) {
    if (!questions?.length) return null;

    return (
        <div className="flex flex-wrap gap-1.5" aria-label="Suggested questions">
            {questions.map((q) => (
                <button
                    key={q}
                    type="button"
                    disabled={disabled}
                    onClick={() => onSelect(q)}
                    className="rounded-full border border-[#DCEEFF] bg-[#F4F9FF] px-3 py-1.5 text-left text-xs font-medium text-[#0066CC] transition-colors hover:border-[#0084FF]/40 hover:bg-[#EBF5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {q}
                </button>
            ))}
        </div>
    );
}
