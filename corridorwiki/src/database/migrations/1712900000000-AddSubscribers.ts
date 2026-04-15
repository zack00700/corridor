import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSubscribers1712900000000 implements MigrationInterface {
  name = 'AddSubscribers1712900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "subscribers" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "phone_hash" VARCHAR(64) UNIQUE NOT NULL,
        "corridor_ids" JSONB DEFAULT '[]',
        "language" VARCHAR(2) DEFAULT 'FR',
        "is_active" BOOLEAN DEFAULT true,
        "confidence_score" FLOAT DEFAULT 0.5,
        "total_reports" INT DEFAULT 0,
        "last_message_at" TIMESTAMPTZ,
        "last_csw_window_at" TIMESTAMPTZ,
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX "idx_subscribers_active" ON "subscribers"("is_active");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "subscribers" CASCADE;`);
  }
}
