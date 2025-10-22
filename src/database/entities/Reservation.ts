import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Tool } from './Tool';
import { User } from './User';
import { ReservationStatus } from '../../types/enums';
import { WorkOrder } from './WorkOrder';

@Entity({ name: 'reservations' })
export class Reservation {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Tool, (tool) => tool.reservations, { eager: true })
  tool!: Tool;

  @ManyToOne(() => User, { eager: true })
  createdBy!: User;

  @ManyToOne(() => WorkOrder, { nullable: true, eager: true })
  workOrder?: WorkOrder | null;

  @Column()
  startTime!: Date;

  @Column()
  endTime!: Date;

  @Column({ type: 'enum', enum: ReservationStatus, default: ReservationStatus.ACTIVE })
  status!: ReservationStatus;

  @Column({ type: 'text', nullable: true })
  note?: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
