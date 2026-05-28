"use client";

import { getNetWorth } from "@/lib/api/analytics";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/auth-context";
import { Skeleton } from "@/components/ui/skeleton";

export default function TotalIncome() {
  const { accessToken, isInitialized } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["net-worth"],
    queryFn: async () => getNetWorth(),
    enabled: isInitialized && !!accessToken,
  });

  return isLoading ? (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Net Worth</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">${data}</p>
      </CardContent>
    </Card>
  ) : (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Net Worth</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">${data}</p>
        {error && <p className="text-2xl font-bold">${data}</p>}
      </CardContent>
    </Card>
  );
}
