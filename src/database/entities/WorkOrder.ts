import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Movement } from './Movement';

@Entity({ name: 'work_orders' })
export class WorkOrder {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 80, unique: true })
  number!: string;

  @Column({ length: 160 })
  partName!: string;

  @Column({ length: 160, nullable: true })
  customer?: string;

  @Column({ length: 160, nullable: true })
  operation?: string;

  @Column({ type: 'date', nullable: true })
  plannedDate?: string;

  @Column({ length: 40, nullable: true })
  status?: string;

  @Column({ type: 'text', nullable: true })
  note?: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => Movement, (movement) => movement.workOrder)
  movements!: Movement[];
}
