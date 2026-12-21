/** Session flags for browse-only and inspect. Neither is written into the next browser session. */

export function isViewOnly(): boolean {
  return !!options.map.viewOnly;
}

export function isInspect(): boolean {
  return !!options.map.inspect;
}

export function canPinOnInspect(): boolean {
  return !!options.map.pinFromParent;
}

/** Save, drag, paint, regenerate, and other edits stay off. */
export function blocksEdit(): boolean {
  return isViewOnly() || isInspect();
}

export function canPinFromMap(): boolean {
  if (isViewOnly()) return false;
  if (isInspect()) return canPinOnInspect();
  return true;
}

/** `view=1` stays browse-only. `inspect=1` is the new read-only details mode. `pin=1` lets a reuse Map tab pin. */
export function applyUrlMode(params = new URL(window.location.href).searchParams): void {
  options.map.pinFromParent = params.get("pin") === "1";
  if (params.get("view") === "1") {
    options.map.viewOnly = true;
    options.map.inspect = false;
    return;
  }
  if (params.get("inspect") === "1") {
    options.map.inspect = true;
    options.map.viewOnly = false;
  }
}
