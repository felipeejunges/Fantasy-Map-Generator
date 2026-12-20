// Apply a location pin: zoom a burg, fog an area, and honor the stored crop.

import { select } from "d3";
import { Layers } from "@/renderers/layers";
import { fog, unfog } from "@/renderers/overlays/fogging";
import type { ApplyRequest, MapPin, NamedPinKind } from "@/services/io/parent-pin";
import { zoomTo } from "@/ui/map/zoom";

const DEFAULT_ZOOM = 8;

function namedRow<T extends { i: number; name?: string; removed?: boolean }>(
  rows: T[] | undefined,
  token: string
): T | undefined {
  if (!rows) return;
  if (/^\d+$/.test(token)) return rows[+token];
  return rows.find(row => row && !row.removed && row.name === token);
}

function burgByName(name: string) {
  return namedRow(pack.burgs, name);
}

function areaPoint(kind: "province" | "state" | "zone", id: number): [number, number] | undefined {
  if (kind === "state") {
    const state = pack.states[id];
    if (!state || state.removed) return;
    return (state.pole as [number, number] | undefined) || pack.cells.p[state.center ?? 0];
  }
  if (kind === "province") {
    const province = pack.provinces[id];
    if (!province || province.removed) return;
    return (province.pole as [number, number] | undefined) || pack.cells.p[province.center ?? 0];
  }
  const zone = pack.zones[id];
  if (!zone) return;
  const cell = zone.cells?.[0];
  return cell == null ? undefined : pack.cells.p[cell];
}

function areaPath(kind: "province" | "state" | "zone", id: number): string | undefined {
  if (kind === "state") {
    return select(Layers.get("states").find(document, "statesBody")).select(`#state${id}`).attr("d") || undefined;
  }
  if (kind === "province") {
    return select(Layers.get("provinces").find()).select(`#province${id}`).attr("d") || undefined;
  }
  return select(Layers.get("zones").find()).select(`#zone${id}`).attr("d") || undefined;
}

function containingArea(
  burgName: string,
  crop: string
): { kind: "province" | "state" | "zone"; id: number } | undefined {
  const burg = burgByName(burgName);
  if (!burg) return;
  if (crop === "province" && burg.province) return { kind: "province", id: burg.province };
  if (crop === "state" && burg.state) return { kind: "state", id: burg.state };
  if (crop === "zone") {
    const zone = pack.zones.find(row => row.cells?.includes(burg.cell));
    if (zone) return { kind: "zone", id: zone.i };
  }
  return;
}

function zoomArea(kind: "province" | "state" | "zone", id: number, zoom: number): void {
  const point = areaPoint(kind, id);
  if (point) zoomTo(point[0], point[1], zoom, 1600);
}

function fogArea(kind: "province" | "state" | "zone", id: number): void {
  const path = areaPath(kind, id);
  if (!path) return;
  unfog();
  fog(`focus${kind[0].toUpperCase()}${kind.slice(1)}${id}`, path);
}

/** Zoom and fog for a stored pin. A missing place leaves the default view. */
export function applyPinFocus(pin: MapPin | null | undefined, crop?: string, zoom = DEFAULT_ZOOM): boolean {
  unfog();
  if (!pin) return false;

  if (pin.kind === "cell") {
    const point = pack.cells.p[pin.id];
    if (!point) return false;
    zoomTo(point[0], point[1], zoom, 1600);
    return true;
  }

  if (pin.kind === "point") {
    zoomTo(pin.x, pin.y, zoom, 1600);
    return true;
  }

  if (pin.kind === "burg") {
    const burg = burgByName(pin.name);
    if (!burg) return false;
    const area = crop && crop !== "everything" ? containingArea(pin.name, crop) : undefined;
    if (area) zoomArea(area.kind, area.id, zoom);
    else zoomTo(burg.x, burg.y, zoom, 1600);
    return true;
  }

  const row = namedRow(
    pin.kind === "province" ? pack.provinces : pin.kind === "state" ? pack.states : pack.zones,
    pin.name
  );
  if (!row?.i) return false;
  zoomArea(pin.kind, row.i, zoom);
  if ((crop ?? "area") === "area") fogArea(pin.kind, row.i);
  return true;
}

export function applyRequest(request: ApplyRequest, zoom = DEFAULT_ZOOM): boolean {
  return applyPinFocus(request.pin, request.crop, zoom);
}

export function pinFromUrl(params: URLSearchParams): { pin: MapPin; crop?: string } | undefined {
  const crop = params.get("crop") ?? undefined;
  for (const kind of ["burg", "province", "state", "zone"] as NamedPinKind[]) {
    const name = params.get(kind);
    if (name) return { pin: { kind, name }, crop };
  }
  const cell = params.get("cell");
  if (cell && /^\d+$/.test(cell)) return { pin: { kind: "cell", id: +cell } };
  if (params.has("x") || params.has("y")) {
    return {
      pin: {
        kind: "point",
        x: +(params.get("x") ?? 0) || options.map.graph.width / 2,
        y: +(params.get("y") ?? 0) || options.map.graph.height / 2
      }
    };
  }
  return;
}
