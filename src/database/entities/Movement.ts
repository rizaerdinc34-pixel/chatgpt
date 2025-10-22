import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { MovementType } from '../../types/enums';
import { Tool } from './Tool';
import { Location } from './Location';
import { WorkOrder } from './WorkOrder';
import { User } from './User';

@Entity({ name: 'movements' })
export class Movement {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @CreateDateColumn()
  timestamp!: Date;

  @Column({ type: 'enum', enum: MovementType })
  type!: MovementType;

  @Column({ type: 'int' })
  quantity!: number;

  @ManyToOne(() => Tool, (tool) => tool.movements, { eager: true })
  tool!: Tool;

  @ManyToOne(() => Location, (location) => location.sourceMovements, {
    nullable: true,
    eager: true,
  })
  sourceLocation?: Location | null;

  @ManyToOne(() => Location, (location) => location.targetMovements, {
    nullable: true,
    eager: true,
  })
  targetLocation?: Location | null;

  @ManyToOne(() => WorkOrder, (workOrder) => workOrder.movements, {
    nullable: true,
    eager: true,
  })
  workOrder?: WorkOrder | null;

  @ManyToOne(() => User, { nullable: true, eager: true })
  operator?: User | null;

  @Column({ type: 'text', nullable: true })
  note?: string;
}
