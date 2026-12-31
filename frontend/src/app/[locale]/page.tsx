"use client";

import dynamic from "next/dynamic";

// Client-only: "today" and its times must come from the phone's clock and
// timezone, not the server's.
const Today = dynamic(
  () => import("@components/today").then((module) => module.Today),
  { ssr: false },
);

const Home = () => <Today />;

export default Home;
