import { IsString, IsOptional, IsNumber, IsEnum, IsDefined, IsNotEmpty } from 'class-validator';
import { Field, InputType } from 'type-graphql';
import { ApiProperty } from '@common/swagger';

type StatusType = 'active' | 'inactive' | 'archived';

@InputType()
export class CreateCourseDto {
  @Field()
  @ApiProperty({ description: 'Course unique ID', required: true, type: String })
  @IsDefined({ message: 'courseId is required' })
  @IsNotEmpty({ message: 'courseId should not be empty' })
  @IsString()
  courseId: string;

  @Field()
  @ApiProperty({ description: 'Course title', required: true, type: String })
  @IsDefined({ message: 'title is required' })
  @IsNotEmpty({ message: 'title should not be empty' })
  @IsString()
  title: string;

  @Field({ nullable: true })
  @ApiProperty({ description: 'Course description', required: false, type: String })
  @IsOptional()
  @IsString()
  description?: string;

  @Field({ nullable: true })
  @ApiProperty({ description: 'Course credits', required: false, type: Number })
  @IsOptional()
  @IsNumber()
  credits?: number;

  @Field({ nullable: true })
  @ApiProperty({
    description: 'Course status',
    required: false,
    enum: ['active', 'inactive', 'archived'],
  })
  @IsOptional()
  @IsEnum(['active', 'inactive', 'archived'])
  status?: StatusType = 'active';
}

@InputType()
export class UpdateCourseDto {
  @Field({ nullable: true })
  @ApiProperty({ description: 'Course title', required: false, type: String })
  @IsOptional()
  @IsString()
  title?: string;

  @Field({ nullable: true })
  @ApiProperty({ description: 'Course description', required: false, type: String })
  @IsOptional()
  @IsString()
  description?: string;

  @Field({ nullable: true })
  @ApiProperty({ description: 'Course credits', required: false, type: Number })
  @IsOptional()
  @IsNumber()
  credits?: number;

  @Field({ nullable: true })
  @ApiProperty({
    description: 'Course status',
    required: false,
    enum: ['active', 'inactive', 'archived'],
  })
  @IsOptional()
  @IsEnum(['active', 'inactive', 'archived'])
  status?: 'active' | 'inactive' | 'archived';
}

export class CourseResponseDto {
  id: string;
  title: string;
  description?: string;
  credits: number;
  status: 'active' | 'inactive' | 'archived';
  createdAt: Date;
  updatedAt: Date;
}
