import { useTranslations } from "next-intl";

export const useErrorMessage = () => {
  const t = useTranslations("errors");

  return (key: string) => (t.has(key) ? t(key) : t("unexpected"));
};
