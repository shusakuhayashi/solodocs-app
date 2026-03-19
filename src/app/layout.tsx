import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SoloDocs - フリーランスのAI書類生成サービス",
  description: "インボイス制度対応の請求書・フリーランス新法対応の契約書をAIが自動生成。日本のフリーランサー向けSaaS。月3枚まで無料。",
  keywords: ["フリーランス", "請求書", "契約書", "インボイス", "フリーランス新法", "AI"],
  openGraph: {
    title: "SoloDocs - フリーランスのAI書類生成サービス",
    description: "インボイス制度対応の請求書・フリーランス新法対応の契約書をAIが自動生成",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
