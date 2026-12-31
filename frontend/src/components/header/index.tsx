import { HeaderLanguage } from "./language";
import { HeaderTheme } from "./theme";

export const Header = () => (
  <div className="flex gap-1">
    <HeaderLanguage />
    <HeaderTheme />
  </div>
);
