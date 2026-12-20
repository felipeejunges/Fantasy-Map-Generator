// Pin a burg, province, state, or zone from the map or an overview row.

import { parentOrigin } from "@/services/io/parent-save";
import { publishPin, type NamedPinKind } from "@/services/io/parent-pin";
import { canPinFromMap } from "@/services/map-mode";
import { applyPinFocus } from "@/services/pin-focus";

export function defaultCrop(kind: NamedPinKind): string {
  return kind === "burg" ? "everything" : "area";
}

export function canOfferPin(): boolean {
  return canPinFromMap() && !!parentOrigin();
}

export function pinNamedPlace(kind: NamedPinKind, name: string): void {
  if (!canOfferPin()) return;
  const crop = defaultCrop(kind);
  applyPinFocus({ kind, name }, crop);
  publishPin({ kind, name }, crop);
}

export function pinKindOf(type: string): NamedPinKind | undefined {
  if (type === "burg" || type === "province" || type === "state" || type === "zone") return type;
  return;
}
