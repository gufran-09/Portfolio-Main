import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ACTIVITY_LEVEL_LABELS, PORTFOLIO_BLUE_SCALE } from "./ContributionGraph.jsx";

export const GITHUB_SCALE = PORTFOLIO_BLUE_SCALE;

function formatLocalDate(d) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function toWeeks(contributions) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const map = new Map();
    if (Array.isArray(contributions)) {
        contributions.forEach((c) => {
            if (c && c.date) map.set(c.date, c);
        });
    }

    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay() - 52 * 7);

    return Array.from({ length: 53 }, (_, wi) =>
        Array.from({ length: 7 }, (_, di) => {
            const d = new Date(start);
            d.setDate(start.getDate() + wi * 7 + di);
            const dateStr = formatLocalDate(d);
            const entry = map.get(dateStr);
            const isFuture = d > today;
            const rawCount = Number(entry?.count);
            const count = Number.isFinite(rawCount) && rawCount > 0 ? rawCount : 0;
            const rawLevel = Number(entry?.level);
            let level =
                isFuture || !Number.isFinite(rawLevel)
                    ? 0
                    : Math.max(0, Math.min(4, Math.round(rawLevel)));
            if (!isFuture && count > 0 && level === 0) {
                level = 1;
            }

            return {
                date: dateStr,
                count: isFuture ? 0 : count,
                level,
                isFuture,
            };
        })
    );
}

function SkeletonGraph() {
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

export function GitHubContributionGraph({
    username = "gufran-09",
    endpoint = "https://github-contributions-api.jogruber.de/v4",
    onTotalResolved,
}) {
    const prefersReducedMotion = useReducedMotion();
    const [weeks, setWeeks] = useState(null);
    const [totalContributions, setTotalContributions] = useState(0);
    const [status, setStatus] = useState("loading");
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        let cancelled = false;
        setStatus("loading");
        setWeeks(null);

        const safeUser = encodeURIComponent(username);
        fetch(`${endpoint}/${safeUser}?y=all&t=${Date.now()}`)
            .then((r) => {
                if (!r.ok) throw new Error(`HTTP ${r.status}`);
                return r.json();
            })
            .then((data) => {
                if (cancelled) return;

                const allTimeTotal = Object.values(data?.total || {}).reduce(
                    (sum, n) => sum + (typeof n === "number" && Number.isFinite(n) ? n : 0),
                    0
                );

                const grid = toWeeks(data?.contributions || []);
                const lastYearTotal = grid
                    .flat()
                    .filter((d) => !d.isFuture)
                    .reduce((s, d) => s + d.count, 0);

                setWeeks(grid);
                setTotalContributions(lastYearTotal);
                setStatus("success");
                onTotalResolved?.(allTimeTotal);
            })
            .catch(() => {
                if (!cancelled) setStatus("error");
            });

        return () => {
            cancelled = true;
        };
    }, [username, endpoint, onTotalResolved]);

    const monthLabels = useMemo(() => (weeks ? getMonthLabels(weeks) : []), [weeks]);

    const [hoveredDay, setHoveredDay] = useState(null);
    const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
    const [tooltipVisible, setTooltipVisible] = useState(false);
    const tooltipRef = useRef(null);

    const CELL = 13;
    const GAP = 3;
    const STEP = CELL + GAP;

    function updateTooltipPos(e) {
        const tw = tooltipRef.current?.offsetWidth ?? 220;
        const th = tooltipRef.current?.offsetHeight ?? 34;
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
        if (hoveredDay.isFuture) return "Upcoming date · No contributions yet";
        const formatted = new Date(`${hoveredDay.date}T12:00:00`).toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric",
        });
        const levelLabel = ACTIVITY_LEVEL_LABELS[hoveredDay.level] || "No activity";
        return hoveredDay.count === 0
            ? `No contributions on ${formatted} · ${levelLabel}`
            : `${hoveredDay.count} contribution${hoveredDay.count !== 1 ? "s" : ""} on ${formatted} · ${levelLabel}`;
    }, [hoveredDay]);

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
                {status === "loading" && (
                    <div className="coding-graph-scroll">
                        <div style={{ width: "max-content" }}>
                            <div style={{ height: 20, marginBottom: 6 }} />
                            <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                                <div style={{ width: 22, flexShrink: 0 }} />
                                <SkeletonGraph />
                            </div>
                        </div>
                        <div style={{ marginTop: 16, fontSize: 13, color: "#666666" }}>
                            Loading contributions from GitHub…
                        </div>
                    </div>
                )}

                {status === "error" && (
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
                            Couldn&apos;t load GitHub contribution data. The public contributions API may be temporarily unavailable.
                        </p>
                    </div>
                )}

                {status === "success" && weeks && (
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
                                                        : GITHUB_SCALE[day.level];
                                                    return (
                                                        <div
                                                            key={day.date}
                                                            tabIndex={day.isFuture ? -1 : 0}
                                                            aria-label={day.isFuture ? "Future date" : `${day.count} contributions on ${day.date}`}
                                                            onMouseEnter={(e) => {
                                                                setHoveredDay(day);
                                                                setTooltipVisible(true);
                                                                updateTooltipPos(e);
                                                            }}
                                                            onMouseMove={updateTooltipPos}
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
                                                                    ? "1.5px solid #0756D8"
                                                                    : day.isFuture
                                                                        ? "1px solid rgba(15, 23, 42, 0.03)"
                                                                        : day.level === 0
                                                                            ? "1px solid rgba(15, 23, 42, 0.07)"
                                                                            : "1px solid rgba(7, 86, 216, 0.16)",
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
                                    {totalContributions.toLocaleString()}
                                </strong>{" "}
                                contributions in the last year
                            </span>

                            <div className="coding-legend">
                                <span>Less</span>
                                <div className="coding-legend-squares">
                                    {GITHUB_SCALE.map((color) => (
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
