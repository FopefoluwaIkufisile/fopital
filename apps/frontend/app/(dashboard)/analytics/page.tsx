import { Suspense } from "react";
import Analytics from "@/components/analytics/analytics";

function AnalyticsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Analytics />
    </Suspense>
  );
}

export default AnalyticsPage;
