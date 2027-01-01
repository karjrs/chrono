"use client";

import { Alert, AlertAction } from "@components/common/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@components/common/ui/alertDialog";
import { Button } from "@components/common/ui/button";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useDeleteAllEntries } from "@services/entries/deleteAll";
import type { Entry } from "@services/entries/types";
import { useQueryClient } from "@tanstack/react-query";
import { ApiError, api } from "@utils/helpers/api";
import { toLocalDate } from "@utils/helpers/localDate";
import { readBackup } from "@utils/helpers/readBackup";
import type { Backup } from "@utils/helpers/readBackup/types";
import { toClock } from "@utils/helpers/span";
import { toCsv } from "@utils/helpers/toCsv";
import { Download, Save, Trash2, Upload } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { AccountBack } from "../back";
import { AccountSection } from "../section";
import { AccountDataAction } from "./action";
import { EXPORT_FROM } from "./consts";
import type { AccountDataAsk } from "./types";

const download = (blob: Blob, name: string) => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
};

// shortcut: backups need a connection (a restore is too big for the offline
// queue in localStorage); build one from the cache if people ask.
export const AccountData = () => {
  const t = useTranslations("account");
  const { name: categoryName } = useCategoryInfo();
  const tErrors = useTranslations("errors");
  const locale = useLocale();
  const queryClient = useQueryClient();
  const deleteAll = useDeleteAllEntries();
  const fileRef = useRef<HTMLInputElement>(null);
  const [ask, setAsk] = useState<AccountDataAsk>(null);
  const [badBackup, setBadBackup] = useState(false);

  const failed = () => toast.error(tErrors("unexpected"));

  const exportCsv = async () => {
    try {
      const today = toLocalDate(new Date());
      const entries = await api<Entry[]>(
        `/entries?${new URLSearchParams({ from: EXPORT_FROM, to: today })}`,
      );
      const csv = toCsv([
        [
          t("csv.date"),
          t("csv.category"),
          t("csv.name"),
          t("csv.minutes"),
          t("csv.from"),
          t("csv.to"),
          t("csv.note"),
        ],
        ...entries.map((e) => [
          e.date,
          categoryName(e.category),
          e.name,
          e.minutes,
          e.from == null ? "" : toClock(e.from),
          e.to == null ? "" : toClock(e.to),
          e.note,
        ]),
      ]);
      download(
        new Blob([csv], { type: "text/csv;charset=utf-8" }),
        `chrono-${today}.csv`,
      );
    } catch {
      failed();
    }
  };

  const saveBackup = async () => {
    try {
      const backup = await api<Backup>("/backup");
      download(
        new Blob([JSON.stringify(backup)], { type: "application/json" }),
        `chrono-${toLocalDate(new Date())}.json`,
      );
    } catch {
      failed();
    }
  };

  const pickBackup = () => {
    setBadBackup(false);
    fileRef.current?.click();
  };

  const readFile = async (file: File | undefined) => {
    if (fileRef.current) fileRef.current.value = "";
    if (!file) return;
    const backup = readBackup(await file.text());
    if (backup) setAsk({ type: "restore", backup });
    else setBadBackup(true);
  };

  const confirm = async () => {
    if (!ask) return;
    try {
      if (ask.type === "restore") {
        // Queued changes go first, so none of them lands on the restored data.
        await queryClient.resumePausedMutations();
        const { entries } = await api<{ entries: number }>("/backup", {
          method: "PUT",
          body: JSON.stringify(ask.backup),
        });
        queryClient.getMutationCache().clear();
        toast.success(t("data.restored", { count: entries }));
        await queryClient.invalidateQueries();
      } else {
        deleteAll.mutate(undefined, { onError: failed });
        toast.success(t("data.wiped"));
      }
    } catch (error) {
      if (
        ask.type === "restore" &&
        error instanceof ApiError &&
        error.status === 400
      ) {
        setBadBackup(true);
      } else {
        failed();
      }
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-120 flex-1 flex-col gap-4 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(2.25rem,env(safe-area-inset-bottom))]">
      <AccountBack href="/account" title={t("rows.data")} />

      <AccountSection title={t("data.take")}>
        <AccountDataAction
          Icon={Download}
          label={t("data.export")}
          onClick={exportCsv}
        />
        <AccountDataAction
          Icon={Save}
          label={t("data.backup")}
          onClick={saveBackup}
        />
        <AccountDataAction
          Icon={Upload}
          label={t("data.restore")}
          onClick={pickBackup}
        />
      </AccountSection>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        hidden
        aria-label={t("data.restore")}
        onChange={(event) => readFile(event.target.files?.[0])}
      />

      {badBackup && (
        <Alert role="alert">
          {t("data.bad")}
          <AlertAction onClick={pickBackup}>{t("data.pickOther")}</AlertAction>
        </Alert>
      )}

      <p className="text-center text-body leading-5.75 font-medium text-muted-foreground">
        {t("data.note")}
      </p>

      <div className="rounded-row bg-card px-4 py-1.5 shadow-lift">
        <AccountDataAction
          Icon={Trash2}
          label={t("data.wipe")}
          onClick={() => setAsk({ type: "wipe" })}
          danger
        />
      </div>

      <AlertDialog open={!!ask} onOpenChange={(open) => !open && setAsk(null)}>
        <AlertDialogContent>
          <AlertDialogTitle>
            {t(
              ask?.type === "restore" ? "data.restoreTitle" : "data.wipeTitle",
            )}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {ask?.type === "restore"
              ? t("data.restoreText", {
                  date: new Intl.DateTimeFormat(locale, {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  }).format(new Date(ask.backup.createdAt)),
                  count: ask.backup.entries.length,
                })
              : t("data.wipeText")}
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button type="button" variant="secondary">
                {t("data.cancel")}
              </Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button type="button" variant="destructive" onClick={confirm}>
                {t(ask?.type === "restore" ? "data.replace" : "data.delete")}
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
};
