"use client";

import dynamic from "next/dynamic";

const People = dynamic(
  () => import("@components/people").then((module) => module.People),
  { ssr: false },
);

const PeoplePage = () => <People />;

export default PeoplePage;
