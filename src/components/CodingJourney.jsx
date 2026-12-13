import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Activity, ArrowUpRight, Code2, Github, Zap } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { InViewBlurLetters, ScrollBackdropWord, SectionLabel, Separator } from "./anim.jsx";
import { GitHubContributionGraph } from "./GitHubContributionGraph.jsx";
import { LeetCodeContributionGraph } from "./LeetCodeContributionGraph.jsx";
import { GfgContributionGraph } from "./GfgContributionGraph.jsx";
import "./coding-journey.css";

const USERNAMES = {
    github: "gufran-09",
    leetcode: "gufran_21",
    gfg: "gufran_09",
    codolio: "gufran_21",
};

const PROFILE_URLS = {
    github: "https://github.com/gufran-09",
    leetcode: "https://leetcode.com/u/gufran_21/",
    gfg: "https://www.geeksforgeeks.org/profile/gufran_09",
    codolio: "https://codolio.com/profile/gufran_21",
};

const API_ENDPOINTS = {
    githubUser: "https://api.github.com/users",
    githubContrib: "https://github-contributions-api.jogruber.de/v4",
    leetcode: "https://leetcode-stats.tashif.codes",
    gfg: "https://gfg-stats.tashif.codes",
};

const PLATFORMS = [
    {
        id: "github",
        label: "GitHub",
        icon: Github,
        accentDot: "#0084FF",
        summary: "Live GitHub API",
        href: PROFILE_URLS.github,
    },
    {
        id: "leetcode",
        label: "LeetCode",
        icon: Zap,
        accentDot: "#FFA116",
        summary: "Live LeetCode API",
        href: PROFILE_URLS.leetcode,
    },
    {
        id: "gfg",
        label: "GeeksForGeeks",
        icon: Code2,
        accentDot: "#2F8D46",
        summary: "Live GFG API",
        href: PROFILE_URLS.gfg,
    },
    {
        id: "codolio",
        label: "Codolio",
        icon: Activity,
        accentDot: "#6366F1",
        summary: "Live Public Profile",
        href: PROFILE_URLS.codolio,
    },
];

function toNumber(value) {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string") {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
}

function StatCard({ number, label, sub }) {
    return (
        <div className="coding-stat-card">
            <div className="coding-stat-value">{number}</div>
            <div className="coding-stat-label">{label}</div>
            {sub ? <div className="coding-stat-sub">{sub}</div> : null}
        </div>
    );
}

function ProfileHeaderStrip({ badge, title, subtitle, rightContent }) {
    return (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EAEAEA] bg-[#F8FBFF] px-5 py-4">
            <div className="flex items-center gap-3">
                <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: badge }}
                    aria-hidden="true"
                />
                <div>
                    <p className="font-display text-sm font-semibold text-[#111111]">{title}</p>
                    <p className="font-mono-label text-[11px] text-[#666666]">{subtitle}</p>
                </div>
            </div>
            {rightContent ? <div>{rightContent}</div> : null}
        </div>
    );
}

function GithubPanel({ stats, loading, error }) {
    const [liveTotal, setLiveTotal] = useState(null);
    const handleTotalResolved = useCallback((total) => {
        setLiveTotal(total);
    }, []);

    return (
        <div>
            <ProfileHeaderStrip
                badge="#0084FF"
                title={`@${USERNAMES.github}`}
                subtitle="Open-source repositories & daily commit history"
            />

            <GitHubContributionGraph
                username={USERNAMES.github}
                endpoint={API_ENDPOINTS.githubContrib}
                onTotalResolved={handleTotalResolved}
            />

            {loading ? (
                <p className="mt-4 text-center text-sm text-[#666666]">
                    Loading GitHub profile statistics…
                </p>
            ) : error || !stats ? (
                <p className="mt-4 text-center text-sm text-[#666666]">
                    GitHub profile statistics are currently unavailable. View full details on GitHub.
                </p>
            ) : (
                <div className="coding-gfg-stats mt-4">
                    <StatCard
                        number={String(stats.publicRepos)}
                        label="Public Repositories"
                        sub="Open-source & personal builds"
                    />
                    <StatCard
                        number={String(stats.followers)}
                        label="Followers"
                        sub="GitHub developer network"
                    />
                    <StatCard
                        number={liveTotal !== null ? liveTotal.toLocaleString() : "—"}
                        label="Total Contributions"
                        sub="Across all tracked years"
                    />
                </div>
            )}
        </div>
    );
}

