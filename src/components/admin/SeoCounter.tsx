"use client";
import { useFormFields } from "@payloadcms/ui";

export function SeoCounter({ path, limit }: { path: string; limit: number }) {
  const value = useFormFields(([fields]) => fields[path]?.value);
  const size = typeof value === "string" ? Array.from(value).length : 0;
  return (
    <div
      aria-live="polite"
      style={{
        marginTop: 5,
        fontSize: 13,
        color: size > limit ? "var(--theme-error-600, #bd272b)" : "var(--theme-elevation-650)",
      }}
    >
      {size} / {limit} {size > limit ? " — რეკომენდებულ სიგრძეს აჭარბებს. შენახვა შეგიძლიათ." : "სიმბოლო"}
    </div>
  );
}
