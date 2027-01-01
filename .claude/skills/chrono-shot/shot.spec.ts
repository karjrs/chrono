// Template for the chrono-shot skill: copy to frontend/e2e/zz-shot.spec.ts,
// edit SCREENS / seed data, run, read the PNGs, then delete the copy.
import { test } from "@playwright/test";
import { localDay, mockApi } from "./mockApi";

const DIR = process.env.SHOT_DIR ?? "/tmp/chrono-shots";
// [name, url, optional steps before the shot]
const SCREENS: [string, string][] = [
  ["today", "/"],
  ["preview", "/?cat=work"],
  ["history", "/entries"],
  ["plan", "/plan"],
  ["routines", "/routines"],
  ["settings", "/account/look"],
];
const DARK = process.env.SHOT_DARK === "1";
const ZOOM = process.env.SHOT_ZOOM; // e.g. "200%"
const WIDTH = Number(process.env.SHOT_WIDTH ?? 0); // e.g. 320

test("shots", async ({ page }) => {
  if (WIDTH) await page.setViewportSize({ width: WIDTH, height: 800 });
  const date = localDay(0);
  await mockApi(
    page,
    [
      {
        date,
        category: "sleep",
        name: "Night",
        minutes: 420,
        from: 1380,
        to: 420,
        note: "",
      },
      {
        date,
        category: "work",
        name: "Quarterly report",
        minutes: 300,
        note: "A longer note that may wrap",
      },
      { date, category: "sport", name: "Run", minutes: 60, note: "" },
    ] as never,
    [{ category: "sport", name: "Run", minutes: 45 }] as never,
  );
  await page.addInitScript(
    ({ dark, zoom }) => {
      if (dark) localStorage.setItem("theme", "dark");
      if (zoom)
        document.addEventListener("DOMContentLoaded", () => {
          document.documentElement.style.fontSize = zoom;
        });
    },
    { dark: DARK, zoom: ZOOM },
  );

  const report: string[] = [];
  for (const [name, url] of SCREENS) {
    await page.goto(url);
    await page.waitForTimeout(1200); // clocks glide for 0.5 s
    await page.screenshot({ path: `${DIR}/${name}.png` });
    const cut = await page.evaluate(() => {
      const out: string[] = [];
      if (document.documentElement.scrollWidth > window.innerWidth)
        out.push(
          `page wider than the screen: ${document.documentElement.scrollWidth}px`,
        );
      for (const el of document.querySelectorAll<HTMLElement>("body *")) {
        if (
          !el.offsetParent ||
          !el.textContent?.trim() ||
          el.children.length > 3
        )
          continue;
        // The clock tape holds three panels on purpose.
        if (el.closest("[data-zone=tape]") && el.matches(".overflow-hidden"))
          continue;
        const s = getComputedStyle(el);
        const x =
          el.scrollWidth > el.clientWidth + 1 &&
          ["hidden", "clip"].includes(s.overflowX);
        const y =
          el.scrollHeight > el.clientHeight + 1 &&
          ["hidden", "clip"].includes(s.overflowY);
        if (x || y)
          out.push(
            `cut: <${el.tagName.toLowerCase()}> "${el.textContent.trim().slice(0, 40)}"`,
          );
      }
      return out;
    });
    report.push(`${name} (${url})\n  ${cut.join("\n  ") || "ok"}`);
  }
  console.log(report.join("\n"));
});
