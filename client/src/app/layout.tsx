import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";
import { VisitTracker } from "../components/VisitTracker";

export const metadata: Metadata = {
  title: "Mr. Rushikesh Bhalerao | Training & Placement Officer",
  description:
    "Official digital presence of Mr. Rushikesh Bhalerao, Training & Placement Officer — felicitations, achievements, placement resources, and student mentoring.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans bg-white text-zinc-900">
        <VisitTracker />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
