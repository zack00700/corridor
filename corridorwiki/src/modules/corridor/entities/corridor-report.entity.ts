import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { Corridor } from './corridor.entity';

export enum ReportType {
  CHECKPOINT = 'CHECKPOINT',
  BORDER = 'BORDER',
  ROAD = 'ROAD',
  PORT_EXIT = 'PORT_EXIT',
  SECURITY = 'SECURITY',
}

@Entity('corridor_reports')
@Index('idx_reports_corridor_created', ['corridor_id', 'created_at'])
export class CorridorReport {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Corridor, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'corridor_id' })
  corridor: Corridor;

  @Column({ name: 'corridor_id' })
  corridor_id: string;

  /** SHA-256 hash of phone number + salt — NEVER store raw phone */
  @Column({ length: 64 })
  reporter_phone_hash: string;

  @Column({ type: 'enum', enum: ReportType })
  report_type: ReportType;

  @Index({ spatial: true })
  @Column({
    type: 'geometry',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  location: object;

  @Column({ length: 100, nullable: true })
  location_name: string;

  @Column({ type: 'int', nullable: true })
  wait_time_min: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  /** Confiance calculée sur l'historique du reporter */
  @Column({ type: 'float', default: 0.5 })
  confidence_score: number;

  @CreateDateColumn()
  created_at: Date;
}
