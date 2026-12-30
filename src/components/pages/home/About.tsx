import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ROLE } from "@/data/profile";
import { OrbitingCirclesDemo } from "@/components/shared/OrbitingCirclesDemo";

const stats = [
  { value: "1.5+", label: "Years in IT" },
  { value: "2+", label: "Years mentoring and training" },
  { value: "100+", label: "Students trained" },
];

const stack = [
  "React",
  "Next.js",
  "Node.js",
  "MongoDB",
  "Python",
  "Tailwind CSS",
  "AI integrations",
];

const About = () => {
  return (
    <section className="flex min-h-screen w-full items-center bg-white px-6 pt-32 pb-16 md:pt-28">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <OrbitingCirclesDemo />

        <div>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
            About <span className="text-indigo-600">Me</span>
          </h2>

          <div className="mt-6 space-y-4 text-base leading-relaxed text-gray-600 sm:text-lg">
            <p>
              I’m{" "}
              <strong className="font-semibold text-gray-900">
                Rakkesh Kumar
              </strong>
              , an {ROLE} with 1.5+ years of IT experience. At
              FireSky Technologies I work on a CRM platform built with the MERN
              stack, covering secure APIs, role-based access and database
              performance.
            </p>
            <p>
              Alongside development, I have spent 2+ years mentoring and
              training students and working professionals, helping them build
              real, production-ready applications.
            </p>
          </div>

          <dl className="mt-10 grid grid-cols-3 divide-x divide-gray-200 border-y border-gray-200">
            {stats.map(({ value, label }) => (
              <div
                key={label}
                className="flex flex-col-reverse justify-end px-3 py-5 first:pl-0 sm:px-6"
              >
                <dt className="mt-1 text-xs text-gray-500 sm:text-sm">
                  {label}
                </dt>
                <dd className="text-2xl font-bold text-gray-900 sm:text-4xl">
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Main skills">
            {stack.map((tech) => (
              <li
                key={tech}
                className="rounded-full border border-gray-200 bg-gray-50 px-4 py-1.5 text-sm font-medium text-gray-700"
              >
                {tech}
              </li>
            ))}
          </ul>

          <Link
            href="/experience"
            className="group mt-8 inline-flex items-center gap-2 rounded-full bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-600"
          >
            View My Experience
            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default About;
