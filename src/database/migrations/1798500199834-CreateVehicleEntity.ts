import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateVehicleEntity1798500199834 implements MigrationInterface {
  name = 'CreateVehicleEntity1798500199834';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "vehicles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), CONSTRAINT "PK_18d8646b59304dce4af3a9e35b6" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'CUSTOMER'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'ADMIN'`,
    );
    await queryRunner.query(`DROP TABLE "vehicles"`);
  }
}
