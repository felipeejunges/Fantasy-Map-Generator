// Live pin lists and pin/crop messages between the embedded fork and the Lore page.

import { canPinFromMap, isViewOnly } from "@/services/map-mode";
import { parentOrigin } from "./parent-save";

export const PARENT_CATALOG_TYPE = "lore-n-roll:azgaar-catalog";
export const PARENT_PIN_TYPE = "lore-n-roll:azgaar-pin";
export const PARENT_APPLY_TYPE = "lore-n-roll:azgaar-apply";

export type CatalogPlace = { id: number; name: string };
export type Catalog = {
  burgs: CatalogPlace[];
  provinces: CatalogPlace[];
  states: CatalogPlace[];
  zones: CatalogPlace[];
};

export type NamedPinKind = "burg" | "province" | "state" | "zone";
export type MapPin =
  | { kind: NamedPinKind; name: string }
  | { kind: "cell"; id: number }
  | { kind: "point"; x: number; y: number };

export type ApplyRequest = { pin: MapPin | null; crop?: string };

type ApplyHandler = (request: ApplyRequest) => void;

let applyHandler: ApplyHandler | undefined;
let listening = false;

function namedPlaces(
  rows: Array<{ i?: number; name?: string; fullName?: string; removed?: boolean }> | undefined
): CatalogPlace[] {
  if (!Array.isArray(rows)) return [];
  return rows.flatMap(row => {
    if (!row || row.removed) return [];
    const name = String(row.fullName || row.name || "").trim();
    if (!name || row.i == null) return [];
    return [{ id: row.i, name }];
  });
}

export function readCatalog(): Catalog {
  return {
    burgs: namedPlaces(pack?.burgs),
    provinces: namedPlaces(pack?.provinces),
    states: namedPlaces(pack?.states),
    zones: namedPlaces(pack?.zones)
  };
}

function post(message: unknown): void {
  const origin = parentOrigin();
  if (!origin || !window.parent) return;
  try {
    window.parent.postMessage(message, origin);
  } catch {
    // A refused post must not become a map error.
  }
}

/** After the map is ready, send the live lists to the parent. */
export function publishCatalog(): void {
  if (!parentOrigin()) return;
  post({ type: PARENT_CATALOG_TYPE, ...readCatalog() });
}

/** A pin action on an editable embedded map. Inspect and view-only stay quiet. */
export function publishPin(pin: MapPin, crop?: string): void {
  if (!canPinFromMap() || isViewOnly()) return;
  post({ type: PARENT_PIN_TYPE, pin, crop });
}

export function onParentApply(handler: ApplyHandler): void {
  applyHandler = handler;
}

function parseApply(data: unknown): ApplyRequest | undefined {
  if (!data || typeof data !== "object") return;
  const body = data as { type?: unknown; pin?: unknown; crop?: unknown };
  if (body.type !== PARENT_APPLY_TYPE) return;
  const crop = typeof body.crop === "string" ? body.crop : undefined;
  if (body.pin == null) return { pin: null, crop };
  if (typeof body.pin !== "object") return;
  const pin = body.pin as Record<string, unknown>;
  const kind = pin.kind;
  if (kind === "burg" || kind === "province" || kind === "state" || kind === "zone") {
    const name = String(pin.name ?? "").trim();
    if (!name) return;
    return { pin: { kind, name }, crop };
  }
  if (kind === "cell") {
    const id = Number(pin.id);
    if (!Number.isFinite(id)) return;
    return { pin: { kind: "cell", id }, crop };
  }
  if (kind === "point") {
    const x = Number(pin.x);
    const y = Number(pin.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    return { pin: { kind: "point", x, y }, crop };
  }
  return;
}

/** Listen for apply messages from the parent origin only. */
export function listenForParentApply(): void {
  const origin = parentOrigin();
  if (!origin || listening) return;
  listening = true;

  window.addEventListener("message", event => {
    if (event.origin !== origin) return;
    if (event.source !== window.parent) return;
    const request = parseApply(event.data);
    if (!request) return;
    applyHandler?.(request);
  });
}
