import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Port } from '../../ais/entities/port.entity';
import { Terminal } from '../../ais/entities/terminal.entity';
import { CorridorWaypoint } from './corridor-waypoint.entity';

export enum CorridorRegion {
  WEST_AFRICA = 'WEST_AFRICA',
  EAST_AFRICA = 'EAST_AFRICA',
  CENTRAL_AFRICA = 'CENTRAL_AFRICA',
  SOUTHERN_AFRICA = 'SOUTHERN_AFRICA',
}

export enum CorridorStatus {
  ACTIVE = 'ACTIVE',
  PLANNED = 'PLANNED',
}

@Entity('corridors')
export class Corridor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 10, unique: true })
  code: string;

  @Column({ length: 200 })
  name: string;

  @ManyToOne(() => Port, { nullable: true })
  @JoinColumn({ name: 'origin_port_id' })
  origin_port: Port;

  @Column({ name: 'origin_port_id', nullable: true })
  origin_port_id: string;

  @ManyToOne(() => Terminal, { nullable: true })
  @JoinColumn({ name: 'origin_terminal_id' })
  origin_terminal: Terminal;

  @Column({ name: 'origin_terminal_id', nullable: true })
  origin_terminal_id: string;

  @Column({ length: 100 })
  destination_city: string;

  @Column({ type: 'int' })
  total_distance_km: number;

  @Column({ type: 'enum', enum: CorridorRegion })
  region: CorridorRegion;

  @Column({ type: 'enum', enum: CorridorStatus, default: CorridorStatus.PLANNED })
  status: CorridorStatus;

  /** Service maritime IDs associés */
  @Column({ type: 'jsonb', default: [] })
  associated_services: string[];

  @OneToMany(() => CorridorWaypoint, (wp) => wp.corridor, { cascade: true })
  waypoints: CorridorWaypoint[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
