import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Corridor } from './corridor.entity';

@Entity('corridor_waypoints')
@Index('idx_waypoints_corridor_order', ['corridor_id', 'sequence_order'])
export class CorridorWaypoint {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Corridor, (corridor) => corridor.waypoints, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'corridor_id' })
  corridor: Corridor;

  @Column({ name: 'corridor_id' })
  corridor_id: string;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 2 })
  country_code: string;

  @Index({ spatial: true })
  @Column({ type: 'geometry', spatialFeatureType: 'Point', srid: 4326 })
  position: object;

  @Column({ type: 'boolean', default: false })
  is_border: boolean;

  @Column({ type: 'int' })
  sequence_order: number;
}
