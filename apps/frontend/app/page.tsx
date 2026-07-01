import { Button } from "@/components/ui/button";
import Link from "next/link";
import AnalyticsGraphic from "@/public/analytics-graphic.svg";
import React from "react";
import Image from "next/image";
import Footer from "@/components/shared/footer";
import Navbar from "@/components/shared/navbar";

export default function Page() {
  return (
    <div className="bg-background text-foreground min-h-screen flex flex-col justify-between font-sans selection:bg-primary/20">
      <Navbar />

      <main className="max-w-6xl w-full mx-auto flex flex-1 flex-col md:flex-row items-center justify-between gap-8 px-4 py-6">
        <div className="flex-1 max-w-md text-left space-y-4 order-2 md:order-1">
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-border bg-card/40 text-[11px] text-muted-foreground tracking-wide">
            <span className="flex h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            Currently in Development
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.15]">
            Take control of your{" "}
            <span className="bg-linear-to-r from-red-500 to-red-700 bg-clip-text text-transparent">
              financial future.
            </span>
          </h1>

          <p className="text-muted-foreground text-md leading-relaxed max-w-sm">
            Analyze account transactions, manage and plan better, and view insightful
            trend charts.
          </p>

          <div className="flex gap-2 pt-2">
            <Link href="/register">
              <Button
                size="sm"
                className="h-9 px-4 text-xs font-medium transition-transform active:scale-[0.98]"
              >
                Try it for free
              </Button>
            </Link>
            <Link href="/login">
              <Button
                size="sm"
                variant="outline"
                className="h-9 px-4 text-xs font-medium bg-background/30 hover:bg-accent/50"
              >
                Sign In
              </Button>
            </Link>
          </div>
        </div>

        <div className="flex-1 max-w-lg w-full order-1 md:order-2 flex justify-center items-center relative">
          <div className="absolute inset-4 bg-primary/5 rounded-xl blur-2xl opacity-50 pointer-events-none" />

          <div className="relative w-full border border-border/50 bg-card/10 backdrop-blur-xs p-2 rounded-xl shadow-xl shadow-black/30">
            <Image
              src={AnalyticsGraphic}
              alt="Financial Analytics Dashboard Preview"
              className="w-full h-auto object-contain select-none rounded-lg"
              priority
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
