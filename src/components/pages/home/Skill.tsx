import icons from "@/data/icons.json";
import { skillIcons, toolsIcon, platformIcons } from "@/data/iconMapper";
import { IconGrid } from "@/components/shared/IconGrid";

const Skill = () => {
  return (
    <section className="w-full bg-white px-4 pt-28 pb-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
          My <span className="text-indigo-600">Skills & Tools</span>
        </h2>

        <div className="mt-12 grid gap-x-10 gap-y-12 lg:grid-cols-[4fr_3fr]">
          <div className="lg:col-span-2">
            <IconGrid
              title="Skills"
              data={icons.skills}
              iconMap={skillIcons}
              color="pink"
              columns="grid-cols-3 sm:grid-cols-5"
            />
          </div>
          <IconGrid
            title="Tools"
            data={icons.tools}
            iconMap={toolsIcon}
            color="indigo"
            columns="grid-cols-4"
            showLearning
          />
          <IconGrid
            title="Platforms"
            data={icons.platforms}
            iconMap={platformIcons}
            color="yellow"
            columns="grid-cols-3"
          />
        </div>
      </div>
    </section>
  );
};

export default Skill;
