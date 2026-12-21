// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/ui/map/zoom", () => ({ zoomTo: vi.fn() }));
vi.mock("@/renderers/overlays/fogging", () => ({ fog: vi.fn(), unfog: vi.fn() }));
vi.mock("@/utils/path-utils", () => ({
  getIsolines: vi.fn(() => ({})),
  getVertexPath: vi.fn(() => "")
}));

import { fog, unfog } from "@/renderers/overlays/fogging";
import { zoomTo } from "@/ui/map/zoom";
import { getIsolines } from "@/utils/path-utils";
import { applyPinFocus } from "./pin-focus";

afterEach(() => {
  vi.clearAllMocks();
  document.body.innerHTML = "";
});

function stubPack(): void {
  vi.stubGlobal("pack", {
    burgs: [{ i: 0 }, { i: 1, name: "Thornhallow", x: 10, y: 20, province: 1, state: 1, cell: 3 }],
    provinces: [{ i: 0 }, { i: 1, name: "Highvale", pole: [30, 40], center: 3 }],
    states: [{ i: 0 }, { i: 1, name: "Northreach", pole: [50, 60], center: 3 }],
    zones: [{ i: 1, name: "Oldwood", cells: [3] }],
    cells: {
      p: [
        [0, 0],
        [1, 1],
        [2, 2],
        [12, 22]
      ]
    }
  });
}

describe("applyPinFocus", () => {
  it("zooms a burg and does not fog", () => {
    stubPack();
    expect(applyPinFocus({ kind: "burg", name: "Thornhallow" }, "everything")).toBe(true);
    expect(zoomTo).toHaveBeenCalledWith(10, 20, 8, 1600);
    expect(fog).not.toHaveBeenCalled();
  });

  it("zooms a burg crop to the containing state without fog", () => {
    stubPack();
    expect(applyPinFocus({ kind: "burg", name: "Thornhallow" }, "state")).toBe(true);
    expect(zoomTo).toHaveBeenCalledWith(50, 60, 8, 1600);
    expect(fog).not.toHaveBeenCalled();
  });

  it("zooms a state pin and fogs the area", () => {
    stubPack();
    document.body.innerHTML = `<svg><path id="state1" d="M0 0"></path></svg>`;
    expect(applyPinFocus({ kind: "state", name: "Northreach" }, "area")).toBe(true);
    expect(zoomTo).toHaveBeenCalledWith(50, 60, 8, 1600);
    expect(fog).toHaveBeenCalled();
  });

  it("unfogs when an area pin crop is everything", () => {
    stubPack();
    expect(applyPinFocus({ kind: "state", name: "Northreach" }, "everything")).toBe(true);
    expect(unfog).toHaveBeenCalled();
    expect(fog).not.toHaveBeenCalled();
  });

  it("still zooms a state pin when the area path is missing", () => {
    stubPack();
    expect(applyPinFocus({ kind: "state", name: "Northreach" }, "area")).toBe(true);
    expect(zoomTo).toHaveBeenCalledWith(50, 60, 8, 1600);
    expect(fog).not.toHaveBeenCalled();
  });

  it("fogs a state pin from the pack isoline when the fill layer is hidden", () => {
    stubPack();
    vi.mocked(getIsolines).mockReturnValue({ 1: { fill: "M1 1" } });
    expect(applyPinFocus({ kind: "state", name: "Northreach" }, "area")).toBe(true);
    expect(fog).toHaveBeenCalledWith("focusState1", "M1 1");
  });
});
