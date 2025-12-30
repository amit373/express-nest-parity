import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
} from 'typeorm';
import { Field, ObjectType } from 'type-graphql';
import { Role } from './role.entity';

@Entity('permissions')
@ObjectType()
export class Permission {
  @PrimaryGeneratedColumn('uuid')
  @Field()
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  @Field()
  name: string; // e.g., 'students:create', 'courses:read', 'users:delete'

  @Column({ type: 'varchar', length: 50 })
  @Field()
  resource: string; // e.g., 'students', 'courses', 'users'

  @Column({ type: 'varchar', length: 50 })
  @Field()
  action: string; // e.g., 'create', 'read', 'update', 'delete'

  @Column({ type: 'text', nullable: true })
  @Field({ nullable: true })
  description: string;

  @ManyToMany(() => Role, (role: Role) => role.permissions)
  roles: Role[];

  @CreateDateColumn({ type: 'timestamp' })
  @Field({ nullable: true })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  @Field({ nullable: true })
  updatedAt: Date;
}
