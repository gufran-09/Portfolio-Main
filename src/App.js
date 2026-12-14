import { Component, useEffect, useRef, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "@/App.css";
import Loader from "@/components/Loader.jsx";
import Navbar from "@/components/Navbar.jsx";
import ScrollProgressNav from "@/components/ScrollProgressNav.jsx";
import Hero from "@/components/Hero.jsx";
import Projects from "@/components/Projects.jsx";
import ProjectCaseStudy from "@/components/ProjectCaseStudy.jsx";
import AboutMe from "@/components/AboutMe.jsx";
import Experience from "@/components/Experience.jsx";
import EducationSection from "@/components/EducationSection.jsx";
import Skills from "@/components/Skills.jsx";
import CodingJourney from "@/components/CodingJourney.jsx";
import AchievementsCredentials from "@/components/AchievementsCredentials.jsx";
import Footer from "@/components/Footer.jsx";
import GufranMascot from "@/components/ai/GufranMascot.jsx";

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { error: null };
    }
    static getDerivedStateFromError(error) {
        return { error };
    }
    render() {
        if (this.state.error) {
            return (
                <div className="grid min-h-screen place-items-center bg-white p-8 text-center">
                    <p className="text-sm text-neutral-500">
                        Something went wrong.{" "}
                        <button className="underline" onClick={() => window.location.reload()}>
                            Reload
                        </button>
                    </p>
                </div>
            );
        }
        return this.props.children;
    }
}

const SCROLL_STORAGE_KEY = "portfolio_scroll_positions";

function readSavedScrollMap() {
    try {
        const raw = window.sessionStorage.getItem(SCROLL_STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

function saveScrollPosition(pathname, y) {
    try {
        const map = readSavedScrollMap();
        map[pathname] = Math.max(0, Math.round(y));
        window.sessionStorage.setItem(SCROLL_STORAGE_KEY, JSON.stringify(map));
    } catch {
        // Ignore storage quota or private mode errors
    }
}

function getInitialNavigationType() {
    try {
        const navEntry = window.performance?.getEntriesByType?.("navigation")?.[0];
        return navEntry?.type || "navigate";
    } catch {
        return "navigate";
    }
}

function ScrollManager({ loading, lenisRef }) {
    const { pathname, hash } = useLocation();
    const navigationType = useNavigationType();
    const isInitialMountRef = useRef(true);
    const prevPathnameRef = useRef(pathname);
    const initialNavTypeRef = useRef(getInitialNavigationType());
    const restoringRef = useRef(false);

    // Persist current route scroll position on scroll (throttled) and pagehide
    useEffect(() => {
        if (loading) return undefined;

        let timer = null;
        const persist = () => {
            saveScrollPosition(pathname, window.scrollY || window.pageYOffset || 0);
        };

        const onScroll = () => {
            if (restoringRef.current) return;
            if (timer !== null) return;
            timer = window.setTimeout(() => {
                timer = null;
                persist();
            }, 250);
        };

        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("pagehide", persist);
        window.addEventListener("beforeunload", persist);

        return () => {
            if (timer !== null) window.clearTimeout(timer);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("pagehide", persist);
            window.removeEventListener("beforeunload", persist);
        };
    }, [loading, pathname]);

    // Handle initial reload/back_forward restoration, hash navigation, and route changes
    useEffect(() => {
        if (loading) return undefined;

        const applyScroll = (targetY) => {
            if (lenisRef.current) {
                lenisRef.current.scrollTo(targetY, { immediate: true, force: true });
            }
            window.scrollTo({ top: targetY, behavior: "instant" });
        };

        if (hash) {
            const target = document.querySelector(hash);
            if (target) {
                const hashTimer = window.setTimeout(() => {
                    target.scrollIntoView({ behavior: "smooth" });
                }, 80);
                isInitialMountRef.current = false;
                prevPathnameRef.current = pathname;
                return () => window.clearTimeout(hashTimer);
            }
        }

        const isInitial = isInitialMountRef.current;
        const routeChanged = prevPathnameRef.current !== pathname;
        isInitialMountRef.current = false;
        prevPathnameRef.current = pathname;

        const shouldRestoreOnInitial =
            isInitial &&
            (initialNavTypeRef.current === "reload" ||
                initialNavTypeRef.current === "back_forward");
        const shouldRestoreOnPop = !isInitial && routeChanged && navigationType === "POP";

        if (shouldRestoreOnInitial || shouldRestoreOnPop) {
            const savedMap = readSavedScrollMap();
            const savedY = Number(savedMap[pathname] || 0);

            if (savedY > 0) {
                restoringRef.current = true;
                let userInteracted = false;
                const cancelFollowUp = () => {
                    userInteracted = true;
                    restoringRef.current = false;
                };

                window.addEventListener("wheel", cancelFollowUp, { passive: true, once: true });
                window.addEventListener("touchstart", cancelFollowUp, { passive: true, once: true });
                window.addEventListener("keydown", cancelFollowUp, { once: true });

                const rafId = window.requestAnimationFrame(() => {
                    ScrollTrigger.refresh();
                    applyScroll(savedY);
                });

                const settleTimer = window.setTimeout(() => {
                    if (!userInteracted) {
                        ScrollTrigger.refresh();
                        applyScroll(savedY);
                    }
                    restoringRef.current = false;
                }, 180);

                return () => {
                    window.cancelAnimationFrame(rafId);
                    window.clearTimeout(settleTimer);
                    window.removeEventListener("wheel", cancelFollowUp);
                    window.removeEventListener("touchstart", cancelFollowUp);
                    window.removeEventListener("keydown", cancelFollowUp);
                    restoringRef.current = false;
                };
            }
            return undefined;
        }

        if (routeChanged && navigationType !== "POP") {
            applyScroll(0);
        }

        return undefined;
    }, [loading, pathname, hash, navigationType, lenisRef]);

    return null;
}

function HomePage({ loading }) {
    return (
        <>
            {!loading && <Navbar />}
            {!loading && <ScrollProgressNav />}
            <main className="font-display bg-white text-[#1E1E1E] antialiased">
                <Hero started={!loading} />
                <AboutMe />
                <Experience />
                <Projects />
                <EducationSection />
                <CodingJourney />
                <Skills />
                <AchievementsCredentials />
                <Footer />
            </main>
        </>
    );
}

function App() {
    const [loading, setLoading] = useState(true);
    const lenisRef = useRef(null);

    useEffect(() => {
        gsap.registerPlugin(ScrollTrigger);
        const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
        lenisRef.current = lenis;
        lenis.on("scroll", ScrollTrigger.update);
        let raf;
        const loop = (t) => {
            lenis.raf(t);
            raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        return () => {
            cancelAnimationFrame(raf);
            lenis.off("scroll", ScrollTrigger.update);
            lenis.destroy();
            lenisRef.current = null;
        };
    }, []);

    useEffect(() => {
        document.body.style.overflow = loading ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [loading]);

    return (
        <ErrorBoundary>
            <BrowserRouter>
                <ScrollManager loading={loading} lenisRef={lenisRef} />
                <AnimatePresence>{loading && <Loader onDone={() => setLoading(false)} />}</AnimatePresence>
                <Routes>
                    <Route path="/" element={<HomePage loading={loading} />} />
                    <Route path="/projects/:slug" element={<ProjectCaseStudy />} />
                    <Route path="*" element={<HomePage loading={loading} />} />
                </Routes>
                {!loading && <GufranMascot />}
            </BrowserRouter>
        </ErrorBoundary>
    );
}

export default App;
