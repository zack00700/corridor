import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Vessel } from './vessel.entity';

@Entity('vessel_positions')
@Index('idx_vessel_positions_mmsi_received', ['mmsi', 'received_at'])
export class VesselPosition {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Vessel, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'mmsi' })
  vessel: Vessel;

  @Column({ type: 'int' })
  mmsi: number;

  @Index({ spatial: true })
  @Column({ type: 'geometry', spatialFeatureType: 'Point', srid: 4326 })
  position: object;

  @Column({ type: 'float', nullable: true })
  speed: number;

  @Column({ type: 'float', nullable: true })
  course: number;

  @Column({ type: 'float', nullable: true })
  heading: number;

  @Column({ length: 30, nullable: true })
  nav_status: string;

  @Column({ length: 100, nullable: true })
  destination: string;

  @Column({ type: 'timestamptz', nullable: true })
  eta: Date;

  @Column({ type: 'timestamptz', default: () => 'NOW()' })
  received_at: Date;
}
