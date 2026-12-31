"use client";

import dynamic from "next/dynamic";

// Client-only like the other screens: the theme and settings live on the phone.
const AccountDays = dynamic(
  () => import("@components/account/days").then((module) => module.AccountDays),
  { ssr: false },
);

const AccountDaysPage = () => <AccountDays />;

export default AccountDaysPage;
