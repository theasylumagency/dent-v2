"use client";
import SitePreview from "./SitePreview";
import { useField, useFormFields, useLocale, useDocumentInfo } from "@payloadcms/ui";
import { useEffect, useState, useRef, type PointerEvent } from "react";
import {
  clamp,
  defaultFrame,
  deviceFor,
  frameAt,
  framePosition,
  ratioFor,
  type Device,
  type Frame,
  type PhotoKind,
} from "@/lib/photo-frame";
import { mediaUrl } from "@/lib/media";

type Source = { url: string; updatedAt?: string; focalX?: number; focalY?: number };
type Props = { path: string; kind: PhotoKind; fallback: string; localOnly: boolean };
const presets = [
  [320, 640],
  [390, 844],
  [471, 920],
  [820, 1180],
  [1440, 900],
  [1854, 948],
];
const labels = { mobile: "ტელეფონი", tablet: "პლანშეტი", desktop: "კომპიუტერი" };

function atPath(doc: unknown, path: string) {
  return path.split(".").reduce<unknown>((obj, k) => (obj as Record<string, unknown>)?.[k], doc);
}

export function PhotoCrop({ path, kind, fallback, localOnly }: Props) {
  const { value, setValue, readOnly } = useField<Partial<Record<Device, Frame>> | null>({ path });
  const { code } = useLocale();
  const { collectionSlug, globalSlug, id } = useDocumentInfo();
  const base = path.slice(0, -4);
  const key = base.split(".").at(-1)!;
  const common = useFormFields(([fields]) => fields[base]?.value);
  const local = useFormFields(([fields]) => fields[base + "Local"]?.value);
  const layout = useFormFields(([fields]) => String(fields["hero.layout"]?.value || ""));
  const mobileOverride = useFormFields(([fields]) =>
    Boolean(fields["hero.mobileImage"]?.value || fields["hero.mobileImageLocal"]?.value),
  );
  const [screen, screenTo] = useState(kind === "landingMobile" ? presets[1] : presets[4]);
  const [showPage, preview] = useState(false);
  const [measured, measure] = useState(0);
  const minWidth = kind === "landing" && mobileOverride ? 768 : 320;
  const maxWidth = kind === "landingMobile" ? 767 : 4096;
  const width = clamp(screen[0], minWidth, maxWidth),
    height = clamp(screen[1], 320, 4096);
  const slug = useFormFields(([fields]) => String(fields.slug?.value || ""));
  const page =
    globalSlug === "website"
      ? "/" + code + (key === "aboutPhoto" ? "/about" : key === "contactPhoto" ? "/contact" : "")
      : collectionSlug === "landing-pages" && id && slug
        ? "/" + code + "/" + encodeURIComponent(slug)
        : "";
  const slot = kind === "landing" || kind === "landingMobile" ? "landingHero" : key;
  const device = deviceFor(width);
  const [state, ready] = useState<{
    source?: Source;
    failed?: boolean;
    inherited?: unknown;
    localized?: boolean;
  }>({});
  const drag = useRef<{ x: number; y: number; frame: Frame; dx: number; dy: number } | null>(null);
  const img = useRef<HTMLImageElement>(null);
  const localePhoto = localOnly ? common : local;
  const endpoint = globalSlug ? "/api/globals/" + globalSlug : id ? "/api/" + collectionSlug + "/" + id : "";
  useEffect(() => {
    const ctrl = new AbortController();
    async function get(url: string) {
      const r = await fetch(url, { signal: ctrl.signal, cache: "no-store" });
      if (!r.ok) throw new Error("photo");
      return r.json();
    }
    async function load() {
      let photo = localePhoto;
      let inherited: unknown;
      if (!photo && code !== "ka" && endpoint) {
        const ka = await get(endpoint + "?locale=ka&depth=0&fallback-locale=none");
        photo = atPath(ka, localOnly ? base : base + "Local");
        inherited = atPath(ka, path);
      }
      const localized = Boolean(photo);
      photo = photo || common;
      const doc = typeof photo === "object" ? (photo as { id?: unknown })?.id : photo;
      const source = doc
        ? await get("/api/media/" + encodeURIComponent(String(doc)) + "?depth=0&locale=" + code)
        : undefined;
      if (!ctrl.signal.aborted) ready({ source, inherited, localized });
    }
    load().catch(() => {
      if (!ctrl.signal.aborted) ready({ failed: true });
    });
    return () => ctrl.abort();
  }, [base, path, code, endpoint, common, localePhoto, localOnly]);
  const override = kind === "device" && slug === "trios-3-move" && !localePhoto && !state.localized;
  const url = override ? "/images/home/technology/trios-3-move-clean.webp" : mediaUrl(state.source) || fallback;
  const ratio = showPage && measured ? measured : ratioFor(kind, width, height, layout);
  const frames = value ?? state.inherited;
  const defaults =
    kind === "landing" || kind === "landingMobile" || key === "image"
      ? { x: state.source?.focalX ?? 50, y: state.source?.focalY ?? 50 }
      : kind === "device"
        ? {}
        : defaultFrame(key);
  const contain = kind === "device" && !frames && !state.localized && !override;
  const frame = frameAt(frames, device, defaults);
  function update(next: Partial<Frame>) {
    if (readOnly) return;
    setValue({ ...((frames || {}) as object), [device]: { ...frame, ...next } });
  }
  function down(event: PointerEvent<HTMLDivElement>) {
    const image = img.current;
    if (!image?.naturalWidth || readOnly) return;
    const { width: w, height: h } = event.currentTarget.getBoundingClientRect();
    const factor = Math.max(w / image.naturalWidth, h / image.naturalHeight) * frame.zoom;
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      frame,
      dx: factor * image.naturalWidth - w,
      dy: factor * image.naturalHeight - h,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const s = drag.current;
    if (!s || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    update({
      x: s.dx > 1 ? clamp(s.frame.x - ((event.clientX - s.x) * 100) / s.dx, 0, 100) : s.frame.x,
      y: s.dy > 1 ? clamp(s.frame.y - ((event.clientY - s.y) * 100) / s.dy, 0, 100) : s.frame.y,
    });
  }
  if (state.failed) return <p role="alert">ფოტოს ჩატვირთვა ვერ მოხერხდა.</p>;
  if (!url) return <p>აირჩიეთ ფოტო კადრირების სანახავად.</p>;
  const position = framePosition(frame);
  const slider = (field: keyof Frame, label: string, max = 100) => (
    <label
      style={{
        display: "grid",
        gridTemplateColumns: "110px 1fr 48px",
        alignItems: "center",
        gap: 8,
        marginTop: 8,
      }}
    >
      {label}
      <input
        aria-label={label}
        style={{ minWidth: 0, width: "100%", accentColor: "#157889" }}
        type="range"
        disabled={readOnly}
        min={field === "zoom" ? 1 : 0}
        max={max}
        step={field === "zoom" ? 0.01 : 0.1}
        value={frame[field]}
        onChange={(e) => update({ [field]: Number(e.target.value) })}
      />
      <span>{Math.round(frame[field] * (field === "zoom" ? 100 : 1))}%</span>
    </label>
  );
  return (
    <div
      style={{ marginBlock: 16, padding: 14, borderRadius: 10, border: "1px solid var(--theme-elevation-150)" }}
    >
      <strong>კადრირება • {labels[device]}</strong>
      <p>გადაადგილეთ ფოტო ან გამოიყენეთ სლაიდერები. თითოეული მოწყობილობის კადრი ცალკე ინახება.</p>
      {minWidth === 768 && (
        <p>პატარა ეკრანისთვის ცალკე ფოტო გაქვთ არჩეული. მისი კადრი შეცვალეთ მობილურის ფოტოს ბლოკში.</p>
      )}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
        {presets
          .filter(([w]) => w >= minWidth && w <= maxWidth)
          .map(([w, h]) => (
            <button
              type="button"
              key={w}
              aria-pressed={width === w && height === h}
              onClick={() => screenTo([w, h])}
              style={{
                color: width === w && height === h ? "white" : "inherit",
                background: width === w && height === h ? "#116879" : "var(--theme-elevation-100)",
                cursor: "pointer",
                padding: "7px 10px",
                border: "none",
                borderRadius: 5,
              }}
            >
              {w} × {h}
            </button>
          ))}
        {["სიგანე", "სიმაღლე"].map((name, index) => (
          <label key={index}>
            {name}{" "}
            <input
              type="number"
              style={{ width: 76 }}
              min={index ? 320 : minWidth}
              max={index ? 4096 : maxWidth}
              value={screen[index] || ""}
              onChange={(e) =>
                screenTo(screen.map((v, i) => (i === index ? clamp(Number(e.target.value), 0, 4096) : v)))
              }
              onBlur={() => screenTo([width, height])}
            />
          </label>
        ))}
      </div>
      <div style={{ background: "var(--theme-elevation-100)", paddingBlock: 8 }}>
        <div
          onPointerDown={down}
          onPointerMove={move}
          onLostPointerCapture={() => (drag.current = null)}
          style={{
            width: "100%",
            maxWidth: ratio * 445,
            aspectRatio: String(ratio),
            margin: "auto",
            overflow: "hidden",
            position: "relative",
            cursor: "grab",
            touchAction: "none",
          }}
        >
          {/* The editor must show the same uncropped source as the site's object-fit box. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={img}
            src={url}
            alt="წინასწარი ხედი"
            draggable={false}
            style={{
              width: "100%",
              height: "100%",
              display: "block",
              objectFit: contain ? "contain" : "cover",
              objectPosition: position,
              transformOrigin: position,
              transform: "scale(" + frame.zoom + ")",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>
      {kind === "cover" && <p>სტატიის ბარათი (16:10)</p>}
      {kind === "cover" && (
        <div style={{ aspectRatio: "16/10", width: "40%", overflow: "hidden" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt="ბარათის კადრი"
            style={{
              objectFit: "cover",
              width: "100%",
              height: "100%",
              objectPosition: position,
              transformOrigin: position,
              transform: "scale(" + frame.zoom + ")",
            }}
          />
        </div>
      )}
      {contain && <p>თავდაპირველად მოწყობილობა სრულად ჩანს. კადრირებისას ფოტო შეავსებს ჩარჩოს.</p>}
      {slider("zoom", "მასშტაბი", 3)}
      {slider("x", "ჰორიზონტი")}
      {slider("y", "ვერტიკალი")}
      {page && (
        <div style={{ marginTop: 14 }}>
          <button
            type="button"
            aria-expanded={showPage}
            onClick={() => preview(!showPage)}
            style={{
              borderRadius: 6,
              border: "none",
              background: "#116879",
              color: "white",
              cursor: "pointer",
              padding: "9px 16px",
            }}
          >
            {showPage ? "გვერდის ხედის დახურვა" : "გვერდზე ნახვა შენახვამდე"}
          </button>
          {showPage && (
            <>
              <p>არჩეული ფოტო და კადრი უკვე გამოქვეყნებულ გვერდზე. სხვა ცვლილებები გამოჩნდება შენახვის შემდეგ.</p>
              <SitePreview
                key={page + slot}
                page={page}
                slot={slot}
                width={width}
                height={height}
                src={url}
                frame={frame}
                measure={measure}
              />
            </>
          )}
        </div>
      )}
      <button
        type="button"
        style={{ marginTop: 10 }}
        disabled={readOnly}
        onClick={() => update(frameAt(null, device, defaults))}
      >
        ამ კადრის აღდგენა
      </button>
      {value && (
        <button type="button" style={{ marginLeft: 12 }} disabled={readOnly} onClick={() => setValue(null)}>
          ყველა კადრის გასუფთავება ამ ენაზე
        </button>
      )}
    </div>
  );
}
