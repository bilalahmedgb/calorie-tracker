import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";

// Fraunces is a variable serif with a beautiful display-optical cut; we use it
// for hero numerics and the wordmark. DM Sans handles body type — clean but
// not as ubiquitous as Inter.
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["opsz", "SOFT"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Larder — calorie & macro journal",
  description:
    "A quiet, local-first calorie and macro journal. Log what you ate, see how the day stacks up.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable}`}>
      <body className="bg-canvas font-sans text-ink antialiased canvas-grain">
        {children}
      </body>
    </html>
  );
}
