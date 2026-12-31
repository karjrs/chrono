import { useEffect, useState } from "react";
import { version } from "../../../../package.json";

// shortcut: compares package.json versions, so only `pnpm release` counts as new.
export const useNewVersion = () => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fetch("/version.json", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((latest) => setReady(!!latest && latest.version !== version))
      .catch(() => {});
  }, []);

  return ready;
};
