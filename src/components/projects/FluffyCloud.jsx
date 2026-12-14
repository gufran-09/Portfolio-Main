import { motion, useReducedMotion } from "framer-motion";

export default function FluffyCloud({ index = 0 }) {
    const prefersReducedMotion = useReducedMotion();
    const flipClass = index % 2 === 1 ? "-scale-x-100" : "";

    return (
        <motion.div
            aria-hidden="true"
            animate={
                prefersReducedMotion
                    ? undefined
                    : { y: [0, index % 2 === 0 ? -3 : 3, 0] }
            }
            transition={
                prefersReducedMotion
                    ? { duration: 0 }
                    : {
                          duration: 7 + index * 1.1,
                          repeat: Infinity,
                          ease: "easeInOut",
                      }
            }
            className="pointer-events-none absolute -bottom-10 -inset-x-6 z-0 select-none sm:-bottom-14 sm:-inset-x-10"
        >
            <img
                src="/images/project-cloud.png"
                alt=""
                loading="lazy"
                className={`h-auto w-full object-contain drop-shadow-[0_14px_24px_rgba(0,65,145,0.18)] ${flipClass}`}
            />
        </motion.div>
    );
}
