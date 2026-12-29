import WebinarRegisterPage from "@/components/pages/webinars/WebinarRegisterPage";

export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <WebinarRegisterPage params={params} />;
}
