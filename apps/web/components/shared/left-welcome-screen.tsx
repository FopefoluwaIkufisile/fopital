import Image from "next/image";
import AnalyticsGraphic from "@/public/analytics-graphic.svg";
import Link from "next/link";

export const LeftWelcomeScreen = () => {
  return (
    <div className="hidden lg:flex flex-col gap-6 justify-center px-24 py-12">
      <Link className="text-white text-2xl font-bold tracking-tight" href={"/"}>
        Fop<span className="text-[#8B1515]">ital</span>
      </Link>
      <Image
        src={AnalyticsGraphic}
        alt="Analytics graphic"
        width={600}
        height={400}
        className="w-full"
      />
      <p className="text-3xl font-bold leading-tight">
        Take control of your{" "}
        <span className="text-[#8B1515]">financial future.</span>
      </p>
    </div>
  );
};
