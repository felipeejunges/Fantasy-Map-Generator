// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { applyInspectReadOnly } from "./inspect-ui";

afterEach(() => {
  options.map.inspect = false;
  document.body.innerHTML = "";
});

describe("applyInspectReadOnly", () => {
  it("disables inputs and hides edit controls", () => {
    options.map.inspect = true;
    document.body.innerHTML = `
      <div id="burgsOverview">
        <input class="burgName" value="Thornhallow" />
        <span class="icon-pencil"></span>
        <span class="icon-dot-circled"></span>
      </div>`;

    applyInspectReadOnly(document);

    expect(document.querySelector("input")).toHaveProperty("disabled", true);
    expect((document.querySelector(".icon-pencil") as HTMLElement).style.display).toBe("none");
    expect((document.querySelector(".icon-dot-circled") as HTMLElement).style.display).not.toBe("none");
  });
});
