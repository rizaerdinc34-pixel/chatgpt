import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Tool } from './Tool';
import { Vendor } from './Vendor';
import { SharpeningStatus } from '../../types/enums';

@Entity({ name: 'sharpenings' })
export class Sharpening {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Tool, (tool) => tool.sharpenings, { eager: true })
  tool!: Tool;

  @ManyToOne(() => Vendor, (vendor) => vendor.sharpenings, {
    nullable: true,
    eager: true,
  })
  vendor?: Vendor | null;

  @Column()
  sentAt!: Date;

  @Column({ nullable: true })
  expectedReturnAt?: Date | null;

  @Column({ nullable: true })
  returnedAt?: Date | null;

  @Column({ length: 80, nullable: true })
  trackingNumber?: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  cost?: number | null;

  @Column({ type: 'enum', enum: SharpeningStatus, default: SharpeningStatus.SENT })
  status!: SharpeningStatus;

  @Column({ type: 'text', nullable: true })
  note?: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
