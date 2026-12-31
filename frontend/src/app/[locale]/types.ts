import type { Children } from "@utils/types";
import type { AbstractIntlMessages } from "next-intl";

export type ProvidersProps = Children & {
  locale: string;
  messages: AbstractIntlMessages;
};
