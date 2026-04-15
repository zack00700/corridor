import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Port } from './port.entity';

export enum TerminalType {
  CONTAINER = 'CONTAINER',
  BULK = 'BULK',
  GENERAL = 'GENERAL',
  RO_RO = 'RO_RO',
}

@Entity('terminals')
export class Terminal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Port, (port) => port.terminals, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'port_id' })
  port: Port;

  @Column({ name: 'port_id' })
  port_id: string;

  @Column({ length: 150 })
  name: string;

  @Column({ length: 100, nullable: true })
  operator: string;

  @Index({ spatial: true })
  @Column({
    type: 'geometry',
    spatialFeatureType: 'Polygon',
    srid: 4326,
  })
  geofence_polygon: object;

  @Column({ type: 'float', nullable: true })
  draft_m: number;

  @Column({ type: 'int', nullable: true })
  capacity_teu: number;

  @Column({ type: 'enum', enum: TerminalType, default: TerminalType.CONTAINER })
  terminal_type: TerminalType;

  @Column({ type: 'int', nullable: true })
  berth_length_m: number;

  @Column({ type: 'int', nullable: true })
  num_sts_cranes: number;

  @CreateDateColumn()
  created_at: Date;
}
