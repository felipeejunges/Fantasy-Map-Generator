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
