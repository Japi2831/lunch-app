import type { Metadata } from "next";
import { appConfig } from "@/app.config";
import { EstimatorLab } from "./estimator-lab";

export const metadata: Metadata = {
  title: `Estimator lab, ${appConfig.name}`,
  robots: { index: false, follow: false },
};

export default function LabPage() {
  return (
    <main className="page">
      <header>
        <p className="name">{appConfig.name} lab</p>
        <h1 className="tagline">What&apos;s in this curry?</h1>
      </header>
      <EstimatorLab />
    </main>
  );
}
