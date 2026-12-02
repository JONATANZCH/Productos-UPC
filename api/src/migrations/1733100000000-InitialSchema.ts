import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1733100000000 implements MigrationInterface {
  name = 'InitialSchema1733100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "categories" (
        "code" character varying NOT NULL,
        "name" character varying NOT NULL,
        CONSTRAINT "PK_categories" PRIMARY KEY ("code")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "subcategories" (
        "code" character varying NOT NULL,
        "category_code" character varying NOT NULL,
        CONSTRAINT "PK_subcategories" PRIMARY KEY ("code"),
        CONSTRAINT "FK_subcategories_category" FOREIGN KEY ("category_code")
          REFERENCES "categories" ("code")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "products" (
        "id" SERIAL NOT NULL,
        "source_row" integer NOT NULL,
        "source_id" integer NOT NULL,
        "upc_code" bigint,
        "upc_raw" text,
        "upc_description" text NOT NULL,
        "subcategory_code" character varying,
        "date_added" TIMESTAMP WITH TIME ZONE,
        "updated_date" TIMESTAMP WITH TIME ZONE,
        "added_by" character varying,
        "modified_by" character varying,
        CONSTRAINT "PK_products" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_products_source_row" UNIQUE ("source_row"),
        CONSTRAINT "FK_products_subcategory" FOREIGN KEY ("subcategory_code")
          REFERENCES "subcategories" ("code")
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_products_upc_code" ON "products" ("upc_code")
    `);
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" SERIAL NOT NULL,
        "username" character varying NOT NULL,
        "password" text NOT NULL,
        "role" character varying NOT NULL,
        CONSTRAINT "PK_users" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_users_username" UNIQUE ("username")
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TABLE "products"`);
    await queryRunner.query(`DROP TABLE "subcategories"`);
    await queryRunner.query(`DROP TABLE "categories"`);
  }
}
