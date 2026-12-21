// Pin a burg, province, state, or zone from the map or an overview row.

import { type NamedPinKind, publishPin } from "@/services/io/parent-pin";
import { parentOrigin } from "@/services/io/parent-save";
import { canPinFromMap } from "@/services/map-mode";
import { applyPinFocus } from "@/services/pin-focus";

export function defaultCrop(kind: NamedPinKind): string {
  return kind === "burg" ? "everything" : "area";
}

export function canOfferPin(): boolean {
  return canPinFromMap() && !!parentOrigin();
}

/** Keep the overview grid aligned: the pin cell is a real column, hidden when the map cannot pin. */
export function lorePinColumnHidden(): string[] {
  return canOfferPin() ? [] : ["lorePin"];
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
