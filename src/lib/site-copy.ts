import ka from "@/i18n/dictionaries/ka.json";

export const sections: Record<string, string> = {
  hero: "მთავარი გვერდი • პირველი ბლოკი",
  mission: "კლინიკა და ფასადის ბლოკი",
  qualityCertification: "ISO 9001",
  services: "სერვისები",
  team: "გუნდი",
  doctor: "ექიმის პროფილი",
  about: "ჩვენ შესახებ",
  technology: "ტექნოლოგიები",
  care: "პაციენტზე ზრუნვა",
  contact: "კონტაქტი",
  news: "პაციენტის გზამკვლევი",
  faq: "კითხვა-პასუხი",
  cases: "ისტორიები",
  landing: "კამპანიის შაბლონი",
  nav: "მენიუ",
  footer: "გვერდის ბოლო",
  booking: "ჩაწერა",
  common: "საერთო ტექსტები",
  stats: "სტატისტიკა",
  analyticsConsent: "კონფიდენციალურობა",
  meta: "საერთო აღწერები",
};
export function copyEntries(dict: typeof ka) {
  const fields: Record<string, string> = {};
  function visit(node: unknown, path: string) {
    if (typeof node === "string") fields[path] = node;
    else if (node && typeof node === "object")
      for (const [key, v] of Object.entries(node)) visit(v, path + "." + key);
  }
  for (const key of Object.keys(sections)) visit(dict[key as keyof typeof ka], key);
  return fields;
}
const allowed = copyEntries(ka);
export function validCopy(obj: unknown) {
  return (
    obj == null ||
    (typeof obj === "object" &&
      !Array.isArray(obj) &&
      Object.entries(obj).every(
        ([key, value]) =>
          Object.hasOwn(allowed, key) &&
          typeof value === "string" &&
          value.length <= 5000 &&
          !value.includes("<"),
      ))
  );
}
// Traverse only known text leaves. Never write through paths supplied by the client.
export function applyCopy<T extends object>(dict: T, obj: unknown): T {
  if (!obj || !validCopy(obj)) return dict;
  const overrides = obj as Record<string, string>;
  function merge(node: unknown, path: string): unknown {
    if (typeof node === "string") return overrides[path]?.trim() || node;
    if (Array.isArray(node)) return node.map((v, i) => merge(v, path + "." + i));
    if (node && typeof node === "object")
      return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, merge(v, path ? path + "." + k : k)]));
    return node;
  }
  return merge(dict, "") as T;
}
