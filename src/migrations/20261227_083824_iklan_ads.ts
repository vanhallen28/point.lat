import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * v1.7.0 (spesifikasi §28): panel Iklan & Ads. Hanya menambah: kolom pixel, event konversi, verifikasi domain, dan teks
 * banner di global `iklan`; tabel Kode khusus dan Banner sponsor; koleksi hitungan `iklan-harian`. Data lama disalin:
 * baris Kode sematan ke Kode khusus, dan kode verifikasi Google dan Bing dari Pengaturan SEO ke Verifikasi domain
 * (tabel dan kolom lama tetap ada, dihapus di rilis berikutnya). Saklar utama menyala untuk baris yang sudah ada, jadi
 * tampilan situs tidak berubah. Hak Data API Supabase (`anon`, `authenticated`) dicabut dari tabel dan sequence baru.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_iklan_harian_jenis" AS ENUM('tayang', 'klik', 'konversi');
  CREATE TYPE "public"."enum_iklan_kode_khusus_posisi" AS ENUM('head', 'bodyAwal', 'bodyAkhir');
  CREATE TYPE "public"."enum_iklan_kode_khusus_jenis" AS ENUM('persetujuan', 'wajib');
  CREATE TYPE "public"."enum_iklan_banner_sponsor_posisi" AS ENUM('artikel-tengah', 'artikel-akhir', 'rubrik', 'tools', 'beranda');
  CREATE TYPE "public"."enum_iklan_banner_sponsor_ukuran" AS ENUM('persegi', 'persegi-besar', 'banner');
  CREATE TABLE "iklan_harian" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"tanggal" varchar NOT NULL,
  	"jenis" "enum_iklan_harian_jenis" NOT NULL,
  	"kunci" varchar NOT NULL,
  	"nama" varchar,
  	"jumlah" numeric DEFAULT 0 NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "iklan_kode_khusus" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nama" varchar NOT NULL,
  	"aktif" boolean DEFAULT true,
  	"posisi" "enum_iklan_kode_khusus_posisi" DEFAULT 'head' NOT NULL,
  	"jenis" "enum_iklan_kode_khusus_jenis" DEFAULT 'persetujuan' NOT NULL,
  	"kuki" varchar,
  	"kode" varchar NOT NULL
  );
  
  CREATE TABLE "iklan_banner_sponsor" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nama" varchar NOT NULL,
  	"aktif" boolean DEFAULT true,
  	"gambar_id" integer NOT NULL,
  	"tautan" varchar NOT NULL,
  	"posisi" "enum_iklan_banner_sponsor_posisi" DEFAULT 'artikel-akhir' NOT NULL,
  	"ukuran" "enum_iklan_banner_sponsor_ukuran" DEFAULT 'persegi' NOT NULL,
  	"id_slot" varchar,
  	"setelah_paragraf" numeric DEFAULT 3,
  	"mulai" timestamp(3) with time zone,
  	"selesai" timestamp(3) with time zone
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "iklan_harian_id" integer;
  ALTER TABLE "iklan" ADD COLUMN "utama" boolean DEFAULT true;
  ALTER TABLE "iklan" ADD COLUMN "google_ga4" varchar;
  ALTER TABLE "iklan" ADD COLUMN "google_gtm" varchar;
  ALTER TABLE "iklan" ADD COLUMN "google_ads" varchar;
  ALTER TABLE "iklan" ADD COLUMN "meta_pixel" varchar;
  ALTER TABLE "iklan" ADD COLUMN "tiktok_pixel" varchar;
  ALTER TABLE "iklan" ADD COLUMN "lain_pinterest" varchar;
  ALTER TABLE "iklan" ADD COLUMN "lain_linkedin" varchar;
  ALTER TABLE "iklan" ADD COLUMN "lain_x" varchar;
  ALTER TABLE "iklan" ADD COLUMN "lain_snapchat" varchar;
  ALTER TABLE "iklan" ADD COLUMN "lain_clarity" varchar;
  ALTER TABLE "iklan" ADD COLUMN "lain_uet" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_daftar_newsletter_aktif" boolean DEFAULT false;
  ALTER TABLE "iklan" ADD COLUMN "konversi_daftar_newsletter_ga4" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_daftar_newsletter_meta" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_daftar_newsletter_tiktok" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_daftar_newsletter_label_ads" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_daftar_newsletter_linkedin" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_daftar_newsletter_x" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_kirim_kontak_aktif" boolean DEFAULT false;
  ALTER TABLE "iklan" ADD COLUMN "konversi_kirim_kontak_ga4" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_kirim_kontak_meta" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_kirim_kontak_tiktok" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_kirim_kontak_label_ads" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_kirim_kontak_linkedin" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_kirim_kontak_x" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_pakai_kalkulator_aktif" boolean DEFAULT false;
  ALTER TABLE "iklan" ADD COLUMN "konversi_pakai_kalkulator_ga4" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_pakai_kalkulator_meta" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_pakai_kalkulator_tiktok" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_pakai_kalkulator_label_ads" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_pakai_kalkulator_linkedin" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_pakai_kalkulator_x" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_klik_sponsor_aktif" boolean DEFAULT false;
  ALTER TABLE "iklan" ADD COLUMN "konversi_klik_sponsor_ga4" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_klik_sponsor_meta" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_klik_sponsor_tiktok" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_klik_sponsor_label_ads" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_klik_sponsor_linkedin" varchar;
  ALTER TABLE "iklan" ADD COLUMN "konversi_klik_sponsor_x" varchar;
  ALTER TABLE "iklan" ADD COLUMN "verifikasi_google" varchar;
  ALTER TABLE "iklan" ADD COLUMN "verifikasi_bing" varchar;
  ALTER TABLE "iklan" ADD COLUMN "verifikasi_meta" varchar;
  ALTER TABLE "iklan" ADD COLUMN "verifikasi_pinterest" varchar;
  ALTER TABLE "iklan" ADD COLUMN "verifikasi_yandex" varchar;
  ALTER TABLE "iklan" ADD COLUMN "persetujuan_judul" varchar;
  ALTER TABLE "iklan" ADD COLUMN "persetujuan_isi" varchar;
  ALTER TABLE "iklan_kode_khusus" ADD CONSTRAINT "iklan_kode_khusus_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."iklan"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "iklan_banner_sponsor" ADD CONSTRAINT "iklan_banner_sponsor_gambar_id_media_id_fk" FOREIGN KEY ("gambar_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "iklan_banner_sponsor" ADD CONSTRAINT "iklan_banner_sponsor_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."iklan"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "iklan_harian_tanggal_idx" ON "iklan_harian" USING btree ("tanggal");
  CREATE INDEX "iklan_harian_updated_at_idx" ON "iklan_harian" USING btree ("updated_at");
  CREATE INDEX "iklan_harian_created_at_idx" ON "iklan_harian" USING btree ("created_at");
  CREATE UNIQUE INDEX "tanggal_jenis_kunci_idx" ON "iklan_harian" USING btree ("tanggal","jenis","kunci");
  CREATE INDEX "iklan_kode_khusus_order_idx" ON "iklan_kode_khusus" USING btree ("_order");
  CREATE INDEX "iklan_kode_khusus_parent_id_idx" ON "iklan_kode_khusus" USING btree ("_parent_id");
  CREATE INDEX "iklan_banner_sponsor_order_idx" ON "iklan_banner_sponsor" USING btree ("_order");
  CREATE INDEX "iklan_banner_sponsor_parent_id_idx" ON "iklan_banner_sponsor" USING btree ("_parent_id");
  CREATE INDEX "iklan_banner_sponsor_gambar_idx" ON "iklan_banner_sponsor" USING btree ("gambar_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_iklan_harian_fk" FOREIGN KEY ("iklan_harian_id") REFERENCES "public"."iklan_harian"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_iklan_harian_id_idx" ON "payload_locked_documents_rels" USING btree ("iklan_harian_id");

  INSERT INTO "iklan" ("aktif", "penyedia", "mode_uji", "utama", "updated_at", "created_at")
  SELECT false, 'adsense', false, true, now(), now()
  WHERE NOT EXISTS (SELECT 1 FROM "iklan")
    AND (
      EXISTS (SELECT 1 FROM "kode_sematan_kode")
      OR EXISTS (SELECT 1 FROM "pengaturan_seo" WHERE coalesce("verifikasi_google", '') <> '' OR coalesce("verifikasi_bing", '') <> '')
    );

  INSERT INTO "iklan_kode_khusus" ("_order", "_parent_id", "id", "nama", "aktif", "posisi", "jenis", "kuki", "kode")
  SELECT k."_order", (SELECT min("id") FROM "iklan"), k."id", k."nama", k."aktif",
    k."posisi"::text::"enum_iklan_kode_khusus_posisi", k."jenis"::text::"enum_iklan_kode_khusus_jenis", k."kuki", k."kode"
  FROM "kode_sematan_kode" k
  WHERE EXISTS (SELECT 1 FROM "iklan")
  ON CONFLICT ("id") DO NOTHING;

  UPDATE "iklan" SET
    "verifikasi_google" = coalesce(nullif("iklan"."verifikasi_google", ''), nullif(s."verifikasi_google", '')),
    "verifikasi_bing" = coalesce(nullif("iklan"."verifikasi_bing", ''), nullif(s."verifikasi_bing", ''))
  FROM (SELECT "verifikasi_google", "verifikasi_bing" FROM "pengaturan_seo" ORDER BY "id" LIMIT 1) s;

  DO $$
  BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon')
      AND EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
      REVOKE ALL ON "iklan_harian", "iklan_kode_khusus", "iklan_banner_sponsor" FROM anon, authenticated;
      REVOKE ALL ON SEQUENCE "iklan_harian_id_seq" FROM anon, authenticated;
    END IF;
  END $$;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "iklan_harian" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "iklan_kode_khusus" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "iklan_banner_sponsor" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "iklan_harian" CASCADE;
  DROP TABLE "iklan_kode_khusus" CASCADE;
  DROP TABLE "iklan_banner_sponsor" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_iklan_harian_fk";
  
  DROP INDEX "payload_locked_documents_rels_iklan_harian_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "iklan_harian_id";
  ALTER TABLE "iklan" DROP COLUMN "utama";
  ALTER TABLE "iklan" DROP COLUMN "google_ga4";
  ALTER TABLE "iklan" DROP COLUMN "google_gtm";
  ALTER TABLE "iklan" DROP COLUMN "google_ads";
  ALTER TABLE "iklan" DROP COLUMN "meta_pixel";
  ALTER TABLE "iklan" DROP COLUMN "tiktok_pixel";
  ALTER TABLE "iklan" DROP COLUMN "lain_pinterest";
  ALTER TABLE "iklan" DROP COLUMN "lain_linkedin";
  ALTER TABLE "iklan" DROP COLUMN "lain_x";
  ALTER TABLE "iklan" DROP COLUMN "lain_snapchat";
  ALTER TABLE "iklan" DROP COLUMN "lain_clarity";
  ALTER TABLE "iklan" DROP COLUMN "lain_uet";
  ALTER TABLE "iklan" DROP COLUMN "konversi_daftar_newsletter_aktif";
  ALTER TABLE "iklan" DROP COLUMN "konversi_daftar_newsletter_ga4";
  ALTER TABLE "iklan" DROP COLUMN "konversi_daftar_newsletter_meta";
  ALTER TABLE "iklan" DROP COLUMN "konversi_daftar_newsletter_tiktok";
  ALTER TABLE "iklan" DROP COLUMN "konversi_daftar_newsletter_label_ads";
  ALTER TABLE "iklan" DROP COLUMN "konversi_daftar_newsletter_linkedin";
  ALTER TABLE "iklan" DROP COLUMN "konversi_daftar_newsletter_x";
  ALTER TABLE "iklan" DROP COLUMN "konversi_kirim_kontak_aktif";
  ALTER TABLE "iklan" DROP COLUMN "konversi_kirim_kontak_ga4";
  ALTER TABLE "iklan" DROP COLUMN "konversi_kirim_kontak_meta";
  ALTER TABLE "iklan" DROP COLUMN "konversi_kirim_kontak_tiktok";
  ALTER TABLE "iklan" DROP COLUMN "konversi_kirim_kontak_label_ads";
  ALTER TABLE "iklan" DROP COLUMN "konversi_kirim_kontak_linkedin";
  ALTER TABLE "iklan" DROP COLUMN "konversi_kirim_kontak_x";
  ALTER TABLE "iklan" DROP COLUMN "konversi_pakai_kalkulator_aktif";
  ALTER TABLE "iklan" DROP COLUMN "konversi_pakai_kalkulator_ga4";
  ALTER TABLE "iklan" DROP COLUMN "konversi_pakai_kalkulator_meta";
  ALTER TABLE "iklan" DROP COLUMN "konversi_pakai_kalkulator_tiktok";
  ALTER TABLE "iklan" DROP COLUMN "konversi_pakai_kalkulator_label_ads";
  ALTER TABLE "iklan" DROP COLUMN "konversi_pakai_kalkulator_linkedin";
  ALTER TABLE "iklan" DROP COLUMN "konversi_pakai_kalkulator_x";
  ALTER TABLE "iklan" DROP COLUMN "konversi_klik_sponsor_aktif";
  ALTER TABLE "iklan" DROP COLUMN "konversi_klik_sponsor_ga4";
  ALTER TABLE "iklan" DROP COLUMN "konversi_klik_sponsor_meta";
  ALTER TABLE "iklan" DROP COLUMN "konversi_klik_sponsor_tiktok";
  ALTER TABLE "iklan" DROP COLUMN "konversi_klik_sponsor_label_ads";
  ALTER TABLE "iklan" DROP COLUMN "konversi_klik_sponsor_linkedin";
  ALTER TABLE "iklan" DROP COLUMN "konversi_klik_sponsor_x";
  ALTER TABLE "iklan" DROP COLUMN "verifikasi_google";
  ALTER TABLE "iklan" DROP COLUMN "verifikasi_bing";
  ALTER TABLE "iklan" DROP COLUMN "verifikasi_meta";
  ALTER TABLE "iklan" DROP COLUMN "verifikasi_pinterest";
  ALTER TABLE "iklan" DROP COLUMN "verifikasi_yandex";
  ALTER TABLE "iklan" DROP COLUMN "persetujuan_judul";
  ALTER TABLE "iklan" DROP COLUMN "persetujuan_isi";
  DROP TYPE "public"."enum_iklan_harian_jenis";
  DROP TYPE "public"."enum_iklan_kode_khusus_posisi";
  DROP TYPE "public"."enum_iklan_kode_khusus_jenis";
  DROP TYPE "public"."enum_iklan_banner_sponsor_posisi";
  DROP TYPE "public"."enum_iklan_banner_sponsor_ukuran";`)
}
