import Image from "next/image";
import AnalyticsGraphic from "@/public/analytics-graphic.svg";
import Link from "next/link";

export const LeftWelcomeScreen = () => {
  return (
    <div className="hidden lg:flex flex-col justify-center bg-background/50 border-r border-border/30 px-16 xl:px-24 py-12">
      <div className="max-w-md w-full mx-auto space-y-6">
        <Link
          className="text-2xl font-bold tracking-tight text-foreground hover:opacity-80 transition-opacity block"
          href="/"
        >
          Fop<span className="text-primary font-extrabold">ital</span>
        </Link>

        <div className="w-full">
          <Image
            src={AnalyticsGraphic}
            alt="Analytics graphic"
            width={600}
            height={400}
            className="w-full h-auto object-contain select-none"
            priority
          />
        </div>

        <p className="text-2xl font-bold tracking-tight leading-snug">
          Take control of your{" "}
          <span className="bg-linear-to-r from-red-500 to-red-700 bg-clip-text text-transparent">
            financial future.
          </span>
        </p>
      </div>
    </div>
  );
};
