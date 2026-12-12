import type { CSSProperties } from "react";
export type Frame = { x: number; y: number; zoom: number };
export type Device = "mobile" | "tablet" | "desktop";
export type PhotoKind =
  "facade" | "portrait" | "interior" | "poster" | "landscape" | "cover" | "landing" | "landingMobile" | "device";
export const devices: Device[] = ["mobile", "tablet", "desktop"];
export const deviceFor = (width: number): Device =>
  width < 768 ? "mobile" : width < 1024 ? "tablet" : "desktop";

export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
function bounded(input: unknown, base: number, min = 0, max = 100) {
  return typeof input === "number" && Number.isFinite(input) ? clamp(input, min, max) : base;
}
export function normalizeFrame(input: unknown, fallback: Partial<Frame> = {}): Frame {
  const f = input as Partial<Frame> | undefined;
  return {
    x: bounded(f?.x, fallback.x ?? 50),
    y: bounded(f?.y, fallback.y ?? 50),
    zoom: bounded(f?.zoom, 1, 1, 3),
  };
}
export function frameAt(data: unknown, device: Device, fallback: Partial<Frame> = {}) {
  return normalizeFrame((data as Partial<Record<Device, Frame>> | undefined)?.[device], fallback);
}
export function framePosition(frame: Frame) {
  return frame.x + "% " + frame.y + "%";
}
export function frameStyles(input: unknown, fallback: Partial<Frame> = {}): CSSProperties {
  const style: Record<string, string | number> = {};
  for (const device of devices) {
    const f = frameAt(input, device, fallback);
    style["--crop-" + device] = framePosition(f);
    style["--zoom-" + device] = f.zoom;
  }
  return style as CSSProperties;
}
const defaults: Record<string, Partial<Frame>> = {
  facade: { y: 36 },
  photo: { y: 0 },
  cbct: { x: 62, y: 50 },
  trios: { x: 64, y: 50 },
  airflow: { x: 52, y: 62 },
  zoom: { x: 68, y: 45 },
};
export function defaultFrame(key: string) {
  return defaults[key] ?? {};
}
export function facadeHeight(w: number, h: number) {
  return w >= 1024
    ? Math.min(w * 0.75, Math.max(w * 0.25, clamp(h * 0.74, 512, 832)))
    : clamp(w * (w >= 640 ? 0.52 : 0.62), Math.min(240, w * 0.75), 416);
}
export function ratioFor(kind: PhotoKind, w: number, h: number, layout?: string) {
  if (kind === "facade") return w / facadeHeight(w, h);
  if (kind === "poster") return (w >= 1024 ? w * 0.44 : w) / h;
  if (kind === "portrait") return 4 / 5;
  if (kind === "cover") return 16 / 9;
  if (kind === "landing" || kind === "landingMobile") {
    if (layout === "full-bleed") return w / Math.min(780, h - 80);
    if (layout === "centered-editorial") return 16 / 9;
    return w >= 1024 ? 5 / 6 : 4 / 5;
  }
  return 4 / 3;
}
export function validFrames(data: unknown) {
  if (data == null) return true;
  if (typeof data !== "object" || Array.isArray(data)) return false;
  return Object.entries(data).every(
    ([k, v]) =>
      devices.includes(k as Device) &&
      v &&
      Object.keys(v).length === 3 &&
      v.x === normalizeFrame(v).x &&
      v.y === normalizeFrame(v).y &&
      v.zoom === normalizeFrame(v).zoom,
  );
}
