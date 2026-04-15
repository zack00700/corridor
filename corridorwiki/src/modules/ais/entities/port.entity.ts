import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { Terminal } from './terminal.entity';

@Entity('ports')
export class Port {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 5 })
  unlocode: string;

  @Column({ length: 2 })
  country_code: string;

  @Column({ length: 50 })
  region: string;

  @Index({ spatial: true })
  @Column({ type: 'geometry', spatialFeatureType: 'Point', srid: 4326 })
  position: object;

  @Column({ type: 'float', default: 5.0 })
  anchorage_radius_nm: number;

  @Column({ type: 'float', default: 1.0 })
  berth_radius_nm: number;

  @OneToMany(() => Terminal, (terminal) => terminal.port)
  terminals: Terminal[];

  @CreateDateColumn()
  created_at: Date;
}
