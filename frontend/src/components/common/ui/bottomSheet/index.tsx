"use client";

import { calm } from "@utils/helpers/calm";
import { cn } from "@utils/helpers/cn";
import { useTranslations } from "next-intl";
import { Dialog } from "radix-ui";
import {
  createContext,
  type PointerEvent,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  SHEET_BACK,
  SHEET_DROP,
  SHEET_FAR,
  SHEET_FAST,
  SHEET_IN,
  SHEET_NO_TAP,
  SHEET_OUT,
  SHEET_SIZE,
  SHEET_SOFT,
  SHEET_START,
} from "./consts";
import type {
  BottomSheetFooterProps,
  BottomSheetProps,
  SheetCloseWatcher,
  SheetPull,
} from "./types";

const FooterSlot = createContext<HTMLElement | null>(null);

// The sheet's sticky bottom part. Outside a sheet it renders in place.
const BottomSheetFooter = ({ children }: BottomSheetFooterProps) => {
  const slot = useContext(FooterSlot);
  return slot ? createPortal(children, slot) : children;
};

const BottomSheet = ({
  open,
  onClose,
  heading,
  sub,
  label,
  alert,
  tone = "bg",
  grab = "head",
  page,
  children,
}: BottomSheetProps) => {
  const t = useTranslations("common.sheet");
  const [leaving, setLeaving] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    setLeaving(!open);
  }
  // While it slides away the sheet keeps its last content.
  const kept = useRef({ heading, sub, children });
  if (open) kept.current = { heading, sub, children };
  const view = kept.current;

  const sheet = useRef<HTMLDivElement | null>(null);
  const veil = useRef<HTMLDivElement | null>(null);
  const [footer, setFooter] = useState<HTMLElement | null>(null);
  const pull = useRef<SheetPull | null>(null);
  const draggedAt = useRef(0);
  const bornAt = useRef(0);
  const tall = useRef<number | null>(null);
  const growing = useRef<Animation | undefined>(undefined);
  const stillOpen = useRef(open);
  useLayoutEffect(() => {
    stillOpen.current = open;
  }, [open]);

  // The footer's line shows only while content is hidden under it.
  const [covered, setCovered] = useState(false);
  const measure = useCallback(() => {
    const box = sheet.current;
    if (box)
      setCovered(box.scrollHeight - box.clientHeight - box.scrollTop > 1);
  }, []);

  const scrolls = useRef(new Map<string | undefined, number>());
  const shownPage = useRef(page);
  useLayoutEffect(() => {
    const box = sheet.current;
    if (!box || shownPage.current === page) return;
    shownPage.current = page;
    box.scrollTop = scrolls.current.get(page) ?? 0;
  }, [page]);

  // The phone's keyboard covers the bottom of the screen: sit on top of it.
  useEffect(() => {
    const screen = window.visualViewport;
    if (!open || !screen) return;
    const sitOnKeyboard = () => {
      const box = sheet.current;
      if (!box) return;
      const under = Math.max(
        0,
        window.innerHeight - screen.height - screen.offsetTop,
      );
      box.style.bottom = under ? `${under}px` : "";
      box.style.maxHeight = under ? `calc(${screen.height}px - 1.25rem)` : "";
      measure();
    };
    sitOnKeyboard();
    screen.addEventListener("resize", sitOnKeyboard);
    screen.addEventListener("scroll", sitOnKeyboard);
    return () => {
      screen.removeEventListener("resize", sitOnKeyboard);
      screen.removeEventListener("scroll", sitOnKeyboard);
    };
  }, [open, measure]);

  const sheetRef = useCallback((el: HTMLDivElement | null) => {
    sheet.current = el;
    if (!el) return;
    scrolls.current.clear();
    bornAt.current = performance.now();
    tall.current = null;
    if (calm()) return;
    el.animate?.([{ transform: "translateY(100%)" }, { transform: "none" }], {
      duration: SHEET_IN,
      easing: SHEET_SOFT,
    });
    veil.current?.animate?.([{ opacity: 0 }, { opacity: 1 }], {
      duration: SHEET_SIZE,
    });
  }, []);

  // The height follows the content smoothly; the bottom edge stays put.
  const innerRef = useCallback(
    (el: HTMLDivElement | null) => {
      if (!el || typeof ResizeObserver === "undefined") return;
      const eye = new ResizeObserver(() => {
        const box = sheet.current;
        if (!box) return;
        measure();
        // While the sheet slides in, its content is still settling.
        if (performance.now() - bornAt.current < SHEET_IN) {
          tall.current = box.offsetHeight;
          return;
        }
        // A running change starts the next one from where it is now.
        const from =
          growing.current?.playState === "running"
            ? box.offsetHeight
            : tall.current;
        growing.current?.cancel();
        const to = box.offsetHeight;
        tall.current = to;
        if (from == null || from === to || calm()) return;
        growing.current = box.animate?.(
          [{ height: `${from}px` }, { height: `${to}px` }],
          { duration: SHEET_SIZE, easing: SHEET_SOFT },
        );
      });
      eye.observe(el);
      return () => eye.disconnect();
    },
    [measure],
  );

  useEffect(() => {
    if (!leaving) return;
    const box = sheet.current;
    if (!box?.animate || calm()) {
      setLeaving(false);
      return;
    }
    box.animate(
      [
        { transform: box.style.transform || "none" },
        { transform: "translateY(100%)" },
      ],
      { duration: SHEET_OUT, easing: SHEET_DROP, fill: "forwards" },
    );
    veil.current?.animate(
      [{ opacity: veil.current.style.opacity || 1 }, { opacity: 0 }],
      { duration: SHEET_OUT, fill: "forwards" },
    );
    const timer = setTimeout(() => setLeaving(false), SHEET_OUT);
    return () => clearTimeout(timer);
  }, [leaving]);

  const rise = () => {
    const box = sheet.current;
    if (!box) return;
    const from = box.style.transform;
    box.style.transform = "";
    if (veil.current) veil.current.style.opacity = "";
    if (from && !calm())
      box.animate?.([{ transform: from }, { transform: "none" }], {
        duration: SHEET_BACK,
        easing: SHEET_SOFT,
      });
  };

  const ask = () => {
    if (stillOpen.current) onClose();
  };
  const askNow = useRef(ask);
  useLayoutEffect(() => {
    askNow.current = ask;
  });

  // Android's back gesture asks to close, like Escape. A watcher serves one
  // request, so a sheet that only stepped its content back gets a new one.
  useEffect(() => {
    const Watcher = (window as { CloseWatcher?: new () => SheetCloseWatcher })
      .CloseWatcher;
    if (!open || !Watcher) return;
    let watcher = new Watcher();
    const arm = () => {
      watcher.onclose = () => {
        askNow.current();
        setTimeout(() => {
          if (!stillOpen.current) return;
          watcher = new Watcher();
          arm();
        }, 0);
      };
    };
    arm();
    return () => watcher.destroy();
  }, [open]);

  const down = (e: PointerEvent) => {
    if (!leaving)
      pull.current = {
        x: e.clientX,
        y: e.clientY,
        t: performance.now(),
        dy: 0,
        on: false,
      };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const p = pull.current;
    const box = sheet.current;
    if (!p || !box) return;
    const dy = e.clientY - p.y;
    const dx = Math.abs(e.clientX - p.x);
    if (!p.on) {
      if (Math.max(Math.abs(dy), dx) < SHEET_START) return;
      // Sideways or up belongs to the content, e.g. the calendar's month.
      if (dx > dy) {
        pull.current = null;
        return;
      }
      p.on = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // The pointer may already be gone; the drag goes on without capture.
      }
    }
    p.dy = Math.max(0, dy);
    box.style.transform = `translateY(${p.dy}px)`;
    if (veil.current)
      veil.current.style.opacity = String(Math.max(0.2, 1 - p.dy / 500));
  };
  const up = () => {
    const p = pull.current;
    pull.current = null;
    if (!p?.on) return;
    draggedAt.current = Date.now();
    const fast = p.dy / (performance.now() - p.t) > SHEET_FAST;
    if (p.dy <= SHEET_FAR && !fast) return rise();
    ask();
    // The caller may only step the content back ("New routine" to the list).
    setTimeout(() => {
      if (stillOpen.current) rise();
    }, 0);
  };

  const all = grab === "all";
  const fill = tone === "card" ? "bg-card" : "bg-background";

  return (
    <Dialog.Root open={open || leaving} onOpenChange={(next) => !next && ask()}>
      <Dialog.Portal>
        <Dialog.Overlay ref={veil} className="fixed inset-0 z-50 bg-scrim" />
        <Dialog.Content
          ref={sheetRef}
          role={alert ? "alertdialog" : "dialog"}
          aria-describedby={undefined}
          // Handled here, so the screen under the sheet never sees it too.
          onEscapeKeyDown={(e) => {
            e.preventDefault();
            ask();
          }}
          onOpenAutoFocus={(e) => {
            // Never a text field, or the phone's keyboard pops up.
            e.preventDefault();
            const box = sheet.current;
            (box?.querySelector<HTMLElement>('[data-focus="1"]') ?? box)?.focus(
              { preventScroll: true },
            );
          }}
          onClickCapture={(e) => {
            if (Date.now() - draggedAt.current < SHEET_NO_TAP) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          onScroll={(e) => {
            scrolls.current.set(shownPage.current, e.currentTarget.scrollTop);
            measure();
          }}
          onPointerDown={all ? down : undefined}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[calc(100dvh-1.25rem)] w-full max-w-120 overflow-x-hidden overflow-y-auto overscroll-contain rounded-t-4xl text-foreground outline-none",
            fill,
            all ? "touch-none select-none" : "touch-pan-y",
          )}
        >
          <div
            ref={innerRef}
            className="[&:has(>[data-slot=footer]:empty)]:pb-[max(--spacing(4),env(safe-area-inset-bottom))]"
          >
            <div
              onPointerDown={all ? undefined : down}
              className={cn(
                "sticky top-0 z-2 touch-none px-5 text-center select-none",
                view.heading && "pb-1.5",
                fill,
              )}
            >
              <div className="flex h-8 justify-center">
                <button
                  type="button"
                  aria-label={t("close")}
                  onClick={ask}
                  className="flex h-7 w-22 cursor-grab items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="h-1.25 w-10 rounded-full bg-line opacity-60" />
                </button>
              </div>
              <Dialog.Title
                className={cn(
                  "pt-1.5 pb-1 font-display text-xl leading-6.5 font-semibold",
                  !view.heading && "sr-only",
                )}
              >
                {view.heading || label}
              </Dialog.Title>
              {view.sub && (
                <p className="-mt-0.5 text-sm leading-5 font-medium text-muted-foreground">
                  {view.sub}
                </p>
              )}
            </div>
            <div className="px-5 pb-3.5">
              <FooterSlot.Provider value={footer}>
                {view.children}
              </FooterSlot.Provider>
            </div>
            <div
              ref={setFooter}
              data-slot="footer"
              className={cn(
                "sticky bottom-0 z-2 border-t border-transparent px-5 pt-3 pb-[calc(--spacing(3.5)+env(safe-area-inset-bottom))] empty:hidden",
                fill,
                covered && "border-track",
              )}
            />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export { BottomSheet, BottomSheetFooter };
