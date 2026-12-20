// Inspect keeps the real lists and detail panels, and turns edit controls off.

import { isInspect } from "@/services/map-mode";

const HIDE = [
  ".icon-pencil",
  ".icon-trash-empty",
  ".icon-trash",
  ".locks",
  ".icon-lock",
  ".icon-lock-open",
  "[data-col='edit']",
  "[data-col='remove']",
  "[data-col='lock']",
  "[data-col='lorePin']",
  "[data-lore-pin]",
  "#burgRemove",
  "#burgLock",
  "#burgRelocate",
  "#burgNameEdit",
  "#burgEditLabel",
  "#burgEditEmblem",
  "#burgSetPreviewLink",
  "#burgGroupConfigure"
].join(",");

const KEEP_INPUT = "input[type='search'], input[data-inspect-keep], select[data-inspect-keep], .inspect-keep";

export function applyInspectReadOnly(root: ParentNode = document): void {
  if (!isInspect()) return;

  root.querySelectorAll<HTMLElement>(HIDE).forEach(el => {
    el.hidden = true;
    el.style.display = "none";
  });

  root
    .querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea")
    .forEach(el => {
      if (el.matches(KEEP_INPUT)) return;
      if (el instanceof HTMLInputElement && (el.type === "search" || el.classList.contains("search"))) return;
      el.disabled = true;
    });

  root.querySelectorAll<HTMLElement>("[contenteditable='true']").forEach(el => {
    el.contentEditable = "false";
  });
}

export function watchInspectDialogs(): void {
  if (!isInspect() || typeof MutationObserver === "undefined") return;
  const host = document.getElementById("dialogs") ?? document.body;
  const observer = new MutationObserver(() => applyInspectReadOnly(host));
  observer.observe(host, { childList: true, subtree: true });
  applyInspectReadOnly(document);
}
