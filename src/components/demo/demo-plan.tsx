"use client";

import { useRouter } from "next/navigation";
import { PlanWizard } from "@/app/plan/wizard";

export function DemoPlan() {
  const router = useRouter();
  return (
    <PlanWizard
      onSubmit={async () => {
        await new Promise((r) => setTimeout(r, 900));
        router.push("/demo?neu=1");
      }}
    />
  );
}
