"use client";

import dynamic from "next/dynamic";

// Client-only like the other screens: its add sheet uses the phone's day.
const Plan = dynamic(
  () => import("@components/plan").then((module) => module.Plan),
  { ssr: false },
);

const PlanPage = () => <Plan />;

export default PlanPage;
