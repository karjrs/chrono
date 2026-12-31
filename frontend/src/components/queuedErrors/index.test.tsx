import errors from "@i18n/en/errors.json";
import {
  onlineManager,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { render, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { toast } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QueuedErrors } from ".";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

const setup = () => {
  const client = new QueryClient();
  render(
    <NextIntlClientProvider locale="en" messages={{ errors }}>
      <QueryClientProvider client={client}>
        <QueuedErrors />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  );
  return client
    .getMutationCache()
    .build(client, { mutationFn: () => Promise.reject(new Error("400")) });
};

afterEach(() => {
  onlineManager.setOnline(true);
  vi.clearAllMocks();
});

describe("QueuedErrors", () => {
  it("tells when a change queued offline fails later", async () => {
    onlineManager.setOnline(false);
    const done = setup()
      .execute(undefined)
      .catch(() => {});
    onlineManager.setOnline(true);
    await done;

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(errors.queuedFailed),
    );
  });

  it("stays quiet when an online change fails, the screen shows that", async () => {
    await setup()
      .execute(undefined)
      .catch(() => {});

    expect(toast.error).not.toHaveBeenCalled();
  });
});
