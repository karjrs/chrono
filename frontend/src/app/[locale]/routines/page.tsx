"use client";

import dynamic from "next/dynamic";

const Routines = dynamic(
  () => import("@components/routines").then((module) => module.Routines),
  { ssr: false },
);

const RoutinesPage = () => <Routines />;

export default RoutinesPage;
