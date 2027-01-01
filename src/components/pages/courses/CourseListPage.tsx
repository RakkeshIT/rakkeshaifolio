import HeaderNavbar from "@/components/layout/HeaderNavbar";
import CompletedCourses from "./CompletedCourses";
import CourseContactSection from "./CourseContactSection";
import CourseHero from "./CourseHero";
import LiveCourses from "./LiveCourses";

export default function CourseListPage() {
  return (
    <>
      <HeaderNavbar />
      <CourseHero />
      <LiveCourses />
      <CompletedCourses />
      <CourseContactSection />
    </>
  );
}
