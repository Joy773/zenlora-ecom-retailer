import type { Metadata } from "next";
import MetaPixel from "@/components/MetaPixel";
import { Suspense } from "react";
import { Inter, Playfair_Display } from "next/font/google";
import Providers from "@/components/providers";
import SiteShell from "@/components/site-shell";
import "./globals.css";
import { siteUrl } from "@/lib/site-url";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: "Zenlora", template: "%s | Zenlora" },
  description: "Zenlora skincare retailer",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
      style={{ colorScheme: "light" }}
    >
      <body className={`${inter.className} flex min-h-full flex-col`}>
        <Providers>
          <Suspense fallback={null}>
            <MetaPixel />
          </Suspense>
          <Suspense fallback={null}>
            <SiteShell>{children}</SiteShell>
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
