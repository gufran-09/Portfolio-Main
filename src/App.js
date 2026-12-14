import { Component, useEffect, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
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

function ScrollManager() {
    const { pathname, hash } = useLocation();
    useEffect(() => {
        if (hash) {
            const target = document.querySelector(hash);
            if (target) {
                setTimeout(() => target.scrollIntoView({ behavior: "smooth" }), 80);
                return;
            }
        }
        window.scrollTo({ top: 0, behavior: "instant" });
    }, [pathname, hash]);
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

    useEffect(() => {
        gsap.registerPlugin(ScrollTrigger);
        const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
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
                <ScrollManager />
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
