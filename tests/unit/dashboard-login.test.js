// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { createHarness, fire, h, jsonResponse, setValue } from "./dashboard-dom-harness.js";
import LoginPage from "@/app/login/page.js";

const replace = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
const harness = createHarness();

afterEach(() => {
  harness.unmount();
  vi.unstubAllGlobals();
  replace.mockClear();
});

describe("remote dashboard login", () => {
  it("replaces the login page with the dashboard when the session is ready", async () => {
    const post = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    vi.stubGlobal("fetch", post);
    const page = await harness.mount(h(LoginPage));
    await setValue(page.querySelector("input"), "  sample-key  ");
    await fire(page.querySelector("form"), "submit");
    expect(post).toHaveBeenCalledWith("/api/auth/login", expect.objectContaining({
      method: "POST", body: JSON.stringify({ apiKey: "sample-key" }),
    }));
    expect(replace).toHaveBeenCalledWith("/dashboard");
  });

  it("keeps the login form open after a rejected key", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ error: "Invalid key" }, 401)));
    const page = await harness.mount(h(LoginPage));
    await setValue(page.querySelector("input"), "bad-key");
    await fire(page.querySelector("form"), "submit");
    expect(replace).not.toHaveBeenCalled();
    expect(page.textContent).toContain("Invalid key");
  });
});
