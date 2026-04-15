import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('subscribers')
export class Subscriber {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** SHA-256(phone + salt) — JAMAIS de numéro en clair */
  @Index({ unique: true })
  @Column({ length: 64 })
  phone_hash: string;

  /** IDs des corridors auxquels l'utilisateur est abonné */
  @Column({ type: 'jsonb', default: [] })
  corridor_ids: string[];

  @Column({ length: 2, default: 'FR' })
  language: string;

  @Column({ default: true })
  is_active: boolean;

  /** Score de confiance basé sur l'historique de reports */
  @Column({ type: 'float', default: 0.5 })
  confidence_score: number;

  @Column({ type: 'int', default: 0 })
  total_reports: number;

  /** Dernier message reçu — pour tracking fenêtre CSW */
  @Column({ type: 'timestamptz', nullable: true })
  last_message_at: Date;

  /** Dernière ouverture de fenêtre CSW (24h gratuit) */
  @Column({ type: 'timestamptz', nullable: true })
  last_csw_window_at: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
