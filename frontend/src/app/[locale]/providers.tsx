"use client";

import { Toaster } from "@components/common/ui/toaster";
import { QueuedErrors } from "@components/queuedErrors";
import { ServiceWorker } from "@components/serviceWorker";
import { setEntryMutationDefaults } from "@services/entries/defaults";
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
  setEntryMutationDefaults(queryClient);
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
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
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
        </PersistQueryClientProvider>
      </NextIntlClientProvider>
    </ThemeProvider>
  );
};
