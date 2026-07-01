import { Button } from "@/components/ui/button";
import Link from "next/link";
import AnalyticsGraphic from "@/public/analytics-graphic.svg";
import React from "react";
import Image from "next/image";

export default function Page() {
  return (
    <div className="bg-background text-foreground min-h-screen font-sans selection:bg-primary/20">
      {/* Tight, compact Navbar */}
      <nav className="flex justify-between items-center max-w-6xl mx-auto px-4 py-2.5 border-b border-border/40 backdrop-blur-sm sticky top-0 z-50">
        <Link
          className="text-xl font-bold tracking-tight hover:opacity-80 transition-opacity"
          href="/"
        >
          Fop
          <span className="text-primary font-extrabold ">ital</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link href="/login">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 text-xs font-medium text-muted-foreground hover:text-foreground px-3"
            >
              Sign In
            </Button>
          </Link>
          <Link href="/register">
            <Button
              size="sm"
              className="h-8 text-xs font-medium px-3 shadow-md shadow-primary/10"
            >
              Get Started
            </Button>
          </Link>
        </div>
      </nav>

      {/* Main Content Area — scaled down heights and tighter margins */}
      <main className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 min-h-[calc(100vh-120px)] px-4 py-8">
        {/* Left Side — Condensed Typography & Small Buttons */}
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
            Analyze account transactions, automate budgets, and view precision
            trend charts. High-density data for smarter wealth management.
          </p>

          {/* Low-profile, tight buttons instead of giant call-to-actions */}
          <div className="flex gap-2 pt-2">
            <Link href="/register">
              <Button
                size="sm"
                className="h-9 px-4 text-xs font-medium transition-transform active:scale-[0.98]"
              >
                Start Free Trial
              </Button>
            </Link>
            <Link href="/login">
              <Button
                size="sm"
                variant="outline"
                className="h-9 px-4 text-xs font-medium bg-background/30 hover:bg-accent/50"
              >
                Live Demo
              </Button>
            </Link>
          </div>
        </div>

        {/* Right Side — Framed Graphic with a sharper, tight border layout */}
        <div className="flex-1 max-w-lg w-full order-1 md:order-2 flex justify-center items-center relative">
          {/* Tightened ambient glow so it doesn't spill out too far */}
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
    </div>
  );
}
