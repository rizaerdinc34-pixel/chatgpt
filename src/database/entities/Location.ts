import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Tool } from './Tool';
import { Movement } from './Movement';

@Entity({ name: 'locations' })
export class Location {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 60, unique: true })
  code!: string;

  @Column({ length: 120 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ default: true })
  isActive!: boolean;

  @OneToMany(() => Tool, (tool) => tool.location)
  tools!: Tool[];

  @OneToMany(() => Movement, (movement) => movement.sourceLocation)
  sourceMovements!: Movement[];

  @OneToMany(() => Movement, (movement) => movement.targetLocation)
  targetMovements!: Movement[];
}
