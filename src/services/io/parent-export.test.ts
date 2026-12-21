// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { listenForParentExportRequest, PARENT_EXPORT_REQUEST_TYPE } from "./parent-export";

afterEach(() => {
  vi.restoreAllMocks();
  window.history.replaceState({}, "", "/");
});

describe("listenForParentExportRequest", () => {
  it("posts a PNG when the parent asks and the map is ready", async () => {
    window.history.replaceState({}, "", "/?parentOrigin=https://app.loreandroll.com");
    vi.stubGlobal("pack", { states: [], burgs: [] });
    const post = vi.spyOn(window.parent, "postMessage");
    listenForParentExportRequest(async () => "data:image/png;base64,abc");

    window.dispatchEvent(
      new MessageEvent("message", {
        origin: "https://app.loreandroll.com",
        source: window.parent,
        data: { type: PARENT_EXPORT_REQUEST_TYPE }
      })
    );
    await Promise.resolve();
    await Promise.resolve();

    expect(post).toHaveBeenCalledExactlyOnceWith(
      { type: "lore-n-roll:azgaar-export", png: "data:image/png;base64,abc" },
      "https://app.loreandroll.com"
    );
  });

  it("reports when the map is not ready and ignores another origin", async () => {
    window.history.replaceState({}, "", "/?parentOrigin=https://app.loreandroll.com");
    vi.stubGlobal("pack", {});
    const post = vi.spyOn(window.parent, "postMessage");
    listenForParentExportRequest(async () => "data:image/png;base64,abc");

    window.dispatchEvent(
      new MessageEvent("message", {
        origin: "https://app.loreandroll.com",
        source: window.parent,
        data: { type: PARENT_EXPORT_REQUEST_TYPE }
      })
    );
    await Promise.resolve();
    expect(post).toHaveBeenCalledExactlyOnceWith(
      { type: "lore-n-roll:azgaar-export", error: "map_not_ready" },
      "https://app.loreandroll.com"
    );

    post.mockClear();
    window.dispatchEvent(
      new MessageEvent("message", {
        origin: "https://evil.example",
        source: window.parent,
        data: { type: PARENT_EXPORT_REQUEST_TYPE }
      })
    );
    await Promise.resolve();
    expect(post).not.toHaveBeenCalled();
  });
});
