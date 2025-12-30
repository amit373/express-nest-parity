import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Field, ObjectType } from 'type-graphql';
import { Enrollment } from './enrollment.entity';

@Entity('students')
@ObjectType()
export class Student {
  @PrimaryGeneratedColumn('uuid')
  @Field()
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  @Field()
  studentId: string;

  @Column({ type: 'varchar', length: 100 })
  @Field()
  firstName: string;

  @Column({ type: 'varchar', length: 100 })
  @Field()
  lastName: string;

  @Column({ type: 'varchar', unique: true })
  @Field()
  email: string;

  @Column({ type: 'varchar', nullable: true })
  @Field({ nullable: true })
  phone?: string;

  @Column({ type: 'date', nullable: true })
  @Field({ nullable: true })
  dateOfBirth?: Date;

  @Column({ type: 'simple-array', nullable: true }) // Store as string array
  @Field(() => [String], { nullable: true })
  interests?: string[];

  @CreateDateColumn({ type: 'timestamp' })
  @Field({ nullable: true })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  @Field({ nullable: true })
  updatedAt: Date;

  @OneToMany(() => Enrollment, enrollment => enrollment.student)
  enrollments: Enrollment[];
}
