"use client";

import dynamic from "next/dynamic";

const AccountInstall = dynamic(
  () =>
    import("@components/account/install").then(
      (module) => module.AccountInstall,
    ),
  { ssr: false },
);

const AccountInstallPage = () => <AccountInstall />;

export default AccountInstallPage;
