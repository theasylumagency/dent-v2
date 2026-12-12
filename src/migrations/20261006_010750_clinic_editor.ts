// Run after the last schema migration, before the prosthetics data import.
// That import uses the current Payload schema (including upload locks and
// localized equipment). Existing installations skip the completed import.
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "videos" (
    "id" serial PRIMARY KEY NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "url" varchar,
    "thumbnail_u_r_l" varchar,
    "filename" varchar,
    "mime_type" varchar,
    "filesize" numeric,
    "width" numeric,
    "height" numeric,
    "focal_x" numeric,
    "focal_y" numeric
  );

  CREATE TABLE "certificates" (
    "id" serial PRIMARY KEY NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "url" varchar,
    "thumbnail_u_r_l" varchar,
    "filename" varchar,
    "mime_type" varchar,
    "filesize" numeric,
    "width" numeric,
    "height" numeric,
    "focal_x" numeric,
    "focal_y" numeric
  );

  CREATE TABLE "website" (
    "id" serial PRIMARY KEY NOT NULL,
    "issuer" varchar DEFAULT 'TÜV AUSTRIA GMBH',
    "certificate_number" varchar DEFAULT '10001250017210',
    "issued_on" timestamp(3) with time zone DEFAULT '2026-02-20T00:00:00.000Z',
    "valid_until" timestamp(3) with time zone DEFAULT '2029-02-19T00:00:00.000Z',
    "updated_at" timestamp(3) with time zone,
    "created_at" timestamp(3) with time zone
  );

  CREATE TABLE "website_locales" (
    "copy" jsonb,
    "facade_id" integer,
    "facade_crop" jsonb,
    "interior_one_id" integer,
    "interior_one_crop" jsonb,
    "interior_two_id" integer,
    "interior_two_crop" jsonb,
    "about_photo_id" integer,
    "about_photo_crop" jsonb,
    "contact_photo_id" integer,
    "contact_photo_crop" jsonb,
    "wide_id" integer,
    "tall_id" integer,
    "still" boolean,
    "poster_id" integer,
    "poster_crop" jsonb,
    "certificate_file_id" integer,
    "certificate_preview_id" integer,
    "cbct_id" integer,
    "cbct_crop" jsonb,
    "trios_id" integer,
    "trios_crop" jsonb,
    "airflow_id" integer,
    "airflow_crop" jsonb,
    "zoom_id" integer,
    "zoom_crop" jsonb,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );

  ALTER TABLE "posts" ADD COLUMN "slug_ka" varchar;
  ALTER TABLE "posts" ADD COLUMN "slug_en" varchar;
  ALTER TABLE "posts" ADD COLUMN "slug_ru" varchar;
  ALTER TABLE "posts" ADD COLUMN "slug_history" jsonb;
  ALTER TABLE "posts_locales" ADD COLUMN "cover_local_id" integer;
  ALTER TABLE "posts_locales" ADD COLUMN "cover_crop" jsonb;
  ALTER TABLE "_posts_v" ADD COLUMN "version_slug_ka" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_slug_en" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_slug_ru" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_slug_history" jsonb;
  ALTER TABLE "_posts_v_locales" ADD COLUMN "version_cover_local_id" integer;
  ALTER TABLE "_posts_v_locales" ADD COLUMN "version_cover_crop" jsonb;
  ALTER TABLE "doctors" ADD COLUMN "slug_ka" varchar;
  ALTER TABLE "doctors" ADD COLUMN "slug_en" varchar;
  ALTER TABLE "doctors" ADD COLUMN "slug_ru" varchar;
  ALTER TABLE "doctors" ADD COLUMN "slug_history" jsonb;
  ALTER TABLE "doctors_locales" ADD COLUMN "photo_local_id" integer;
  ALTER TABLE "doctors_locales" ADD COLUMN "photo_crop" jsonb;
  ALTER TABLE "cases_locales" ADD COLUMN "before_image_local_id" integer;
  ALTER TABLE "cases_locales" ADD COLUMN "before_image_crop" jsonb;
  ALTER TABLE "cases_locales" ADD COLUMN "after_image_local_id" integer;
  ALTER TABLE "cases_locales" ADD COLUMN "after_image_crop" jsonb;
  ALTER TABLE "equipment_locales" ADD COLUMN "photo_local_id" integer;
  ALTER TABLE "equipment_locales" ADD COLUMN "photo_crop" jsonb;
  ALTER TABLE "landing_pages" ADD COLUMN "slug_ka" varchar;
  ALTER TABLE "landing_pages" ADD COLUMN "slug_en" varchar;
  ALTER TABLE "landing_pages" ADD COLUMN "slug_ru" varchar;
  ALTER TABLE "landing_pages" ADD COLUMN "slug_history" jsonb;
  ALTER TABLE "landing_pages_locales" ADD COLUMN "hero_desktop_image_local_id" integer;
  ALTER TABLE "landing_pages_locales" ADD COLUMN "hero_desktop_image_crop" jsonb;
  ALTER TABLE "landing_pages_locales" ADD COLUMN "hero_mobile_image_local_id" integer;
  ALTER TABLE "landing_pages_locales" ADD COLUMN "hero_mobile_image_crop" jsonb;
  ALTER TABLE "landing_pages_locales" ADD COLUMN "clinic_section_image_local_id" integer;
  ALTER TABLE "landing_pages_locales" ADD COLUMN "clinic_section_image_crop" jsonb;
  ALTER TABLE "landing_pages_locales" ADD COLUMN "seo_social_image_local_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "videos_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "certificates_id" integer;
  ALTER TABLE "website_locales" ADD CONSTRAINT "website_locales_facade_id_media_id_fk" FOREIGN KEY ("facade_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_locales" ADD CONSTRAINT "website_locales_interior_one_id_media_id_fk" FOREIGN KEY ("interior_one_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_locales" ADD CONSTRAINT "website_locales_interior_two_id_media_id_fk" FOREIGN KEY ("interior_two_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_locales" ADD CONSTRAINT "website_locales_about_photo_id_media_id_fk" FOREIGN KEY ("about_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_locales" ADD CONSTRAINT "website_locales_contact_photo_id_media_id_fk" FOREIGN KEY ("contact_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_locales" ADD CONSTRAINT "website_locales_wide_id_videos_id_fk" FOREIGN KEY ("wide_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_locales" ADD CONSTRAINT "website_locales_tall_id_videos_id_fk" FOREIGN KEY ("tall_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_locales" ADD CONSTRAINT "website_locales_poster_id_media_id_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_locales" ADD CONSTRAINT "website_locales_certificate_file_id_certificates_id_fk" FOREIGN KEY ("certificate_file_id") REFERENCES "public"."certificates"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_locales" ADD CONSTRAINT "website_locales_certificate_preview_id_media_id_fk" FOREIGN KEY ("certificate_preview_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_locales" ADD CONSTRAINT "website_locales_cbct_id_media_id_fk" FOREIGN KEY ("cbct_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_locales" ADD CONSTRAINT "website_locales_trios_id_media_id_fk" FOREIGN KEY ("trios_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_locales" ADD CONSTRAINT "website_locales_airflow_id_media_id_fk" FOREIGN KEY ("airflow_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_locales" ADD CONSTRAINT "website_locales_zoom_id_media_id_fk" FOREIGN KEY ("zoom_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_locales" ADD CONSTRAINT "website_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."website"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "videos_updated_at_idx" ON "videos" USING btree ("updated_at");
  CREATE INDEX "videos_created_at_idx" ON "videos" USING btree ("created_at");
  CREATE UNIQUE INDEX "videos_filename_idx" ON "videos" USING btree ("filename");
  CREATE INDEX "certificates_updated_at_idx" ON "certificates" USING btree ("updated_at");
  CREATE INDEX "certificates_created_at_idx" ON "certificates" USING btree ("created_at");
  CREATE UNIQUE INDEX "certificates_filename_idx" ON "certificates" USING btree ("filename");
  CREATE INDEX "website_facade_idx" ON "website_locales" USING btree ("facade_id","_locale");
  CREATE INDEX "website_interior_one_idx" ON "website_locales" USING btree ("interior_one_id","_locale");
  CREATE INDEX "website_interior_two_idx" ON "website_locales" USING btree ("interior_two_id","_locale");
  CREATE INDEX "website_about_photo_idx" ON "website_locales" USING btree ("about_photo_id","_locale");
  CREATE INDEX "website_contact_photo_idx" ON "website_locales" USING btree ("contact_photo_id","_locale");
  CREATE INDEX "website_wide_idx" ON "website_locales" USING btree ("wide_id","_locale");
  CREATE INDEX "website_tall_idx" ON "website_locales" USING btree ("tall_id","_locale");
  CREATE INDEX "website_poster_idx" ON "website_locales" USING btree ("poster_id","_locale");
  CREATE INDEX "website_certificate_file_idx" ON "website_locales" USING btree ("certificate_file_id","_locale");
  CREATE INDEX "website_certificate_preview_idx" ON "website_locales" USING btree ("certificate_preview_id","_locale");
  CREATE INDEX "website_cbct_idx" ON "website_locales" USING btree ("cbct_id","_locale");
  CREATE INDEX "website_trios_idx" ON "website_locales" USING btree ("trios_id","_locale");
  CREATE INDEX "website_airflow_idx" ON "website_locales" USING btree ("airflow_id","_locale");
  CREATE INDEX "website_zoom_idx" ON "website_locales" USING btree ("zoom_id","_locale");
  CREATE UNIQUE INDEX "website_locales_locale_parent_id_unique" ON "website_locales" USING btree ("_locale","_parent_id");
  ALTER TABLE "posts_locales" ADD CONSTRAINT "posts_locales_cover_local_id_media_id_fk" FOREIGN KEY ("cover_local_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v_locales" ADD CONSTRAINT "_posts_v_locales_version_cover_local_id_media_id_fk" FOREIGN KEY ("version_cover_local_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "doctors_locales" ADD CONSTRAINT "doctors_locales_photo_local_id_media_id_fk" FOREIGN KEY ("photo_local_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cases_locales" ADD CONSTRAINT "cases_locales_before_image_local_id_media_id_fk" FOREIGN KEY ("before_image_local_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cases_locales" ADD CONSTRAINT "cases_locales_after_image_local_id_media_id_fk" FOREIGN KEY ("after_image_local_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "equipment_locales" ADD CONSTRAINT "equipment_locales_photo_local_id_media_id_fk" FOREIGN KEY ("photo_local_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "landing_pages_locales" ADD CONSTRAINT "landing_pages_locales_hero_desktop_image_local_id_media_id_fk" FOREIGN KEY ("hero_desktop_image_local_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "landing_pages_locales" ADD CONSTRAINT "landing_pages_locales_hero_mobile_image_local_id_media_id_fk" FOREIGN KEY ("hero_mobile_image_local_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "landing_pages_locales" ADD CONSTRAINT "landing_pages_locales_clinic_section_image_local_id_media_id_fk" FOREIGN KEY ("clinic_section_image_local_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "landing_pages_locales" ADD CONSTRAINT "landing_pages_locales_seo_social_image_local_id_media_id_fk" FOREIGN KEY ("seo_social_image_local_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_videos_fk" FOREIGN KEY ("videos_id") REFERENCES "public"."videos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_certificates_fk" FOREIGN KEY ("certificates_id") REFERENCES "public"."certificates"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "posts_slug_ka_idx" ON "posts" USING btree ("slug_ka");
  CREATE INDEX "posts_slug_en_idx" ON "posts" USING btree ("slug_en");
  CREATE INDEX "posts_slug_ru_idx" ON "posts" USING btree ("slug_ru");
  CREATE INDEX "posts_cover_local_idx" ON "posts_locales" USING btree ("cover_local_id","_locale");
  CREATE INDEX "_posts_v_version_version_slug_ka_idx" ON "_posts_v" USING btree ("version_slug_ka");
  CREATE INDEX "_posts_v_version_version_slug_en_idx" ON "_posts_v" USING btree ("version_slug_en");
  CREATE INDEX "_posts_v_version_version_slug_ru_idx" ON "_posts_v" USING btree ("version_slug_ru");
  CREATE INDEX "_posts_v_version_version_cover_local_idx" ON "_posts_v_locales" USING btree ("version_cover_local_id","_locale");
  CREATE INDEX "doctors_slug_ka_idx" ON "doctors" USING btree ("slug_ka");
  CREATE INDEX "doctors_slug_en_idx" ON "doctors" USING btree ("slug_en");
  CREATE INDEX "doctors_slug_ru_idx" ON "doctors" USING btree ("slug_ru");
  CREATE INDEX "doctors_photo_local_idx" ON "doctors_locales" USING btree ("photo_local_id","_locale");
  CREATE INDEX "cases_before_image_local_idx" ON "cases_locales" USING btree ("before_image_local_id","_locale");
  CREATE INDEX "cases_after_image_local_idx" ON "cases_locales" USING btree ("after_image_local_id","_locale");
  CREATE INDEX "equipment_photo_local_idx" ON "equipment_locales" USING btree ("photo_local_id","_locale");
  CREATE INDEX "landing_pages_slug_ka_idx" ON "landing_pages" USING btree ("slug_ka");
  CREATE INDEX "landing_pages_slug_en_idx" ON "landing_pages" USING btree ("slug_en");
  CREATE INDEX "landing_pages_slug_ru_idx" ON "landing_pages" USING btree ("slug_ru");
  CREATE INDEX "landing_pages_hero_hero_desktop_image_local_idx" ON "landing_pages_locales" USING btree ("hero_desktop_image_local_id","_locale");
  CREATE INDEX "landing_pages_hero_hero_mobile_image_local_idx" ON "landing_pages_locales" USING btree ("hero_mobile_image_local_id","_locale");
  CREATE INDEX "landing_pages_clinic_section_clinic_section_image_local_idx" ON "landing_pages_locales" USING btree ("clinic_section_image_local_id","_locale");
  CREATE INDEX "landing_pages_seo_seo_social_image_local_idx" ON "landing_pages_locales" USING btree ("seo_social_image_local_id","_locale");
  CREATE INDEX "payload_locked_documents_rels_videos_id_idx" ON "payload_locked_documents_rels" USING btree ("videos_id");
  CREATE INDEX "payload_locked_documents_rels_certificates_id_idx" ON "payload_locked_documents_rels" USING btree ("certificates_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "videos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "certificates" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "website" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "website_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "videos" CASCADE;
  DROP TABLE "certificates" CASCADE;
  DROP TABLE "website" CASCADE;
  DROP TABLE "website_locales" CASCADE;
  ALTER TABLE "posts_locales" DROP CONSTRAINT "posts_locales_cover_local_id_media_id_fk";

  ALTER TABLE "_posts_v_locales" DROP CONSTRAINT "_posts_v_locales_version_cover_local_id_media_id_fk";

  ALTER TABLE "doctors_locales" DROP CONSTRAINT "doctors_locales_photo_local_id_media_id_fk";

  ALTER TABLE "cases_locales" DROP CONSTRAINT "cases_locales_before_image_local_id_media_id_fk";

  ALTER TABLE "cases_locales" DROP CONSTRAINT "cases_locales_after_image_local_id_media_id_fk";

  ALTER TABLE "equipment_locales" DROP CONSTRAINT "equipment_locales_photo_local_id_media_id_fk";

  ALTER TABLE "landing_pages_locales" DROP CONSTRAINT "landing_pages_locales_hero_desktop_image_local_id_media_id_fk";

  ALTER TABLE "landing_pages_locales" DROP CONSTRAINT "landing_pages_locales_hero_mobile_image_local_id_media_id_fk";

  ALTER TABLE "landing_pages_locales" DROP CONSTRAINT "landing_pages_locales_clinic_section_image_local_id_media_id_fk";

  ALTER TABLE "landing_pages_locales" DROP CONSTRAINT "landing_pages_locales_seo_social_image_local_id_media_id_fk";

  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_videos_fk";

  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_certificates_fk";

  DROP INDEX "posts_slug_ka_idx";
  DROP INDEX "posts_slug_en_idx";
  DROP INDEX "posts_slug_ru_idx";
  DROP INDEX "posts_cover_local_idx";
  DROP INDEX "_posts_v_version_version_slug_ka_idx";
  DROP INDEX "_posts_v_version_version_slug_en_idx";
  DROP INDEX "_posts_v_version_version_slug_ru_idx";
  DROP INDEX "_posts_v_version_version_cover_local_idx";
  DROP INDEX "doctors_slug_ka_idx";
  DROP INDEX "doctors_slug_en_idx";
  DROP INDEX "doctors_slug_ru_idx";
  DROP INDEX "doctors_photo_local_idx";
  DROP INDEX "cases_before_image_local_idx";
  DROP INDEX "cases_after_image_local_idx";
  DROP INDEX "equipment_photo_local_idx";
  DROP INDEX "landing_pages_slug_ka_idx";
  DROP INDEX "landing_pages_slug_en_idx";
  DROP INDEX "landing_pages_slug_ru_idx";
  DROP INDEX "landing_pages_hero_hero_desktop_image_local_idx";
  DROP INDEX "landing_pages_hero_hero_mobile_image_local_idx";
  DROP INDEX "landing_pages_clinic_section_clinic_section_image_local_idx";
  DROP INDEX "landing_pages_seo_seo_social_image_local_idx";
  DROP INDEX "payload_locked_documents_rels_videos_id_idx";
  DROP INDEX "payload_locked_documents_rels_certificates_id_idx";
  ALTER TABLE "posts" DROP COLUMN "slug_ka";
  ALTER TABLE "posts" DROP COLUMN "slug_en";
  ALTER TABLE "posts" DROP COLUMN "slug_ru";
  ALTER TABLE "posts" DROP COLUMN "slug_history";
  ALTER TABLE "posts_locales" DROP COLUMN "cover_local_id";
  ALTER TABLE "posts_locales" DROP COLUMN "cover_crop";
  ALTER TABLE "_posts_v" DROP COLUMN "version_slug_ka";
  ALTER TABLE "_posts_v" DROP COLUMN "version_slug_en";
  ALTER TABLE "_posts_v" DROP COLUMN "version_slug_ru";
  ALTER TABLE "_posts_v" DROP COLUMN "version_slug_history";
  ALTER TABLE "_posts_v_locales" DROP COLUMN "version_cover_local_id";
  ALTER TABLE "_posts_v_locales" DROP COLUMN "version_cover_crop";
  ALTER TABLE "doctors" DROP COLUMN "slug_ka";
  ALTER TABLE "doctors" DROP COLUMN "slug_en";
  ALTER TABLE "doctors" DROP COLUMN "slug_ru";
  ALTER TABLE "doctors" DROP COLUMN "slug_history";
  ALTER TABLE "doctors_locales" DROP COLUMN "photo_local_id";
  ALTER TABLE "doctors_locales" DROP COLUMN "photo_crop";
  ALTER TABLE "cases_locales" DROP COLUMN "before_image_local_id";
  ALTER TABLE "cases_locales" DROP COLUMN "before_image_crop";
  ALTER TABLE "cases_locales" DROP COLUMN "after_image_local_id";
  ALTER TABLE "cases_locales" DROP COLUMN "after_image_crop";
  ALTER TABLE "equipment_locales" DROP COLUMN "photo_local_id";
  ALTER TABLE "equipment_locales" DROP COLUMN "photo_crop";
  ALTER TABLE "landing_pages" DROP COLUMN "slug_ka";
  ALTER TABLE "landing_pages" DROP COLUMN "slug_en";
  ALTER TABLE "landing_pages" DROP COLUMN "slug_ru";
  ALTER TABLE "landing_pages" DROP COLUMN "slug_history";
  ALTER TABLE "landing_pages_locales" DROP COLUMN "hero_desktop_image_local_id";
  ALTER TABLE "landing_pages_locales" DROP COLUMN "hero_desktop_image_crop";
  ALTER TABLE "landing_pages_locales" DROP COLUMN "hero_mobile_image_local_id";
  ALTER TABLE "landing_pages_locales" DROP COLUMN "hero_mobile_image_crop";
  ALTER TABLE "landing_pages_locales" DROP COLUMN "clinic_section_image_local_id";
  ALTER TABLE "landing_pages_locales" DROP COLUMN "clinic_section_image_crop";
  ALTER TABLE "landing_pages_locales" DROP COLUMN "seo_social_image_local_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "videos_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "certificates_id";`)
}
