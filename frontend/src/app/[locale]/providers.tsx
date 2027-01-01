"use client";

import { THEMES } from "@components/account/consts";
import { AutoFill } from "@components/autoFill";
import { CategoryStyles } from "@components/categoryStyles";
import { Toaster } from "@components/common/ui/toaster";
import { DynamicTheme } from "@components/dynamicTheme";
import { QueuedErrors } from "@components/queuedErrors";
import { ServiceWorker } from "@components/serviceWorker";
import { setCategoryMutationDefaults } from "@services/categories/defaults";
import { setEntryMutationDefaults } from "@services/entries/defaults";
import { setPlanMutationDefaults } from "@services/plans/defaults";
import { setSavedMutationDefaults } from "@services/saved/defaults";
import { setSettingsMutationDefaults } from "@services/settings/defaults";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "next-themes";
import { useState } from "react";
import { OFFLINE_MAX_AGE } from "./consts";
import type { ProvidersProps } from "./types";

const makeQueryClient = () => {
  const queryClient = new QueryClient({
    // Kept at least as long as the saved copy, or restoring drops it.
    defaultOptions: { queries: { gcTime: OFFLINE_MAX_AGE } },
  });
  setCategoryMutationDefaults(queryClient);
  setEntryMutationDefaults(queryClient);
  setPlanMutationDefaults(queryClient);
  setSavedMutationDefaults(queryClient);
  setSettingsMutationDefaults(queryClient);
  return queryClient;
};

export const Providers = ({ children, locale, messages }: ProvidersProps) => {
  const [queryClient] = useState(makeQueryClient);
  const [persister] = useState(() =>
    createAsyncStoragePersister({
      storage: typeof window === "undefined" ? undefined : window.localStorage,
    }),
  );

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      themes={[...THEMES]}
    >
      <NextIntlClientProvider locale={locale} messages={messages}>
        <PersistQueryClientProvider
          client={queryClient}
          persistOptions={{ persister, maxAge: OFFLINE_MAX_AGE }}
          onSuccess={() =>
            queryClient
              .resumePausedMutations()
              .then(() => queryClient.invalidateQueries())
          }
        >
          {children}
          <Toaster />
          <QueuedErrors />
          <ServiceWorker />
          <AutoFill />
          <CategoryStyles />
          <DynamicTheme />
        </PersistQueryClientProvider>
      </NextIntlClientProvider>
    </ThemeProvider>
  );
};
