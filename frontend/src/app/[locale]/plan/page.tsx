"use client";

import dynamic from "next/dynamic";

const Plan = dynamic(
  () => import("@components/plan").then((module) => module.Plan),
  { ssr: false },
);

const PlanPage = () => <Plan />;

export default PlanPage;
