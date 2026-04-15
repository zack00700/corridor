import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('shipping_services')
export class ShippingService {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50 })
  carrier: string;

  @Column({ length: 100 })
  service_name: string;

  @Column({ length: 50, nullable: true })
  trade_lane: string;

  /** Array of {port_id, terminal_id, order} */
  @Column({ type: 'jsonb', default: [] })
  rotation_ports: Array<{
    port_id: string;
    terminal_id?: string;
    port_name: string;
    order: number;
  }>;

  @Column({ length: 30, nullable: true })
  frequency: string;

  @Column({ type: 'int', nullable: true })
  avg_capacity_teu: number;

  /** Array of MMSI numbers associated with this service */
  @Column({ type: 'jsonb', default: [] })
  vessels_mmsi: number[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
