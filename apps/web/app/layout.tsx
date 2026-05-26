import type { Metadata } from "next";
import "@/app/globals.css";
import { Providers } from "@/components/shared/providers";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Finance App",
  description: "Your best Finance App",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className={``}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
