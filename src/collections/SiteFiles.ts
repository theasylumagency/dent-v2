import path from "node:path";
import type { CollectionConfig } from "payload";
import { APIError } from "payload";
import { canManageContent } from "../access/roles";
import { groups } from "@/admin/labels";
import { afterChangeRevalidatePublicPages, afterDeleteRevalidatePublicPages } from "./hooks/revalidate";
import { auditCollection, auditCollectionDelete } from "@/lib/audit/logger";

function library(
  slug: "videos" | "certificates",
  labels: { singular: string; plural: string },
  description: string,
  mime: string,
  limit: number,
): CollectionConfig {
  return {
    slug,
    labels,
    admin: {
      group: groups.content,
      useAsTitle: "filename",
      hidden: ({ user }) => !canManageContent(user as { role?: string }),
      description,
    },
    access: {
      read: () => true,
      create: ({ req }) => canManageContent(req.user),
      update: ({ req }) => canManageContent(req.user),
      delete: ({ req }) => canManageContent(req.user),
    },
    upload: {
      staticDir: path.join(process.env.MEDIA_DIR || path.resolve(process.cwd(), "media"), slug),
      mimeTypes: [mime],
    },
    fields: [],
    hooks: {
      beforeOperation: [
        ({ req }) => {
          if (req.file && req.file.size > limit * 1024 * 1024)
            throw new APIError("ფაილის ზომა არ უნდა აღემატებოდეს " + limit + " მბ-ს.", 400);
        },
      ],
      afterChange: [auditCollection(), afterChangeRevalidatePublicPages],
      afterDelete: [auditCollectionDelete(), afterDeleteRevalidatePublicPages],
    },
  };
}
export const Videos = library(
  "videos",
  { singular: "ვიდეო", plural: "ვიდეოები" },
  "მთავარი გვერდის მოკლე ვიდეოები. გამოიყენეთ MP4 (H.264), მაქსიმუმ 25 მბ.",
  "video/mp4",
  25,
);
export const Certificates = library(
  "certificates",
  { singular: "სერტიფიკატი", plural: "სერტიფიკატები" },
  "აქ ატვირთული PDF ფაილები საჯაროა. ატვირთეთ მხოლოდ გამოსაქვეყნებელი სერტიფიკატი, მაქსიმუმ 10 მბ.",
  "application/pdf",
  10,
);
