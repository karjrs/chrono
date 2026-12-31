"use client";

import dynamic from "next/dynamic";

const AccountCategories = dynamic(
  () =>
    import("@components/account/categories").then(
      (module) => module.AccountCategories,
    ),
  { ssr: false },
);

const AccountCategoriesPage = () => <AccountCategories />;

export default AccountCategoriesPage;
