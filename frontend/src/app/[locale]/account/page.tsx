"use client";

import dynamic from "next/dynamic";

// Client-only like the other screens: the theme and settings live on the phone.
const Account = dynamic(
  () => import("@components/account").then((module) => module.Account),
  { ssr: false },
);

const AccountPage = () => <Account />;

export default AccountPage;
