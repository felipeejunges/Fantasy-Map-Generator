/** Session flags for browse-only and inspect. Neither is written into the next browser session. */

export function isViewOnly(): boolean {
  return !!options.map.viewOnly;
}

export function isInspect(): boolean {
  return !!options.map.inspect;
}

/** Save, drag, paint, regenerate, and other edits stay off. */
export function blocksEdit(): boolean {
  return isViewOnly() || isInspect();
}

export function canPinFromMap(): boolean {
  return !blocksEdit();
}

/** `view=1` stays browse-only. `inspect=1` is the new read-only details mode. */
export function applyUrlMode(params = new URL(window.location.href).searchParams): void {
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
