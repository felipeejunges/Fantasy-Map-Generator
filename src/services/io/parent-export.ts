// PNG snapshot of the embedded map, for placing a location map on the Lore play board.

import { parentOrigin } from "./parent-save";

export const PARENT_EXPORT_TYPE = "lore-n-roll:azgaar-export";
export const PARENT_EXPORT_REQUEST_TYPE = "lore-n-roll:azgaar-export-request";

let exportPng: (() => Promise<string>) | undefined;
let listening = false;

function post(message: unknown): void {
  const origin = parentOrigin();
  if (!origin || !window.parent) return;
  try {
    window.parent.postMessage(message, origin);
  } catch {
    // A refused post must not become a map error.
  }
}

function mapReady(): boolean {
  return Array.isArray(pack?.states) && Array.isArray(pack?.burgs);
}

function onParentExportRequest(event: MessageEvent): void {
  const origin = parentOrigin();
  if (!origin || event.origin !== origin) return;
  if (event.source !== window.parent) return;
  const data = event.data as { type?: unknown } | null;
  if (!data || data.type !== PARENT_EXPORT_REQUEST_TYPE) return;
  if (!mapReady() || !exportPng) {
    post({ type: PARENT_EXPORT_TYPE, error: "map_not_ready" });
    return;
  }
  void exportPng()
    .then(png => {
      post({ type: PARENT_EXPORT_TYPE, png });
    })
    .catch(() => {
      post({ type: PARENT_EXPORT_TYPE, error: "export_failed" });
    });
}

/** The Lore page asks for a PNG of the current view, including inspect maps. */
export function listenForParentExportRequest(nextExportPng: () => Promise<string>): void {
  if (!parentOrigin()) return;
  exportPng = nextExportPng;
  if (listening) return;
  listening = true;
  window.addEventListener("message", onParentExportRequest);
}
