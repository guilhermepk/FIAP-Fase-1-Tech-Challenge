import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateVehicles1798500778482 implements MigrationInterface {
  name = 'CreateVehicles1798500778482';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "vehicles" ADD "plate" character varying(7) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "vehicles" ADD CONSTRAINT "UQ_ec7181ebdab798d97070122a5bf" UNIQUE ("plate")`,
    );
    await queryRunner.query(
      `ALTER TABLE "vehicles" ADD "brand" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "vehicles" ADD "model" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "vehicles" ADD "year" smallint NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "vehicles" ADD "customer_id" uuid NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "vehicles" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "vehicles" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c1cda98f67cb9c79a1f1153e62" ON "vehicles"  ("customer_id") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_c1cda98f67cb9c79a1f1153e62"`,
    );
    await queryRunner.query(`ALTER TABLE "vehicles" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "vehicles" DROP COLUMN "created_at"`);
    await queryRunner.query(`ALTER TABLE "vehicles" DROP COLUMN "customer_id"`);
    await queryRunner.query(`ALTER TABLE "vehicles" DROP COLUMN "year"`);
    await queryRunner.query(`ALTER TABLE "vehicles" DROP COLUMN "model"`);
    await queryRunner.query(`ALTER TABLE "vehicles" DROP COLUMN "brand"`);
    await queryRunner.query(
      `ALTER TABLE "vehicles" DROP CONSTRAINT "UQ_ec7181ebdab798d97070122a5bf"`,
    );
    await queryRunner.query(`ALTER TABLE "vehicles" DROP COLUMN "plate"`);
  }
}
