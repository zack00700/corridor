import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Corridor } from '../../corridor/entities/corridor.entity';

@Entity('wiki_entries')
export class WikiEntry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Corridor, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'corridor_id' })
  corridor: Corridor;

  @Column({ name: 'corridor_id' })
  corridor_id: string;

  @Column({ length: 10, nullable: true })
  commodity_hs_code: string;

  @Column({ length: 100 })
  commodity_name: string;

  /** Documents requis — [{name, description, issuer, estimated_cost, mandatory}] */
  @Column({ type: 'jsonb', default: [] })
  documents_required: Array<{
    name: string;
    description: string;
    issuer: string;
    estimated_cost_usd: number;
    mandatory: boolean;
  }>;

  @Column({ type: 'float', nullable: true })
  estimated_cost_usd: number;

  @Column({ type: 'float', nullable: true })
  estimated_time_h: number;

  @Column({ type: 'text', nullable: true })
  tips: string;

  @Column({ type: 'int', default: 0 })
  contributor_count: number;

  @Column({ type: 'timestamptz', nullable: true })
  last_verified_at: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
