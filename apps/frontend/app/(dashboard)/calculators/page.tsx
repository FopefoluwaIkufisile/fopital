"use client"

import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { calculatorTools } from "@/components/calculators/utilities/calculators";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

function Calculators() {
  const router = useRouter();
  return (
    <div className="space-y-5">
      <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white">
        <CardHeader>
          <CardTitle>Calculators</CardTitle>
          <CardDescription>
            Financial calculators to help you plan better
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {calculatorTools.map((calc) => (
          <Card
            key={calc.title}
            className="bg-[#111111] border-[#1A1A1A] text-white"
          >
            <CardHeader>
              <calc.icon size={30} className="text-[#8B1515]" />
              <CardTitle className="text-lg">{calc.title}</CardTitle>
              <CardDescription>{calc.description}</CardDescription>
            </CardHeader>
            <CardFooter className="bg-transparent border-none">
              <Button
                className="bg-[#8B1515] w-full  cursor-pointer px-8 py-5"
                onClick={() => router.push(calc.url)}
              >
                Open Calculator
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default Calculators;
