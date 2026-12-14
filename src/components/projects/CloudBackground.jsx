import { motion, useReducedMotion } from "framer-motion";

export default function CloudBackground() {
    const prefersReducedMotion = useReducedMotion();

    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <img
                src="/assets/images/project-sky-bg.jpg"
                alt=""
                className="h-full w-full object-cover opacity-95"
            />

            {/* Atmospheric sky-blue gradient for depth and card contrast */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#3B97F7]/25 via-[#1E88E5]/10 to-[#1B7AE0]/30" />

            {/* Slow-drifting atmospheric background cloud layers */}
            <motion.img
                src="/images/project-cloud.png"
                alt=""
                loading="lazy"
                className="absolute -left-16 top-16 w-[300px] object-contain opacity-55 sm:w-[460px]"
                animate={prefersReducedMotion ? undefined : { x: [0, 26, 0] }}
                transition={{ duration: 46, repeat: Infinity, ease: "easeInOut" }}
            />

            <motion.img
                src="/images/project-cloud.png"
                alt=""
                loading="lazy"
                className="absolute -right-12 top-10 w-[260px] -scale-x-100 object-contain opacity-50 sm:right-[4%] sm:w-[400px]"
                animate={prefersReducedMotion ? undefined : { x: [0, -20, 0] }}
                transition={{ duration: 54, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            />

            <motion.img
                src="/images/project-cloud.png"
                alt=""
                loading="lazy"
                className="hidden md:block absolute left-[14%] top-[44%] w-[420px] object-contain opacity-45"
                animate={prefersReducedMotion ? undefined : { x: [0, 20, 0] }}
                transition={{ duration: 58, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
            />

            <motion.img
                src="/images/project-cloud.png"
                alt=""
                loading="lazy"
                className="absolute -right-16 bottom-10 w-[320px] object-contain opacity-60 sm:w-[520px]"
                animate={prefersReducedMotion ? undefined : { x: [0, -28, 0] }}
                transition={{ duration: 50, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            />

            {/* Smooth transitions into neighboring white sections */}
            <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white to-transparent" />
        </div>
    );
}
