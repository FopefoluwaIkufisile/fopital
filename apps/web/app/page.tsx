import { Button } from "@/components/ui/button";
import Link from "next/link";
import AnalyticsGraphic from "@/public/analytics-graphic.svg";
import React from "react";
import Image from "next/image";

export default function page() {
  return (
    <div className="bg-[#0A0A0A] min-h-screen">
      <nav className="flex justify-between px-3 py-2 items-center">
        <Link
          className="text-white text-2xl font-bold tracking-tight"
          href={"/"}
        >
          Fop<span className="text-[#8B1515]">ital</span>
        </Link>

        <div className="border-2 border-[#6B0F0F] px-3 rounded-md py-2">
          <Link
            className="text-white  font-bold tracking-tight"
            href={"/login"}
          >
            Login / Sign Up
          </Link>
        </div>
      </nav>
      <main className="flex flex-row items-center justify-center gap-12 min-h-[90vh] px-12">
        {/* Left — graphic */}
        <div className="flex-1 max-w-lg">
          <Image
            src={AnalyticsGraphic}
            alt="Analytics graphic"
            className="w-full"
          />
        </div>

        {/* Right — text and buttons */}
        <div className="flex-1 max-w-lg text-left">
          <h1 className="text-white text-5xl font-bold leading-tight">
            Take control of your{" "}
            <span className="text-[#8B1515]">financial future.</span>
          </h1>
          <p className="text-gray-400 text-lg mt-4">
            Analyze account transactions, budgets, view charts and more.
          </p>
          <div className="flex gap-4 mt-8">
            <Link href="/register">
              <Button className="bg-[#8B1515] hover:bg-[#6B0F0F] cursor-pointer px-8 py-6 text-lg">
                Get Started
              </Button>
            </Link>
            <Link href="/login">
              <Button
                className="cursor-pointer px-8 py-6 text-lg border-[#1A1A1A] text-white hover:bg-[#111111]"
              >
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
