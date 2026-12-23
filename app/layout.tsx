import type { Metadata } from "next";
import { HOME_DESCRIPTION, HOME_TITLE } from "@/lib/seo";
import { site } from "@/lib/site";
import { fontVariables } from "./fonts";
import "./globals.css";

// Titlul și descrierea implicite sunt ale primei pagini; restul paginilor le au în lib/seo.ts
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  // titlul din tab și din Google: „Despre noi | Joy Optic"
  title: { default: HOME_TITLE, template: `%s | ${site.name}` },
  description: HOME_DESCRIPTION,
  keywords: "joy optic",
  robots: "index, follow",
  // imaginea vine din app/opengraph-image.tsx
  openGraph: { type: "website", locale: "ro_RO", siteName: site.name },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ro" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
