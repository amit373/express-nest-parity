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

@Entity('courses')
@ObjectType()
export class Course {
  @PrimaryGeneratedColumn('uuid')
  @Field()
  id: string;

  @Column({ type: 'varchar', length: 20, unique: true })
  @Field()
  courseId: string;

  @Column({ type: 'varchar', length: 200 })
  @Field()
  title: string;

  @Column({ type: 'text', nullable: true })
  @Field({ nullable: true })
  description?: string;

  @Column({ type: 'int', default: 0 })
  @Field({ nullable: true })
  credits: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  @Field({ nullable: true })
  department?: string;

  @Column({ type: 'int', nullable: true })
  @Field({ nullable: true })
  maxEnrollment?: number;

  @CreateDateColumn({ type: 'timestamp' })
  @Field({ nullable: true })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  @Field({ nullable: true })
  updatedAt: Date;

  @OneToMany(() => Enrollment, enrollment => enrollment.course)
  enrollments: Enrollment[];
}
