import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  VersionColumn,
} from 'typeorm';
import { ToolStatus } from '../../types/enums';
import { Location } from './Location';
import { Movement } from './Movement';
import { Reservation } from './Reservation';
import { Scrap } from './Scrap';
import { Sharpening } from './Sharpening';

@Entity({ name: 'tools' })
export class Tool {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 20, unique: true })
  code!: string;

  @Column({ length: 160 })
  name!: string;

  @Column({ length: 60, nullable: true })
  toolNumber?: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  diameterMm?: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  radiusMm?: number | null;

  @Column({ type: 'int', nullable: true })
  fluteCount?: number | null;

  @Column({ length: 80, nullable: true })
  material?: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  helixLengthMm?: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  shaftLengthMm?: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  overallLengthMm?: number | null;

  @Column({ length: 120, nullable: true })
  brand?: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'int', default: 0 })
  minStock!: number;

  @Column({ type: 'int', default: 0 })
  criticalStock!: number;

  @Column({ type: 'int', default: 0 })
  stockQuantity!: number;

  @Column({ type: 'enum', enum: ToolStatus, default: ToolStatus.AVAILABLE })
  status!: ToolStatus;

  @ManyToOne(() => Location, (location) => location.tools, { nullable: true, eager: true })
  location?: Location | null;

  @Column({ length: 120, nullable: true })
  barcode?: string;

  @Column({ nullable: true })
  lastTransactionAt?: Date | null;

  @OneToMany(() => Movement, (movement) => movement.tool)
  movements!: Movement[];

  @OneToMany(() => Reservation, (reservation) => reservation.tool)
  reservations!: Reservation[];

  @OneToMany(() => Scrap, (scrap) => scrap.tool)
  scrapRecords!: Scrap[];

  @OneToMany(() => Sharpening, (sharpening) => sharpening.tool)
  sharpenings!: Sharpening[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @VersionColumn()
  version!: number;
}
