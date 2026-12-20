import type { Metadata } from "next";
import "./globals.css";
import { fontSans } from "./fonts";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Container from "@/components/layout/Container";
import { Suspense } from "react";
import { ThemeProvider } from "@/theme/ThemeProvider";

export const metadata: Metadata = {
  title: "DailyJobs - Latest Fresher, Internship & Tech Job Openings",
  description:
    "Discover verified fresher jobs, internships, remote roles, and off-campus drives across India.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fontSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg text-text font-sans">
        <ThemeProvider>
          <Suspense
            fallback={
              <div className="h-16 tab:h-[72px] lap2:h-20 bg-surface-raised border-b border-border" />
            }
          >
            <Navbar />
          </Suspense>
          <main className="flex-1 w-full py-6 tab:py-8 lap1:py-10 lap2:py-12">
            <Container>{children}</Container>
          </main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
