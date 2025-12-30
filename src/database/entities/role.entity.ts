import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Field, ObjectType } from 'type-graphql';
import { User } from './user.entity';
import { Permission } from './permission.entity';

@Entity('roles')
@ObjectType()
export class Role {
  @PrimaryGeneratedColumn('uuid')
  @Field()
  id: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  @Field()
  name: string; // e.g., 'admin', 'teacher', 'student'

  @Column({ type: 'text', nullable: true })
  @Field({ nullable: true })
  description: string;

  @ManyToMany(() => User, (user: User) => user.roles)
  users: User[];

  @ManyToMany(() => Permission, (permission: Permission) => permission.roles)
  @JoinTable({
    name: 'role_permissions',
    joinColumn: { name: 'roleId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'permissionId', referencedColumnName: 'id' },
  })
  @Field(() => [String], { nullable: true })
  permissions: Permission[];

  @CreateDateColumn({ type: 'timestamp' })
  @Field({ nullable: true })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  @Field({ nullable: true })
  updatedAt: Date;
}
