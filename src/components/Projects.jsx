import { useState } from "react";
import { Separator } from "./anim.jsx";
import { PROJECTS } from "../data/projects.js";
import CloudBackground from "./projects/CloudBackground.jsx";
import ProjectsHeader from "./projects/ProjectsHeader.jsx";
import FloatingProjectCard from "./projects/FloatingProjectCard.jsx";
import ProjectDetailsModal from "./projects/ProjectDetailsModal.jsx";

export default function Projects() {
    const [selectedProject, setSelectedProject] = useState(null);

    return (
        <section
            id="work"
            data-testid="selected-work"
            className="relative scroll-mt-24 overflow-hidden bg-[#4CA6FF]"
        >
            <Separator />
            <CloudBackground />

            <div className="relative z-10 mx-auto max-w-[1040px] px-6 pb-24 pt-28 md:px-10 md:pb-32 md:pt-32">
                <ProjectsHeader />

                <div className="mt-14 grid items-start gap-x-8 gap-y-14 md:grid-cols-2 md:gap-x-12 md:gap-y-16">
                    {PROJECTS.map((project, index) => (
                        <FloatingProjectCard
                            key={project.num}
                            project={project}
                            index={index}
                            onSelect={setSelectedProject}
                        />
                    ))}
                </div>
            </div>

            <ProjectDetailsModal
                project={selectedProject}
                onClose={() => setSelectedProject(null)}
            />
        </section>
    );
}
