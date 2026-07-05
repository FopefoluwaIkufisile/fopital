import type { Metadata } from "next";
import "@/app/globals.css";
import { Providers } from "@/components/shared/providers";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  metadataBase: new URL("https://fopital.com"),
  title: {
    default: "Fopital — Intelligent Financial Analytics",
    template: "%s | Fopital",
  },
  description:
    "Track your net worth, categorize transactions, and map out visual breakdown charts with advanced analytics telemetry.",
  openGraph: {
    title: "Fopital — Intelligent Financial Analytics",
    description:
      "Track your net worth, categorize transactions, and map out visual breakdown charts with advanced analytics telemetry.",
    url: "https://fopital.com",
    siteName: "Fopital",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Fopital — Intelligent Financial Analytics",
    description:
      "Track your net worth, categorize transactions, and map out visual breakdown charts with advanced analytics telemetry.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className={`dark`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
