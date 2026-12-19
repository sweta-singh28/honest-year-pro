import type { Metadata } from "next";
import { Google_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const googleSans = Google_Sans({ subsets: ["latin"], variable: "--font-google-sans" });

export const metadata: Metadata = {
  title: { default: "Honest Year", template: "%s | Honest Year" },
  description:
    "Turn journals, calendars, expenses and project logs into evidence-backed insights, a realistic plan and a story that keeps private things private.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={googleSans.variable}>
      <body>{children}</body>
    </html>
  );
}
