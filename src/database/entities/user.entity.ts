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
import { Role } from './role.entity';

@Entity('users')
@ObjectType()
export class User {
  @PrimaryGeneratedColumn('uuid')
  @Field()
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  @Field()
  email: string;

  @Column({ type: 'varchar', length: 255 })
  password: string; // Hashed with bcrypt

  @Column({ type: 'varchar', length: 100 })
  @Field()
  firstName: string;

  @Column({ type: 'varchar', length: 100 })
  @Field()
  lastName: string;

  @Column({ type: 'boolean', default: true })
  @Field({ nullable: true })
  isActive: boolean;

  @ManyToMany(() => Role, (role: Role) => role.users)
  @JoinTable({
    name: 'user_roles',
    joinColumn: { name: 'userId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'roleId', referencedColumnName: 'id' },
  })
  @Field(() => [String], { nullable: true })
  roles: Role[];

  @CreateDateColumn({ type: 'timestamp' })
  @Field({ nullable: true })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  @Field({ nullable: true })
  updatedAt: Date;
}
