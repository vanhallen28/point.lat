import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * v1.10.0 (spesifikasi §29): field Artikel hero (`artikelUtama`) di blok Mozaik pilihan redaksi global Beranda, juga
 * di tabel versinya. Hanya menambah kolom, jadi deploy lama tetap jalan selama migrasi; tanpa tabel baru, jadi tidak
 * ada hak `anon` dan `authenticated` yang perlu dicabut.
 */

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "beranda_blocks_mozaik_pilihan" ADD COLUMN "artikel_utama_id" integer;
  ALTER TABLE "_beranda_v_blocks_mozaik_pilihan" ADD COLUMN "artikel_utama_id" integer;
  ALTER TABLE "beranda_blocks_mozaik_pilihan" ADD CONSTRAINT "beranda_blocks_mozaik_pilihan_artikel_utama_id_artikel_id_fk" FOREIGN KEY ("artikel_utama_id") REFERENCES "public"."artikel"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_beranda_v_blocks_mozaik_pilihan" ADD CONSTRAINT "_beranda_v_blocks_mozaik_pilihan_artikel_utama_id_artikel_id_fk" FOREIGN KEY ("artikel_utama_id") REFERENCES "public"."artikel"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "beranda_blocks_mozaik_pilihan_artikel_utama_idx" ON "beranda_blocks_mozaik_pilihan" USING btree ("artikel_utama_id");
  CREATE INDEX "_beranda_v_blocks_mozaik_pilihan_artikel_utama_idx" ON "_beranda_v_blocks_mozaik_pilihan" USING btree ("artikel_utama_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "beranda_blocks_mozaik_pilihan" DROP CONSTRAINT "beranda_blocks_mozaik_pilihan_artikel_utama_id_artikel_id_fk";
  
  ALTER TABLE "_beranda_v_blocks_mozaik_pilihan" DROP CONSTRAINT "_beranda_v_blocks_mozaik_pilihan_artikel_utama_id_artikel_id_fk";
  
  DROP INDEX "beranda_blocks_mozaik_pilihan_artikel_utama_idx";
  DROP INDEX "_beranda_v_blocks_mozaik_pilihan_artikel_utama_idx";
  ALTER TABLE "beranda_blocks_mozaik_pilihan" DROP COLUMN "artikel_utama_id";
  ALTER TABLE "_beranda_v_blocks_mozaik_pilihan" DROP COLUMN "artikel_utama_id";`)
}
