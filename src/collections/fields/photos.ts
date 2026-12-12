import type { Field } from "payload";
import { type PhotoKind, validFrames } from "@/lib/photo-frame";

export function framing(name: string, kind: PhotoKind, fallback = "", localOnly = false): Field {
  return {
    name: name + "Crop",
    type: "json",
    label: "კადრირება",
    localized: true,
    validate: (v: unknown) => validFrames(v) || "შეამოწმეთ კადრირების პარამეტრები.",
    admin: {
      components: {
        Field: {
          path: "/components/admin/PhotoCrop#PhotoCrop",
          clientProps: { name, kind, fallback, localOnly },
        },
      },
    },
  };
}

export function photoOptions(name: string, kind: PhotoKind, label: string): Field {
  return {
    type: "collapsible",
    label,
    admin: { initCollapsed: true },
    fields: [
      {
        type: "upload",
        name: name + "Local",
        localized: true,
        relationTo: "media",
        label: "ფოტო არჩეული ენისთვის",
        admin: {
          description:
            "საერთო ფოტოს შესაცვლელად მხოლოდ ამ ენაზე აირჩიეთ სხვა ფოტო. ცარიელი ველი იყენებს ქართულ, შემდეგ საერთო ფოტოს.",
        },
      },
      ...(name === "socialImage" ? [] : [framing(name, kind)]),
    ],
  };
}
