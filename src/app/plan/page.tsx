import { PlanWizard } from "./wizard";

export default function PlanPage() {
  return (
    <div className="min-h-screen bg-cream px-6 py-12 lg:px-10 lg:py-16">
      <div className="mx-auto w-full max-w-5xl xl:max-w-6xl">
        <PlanWizard />
      </div>
    </div>
  );
}
