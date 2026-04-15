import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Vessel } from './vessel.entity';
import { Port } from './port.entity';
import { Terminal } from './terminal.entity';

export enum PortEventType {
  ANCHORED = 'ANCHORED',
  BERTHED = 'BERTHED',
  DEPARTED = 'DEPARTED',
}

@Entity('port_events')
@Index('idx_port_events_mmsi_timestamp', ['mmsi', 'timestamp'])
@Index('idx_port_events_port_type', ['port_id', 'event_type'])
export class PortEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Vessel, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'mmsi' })
  vessel: Vessel;

  @Column({ type: 'int' })
  mmsi: number;

  @ManyToOne(() => Port, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'port_id' })
  port: Port;

  @Column({ name: 'port_id' })
  port_id: string;

  @ManyToOne(() => Terminal, { nullable: true })
  @JoinColumn({ name: 'terminal_id' })
  terminal: Terminal;

  @Column({ name: 'terminal_id', nullable: true })
  terminal_id: string;

  @Column({ type: 'enum', enum: PortEventType })
  event_type: PortEventType;

  @Column({ type: 'timestamptz' })
  timestamp: Date;

  @Column({ type: 'int', nullable: true })
  duration_min: number;
}
