"use client";

import dynamic from "next/dynamic";

const AccountData = dynamic(
  () => import("@components/account/data").then((module) => module.AccountData),
  { ssr: false },
);

const AccountDataPage = () => <AccountData />;

export default AccountDataPage;
