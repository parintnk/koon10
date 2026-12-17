import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('th', 'en');
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editor');
  CREATE TABLE "media_locales" (
  	"alt" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "users" ADD COLUMN "role" "enum_users_role" DEFAULT 'editor' NOT NULL;
  ALTER TABLE "media" ADD COLUMN "sizes_w480_url" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_w480_width" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_w480_height" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_w480_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_w480_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_w480_filename" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_w960_url" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_w960_width" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_w960_height" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_w960_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_w960_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_w960_filename" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_w1440_url" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_w1440_width" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_w1440_height" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_w1440_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_w1440_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_w1440_filename" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_w1920_url" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_w1920_width" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_w1920_height" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_w1920_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_w1920_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_w1920_filename" varchar;
  ALTER TABLE "media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "media_locales_locale_parent_id_unique" ON "media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "media_locales_parent_id_idx" ON "media_locales" USING btree ("_parent_id");
  CREATE INDEX "media_sizes_w480_sizes_w480_filename_idx" ON "media" USING btree ("sizes_w480_filename");
  CREATE INDEX "media_sizes_w960_sizes_w960_filename_idx" ON "media" USING btree ("sizes_w960_filename");
  CREATE INDEX "media_sizes_w1440_sizes_w1440_filename_idx" ON "media" USING btree ("sizes_w1440_filename");
  CREATE INDEX "media_sizes_w1920_sizes_w1920_filename_idx" ON "media" USING btree ("sizes_w1920_filename");
  -- keep existing alt text as the Thai alt; users that predate roles already had full rights
  INSERT INTO "media_locales" ("alt", "_locale", "_parent_id") SELECT "alt", 'th', "id" FROM "media";
  UPDATE "users" SET "role" = 'admin';
  ALTER TABLE "media" DROP COLUMN "alt";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // Dropping these tables would delete every user and media record. Restore from a backup instead (README).
  throw new Error('foundations migration is irreversible: restore the database from a backup instead')
  await db.execute(sql`
   ALTER TABLE "media_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "media_locales" CASCADE;
  DROP INDEX "media_sizes_w480_sizes_w480_filename_idx";
  DROP INDEX "media_sizes_w960_sizes_w960_filename_idx";
  DROP INDEX "media_sizes_w1440_sizes_w1440_filename_idx";
  DROP INDEX "media_sizes_w1920_sizes_w1920_filename_idx";
  ALTER TABLE "media" ADD COLUMN "alt" varchar NOT NULL;
  ALTER TABLE "users" DROP COLUMN "role";
  ALTER TABLE "media" DROP COLUMN "sizes_w480_url";
  ALTER TABLE "media" DROP COLUMN "sizes_w480_width";
  ALTER TABLE "media" DROP COLUMN "sizes_w480_height";
  ALTER TABLE "media" DROP COLUMN "sizes_w480_mime_type";
  ALTER TABLE "media" DROP COLUMN "sizes_w480_filesize";
  ALTER TABLE "media" DROP COLUMN "sizes_w480_filename";
  ALTER TABLE "media" DROP COLUMN "sizes_w960_url";
  ALTER TABLE "media" DROP COLUMN "sizes_w960_width";
  ALTER TABLE "media" DROP COLUMN "sizes_w960_height";
  ALTER TABLE "media" DROP COLUMN "sizes_w960_mime_type";
  ALTER TABLE "media" DROP COLUMN "sizes_w960_filesize";
  ALTER TABLE "media" DROP COLUMN "sizes_w960_filename";
  ALTER TABLE "media" DROP COLUMN "sizes_w1440_url";
  ALTER TABLE "media" DROP COLUMN "sizes_w1440_width";
  ALTER TABLE "media" DROP COLUMN "sizes_w1440_height";
  ALTER TABLE "media" DROP COLUMN "sizes_w1440_mime_type";
  ALTER TABLE "media" DROP COLUMN "sizes_w1440_filesize";
  ALTER TABLE "media" DROP COLUMN "sizes_w1440_filename";
  ALTER TABLE "media" DROP COLUMN "sizes_w1920_url";
  ALTER TABLE "media" DROP COLUMN "sizes_w1920_width";
  ALTER TABLE "media" DROP COLUMN "sizes_w1920_height";
  ALTER TABLE "media" DROP COLUMN "sizes_w1920_mime_type";
  ALTER TABLE "media" DROP COLUMN "sizes_w1920_filesize";
  ALTER TABLE "media" DROP COLUMN "sizes_w1920_filename";
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_users_role";`)
}
