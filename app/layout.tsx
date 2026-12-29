import type { Metadata, Viewport } from "next";
import { Jua, Gowun_Dodum } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const display = Jua({ weight: "400", preload: false, variable: "--font-display" });
const body = Gowun_Dodum({ weight: "400", preload: false, variable: "--font-body" });

const title = "Boldle";
const description = "트릭컬 리바이브 일일 사도 추리 게임";
const image = { url: "https://raw.githubusercontent.com/boldle-mybol/boldle/main/public/boldle.png", width: 1200, height: 630, alt: "Boldle 사도 속성 맞추기" };
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || (host ? `https://${host}` : "http://localhost:3000")),
  title,
  description,
  openGraph: { type: "website", locale: "ko_KR", title, description, images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${display.variable} ${body.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
