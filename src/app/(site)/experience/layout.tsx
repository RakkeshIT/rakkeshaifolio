import HeaderNavbar from "@/components/layout/HeaderNavbar";

export default function ExperienceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-svh bg-black text-white">
      <HeaderNavbar />
      {children}
    </div>
  );
}
