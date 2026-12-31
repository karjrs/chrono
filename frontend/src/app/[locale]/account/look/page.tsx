"use client";

import dynamic from "next/dynamic";

const AccountLook = dynamic(
  () => import("@components/account/look").then((module) => module.AccountLook),
  { ssr: false },
);

const AccountLookPage = () => <AccountLook />;

export default AccountLookPage;
