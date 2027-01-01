import common from "@i18n/en/common.json";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BottomSheet, BottomSheetFooter } from ".";

const onClose = vi.fn();
const onPick = vi.fn();

const renderSheet = (grab?: "head" | "all") =>
  render(
    <NextIntlClientProvider locale="en" messages={{ common }}>
      <BottomSheet open onClose={onClose} heading="New entry" grab={grab}>
        <button type="button" onClick={onPick}>
          Pick
        </button>
        <button type="button" data-focus="1">
          Today
        </button>
        <BottomSheetFooter>
          <button type="button">Add</button>
        </BottomSheetFooter>
      </BottomSheet>
    </NextIntlClientProvider>,
  );

// Slow enough that only the distance decides.
const pull = (el: Element, dy: number) => {
  const now = vi.spyOn(performance, "now").mockReturnValue(0);
  fireEvent.pointerDown(el, { clientX: 100, clientY: 100 });
  fireEvent.pointerMove(el, { clientX: 100, clientY: 100 + dy });
  now.mockReturnValue(2000);
  fireEvent.pointerUp(el, { clientX: 100, clientY: 100 + dy });
  now.mockRestore();
};

afterEach(() => {
  vi.clearAllMocks();
});

describe("BottomSheet", () => {
  it("names the dialog, focuses the marked element and puts the footer in the sheet", () => {
    renderSheet();
    const sheet = screen.getByRole("dialog", { name: "New entry" });
    expect(screen.getByRole("button", { name: "Today" })).toHaveFocus();
    expect(sheet.querySelector("[data-slot=footer]")).toContainElement(
      screen.getByRole("button", { name: "Add" }),
    );
  });

  it("springs back after a short pull and asks to close after a long one", () => {
    renderSheet();
    const title = screen.getByRole("heading", { name: "New entry" });
    pull(title, 60);
    expect(onClose).not.toHaveBeenCalled();
    pull(title, 160);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("ignores a pull on the content unless it grabs anywhere", () => {
    renderSheet();
    pull(screen.getByRole("button", { name: "Pick" }), 160);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("takes no tap right after a drag", () => {
    renderSheet("all");
    const pick = screen.getByRole("button", { name: "Pick" });
    pull(pick, 60);
    fireEvent.click(pick);
    expect(onPick).not.toHaveBeenCalled();
  });

  it("asks to close on the handle and on Escape", async () => {
    const user = userEvent.setup();
    renderSheet();
    await user.click(screen.getByRole("button", { name: common.sheet.close }));
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
