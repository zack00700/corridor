import {
  Entity,
  PrimaryColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ShippingService } from './shipping-service.entity';

@Entity('vessels')
export class Vessel {
  @PrimaryColumn({ type: 'int' })
  mmsi: number;

  @Column({ type: 'int', nullable: true })
  imo: number;

  @Column({ length: 100, nullable: true })
  name: string;

  @Column({ length: 50, nullable: true })
  vessel_type: string;

  @Column({ length: 5, nullable: true })
  flag: string;

  @Column({ type: 'float', nullable: true })
  length: number;

  @Column({ type: 'float', nullable: true })
  width: number;

  @ManyToOne(() => ShippingService, { nullable: true })
  @JoinColumn({ name: 'current_service_id' })
  current_service: ShippingService;

  @Column({ name: 'current_service_id', nullable: true })
  current_service_id: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
