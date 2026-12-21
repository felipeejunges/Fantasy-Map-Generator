// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { canOfferPin, defaultCrop, lorePinColumnHidden, pinKindOf, pinNamedPlace } from "./pin-action";

vi.mock("@/services/pin-focus", () => ({ applyPinFocus: vi.fn() }));
vi.mock("@/services/io/parent-pin", async () => {
  const actual = await vi.importActual<typeof import("@/services/io/parent-pin")>("@/services/io/parent-pin");
  return { ...actual, publishPin: vi.fn() };
});

import { publishPin } from "@/services/io/parent-pin";

afterEach(() => {
  vi.restoreAllMocks();
  options.map.viewOnly = false;
  options.map.inspect = false;
  options.map.pinFromParent = false;
  window.history.replaceState({}, "", "/");
});

describe("pin action", () => {
  it("uses everything for a burg and area for a province, state, or zone", () => {
    expect(defaultCrop("burg")).toBe("everything");
    expect(defaultCrop("province")).toBe("area");
    expect(defaultCrop("state")).toBe("area");
    expect(defaultCrop("zone")).toBe("area");
  });

  it("offers a pin only on an editable embedded map", () => {
    expect(canOfferPin()).toBe(false);
    window.history.replaceState({}, "", "/?parentOrigin=https://app.loreandroll.com");
    expect(canOfferPin()).toBe(true);
    options.map.inspect = true;
    expect(canOfferPin()).toBe(false);
    options.map.pinFromParent = true;
    expect(canOfferPin()).toBe(true);
    options.map.pinFromParent = false;
    options.map.inspect = false;
    options.map.viewOnly = true;
    expect(canOfferPin()).toBe(false);
  });

  it("hides the overview pin column unless the map can pin", () => {
    expect(lorePinColumnHidden()).toEqual(["lorePin"]);
    window.history.replaceState({}, "", "/?parentOrigin=https://app.loreandroll.com");
    expect(lorePinColumnHidden()).toEqual([]);
  });

  it("posts the pin with the default crop", () => {
    window.history.replaceState({}, "", "/?parentOrigin=https://app.loreandroll.com");
    pinNamedPlace("burg", "Thornhallow");
    expect(publishPin).toHaveBeenCalledWith({ kind: "burg", name: "Thornhallow" }, "everything");
  });

  it("recognizes the four pin kinds", () => {
    expect(pinKindOf("burg")).toBe("burg");
    expect(pinKindOf("marker")).toBeUndefined();
  });
});
