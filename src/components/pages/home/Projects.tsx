"use client";

import { useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import ProjectCard from "@/components/shared/ProjectCard";
import ProjectTabs, {
  projectTabs,
  type ProjectTab,
} from "@/components/shared/ProjectTabs";
import { ProjectMaper } from "@/data/projects";

const getProjects = (tab: ProjectTab) =>
  tab === "All"
    ? ProjectMaper
    : ProjectMaper.filter((p) => p.categories.includes(tab));

/* The "Future Project" card belongs to these tabs */
const showsFutureProject = (tab: ProjectTab) =>
  tab === "All" || tab === "Upcoming";

const counts = Object.fromEntries(
  projectTabs.map((tab) => [
    tab,
    // "All" counts finished projects only
    getProjects(tab).length + (tab === "Upcoming" ? 1 : 0),
  ]),
) as Record<ProjectTab, number>;

/* Cards fade and slide to their new places when the filter changes */
const cardMotion = {
  layout: true,
  initial: { opacity: 0, scale: 0.94 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.94 },
  transition: { duration: 0.4, ease: [0.22, 0.61, 0.36, 1] },
} as const;

const Projects = () => {
  const [active, setActive] = useState<ProjectTab>("All");
  const projects = getProjects(active);
  const hasFutureProject = showsFutureProject(active);

  return (
    <section className="min-h-screen w-full px-4 pt-28 pb-16 sm:px-6 md:px-8 lg:px-12">
      <h2 className="text-center text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
        My <span className="text-indigo-600">Projects</span>
      </h2>

      <div className="mt-8 mb-10">
        <ProjectTabs active={active} setActive={setActive} counts={counts} />
      </div>

      <MotionConfig reducedMotion="user">
        <div className="relative grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence initial={false} mode="popLayout">
            {projects.map((project) => (
              <motion.div key={project.id} {...cardMotion}>
                <ProjectCard
                  liveLink={project.liveLink}
                  image={project.image}
                  title={project.title}
                  techStack={project.desc}
                  gitHubView={project.gitHubCode}
                  href={`/project/${project.id}`}
                />
              </motion.div>
            ))}

            {hasFutureProject && (
              <motion.div key="future" {...cardMotion}>
                <div className="relative h-full min-h-[200px] w-full animate-pulse rounded-2xl bg-gradient-to-br from-orange-500 to-orange-700 p-6 text-white shadow-xl motion-reduce:animate-none md:min-h-[260px]">
                  <span className="absolute top-3 right-3 px-3 py-1 text-xs font-semibold bg-black/40 rounded-full">
                    🚧 Under Development
                  </span>

                  <h2 className="text-2xl font-bold mb-3">Future Project</h2>

                  <p className="text-sm text-orange-100">
                    This project is currently in progress. Stay tuned!
                  </p>

                  <button className="mt-4 px-4 py-2 bg-white text-orange-600 rounded-lg font-semibold">
                    Coming Soon
                  </button>
                </div>
              </motion.div>
            )}

            {projects.length === 0 && !hasFutureProject && (
              <motion.div
                key="empty"
                {...cardMotion}
                className="col-span-full flex flex-col items-center justify-center py-16 text-gray-600"
              >
                <p className="text-lg font-medium">No projects here yet</p>
                <p className="mt-2 text-sm">Try another category</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </section>
  );
};

export default Projects;