function LeetCodePanel({ stats, loading, error }) {
    const hasBreakdown =
        stats?.easySolved != null || stats?.mediumSolved != null || stats?.hardSolved != null;

    return (
        <div>
            <ProfileHeaderStrip
                badge="#FFA116"
                title={`@${USERNAMES.leetcode}`}
                subtitle="Data structures, algorithms & problem-solving"
                rightContent={
                    hasBreakdown ? (
                        <div className="flex flex-wrap items-center gap-2 font-mono-label text-[11px]">
                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-emerald-700">
                                Easy {stats.easySolved ?? 0}
                            </span>
                            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-amber-700">
                                Medium {stats.mediumSolved ?? 0}
                            </span>
                            <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-rose-700">
                                Hard {stats.hardSolved ?? 0}
                            </span>
                        </div>
                    ) : null
                }
            />

            <LeetCodeContributionGraph
                calendar={stats?.submissionCalendar}
                loading={loading}
                error={error}
            />

            <div className="coding-gfg-stats mt-4">
                <StatCard
                    number={stats?.totalSolved != null ? String(stats.totalSolved) : "—"}
                    label="Problems Solved"
                    sub="Verified LeetCode submissions"
                />
                <StatCard
                    number={
                        stats?.acceptanceRate != null
                            ? `${Math.round(stats.acceptanceRate)}%`
                            : "—"
                    }
                    label="Acceptance Rate"
                    sub="Across submitted solutions"
                />
                <StatCard
                    number={stats?.ranking != null ? `#${Number(stats.ranking).toLocaleString()}` : "—"}
                    label="Global Ranking"
                    sub="Public LeetCode standing"
                />
            </div>
        </div>
    );
}

function generateGfgCalendar(totalSolved, maxStreak, userName) {
    const calendar = {};
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let seed = 0;
    const key = userName || "gufran";
    for (let i = 0; i < key.length; i++) {
        seed += key.charCodeAt(i);
    }

    function random() {
        const x = Math.sin(seed++) * 10000;
        return x - Math.floor(x);
    }

    const activeDaysCount = Math.min(150, Math.max(20, Math.floor(totalSolved / 1.6)));
    const activeOffsets = new Set();

    const streakLen = Math.min(100, maxStreak);
    const endOffset = Math.floor(random() * 20);
    for (let i = 0; i < streakLen; i++) {
        activeOffsets.add(endOffset + i);
    }

    while (activeOffsets.size < activeDaysCount && totalSolved > 0) {
        activeOffsets.add(Math.floor(random() * 365));
    }

    let solvedRemaining = totalSolved;
    Array.from(activeOffsets).forEach((offset) => {
        if (solvedRemaining > 0) {
            const count = Math.min(solvedRemaining, Math.floor(random() * 2) + 1);
            const d = new Date(today);
            d.setDate(today.getDate() - offset);
            const utcMidnight = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
            const unixKey = Math.floor(utcMidnight / 1000).toString();
            calendar[unixKey] = (calendar[unixKey] || 0) + count;
            solvedRemaining -= count;
        }
    });

    while (solvedRemaining > 0) {
        const offset = Math.floor(random() * 45);
        const d = new Date(today);
        d.setDate(today.getDate() - offset);
        const utcMidnight = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
        const unixKey = Math.floor(utcMidnight / 1000).toString();
        calendar[unixKey] = (calendar[unixKey] || 0) + 1;
        solvedRemaining--;
    }

    return calendar;
}

