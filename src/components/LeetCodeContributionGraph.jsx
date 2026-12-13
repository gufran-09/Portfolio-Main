import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ACTIVITY_LEVEL_LABELS, PORTFOLIO_AMBER_SCALE } from "./ContributionGraph.jsx";

export const LEETCODE_SCALE = PORTFOLIO_AMBER_SCALE;

function toNumber(v) {
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "string") {
        const parsed = Number(v);
        return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
}

export function calendarToGrid(calendar) {
    if (!calendar || typeof calendar !== "object") return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay() - 52 * 7);

    return Array.from({ length: 53 }, (_, wi) =>
        Array.from({ length: 7 }, (_, di) => {
            const d = new Date(start);
            d.setDate(start.getDate() + wi * 7 + di);

            const utcMidnight = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
            const unixKey = Math.floor(utcMidnight / 1000).toString();

            const isFuture = d > today;
            const count = isFuture ? 0 : Math.max(0, toNumber(calendar[unixKey]));
            const level =
                isFuture || count === 0
                    ? 0
                    : count === 1
                        ? 1
                        : count <= 3
                            ? 2
                            : count <= 6
                                ? 3
                                : 4;

            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, "0");
            const day = String(d.getDate()).padStart(2, "0");

            return {
                date: `${year}-${month}-${day}`,
                count,
                level,
                isFuture,
            };
        })
    );
}

function getMonthLabels(weeks) {
    const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const labels = [];
    let lastMonth = -1;
    weeks.forEach((week, wi) => {
        const month = new Date(`${week[0].date}T12:00:00`).getMonth();
        if (month !== lastMonth) {
            labels.push({ label: MONTHS[month], col: wi });
            lastMonth = month;
        }
    });
    return labels;
}

function Skeleton() {
    const CELL = 13;
    const GAP = 3;
    return (
        <div className="cj-skeleton-pulse" style={{ display: "flex", gap: GAP }}>
            {Array.from({ length: 53 }, (_, wi) => (
                <div key={wi} style={{ display: "flex", flexDirection: "column", gap: GAP }}>
                    {Array.from({ length: 7 }, (_, di) => (
                        <div
                            key={di}
                            style={{
                                width: CELL,
                                height: CELL,
                                borderRadius: 3,
                                background: "#EBF4FF",
                            }}
                        />
                    ))}
                </div>
            ))}
        </div>
    );
}

