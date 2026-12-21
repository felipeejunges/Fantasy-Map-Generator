// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { applyUrlMode, isInspect, isViewOnly } from "./map-mode";

afterEach(() => {
  options.map.viewOnly = false;
  options.map.inspect = false;
  document.body.className = "";
});

describe("applyUrlMode", () => {
  it("sets inspect without viewOnly", () => {
    applyUrlMode(new URLSearchParams("inspect=1"));
    expect(isInspect()).toBe(true);
    expect(isViewOnly()).toBe(false);
  });

  it("keeps view=1 browse-only and does not set inspect", () => {
    applyUrlMode(new URLSearchParams("view=1"));
    expect(isViewOnly()).toBe(true);
    expect(isInspect()).toBe(false);
  });
});
