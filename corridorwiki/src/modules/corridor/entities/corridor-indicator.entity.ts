import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Corridor } from './corridor.entity';
import { CorridorWaypoint } from './corridor-waypoint.entity';

export enum IndicatorType {
  CONGESTION_SCORE = 'CONGESTION_SCORE',
  AVG_WAIT_TIME = 'AVG_WAIT_TIME',
  REPORT_COUNT = 'REPORT_COUNT',
  SECURITY_ALERT = 'SECURITY_ALERT',
}

@Entity('corridor_indicators')
@Index('idx_indicators_corridor_calculated', ['corridor_id', 'calculated_at'])
export class CorridorIndicator {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Corridor, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'corridor_id' })
  corridor: Corridor;

  @Column({ name: 'corridor_id' })
  corridor_id: string;

  @ManyToOne(() => CorridorWaypoint, { nullable: true })
  @JoinColumn({ name: 'segment_from_id' })
  segment_from: CorridorWaypoint;

  @Column({ name: 'segment_from_id', nullable: true })
  segment_from_id: string;

  @ManyToOne(() => CorridorWaypoint, { nullable: true })
  @JoinColumn({ name: 'segment_to_id' })
  segment_to: CorridorWaypoint;

  @Column({ name: 'segment_to_id', nullable: true })
  segment_to_id: string;

  @Column({ type: 'enum', enum: IndicatorType })
  indicator_type: IndicatorType;

  @Column({ type: 'float' })
  value: number;

  @Column({ type: 'int', default: 0 })
  sample_count: number;

  @Column({ type: 'timestamptz', default: () => 'NOW()' })
  calculated_at: Date;
}
