"use client";

import dynamic from "next/dynamic";

// Client-only, like Today: the day comes from the phone's clock.
const Entries = dynamic(
  () => import("@components/entries").then((module) => module.Entries),
  { ssr: false },
);

const EntriesPage = () => <Entries />;

export default EntriesPage;
