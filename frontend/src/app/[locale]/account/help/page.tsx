"use client";

import dynamic from "next/dynamic";

const AccountHelp = dynamic(
  () => import("@components/account/help").then((module) => module.AccountHelp),
  { ssr: false },
);

const AccountHelpPage = () => <AccountHelp />;

export default AccountHelpPage;
