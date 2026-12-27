import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_usulan_topik_tools" ADD VALUE 'gaji-pns' BEFORE 'thr';
  ALTER TYPE "public"."enum_tools_tool_id" ADD VALUE 'gaji-pns' BEFORE 'thr';
  ALTER TYPE "public"."enum__tools_v_version_tool_id" ADD VALUE 'gaji-pns' BEFORE 'thr';
  ALTER TYPE "public"."enum_parameter_tools_tool_id" ADD VALUE 'gaji-pns' BEFORE 'thr';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "usulan_topik_tools" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_usulan_topik_tools";
  CREATE TYPE "public"."enum_usulan_topik_tools" AS ENUM('gaji-bersih', 'thr', 'cicilan-kpr', 'dana-darurat', 'bmi-kalori', 'ipk');
  ALTER TABLE "usulan_topik_tools" ALTER COLUMN "value" SET DATA TYPE "public"."enum_usulan_topik_tools" USING "value"::"public"."enum_usulan_topik_tools";
  ALTER TABLE "tools" ALTER COLUMN "tool_id" SET DATA TYPE text;
  DROP TYPE "public"."enum_tools_tool_id";
  CREATE TYPE "public"."enum_tools_tool_id" AS ENUM('gaji-bersih', 'thr', 'cicilan-kpr', 'dana-darurat', 'bmi-kalori', 'ipk');
  ALTER TABLE "tools" ALTER COLUMN "tool_id" SET DATA TYPE "public"."enum_tools_tool_id" USING "tool_id"::"public"."enum_tools_tool_id";
  ALTER TABLE "_tools_v" ALTER COLUMN "version_tool_id" SET DATA TYPE text;
  DROP TYPE "public"."enum__tools_v_version_tool_id";
  CREATE TYPE "public"."enum__tools_v_version_tool_id" AS ENUM('gaji-bersih', 'thr', 'cicilan-kpr', 'dana-darurat', 'bmi-kalori', 'ipk');
  ALTER TABLE "_tools_v" ALTER COLUMN "version_tool_id" SET DATA TYPE "public"."enum__tools_v_version_tool_id" USING "version_tool_id"::"public"."enum__tools_v_version_tool_id";
  ALTER TABLE "parameter_tools" ALTER COLUMN "tool_id" SET DATA TYPE text;
  DROP TYPE "public"."enum_parameter_tools_tool_id";
  CREATE TYPE "public"."enum_parameter_tools_tool_id" AS ENUM('gaji-bersih', 'thr', 'cicilan-kpr', 'dana-darurat', 'bmi-kalori', 'ipk');
  ALTER TABLE "parameter_tools" ALTER COLUMN "tool_id" SET DATA TYPE "public"."enum_parameter_tools_tool_id" USING "tool_id"::"public"."enum_parameter_tools_tool_id";`)
}
