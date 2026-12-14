import { Fragment } from "react";

function renderInlineMarkdown(text) {
    const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)]+\))/g);
    return tokens.map((token, idx) => {
        if (token.startsWith("**") && token.endsWith("**")) {
            return (
                <strong key={idx} className="font-semibold">
                    {token.slice(2, -2)}
                </strong>
            );
        }
        if (token.startsWith("`") && token.endsWith("`")) {
            return (
                <code
                    key={idx}
                    className="rounded bg-black/5 px-1.5 py-0.5 font-mono-label text-[12px]"
                >
                    {token.slice(1, -1)}
                </code>
            );
        }
        const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
        if (linkMatch) {
            return (
                <a
                    key={idx}
                    href={linkMatch[2]}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-[#0084FF] underline underline-offset-2 hover:text-[#0066CC]"
                >
                    {linkMatch[1]}
                </a>
            );
        }
        return <Fragment key={idx}>{token}</Fragment>;
    });
}

function MarkdownContent({ content }) {
    const lines = String(content || "").split("\n");
    const blocks = [];
    let listItems = [];

    const flushList = (keyPrefix) => {
        if (listItems.length > 0) {
            blocks.push(
                <ul key={`${keyPrefix}-list`} className="my-1.5 list-disc space-y-1 pl-4">
                    {listItems.map((item, i) => (
                        <li key={i}>{renderInlineMarkdown(item)}</li>
                    ))}
                </ul>
            );
            listItems = [];
        }
    };

    lines.forEach((line, idx) => {
        const trimmed = line.trim();
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
            listItems.push(trimmed.slice(2));
        } else {
            flushList(`b-${idx}`);
            if (trimmed.length > 0) {
                blocks.push(
                    <p key={`p-${idx}`} className={idx > 0 ? "mt-1.5" : ""}>
                        {renderInlineMarkdown(trimmed)}
                    </p>
                );
            }
        }
    });
    flushList("end");

    return <div className="text-sm leading-relaxed">{blocks}</div>;
}

export default function ChatMessage({ message }) {
    const isUser = message.role === "user";

    return (
        <div className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
            <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
                    isUser
                        ? "rounded-br-sm bg-[#0084FF] text-white shadow-[0_6px_18px_rgba(0,132,255,0.2)]"
                        : "rounded-bl-sm border border-[#EAEAEA] bg-[#F8FBFF] text-[#111111]"
                }`}
            >
                {isUser ? (
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                ) : (
                    <MarkdownContent content={message.content} />
                )}
            </div>
            {message.timestamp ? (
                <span className="mt-1 px-1 font-mono-label text-[10px] text-neutral-400">
                    {message.timestamp}
                </span>
            ) : null}
        </div>
    );
}
