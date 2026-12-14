import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Github } from "lucide-react";
import { EASE } from "../anim.jsx";
import FluffyCloud from "./FluffyCloud.jsx";
import ProjectVisual from "./ProjectVisual.jsx";
import TechnologyBadge from "./TechnologyBadge.jsx";

export default function FloatingProjectCard({ project, index }) {
    const prefersReducedMotion = useReducedMotion();
    const isRightColumn = index % 2 === 1;

    return (
        <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, ease: EASE, delay: index * 0.08 }}
            className={`relative pb-10 sm:pb-12 ${isRightColumn ? "md:mt-10" : ""}`}
            data-testid={`project-card-${project.num}`}
        >
            {/* Card floating gently above its cloud */}
            <div className="relative">
                <FluffyCloud index={index} />

                <motion.article
                    animate={
                        prefersReducedMotion
                            ? undefined
                            : { y: [0, index % 2 === 0 ? -4 : 4, 0] }
                    }
                    transition={
                        prefersReducedMotion
                            ? { duration: 0 }
                            : {
                                  duration: 6 + index * 0.7,
                                  repeat: Infinity,
                                  ease: "easeInOut",
                              }
                    }
                    className="group relative z-10 flex flex-col gap-3.5 rounded-[26px] border border-white/90 bg-white/95 p-3 shadow-[0_16px_40px_rgba(0,65,145,0.16)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_50px_rgba(0,65,145,0.22)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:flex-row sm:items-center sm:p-3.5"
                >
                    {/* Left Rounded UI Illustration Tile */}
                    <Link
                        to={`/projects/${project.slug}`}
                        className="relative aspect-square w-full shrink-0 overflow-hidden rounded-[18px] bg-[#EEF5FF] sm:h-28 sm:w-28"
                        aria-label={`Open ${project.name} case study`}
                    >
                        <ProjectVisual
                            project={project}
                            className="transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                        />
                    </Link>

                    {/* Right Project Details */}
                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5">
                        <div>
                            <div className="flex items-start justify-between gap-2">
                                <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[#111111] sm:text-[22px]">
                                    <Link
                                        to={`/projects/${project.slug}`}
                                        className="transition-colors hover:text-[#0084FF]"
                                    >
                                        {project.name}
                                    </Link>
                                </h3>

                                <div className="flex shrink-0 items-center gap-1.5">
                                    {project.link ? (
                                        <a
                                            href={project.link}
                                            target="_blank"
                                            rel="noreferrer"
                                            aria-label={`${project.name} GitHub repository`}
                                            title="GitHub Repository"
                                            className="grid h-8 w-8 place-items-center rounded-full bg-[#F4F9FF] text-[#555555] transition-colors hover:bg-[#EBF4FF] hover:text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                                        >
                                            <Github size={14} />
                                        </a>
                                    ) : null}
                                    <Link
                                        to={`/projects/${project.slug}`}
                                        data-testid={`project-link-${project.num}`}
                                        aria-label={`Open ${project.name} case study`}
                                        title="View Case Study"
                                        className="group/btn grid h-9 w-9 place-items-center rounded-full bg-[#EBF4FF] text-[#0077EE] transition-all duration-200 hover:bg-[#0077EE] hover:text-white group-hover:bg-[#0077EE] group-hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0084FF]"
                                    >
                                        <ArrowUpRight
                                            size={17}
                                            className="transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                                        />
                                    </Link>
                                </div>
                            </div>

                            <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-[#555555] sm:text-sm">
                                {project.desc}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                            {(project.stackItems || []).slice(0, 4).map((tech) => (
                                <TechnologyBadge key={tech.id} tech={tech} />
                            ))}
                        </div>
                    </div>
                </motion.article>
            </div>
        </motion.div>
    );
}
