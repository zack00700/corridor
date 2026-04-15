import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitSchema1712800000000 implements MigrationInterface {
  name = 'InitSchema1712800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // PostGIS extension
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS postgis;`);

    // ─── PORTS ────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "ports" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "name" VARCHAR(100) NOT NULL,
        "unlocode" VARCHAR(5) NOT NULL,
        "country_code" VARCHAR(2) NOT NULL,
        "region" VARCHAR(50) NOT NULL,
        "position" GEOMETRY(Point, 4326) NOT NULL,
        "anchorage_radius_nm" FLOAT DEFAULT 5.0,
        "berth_radius_nm" FLOAT DEFAULT 1.0,
        "created_at" TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX "idx_ports_position" ON "ports" USING GIST("position");
    `);

    // ─── TERMINALS ────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "terminals" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "port_id" UUID NOT NULL REFERENCES "ports"("id") ON DELETE CASCADE,
        "name" VARCHAR(150) NOT NULL,
        "operator" VARCHAR(100),
        "geofence_polygon" GEOMETRY(Polygon, 4326) NOT NULL,
        "draft_m" FLOAT,
        "capacity_teu" INT,
        "terminal_type" VARCHAR(20) DEFAULT 'CONTAINER',
        "berth_length_m" INT,
        "num_sts_cranes" INT,
        "created_at" TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX "idx_terminals_geofence" ON "terminals" USING GIST("geofence_polygon");
      CREATE INDEX "idx_terminals_port" ON "terminals"("port_id");
    `);

    // ─── SHIPPING SERVICES ────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "shipping_services" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "carrier" VARCHAR(50) NOT NULL,
        "service_name" VARCHAR(100) NOT NULL,
        "trade_lane" VARCHAR(50),
        "rotation_ports" JSONB DEFAULT '[]',
        "frequency" VARCHAR(30),
        "avg_capacity_teu" INT,
        "vessels_mmsi" JSONB DEFAULT '[]',
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // ─── VESSELS ──────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "vessels" (
        "mmsi" INT PRIMARY KEY,
        "imo" INT,
        "name" VARCHAR(100),
        "vessel_type" VARCHAR(50),
        "flag" VARCHAR(5),
        "length" FLOAT,
        "width" FLOAT,
        "current_service_id" UUID REFERENCES "shipping_services"("id") ON DELETE SET NULL,
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // ─── VESSEL POSITIONS (partitionné par mois) ──────────────
    await queryRunner.query(`
      CREATE TABLE "vessel_positions" (
        "id" UUID DEFAULT gen_random_uuid(),
        "mmsi" INT NOT NULL,
        "position" GEOMETRY(Point, 4326) NOT NULL,
        "speed" FLOAT,
        "course" FLOAT,
        "heading" FLOAT,
        "nav_status" VARCHAR(30),
        "destination" VARCHAR(100),
        "eta" TIMESTAMPTZ,
        "received_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY ("id", "received_at")
      ) PARTITION BY RANGE ("received_at");

      -- Partitions pour 3 mois courants + 1 mois d'avance
      CREATE TABLE vessel_positions_2026_04 PARTITION OF vessel_positions
        FOR VALUES FROM ('2026-04-01') TO ('2026-05-01');
      CREATE TABLE vessel_positions_2026_05 PARTITION OF vessel_positions
        FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');
      CREATE TABLE vessel_positions_2026_06 PARTITION OF vessel_positions
        FOR VALUES FROM ('2026-06-01') TO ('2026-07-01');
      CREATE TABLE vessel_positions_2026_07 PARTITION OF vessel_positions
        FOR VALUES FROM ('2026-07-01') TO ('2026-08-01');

      CREATE INDEX "idx_vp_mmsi_received" ON "vessel_positions"("mmsi", "received_at");
      CREATE INDEX "idx_vp_position" ON "vessel_positions" USING GIST("position");
    `);

    // ─── PORT EVENTS ──────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "port_events" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "mmsi" INT NOT NULL,
        "port_id" UUID NOT NULL REFERENCES "ports"("id") ON DELETE CASCADE,
        "terminal_id" UUID REFERENCES "terminals"("id") ON DELETE SET NULL,
        "event_type" VARCHAR(20) NOT NULL,
        "timestamp" TIMESTAMPTZ NOT NULL,
        "duration_min" INT
      );
      CREATE INDEX "idx_pe_mmsi_ts" ON "port_events"("mmsi", "timestamp");
      CREATE INDEX "idx_pe_port_type" ON "port_events"("port_id", "event_type");
    `);

    // ─── CORRIDORS ────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "corridors" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "code" VARCHAR(10) UNIQUE NOT NULL,
        "name" VARCHAR(200) NOT NULL,
        "origin_port_id" UUID REFERENCES "ports"("id"),
        "origin_terminal_id" UUID REFERENCES "terminals"("id"),
        "destination_city" VARCHAR(100) NOT NULL,
        "total_distance_km" INT NOT NULL,
        "region" VARCHAR(30) NOT NULL,
        "status" VARCHAR(20) DEFAULT 'PLANNED',
        "associated_services" JSONB DEFAULT '[]',
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // ─── CORRIDOR WAYPOINTS ───────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "corridor_waypoints" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "corridor_id" UUID NOT NULL REFERENCES "corridors"("id") ON DELETE CASCADE,
        "name" VARCHAR(100) NOT NULL,
        "country_code" VARCHAR(2) NOT NULL,
        "position" GEOMETRY(Point, 4326) NOT NULL,
        "is_border" BOOLEAN DEFAULT false,
        "sequence_order" INT NOT NULL
      );
      CREATE INDEX "idx_cw_corridor_order" ON "corridor_waypoints"("corridor_id", "sequence_order");
      CREATE INDEX "idx_cw_position" ON "corridor_waypoints" USING GIST("position");
    `);

    // ─── CORRIDOR REPORTS ─────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "corridor_reports" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "corridor_id" UUID NOT NULL REFERENCES "corridors"("id") ON DELETE CASCADE,
        "reporter_phone_hash" VARCHAR(64) NOT NULL,
        "report_type" VARCHAR(20) NOT NULL,
        "location" GEOMETRY(Point, 4326),
        "location_name" VARCHAR(100),
        "wait_time_min" INT,
        "description" TEXT,
        "confidence_score" FLOAT DEFAULT 0.5,
        "created_at" TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX "idx_cr_corridor_created" ON "corridor_reports"("corridor_id", "created_at");
      CREATE INDEX "idx_cr_location" ON "corridor_reports" USING GIST("location");
    `);

    // ─── CORRIDOR INDICATORS ──────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "corridor_indicators" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "corridor_id" UUID NOT NULL REFERENCES "corridors"("id") ON DELETE CASCADE,
        "segment_from_id" UUID REFERENCES "corridor_waypoints"("id"),
        "segment_to_id" UUID REFERENCES "corridor_waypoints"("id"),
        "indicator_type" VARCHAR(30) NOT NULL,
        "value" FLOAT NOT NULL,
        "sample_count" INT DEFAULT 0,
        "calculated_at" TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX "idx_ci_corridor_calc" ON "corridor_indicators"("corridor_id", "calculated_at");
    `);

    // ─── WIKI ENTRIES ─────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "wiki_entries" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "corridor_id" UUID NOT NULL REFERENCES "corridors"("id") ON DELETE CASCADE,
        "commodity_hs_code" VARCHAR(10),
        "commodity_name" VARCHAR(100) NOT NULL,
        "documents_required" JSONB DEFAULT '[]',
        "estimated_cost_usd" FLOAT,
        "estimated_time_h" FLOAT,
        "tips" TEXT,
        "contributor_count" INT DEFAULT 0,
        "last_verified_at" TIMESTAMPTZ,
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX "idx_we_corridor" ON "wiki_entries"("corridor_id");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "wiki_entries" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "corridor_indicators" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "corridor_reports" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "corridor_waypoints" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "corridors" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "port_events" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "vessel_positions" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "vessel_positions_2026_04" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "vessel_positions_2026_05" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "vessel_positions_2026_06" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "vessel_positions_2026_07" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "vessels" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "shipping_services" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "terminals" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "ports" CASCADE;`);
  }
}
