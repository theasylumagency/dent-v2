import { certificate } from "@/lib/certificate";
import type { Field, GlobalConfig } from "payload";
import { groups } from "@/admin/labels";
import { canManageContent } from "@/access/roles";
import { safeRevalidate } from "@/collections/hooks/revalidate";
import { framing } from "@/collections/fields/photos";
import { auditGlobalAll } from "@/lib/audit/logger";
import { media } from "@/lib/site";
import type { PhotoKind } from "@/lib/photo-frame";
import { validCopy } from "@/lib/site-copy";

function picture(name: string, label: string, kind: PhotoKind, fallback: string): Field {
  return {
    type: "collapsible",
    label,
    admin: { initCollapsed: name !== "facade" },
    fields: [
      {
        name,
        label,
        type: "upload",
        relationTo: "media",
        localized: true,
        admin: {
          description:
            "აირჩიეთ ფოტო არჩეული ენისთვის. ცარიელი ველი იყენებს ქართულ ფოტოს ან საიტის საწყის სურათს.",
        },
      },
      framing(name, kind, fallback, true),
    ],
  };
}
export const Website: GlobalConfig = {
  slug: "website",
  label: "გვერდების შიგთავსი",
  admin: {
    group: groups.content,
    hidden: ({ user }) => !canManageContent(user),
    description: "მთავარი და შიდა გვერდები. აირჩიეთ ენა. ცვლილებები გამოჩნდება შენახვის შემდეგ.",
  },
  access: { read: ({ req }) => canManageContent(req.user), update: ({ req }) => canManageContent(req.user) },
  hooks: {
    afterChange: [
      auditGlobalAll(),
      () => {
        safeRevalidate("/[lang]", "layout");
        safeRevalidate("/sitemap.xml");
      },
    ],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "ტექსტები",
          fields: [
            {
              name: "copy",
              label: "გვერდის ტექსტები",
              type: "json",
              localized: true,
              validate: (value: unknown) => validCopy(value) || "გადაამოწმეთ ტექსტები და ველების სიგრძე.",
              admin: { components: { Field: "/components/admin/SiteText#SiteText" } },
            },
          ],
        },
        {
          label: "ფასადი და ინტერიერი",
          fields: [
            picture("facade", "მთავარი გვერდი • ფასადი", "facade", media.exterior),
            picture("interiorOne", "მთავარი გვერდი • მოსაცდელი", "interior", media.interior[0]),
            picture("interiorTwo", "მთავარი გვერდი • მისაღები", "interior", media.interior[1]),
            picture("aboutPhoto", "ჩვენ შესახებ", "portrait", media.interior[0]),
            picture("contactPhoto", "კონტაქტი", "portrait", "/images/contact/exterior.webp"),
          ],
        },
        {
          label: "პირველი ეკრანი • ვიდეო",
          fields: [
            {
              name: "wide",
              label: "ვიდეო კომპიუტერისთვის",
              type: "upload",
              relationTo: "videos",
              localized: true,
              admin: {
                description: "16:9, MP4. არჩეული ვიდეო გამოჩნდება მობილურზეც, თუ ვერტიკალურ ვიდეოს არ მიუთითებთ.",
              },
            },
            {
              name: "tall",
              label: "ვიდეო მობილურისთვის",
              type: "upload",
              relationTo: "videos",
              localized: true,
              admin: {
                description: "9:16, MP4. ცარიელი ველების შემთხვევაში გამოიყენება საიტის საწყისი ვიდეოები.",
              },
            },
            { name: "still", label: "მხოლოდ ფოტო, ვიდეოს გარეშე", type: "checkbox", localized: true },
            picture("poster", "ვიდეოს საწყისი კადრი", "poster", media.heroPoster),
          ],
        },
        {
          label: "ISO 9001",
          fields: [
            {
              name: "certificateFile",
              label: "საჯარო სერტიფიკატი (PDF)",
              type: "upload",
              relationTo: "certificates",
              localized: true,
              admin: {
                description:
                  "სხვა ენაზე ცარიელი ველი იყენებს ქართულ ფაილს. თუ ქართული ველიც ცარიელია, გამოჩნდება საიტის საწყისი სერტიფიკატი.",
              },
            },
            {
              name: "certificatePreview",
              label: "სერტიფიკატის გამოსახულება",
              type: "upload",
              relationTo: "media",
              localized: true,
              admin: {
                description:
                  "დაურთეთ იმავე სერტიფიკატის სრული გამოსახულება. გვერდზე ფურცელი მთლიანად გამოჩნდება.",
              },
            },
            { name: "issuer", label: "გამცემი ორგანიზაცია", type: "text", defaultValue: certificate.issuer },
            {
              name: "certificateNumber",
              label: "სერტიფიკატის ნომერი",
              type: "text",
              defaultValue: certificate.number,
            },
            {
              name: "issuedOn",
              label: "გაცემის თარიღი",
              type: "date",
              defaultValue: certificate.issuedOn + "T00:00:00.000Z",
            },
            {
              name: "validUntil",
              label: "მოქმედების ვადა",
              type: "date",
              defaultValue: certificate.validUntil + "T00:00:00.000Z",
            },
          ],
        },
        {
          label: "ტექნოლოგიები",
          fields: [
            picture("cbct", "CBCT", "landscape", "/images/home/technology/cbct.webp"),
            picture("trios", "TRIOS", "landscape", "/images/home/technology/trios-3-move-clean.webp"),
            picture("airflow", "AIRFLOW", "landscape", "/images/home/technology/airflow.webp"),
            picture("zoom", "ZOOM", "landscape", "/images/home/technology/zoom-4.webp"),
          ],
        },
      ],
    },
  ],
};