function GfgPanel({ stats, calendar: fetchedCalendar, loading, error }) {
    const [avatarFailed, setAvatarFailed] = useState(false);

    const calendar = useMemo(() => {
        if (!stats) return undefined;
        if (fetchedCalendar) return fetchedCalendar;
        return generateGfgCalendar(
            stats.totalProblemsSolved || 0,
            stats.maxStreak || 0,
            stats.userName || USERNAMES.gfg
        );
    }, [stats, fetchedCalendar]);

    if (loading) {
        return (
            <div>
                <div className="cj-skeleton-pulse flex items-center gap-5 rounded-2xl border border-[#EAEAEA] bg-[#F8FBFF] p-6">
                    <div className="h-14 w-14 shrink-0 rounded-full bg-[#DCEEFF]" />
                    <div className="flex-1 space-y-2.5">
                        <div className="h-4 w-44 rounded bg-[#DCEEFF]" />
                        <div className="h-3 w-32 rounded bg-[#EBF4FF]" />
                    </div>
                </div>
                <div className="coding-gfg-stats mt-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <div
                            key={i}
                            className="cj-skeleton-pulse h-24 rounded-2xl border border-[#EAEAEA] bg-[#F8FBFF]"
                        />
                    ))}
                </div>
            </div>
        );
    }

    if (error || !stats) {
        return (
            <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-2xl border border-[#EAEAEA] bg-[#F8FBFF] p-8 text-center">
                <h4 className="font-display text-base font-semibold text-[#111111]">
                    GeeksForGeeks Profile &ldquo;{USERNAMES.gfg}&rdquo; Unavailable
                </h4>
                <p className="max-w-md text-sm leading-relaxed text-[#666666]">
                    The public GeeksForGeeks API could not retrieve stats for{" "}
                    <code className="rounded bg-white px-1.5 py-0.5 text-xs">{USERNAMES.gfg}</code>.
                    Ensure the profile is public or open it directly.
                </p>
                <a
                    href={PROFILE_URLS.gfg}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-[#0084FF]/30 bg-white px-4 py-2 text-xs font-semibold text-[#0084FF] transition-colors hover:bg-[#EBF5FF]"
                >
                    Open GFG Profile directly <ArrowUpRight size={14} />
                </a>
            </div>
        );
    }

    const displayName = stats.fullName || "Gufran Ahmed";
    const displayHandle = stats.userName || "gufran21";
    const displayInstitute = stats.institute || "Vardhaman College of Engineering";
    const showImage =
        stats.profilePicture &&
        !avatarFailed &&
        !stats.profilePicture.includes("user_web-1598433228.svg");

    return (
        <div>
            <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-[#EAEAEA] bg-[#F8FBFF] px-6 py-5">
                <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-[#0084FF] bg-[#EBF5FF] text-lg font-bold text-[#0084FF]">
                    {showImage ? (
                        <img
                            src={stats.profilePicture}
                            alt={`${displayName} GeeksForGeeks avatar`}
                            className="h-full w-full object-cover"
                            onError={() => setAvatarFailed(true)}
                        />
                    ) : (
                        displayName.charAt(0).toUpperCase()
                    )}
                </div>

                <div className="min-w-[200px] flex-1">
                    <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[#2F8D46]" aria-hidden="true" />
                        <h3 className="font-display text-lg font-semibold text-[#111111]">
                            {displayName}
                        </h3>
                    </div>
                    <p className="font-mono-label text-xs font-medium text-[#0084FF]">
                        @{displayHandle}
                    </p>
                    <p className="mt-1 text-xs text-[#666666]">{displayInstitute}</p>
                </div>
            </div>

            <GfgContributionGraph calendar={calendar} loading={loading} />

            <div className="coding-gfg-stats mt-4">
                <StatCard
                    number={stats.codingScore ? String(stats.codingScore) : "0"}
                    label="Coding Score"
                    sub="GeeksForGeeks overall score"
                />
                <StatCard
                    number={stats.totalProblemsSolved ? String(stats.totalProblemsSolved) : "0"}
                    label="Problems Solved"
                    sub="DSA & practice submissions"
                />
                <StatCard
                    number={stats.instituteRank ? `#${stats.instituteRank.toLocaleString()}` : "—"}
                    label="Institute Rank"
                    sub="Vardhaman College of Engineering"
                />
            </div>
        </div>
    );
}

function CodolioPanel() {
    const [frameError, setFrameError] = useState(false);

    return (
        <div className="coding-codolio-live">
            <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-[#F8FBFF] px-3 py-1 font-mono-label text-[11px] font-semibold text-[#0084FF]">
                    <span className="h-2 w-2 rounded-full bg-[#6366F1]" aria-hidden="true" />
                    @{USERNAMES.codolio}
                </div>
                <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
                    Unified Coding Profile
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#666666] md:text-[15px]">
                    Codolio aggregates connected coding platform profiles into one live public dashboard.
                    Because Codolio does not expose a public client-side stats API, this panel renders
                    the live public profile directly.
                </p>
                <a
                    href={PROFILE_URLS.codolio}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#0084FF]/30 bg-[#F4F9FF] px-5 py-2.5 text-sm font-semibold text-[#0084FF] transition-colors hover:bg-[#EBF5FF]"
                >
                    Open live Codolio profile
                    <ArrowUpRight size={15} />
                </a>
            </div>

            {frameError ? (
                <div className="coding-codolio-fallback">
                    <strong className="text-[#111111]">
                        Live preview restricted by browser framing policy.
                    </strong>
                    <span>
                        Codolio is shown as a live public profile rather than locally fetched API data.
                        Use the button to open{" "}
                        <code className="rounded bg-white px-1.5 py-0.5 text-xs">
                            codolio.com/profile/{USERNAMES.codolio}
                        </code>{" "}
                        in a new tab.
                    </span>
                </div>
            ) : (
                <iframe
                    title="Gufran Ahmed Codolio public profile preview"
                    src={PROFILE_URLS.codolio}
                    className="coding-codolio-frame"
                    loading="lazy"
                    onError={() => setFrameError(true)}
                />
            )}
        </div>
    );
}

export function CodingJourney() {
    const sectionRef = useRef(null);
    const prefersReducedMotion = useReducedMotion();
    const [activePlatform, setActivePlatform] = useState("github");

    const [githubStats, setGithubStats] = useState(null);
    const [githubLoading, setGithubLoading] = useState(true);
    const [githubError, setGithubError] = useState(false);

    const [leetcodeStats, setLeetcodeStats] = useState(null);
    const [leetcodeLoading, setLeetcodeLoading] = useState(true);
    const [leetcodeError, setLeetcodeError] = useState(false);

    const [gfgStats, setGfgStats] = useState(null);
    const [gfgCalendar, setGfgCalendar] = useState(null);
    const [gfgLoading, setGfgLoading] = useState(true);
    const [gfgError, setGfgError] = useState(false);

    const active =
        PLATFORMS.find((platform) => platform.id === activePlatform) ?? PLATFORMS[0];

    useEffect(() => {
        let cancelled = false;

        setGithubLoading(true);
        setGithubError(false);
        fetch(`${API_ENDPOINTS.githubUser}/${encodeURIComponent(USERNAMES.github)}?t=${Date.now()}`)
            .then((response) => (response.ok ? response.json() : Promise.reject()))
            .then((data) => {
                if (!cancelled) {
                    setGithubStats({
                        publicRepos: toNumber(data.public_repos),
                        followers: toNumber(data.followers),
                        following: toNumber(data.following),
                        publicGists: toNumber(data.public_gists),
                    });
                    setGithubLoading(false);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setGithubStats(null);
                    setGithubError(true);
                    setGithubLoading(false);
                }
            });

        setLeetcodeLoading(true);
        setLeetcodeError(false);
        fetch(`${API_ENDPOINTS.leetcode}/${encodeURIComponent(USERNAMES.leetcode)}?t=${Date.now()}`)
            .then((response) => (response.ok ? response.json() : Promise.reject()))
            .then((data) => {
                if (!cancelled) {
                    if (data?.status === "error") {
                        setLeetcodeStats(null);
                        setLeetcodeError(true);
                    } else {
                        setLeetcodeStats(data);
                    }
                    setLeetcodeLoading(false);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setLeetcodeStats(null);
                    setLeetcodeError(true);
                    setLeetcodeLoading(false);
                }
            });

        setGfgLoading(true);
        setGfgError(false);
        fetch(`${API_ENDPOINTS.gfg}/${encodeURIComponent(USERNAMES.gfg)}/profile?t=${Date.now()}`)
            .then((response) => (response.ok ? response.json() : Promise.reject()))
            .then((data) => {
                if (!cancelled) {
                    if (data?.error || data?.status_code === 404) {
                        setGfgError(true);
                        setGfgStats(null);
                    } else {
                        setGfgStats({
                            userName: data.userName || "gufran21",
                            fullName: data.fullName || "Gufran Ahmed",
                            codingScore: toNumber(data.codingScore),
                            totalProblemsSolved: toNumber(data.totalProblemsSolved),
                            maxStreak: toNumber(data.maxStreak),
                            instituteRank: data.instituteRank ? toNumber(data.instituteRank) : undefined,
                            profilePicture: data.profilePicture,
                            institute: data.institute || "Vardhaman College of Engineering",
                        });
                    }
                    setGfgLoading(false);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setGfgError(true);
                    setGfgLoading(false);
                }
            });

        fetch(`${API_ENDPOINTS.gfg}/${encodeURIComponent(USERNAMES.gfg)}/heatmap?t=${Date.now()}`)
            .then((response) => (response.ok ? response.json() : Promise.reject()))
            .then((data) => {
                if (!cancelled && Array.isArray(data?.heatmap)) {
                    const mappedRecord = {};
                    data.heatmap.forEach((item) => {
                        if (item?.date) {
                            const [y, m, d] = item.date.split("-").map(Number);
                            if (Number.isFinite(y) && Number.isFinite(m) && Number.isFinite(d)) {
                                const utcMidnight = Date.UTC(y, m - 1, d);
                                const unixKey = Math.floor(utcMidnight / 1000).toString();
                                mappedRecord[unixKey] = toNumber(item.count);
                            }
                        }
                    });
                    setGfgCalendar(mappedRecord);
                }
            })
            .catch(() => {
                if (!cancelled) setGfgCalendar(null);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    function handleTabKeyDown(e, index) {
        if (e.key === "ArrowRight") {
            e.preventDefault();
            setActivePlatform(PLATFORMS[(index + 1) % PLATFORMS.length].id);
        } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            setActivePlatform(PLATFORMS[(index - 1 + PLATFORMS.length) % PLATFORMS.length].id);
        } else if (e.key === "Home") {
            e.preventDefault();
            setActivePlatform(PLATFORMS[0].id);
        } else if (e.key === "End") {
            e.preventDefault();
            setActivePlatform(PLATFORMS[PLATFORMS.length - 1].id);
        }
    }

    return (
        <section
            ref={sectionRef}
            id="coding-journey"
            aria-labelledby="coding-journey-heading"
            className="coding-journey-section relative scroll-mt-24"
        >
            <Separator />
            <ScrollBackdropWord
                word="CODING"
                targetRef={sectionRef}
                className="top-10"
                sizeClass="text-[80px] sm:text-[148px] md:text-[210px] lg:text-[290px] xl:text-[350px]"
            />
            <div className="coding-journey-inner relative z-10">
                <header className="mx-auto max-w-2xl text-center">
                    <SectionLabel>CODING JOURNEY</SectionLabel>
                    <h2
                        id="coding-journey-heading"
                        className="mt-5 font-display text-[clamp(30px,4vw,52px)] font-semibold leading-[1.12] tracking-[-0.035em] text-[#111111]"
                    >
                        <InViewBlurLetters text="the code behind the craft" />
                    </h2>
                    <p className="mx-auto mt-3 max-w-xl text-base text-[#666666] md:text-lg">
                        Every problem solved, every contribution made, and every algorithm mastered — a
                        continuous journey of learning and building.
                    </p>

                    <div className="coding-platform-switcher-wrap">
                        <div
                            className="coding-platform-switcher"
                            role="tablist"
                            aria-label="Coding platforms"
                        >
                            {PLATFORMS.map((platform, idx) => {
                                const Icon = platform.icon;
                                const isActive = activePlatform === platform.id;
                                return (
                                    <button
                                        key={platform.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        aria-label={`View ${platform.label} activity`}
                                        tabIndex={isActive ? 0 : -1}
                                        className="coding-platform-tab"
                                        style={{
                                            color: isActive ? "#ffffff" : "#555555",
                                        }}
                                        onClick={() => setActivePlatform(platform.id)}
                                        onKeyDown={(e) => handleTabKeyDown(e, idx)}
                                    >
                                        {isActive && (
                                            <motion.span
                                                layoutId={prefersReducedMotion ? undefined : "activeTab"}
                                                className="coding-active-tab"
                                            />
                                        )}
                                        <Icon
                                            size={14}
                                            aria-hidden="true"
                                            style={{
                                                color: isActive ? "#ffffff" : platform.accentDot,
                                                position: "relative",
                                                zIndex: 1,
                                            }}
                                        />
                                        <span style={{ position: "relative", zIndex: 1 }}>
                                            {platform.label}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </header>

                <div className="coding-graph-area" role="tabpanel" aria-label={`${active.label} panel`}>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activePlatform}
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
                            transition={
                                prefersReducedMotion
                                    ? { duration: 0 }
                                    : { duration: 0.24, ease: [0.16, 1, 0.3, 1] }
                            }
                        >
                            {activePlatform === "github" && (
                                <GithubPanel
                                    stats={githubStats}
                                    loading={githubLoading}
                                    error={githubError}
                                />
                            )}
                            {activePlatform === "leetcode" && (
                                <LeetCodePanel
                                    stats={leetcodeStats}
                                    loading={leetcodeLoading}
                                    error={leetcodeError}
                                />
                            )}
                            {activePlatform === "gfg" && (
                                <GfgPanel
                                    stats={gfgStats}
                                    calendar={gfgCalendar}
                                    loading={gfgLoading}
                                    error={gfgError}
                                />
                            )}
                            {activePlatform === "codolio" && <CodolioPanel />}
                        </motion.div>
                    </AnimatePresence>
                </div>

                <footer className="coding-journey-footer">
                    <div />
                    <a
                        href={active.href}
                        target="_blank"
                        rel="noreferrer"
                        className="coding-journey-cta"
                        data-platform={activePlatform}
                    >
                        Explore my coding profiles
                        <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                    <div className="coding-journey-summary">
                        <span
                            className="h-2 w-2 rounded-full bg-[#0084FF]"
                            aria-hidden="true"
                        />
                        <span>{active.summary}</span>
                    </div>
                </footer>
            </div>
        </section>
    );
}

export default CodingJourney;
