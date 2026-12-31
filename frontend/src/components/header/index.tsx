import { HeaderLanguage } from "./language";
import { HeaderTheme } from "./theme";

export const Header = () => (
  <div className="flex gap-1">
    <HeaderLanguage className="size-11 rounded-full" />
    <HeaderTheme className="size-11 rounded-full" />
  </div>
);
