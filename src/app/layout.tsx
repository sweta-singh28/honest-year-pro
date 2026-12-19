import type { Metadata } from "next";
import { Google_Sans_Flex } from "next/font/google";
import type { ReactNode } from "react";
import { APP_NAME } from "@/lib/brand";
import "./globals.css";

const googleSans = Google_Sans_Flex({ subsets: ["latin"], variable: "--font-google-sans", adjustFontFallback: false });

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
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
