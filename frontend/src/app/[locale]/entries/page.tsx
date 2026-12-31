"use client";

import dynamic from "next/dynamic";

const Entries = dynamic(
  () => import("@components/entries").then((module) => module.Entries),
  { ssr: false },
);

const EntriesPage = () => <Entries />;

export default EntriesPage;
