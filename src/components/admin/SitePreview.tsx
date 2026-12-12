"use client";
import { useEffect, useRef, useState } from "react";
import type { Frame } from "@/lib/photo-frame";
import { framePosition } from "@/lib/photo-frame";

type Props = {
  page: string;
  slot: string;
  width: number;
  height: number;
  src: string;
  frame: Frame;
  measure: (ratio: number) => void;
};

/** Use the same server-rendered markup and styles as visitors. With scripts, forms
 * and navigation disabled, an admin preview never sends a page view or lead.
 * The selected file and frame change only inside the local preview. */
export default function SitePreview({ page, slot, width, height, src, frame, measure }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const iframe = useRef<HTMLIFrameElement>(null);
  const [available, setAvailable] = useState(0);
  const [doc, setDoc] = useState<Document | null>(null);
  const [missing, setMissing] = useState(false);
  const scale = Math.min(available / width, 530 / height, 1);

  useEffect(() => {
    const node = host.current!;
    const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!doc) return;
    const image = doc.querySelector<HTMLImageElement | HTMLVideoElement>('[data-slot="' + slot + '"]');
    if (!image) return;
    const position = framePosition(frame);
    if (image.tagName === "VIDEO") {
      image.setAttribute("poster", src);
    } else {
      image
        .closest("picture")
        ?.querySelectorAll("source")
        .forEach((source) => source.remove());
      image.removeAttribute("srcset");
      image.setAttribute("loading", "eager");
      if (image.getAttribute("src") !== src) image.setAttribute("src", src);
    }
    image.style.objectPosition = position;
    image.style.transformOrigin = position;
    image.style.scale = String(frame.zoom);
    const shot = image.closest(".tech-shot");
    if (shot)
      doc
        .querySelectorAll(".tech-shot")
        .forEach((item) => item.setAttribute("data-active", String(item === shot)));
    const center = () => {
      if (image.clientHeight) measure(image.clientWidth / image.clientHeight);
      const view = doc.defaultView;
      const rect = (
        image.closest("picture")?.parentElement ??
        image.parentElement ??
        image
      ).getBoundingClientRect();
      if (view) view.scrollTo({ top: view.scrollY + rect.top + (rect.height - height) / 2, behavior: "instant" });
      const scroller = image.closest(".no-scrollbar");
      if (scroller && scroller.scrollWidth > scroller.clientWidth)
        scroller.scrollLeft = slot === "interiorTwo" ? scroller.scrollWidth : 0;
    };
    const observer = new ResizeObserver(center);
    observer.observe(image);
    center();
    return () => observer.disconnect();
  }, [doc, slot, width, height, src, frame, measure]);
  function load() {
    const current = iframe.current?.contentDocument;
    if (!current?.querySelector('[data-slot="' + slot + '"]')) {
      setMissing(true);
      return;
    }
    current.documentElement.style.overflow = "hidden";
    setDoc(current);
  }
  return (
    <div ref={host} style={{ marginTop: 12 }}>
      {missing ? (
        <p role="status">გვერდის ხედი მიუწვდომელია. შეამოწმეთ, გამოქვეყნებულია თუ არა ეს ბლოკი.</p>
      ) : (
        <div style={{ width: width * scale, height: height * scale, overflow: "hidden", margin: "auto" }}>
          <iframe
            title="ფოტო გვერდზე"
            ref={iframe}
            sandbox="allow-same-origin"
            tabIndex={-1}
            src={page}
            onLoad={load}
            style={{
              width,
              height,
              maxWidth: "none",
              border: 0,
              transform: "scale(" + scale + ")",
              transformOrigin: "top left",
              pointerEvents: "none",
            }}
          />
        </div>
      )}
    </div>
  );
}
