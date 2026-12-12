"use client";
import { useField, useLocale } from "@payloadcms/ui";
import { useState, useMemo } from "react";
import ka from "@/i18n/dictionaries/ka.json";
import en from "@/i18n/dictionaries/en.json";
import ru from "@/i18n/dictionaries/ru.json";
import { copyEntries, sections } from "@/lib/site-copy";
const labels: Record<string, string> = {
  eyebrow: "ზედა წარწერა",
  titleTop: "სათაურის პირველი ხაზი",
  titleBottom: "სათაურის მეორე ხაზი",
  lead: "შესავალი",
  ctaPrimary: "პირველი ღილაკი",
  ctaSecondary: "მეორე ღილაკი",
  teamCta: "ექიმების ბმული",
  quoteTop: "ფასადი • ზედა წარწერა",
  quoteBottom: "ფასადი • სათაური",
  entranceNote: "შესასვლელის მინიშნება",
};
export function SiteText({ path }: { path: string }) {
  const { value, setValue, readOnly } = useField<Record<string, string>>({ path });
  const { code } = useLocale();
  const [query, setQuery] = useState("");
  const [only, setOnly] = useState(false);
  const entries = useMemo(() => copyEntries(code === "ru" ? ru : code === "en" ? en : ka), [code]);
  const term = query.trim().toLowerCase();
  function update(k: string, v: string) {
    const next = { ...value };
    if (v) next[k] = v;
    else delete next[k];
    setValue(next);
  }
  return (
    <section>
      <p>
        შეარჩიეთ ენა პანელის ზედა მენიუში. ველის გასუფთავება აღადგენს საწყის ტექსტს. ფრჩხილებში ჩასმული ცვლადები
        უცვლელად დატოვეთ.
      </p>
      <input
        type="search"
        aria-label="ტექსტის ძიება"
        placeholder="მოძებნეთ ტექსტის ნაწილი…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{ padding: 12, width: "100%", marginBottom: 12 }}
      />
      <label>
        <input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} /> მხოლოდ შეცვლილი
        ტექსტები
      </label>
      {Object.entries(sections).map(([section, title]) => {
        const rows = Object.entries(entries).filter(
          ([k, initial]) =>
            k.startsWith(section + ".") &&
            (!only || value?.[k]) &&
            [title, k, initial, value?.[k]].join(" ").toLowerCase().includes(term),
        );
        if (!rows.length) return null;
        return (
          <details
            key={section + term}
            open={!!term || section === "hero"}
            style={{ marginTop: 16, borderTop: "1px solid var(--theme-elevation-150)" }}
          >
            <summary style={{ cursor: "pointer", fontWeight: 600, padding: "14px 0" }}>
              {title} ({rows.length})
            </summary>
            {rows.map(([k, initial]) => (
              <div key={k} style={{ marginBottom: 18 }}>
                <label style={{ display: "block" }}>
                  {labels[k.split(".").at(-1)!] || initial}
                  <textarea
                    maxLength={5000}
                    disabled={readOnly}
                    rows={Math.min(6, 1 + Math.floor(Math.max(initial.length, value?.[k]?.length || 0) / 55))}
                    style={{
                      display: "block",
                      width: "100%",
                      padding: 10,
                      marginTop: 5,
                      resize: "vertical",
                      font: "inherit",
                      lineHeight: 1.6,
                    }}
                    placeholder={initial}
                    value={value?.[k] || ""}
                    onChange={(e) => update(k, e.target.value)}
                  />
                </label>
                {value?.[k] && (
                  <button type="button" disabled={readOnly} onClick={() => update(k, "")}>
                    საწყისი ტექსტის აღდგენა
                  </button>
                )}
              </div>
            ))}
          </details>
        );
      })}
    </section>
  );
}
