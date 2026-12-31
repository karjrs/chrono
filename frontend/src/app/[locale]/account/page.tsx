"use client";

import dynamic from "next/dynamic";

const Account = dynamic(
  () => import("@components/account").then((module) => module.Account),
  { ssr: false },
);

const AccountPage = () => <Account />;

export default AccountPage;
