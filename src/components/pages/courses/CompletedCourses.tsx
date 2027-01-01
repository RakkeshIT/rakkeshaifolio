import Image from "next/image";
import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { Courses } from "@/data/courses";

export default function CompletedCourses() {
  const completed = Courses.filter((c) => c.status === "Completed");
  return (
    <section aria-labelledby="completed-courses-title" className="bg-gray-50 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 id="completed-courses-title" className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Completed courses</h2>
        <p className="mt-3 text-lg text-gray-600">Earlier batches, closed for joining.</p>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {completed.map((c) => (
            <li key={c.id}>
              <Link href={`/course/${c.id}`} className="group block h-full overflow-hidden rounded-2xl border border-gray-200 bg-white transition-shadow duration-300 hover:shadow-lg hover:shadow-indigo-950/10 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-indigo-600">
                <Image src={c.thumbnail} alt="" sizes="(max-width: 639px) 100vw, 280px" className="h-40 w-full object-cover object-top" />
                <span className="block p-4">
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-green-700">
                    <CircleCheck size={16} aria-hidden="true" /> Completed
                  </span>
                  <span className="mt-1.5 block leading-snug font-bold text-gray-900 group-hover:text-indigo-600">{c.title}</span>
                  <span className="mt-1 block text-sm text-gray-600">{c.duration}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
