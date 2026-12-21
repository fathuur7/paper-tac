import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import { AppProviders } from "@/components/layout/AppProviders";
import { TopNav } from "@/components/layout/TopNav";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["500", "600"],
});

export const metadata: Metadata = {
  title: "Paper Tac, Tic-Tac-Toe on Cut Card Stock",
  description:
    "A tactile Tic-Tac-Toe game built with Next.js, React 19, Tailwind CSS, and Motion featuring custom SVG mark sets, scoreboard tracking, and an unbeatable Minimax bot.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={geistMono.variable} data-surface="cream">
      <head>
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=chillax@500,600&display=swap"
        />
      </head>
      <body className="app-shell">
        <AppProviders>
          <TopNav />
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
