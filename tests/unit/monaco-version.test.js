import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { afterEach, describe, expect, it, vi } from "vitest";
import nextConfig from "../../next.config.mjs";

const require = createRequire(import.meta.url);
const loader = vi.hoisted(() => ({ config: vi.fn() }));
vi.mock("@monaco-editor/react", () => ({ default: () => null, loader }));
vi.mock("monaco-editor", () => ({ editor: {} }));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Translator editor dependencies", () => {
  it("uses the installed Monaco module and local workers without a CDN", async () => {
    const Worker = vi.fn(function () {});
    vi.stubGlobal("Worker", Worker);
    vi.stubGlobal("MonacoEnvironment", undefined);
    const monaco = await import("monaco-editor");
    await import("@/app/(dashboard)/dashboard/translator/TranslatorEditor.js");
    expect(loader.config).toHaveBeenCalledWith({ monaco });

    const { getWorker } = globalThis.MonacoEnvironment;
    getWorker(null, "json");
    getWorker(null, "editorWorkerService");
    expect(Worker.mock.calls.map(([url]) => url.pathname.split("/").pop())).toEqual([
      "json.worker.js", "editor.worker.js",
    ]);
  });

  it("replaces Monaco's vendored sanitizer with the patched npm package", () => {
    const config = nextConfig.webpack({ resolve: { alias: {} } }, { isServer: false });
    const sanitize = require.resolve("monaco-editor/base/browser/domSanitize.js");
    const source = readFileSync(sanitize, "utf8");
    const request = "./dompurify/dompurify.js";
    expect(source).toContain(request);
    expect(config.resolve.alias[request + "$"]).toBe("dompurify");
    expect(createRequire(sanitize).resolve("dompurify")).toBe(require.resolve("dompurify"));
  });
});
