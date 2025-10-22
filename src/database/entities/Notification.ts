import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { NotificationType } from '../../types/enums';
import { Tool } from './Tool';

@Entity({ name: 'notifications' })
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'enum', enum: NotificationType })
  type!: NotificationType;

  @Column({ type: 'text' })
  message!: string;

  @ManyToOne(() => Tool, { nullable: true, eager: true })
  tool?: Tool | null;

  @Column({ default: false })
  acknowledged!: boolean;

  @CreateDateColumn()
  createdAt!: Date;
}
