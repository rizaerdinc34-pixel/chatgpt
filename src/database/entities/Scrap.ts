import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Tool } from './Tool';

@Entity({ name: 'scrap_records' })
export class Scrap {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Tool, (tool) => tool.scrapRecords, { eager: true })
  tool!: Tool;

  @CreateDateColumn()
  date!: Date;

  @Column({ length: 120 })
  reason!: string;

  @Column({ type: 'text', nullable: true })
  note?: string;

  @Column({ default: false })
  disposed!: boolean;
}