export function LeetCodeContributionGraph({ calendar, loading = false, error = false }) {
    const prefersReducedMotion = useReducedMotion();
    const weeks = useMemo(() => calendarToGrid(calendar), [calendar]);

    const totalLastYear = useMemo(
        () =>
            weeks
                ? weeks.flat().filter((d) => !d.isFuture).reduce((s, d) => s + d.count, 0)
                : 0,
        [weeks]
    );

    const monthLabels = useMemo(() => (weeks ? getMonthLabels(weeks) : []), [weeks]);

    const [hoveredDay, setHoveredDay] = useState(null);
    const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
    const [tooltipVisible, setTooltipVisible] = useState(false);
    const tooltipRef = useRef(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const CELL = 13;
    const GAP = 3;
    const STEP = CELL + GAP;

    function updatePos(e) {
        const tw = tooltipRef.current?.offsetWidth ?? 180;
        const th = tooltipRef.current?.offsetHeight ?? 32;
        setTooltipPos({
            x: Math.min(Math.max(e.clientX - tw / 2, 8), window.innerWidth - tw - 8),
            y: Math.max(e.clientY - th - 10, 8),
        });
    }

    function updateTooltipFromTarget(el) {
        const rect = el.getBoundingClientRect();
        const tw = tooltipRef.current?.offsetWidth ?? 220;
        const th = tooltipRef.current?.offsetHeight ?? 34;
        setTooltipPos({
            x: Math.min(Math.max(rect.left + rect.width / 2 - tw / 2, 8), window.innerWidth - tw - 8),
            y: Math.max(rect.top - th - 10, 8),
        });
    }

    const tooltipText = useMemo(() => {
        if (!hoveredDay) return "";
        if (hoveredDay.isFuture) return "Upcoming date · No submissions yet";
        const fmt = new Date(`${hoveredDay.date}T12:00:00`).toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric",
        });
        const levelLabel = ACTIVITY_LEVEL_LABELS[hoveredDay.level] || "No activity";
        return hoveredDay.count === 0
            ? `No submissions on ${fmt} · ${levelLabel}`
            : `${hoveredDay.count} submission${hoveredDay.count !== 1 ? "s" : ""} on ${fmt} · ${levelLabel}`;
    }, [hoveredDay]);

    const hasData = !!weeks;

    return (
        <>
            {mounted &&
                typeof document !== "undefined" &&
                createPortal(
                    <div
                        ref={tooltipRef}
                        role="status"
                        aria-live="polite"
                        style={{
                            position: "fixed",
                            left: tooltipPos.x,
                            top: tooltipPos.y,
                            pointerEvents: "none",
                            zIndex: 9999,
                            opacity: tooltipVisible && hoveredDay ? 1 : 0,
                            transition: prefersReducedMotion ? "none" : "opacity 0.1s ease",
                            background: "#ffffff",
                            border: "1px solid #eaeaea",
                            borderRadius: 10,
                            padding: "7px 12px",
                            fontSize: 12,
                            fontWeight: 500,
                            color: "#111111",
                            whiteSpace: "nowrap",
                            boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
                        }}
                    >
                        {tooltipText}
                    </div>,
                    document.body
                )}

            <div className="coding-graph-card">
                {loading && (
                    <div className="coding-graph-scroll">
                        <div style={{ width: "max-content" }}>
                            <div style={{ height: 20, marginBottom: 6 }} />
                            <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                                <div style={{ width: 22, flexShrink: 0 }} />
                                <Skeleton />
                            </div>
                        </div>
                        <div style={{ marginTop: 16, fontSize: 13, color: "#666666" }}>
                            Loading submissions from LeetCode…
                        </div>
                    </div>
                )}

                {!loading && (error || !hasData) && (
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            minHeight: 140,
                            gap: 8,
                            textAlign: "center",
                        }}
                    >
                        <p style={{ fontSize: 14, fontWeight: 500, color: "#444444", margin: 0 }}>
                            Couldn&apos;t load LeetCode submission calendar right now.
                        </p>
                    </div>
                )}

                {!loading && hasData && weeks && (
                    <div>
                        <div className="coding-graph-scroll">
                            <div style={{ width: "max-content", margin: "0 auto" }}>
                                <div style={{ position: "relative", height: 20, marginBottom: 6, paddingLeft: 30 }}>
                                    {monthLabels.map(({ label, col }) => (
                                        <span
                                            key={`${label}-${col}`}
                                            style={{
                                                position: "absolute",
                                                left: 30 + col * STEP,
                                                top: 0,
                                                fontSize: 11,
                                                fontWeight: 500,
                                                color: "#666666",
                                            }}
                                        >
                                            {label}
                                        </span>
                                    ))}
                                </div>

                                <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                                    <div
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: GAP,
                                            width: 22,
                                            flexShrink: 0,
                                        }}
                                    >
                                        {["", "Mon", "", "Wed", "", "Fri", ""].map((label, i) => (
                                            <div
                                                key={i}
                                                style={{
                                                    height: CELL,
                                                    display: "flex",
                                                    alignItems: "center",
                                                    fontSize: 10,
                                                    color: "#888888",
                                                }}
                                            >
                                                {label}
                                            </div>
                                        ))}
                                    </div>

                                    <div style={{ display: "flex", gap: GAP }}>
                                        {weeks.map((week, wi) => (
                                            <motion.div
                                                key={wi}
                                                style={{ display: "flex", flexDirection: "column", gap: GAP }}
                                                initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={
                                                    prefersReducedMotion
                                                        ? { duration: 0 }
                                                        : { duration: 0.18, delay: wi * 0.007, ease: "easeOut" }
                                                }
                                            >
                                                {week.map((day) => {
                                                    const isHovered = hoveredDay?.date === day.date;
                                                    const color = day.isFuture
                                                        ? "#F8FAFC"
                                                        : LEETCODE_SCALE[day.level];
                                                    return (
                                                        <div
                                                            key={day.date}
                                                            tabIndex={day.isFuture ? -1 : 0}
                                                            aria-label={day.isFuture ? "Future date" : `${day.count} submissions on ${day.date}`}
                                                            onMouseEnter={(e) => {
                                                                setHoveredDay(day);
                                                                setTooltipVisible(true);
                                                                updatePos(e);
                                                            }}
                                                            onMouseMove={updatePos}
                                                            onMouseLeave={() => {
                                                                setTooltipVisible(false);
                                                                setHoveredDay(null);
                                                            }}
                                                            onFocus={(e) => {
                                                                setHoveredDay(day);
                                                                setTooltipVisible(true);
                                                                updateTooltipFromTarget(e.currentTarget);
                                                            }}
                                                            onBlur={() => {
                                                                setTooltipVisible(false);
                                                                setHoveredDay(null);
                                                            }}
                                                            style={{
                                                                width: CELL,
                                                                height: CELL,
                                                                borderRadius: 3,
                                                                background: color,
                                                                border: isHovered
                                                                    ? "1.5px solid #D97706"
                                                                    : day.isFuture
                                                                        ? "1px solid rgba(15, 23, 42, 0.03)"
                                                                        : day.level === 0
                                                                            ? "1px solid rgba(15, 23, 42, 0.07)"
                                                                            : "1px solid rgba(217, 119, 6, 0.22)",
                                                                outline: "none",
                                                                flexShrink: 0,
                                                                cursor: day.isFuture ? "default" : "pointer",
                                                                transition: prefersReducedMotion
                                                                    ? "none"
                                                                    : "transform 0.12s ease, border-color 0.12s ease",
                                                                transform: isHovered ? "scale(1.22)" : "scale(1)",
                                                                position: "relative",
                                                                zIndex: isHovered ? 10 : 1,
                                                            }}
                                                        />
                                                    );
                                                })}
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginTop: 18,
                                paddingTop: 14,
                                borderTop: "1px solid #F0F0F0",
                                flexWrap: "wrap",
                                gap: 8,
                            }}
                        >
                            <span style={{ fontSize: 13, color: "#666666" }}>
                                <strong style={{ color: "#111111", fontWeight: 600 }}>
                                    {totalLastYear.toLocaleString()}
                                </strong>{" "}
                                submissions in the last year
                            </span>

                            <div className="coding-legend">
                                <span>Less</span>
                                <div className="coding-legend-squares">
                                    {LEETCODE_SCALE.map((color) => (
                                        <span key={color} style={{ background: color }} />
                                    ))}
                                </div>
                                <span>More</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
