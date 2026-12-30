import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ClickSpark from "@/components/shared/ClickSpark";
import { ROLE } from "@/data/profile";
import { GlobalErrorProvider } from "@/components/providers/GlobalErrorProvider";
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `Rakkesh Kumar | ${ROLE}`,
  description:
    `Portfolio of Rakkesh Kumar, ${ROLE}, showcasing skills and projects.`,
  icons: {
    icon: "/titlelogo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <GlobalErrorProvider>
          <ClickSpark sparkColor="red">
            <main className="overflow-x-hidden">
              {children}
            </main>
          </ClickSpark>
        </GlobalErrorProvider>
      </body>
    </html>
  );
}
