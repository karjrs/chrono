"use client";

import dynamic from "next/dynamic";

const AccountSaved = dynamic(
  () =>
    import("@components/account/saved").then((module) => module.AccountSaved),
  { ssr: false },
);

const AccountSavedPage = () => <AccountSaved />;

export default AccountSavedPage;
