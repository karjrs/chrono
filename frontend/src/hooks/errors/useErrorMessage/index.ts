import { useTranslations } from "next-intl";

// Text for a backend/form error key; unknown keys fall back to "unexpected".
export const useErrorMessage = () => {
  const t = useTranslations("errors");

  return (key: string) => (t.has(key) ? t(key) : t("unexpected"));
};
