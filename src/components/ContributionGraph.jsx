import { motion, useReducedMotion } from "framer-motion";

export const PORTFOLIO_BLUE_SCALE = [
    "var(--cj-gh-0, #F1F5F9)",
    "var(--cj-gh-1, #BFDBFE)",
    "var(--cj-gh-2, #60A5FA)",
    "var(--cj-gh-3, #2563EB)",
    "var(--cj-gh-4, #0756D8)",
];

export const PORTFOLIO_AMBER_SCALE = [
    "var(--cj-lc-0, #F1F5F9)",
    "var(--cj-lc-1, #FDE68A)",
    "var(--cj-lc-2, #FBBF24)",
    "var(--cj-lc-3, #F59E0B)",
    "var(--cj-lc-4, #D97706)",
];

export const ACTIVITY_LEVEL_LABELS = [
    "No activity",
    "Low activity",
    "Moderate activity",
    "High activity",
    "Peak activity",
];

const DEFAULT_MONTHS = [
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
];
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

function formatTooltip(day) {
    const date = new Date(`${day.date}T12:00:00`);
    return `${day.count} contribution${day.count !== 1 ? "s" : ""} · ${date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
    })}`;
}

export function ContributionGraph({
    data,
    colorScale = PORTFOLIO_BLUE_SCALE,
    cellSize = 13,
    showDayLabels = true,
    months = DEFAULT_MONTHS,
}) {
    const prefersReducedMotion = useReducedMotion();
    const gap = cellSize <= 10 ? 2 : 3;

    return (
        <div className="coding-graph-scroll">
            <div className="coding-graph-shell">
                <div
                    className="coding-months"
                    style={{
                        gridTemplateColumns: `${showDayLabels ? 28 : 0}px repeat(${months.length}, 1fr)`,
                        columnGap: gap,
                    }}
                >
                    <span />
                    {months.map((month, index) => (
                        <span key={`${month}-${index}`}>{month}</span>
                    ))}
                </div>

                <div className="coding-graph-row">
                    {showDayLabels && (
                        <div className="coding-day-labels" style={{ gap }}>
                            {DAY_LABELS.map((label, index) => (
                                <span
                                    key={index}
                                    style={{ height: cellSize, display: "flex", alignItems: "center" }}
                                >
                                    {label}
                                </span>
                            ))}
                        </div>
                    )}

                    <div className="coding-graph-grid" style={{ gap }}>
                        {data.map((week, weekIndex) => (
                            <motion.div
                                key={weekIndex}
                                className="coding-graph-week"
                                style={{ gap }}
                                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-80px" }}
                                transition={
                                    prefersReducedMotion
                                        ? { duration: 0 }
                                        : { duration: 0.25, delay: weekIndex * 0.008, ease: "easeOut" }
                                }
                            >
                                {week.map((day) => (
                                    <span
                                        key={day.date}
                                        className="coding-graph-cell"
                                        title={formatTooltip(day)}
                                        data-tooltip={formatTooltip(day)}
                                        style={{
                                            width: cellSize,
                                            height: cellSize,
                                            background: day.isFuture
                                                ? "#F8FAFC"
                                                : colorScale[day.level] ?? colorScale[0],
                                            opacity: day.isFuture ? 0.55 : 1,
                                        }}
                                    />
                                ))}
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export function ContributionLegend({ colorScale = PORTFOLIO_BLUE_SCALE }) {
    return (
        <div className="coding-legend">
            <span>Less</span>
            <div className="coding-legend-squares">
                {colorScale.map((color) => (
                    <span key={color} style={{ background: color }} />
                ))}
            </div>
            <span>More</span>
        </div>
    );
}
