import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Sharpening } from './Sharpening';

@Entity({ name: 'vendors' })
export class Vendor {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 60, unique: true })
  code!: string;

  @Column({ length: 160 })
  name!: string;

  @Column({ length: 160, nullable: true })
  contact?: string;

  @Column({ length: 160, nullable: true })
  email?: string;

  @Column({ length: 60, nullable: true })
  phone?: string;

  @Column({ type: 'text', nullable: true })
  address?: string;

  @Column({ default: false })
  isDefault!: boolean;

  @OneToMany(() => Sharpening, (sharpening) => sharpening.vendor)
  sharpenings!: Sharpening[];
}
