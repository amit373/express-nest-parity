import {
  IsString,
  IsEmail,
  IsOptional,
  IsDateString,
  IsDefined,
  IsNotEmpty,
} from 'class-validator';
import { Field, InputType } from 'type-graphql';
import { ApiProperty } from '@common/swagger';

@InputType()
export class CreateStudentDto {
  @Field()
  @ApiProperty({ description: 'First name', required: true, type: String })
  @IsDefined({ message: 'firstName is required' })
  @IsNotEmpty({ message: 'firstName should not be empty' })
  @IsString()
  firstName: string;

  @Field()
  @ApiProperty({ description: 'Last name', required: true, type: String })
  @IsDefined({ message: 'lastName is required' })
  @IsNotEmpty({ message: 'lastName should not be empty' })
  @IsString()
  lastName: string;

  @Field()
  @ApiProperty({ description: 'Student unique ID', required: true, type: String })
  @IsDefined({ message: 'studentId is required' })
  @IsNotEmpty({ message: 'studentId should not be empty' })
  @IsString()
  studentId: string;

  @Field()
  @ApiProperty({ description: 'Email address', required: true, type: String })
  @IsDefined({ message: 'email is required' })
  @IsEmail()
  email: string;

  @Field({ nullable: true })
  @ApiProperty({ description: 'Phone number', required: false, type: String })
  @IsOptional()
  @IsString()
  phone?: string;

  @Field({ nullable: true })
  @ApiProperty({ description: 'Date of birth (YYYY-MM-DD)', required: false, type: String })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;
}

@InputType()
export class UpdateStudentDto {
  @Field({ nullable: true })
  @ApiProperty({ description: 'First name', required: false, type: String })
  @IsOptional()
  @IsString()
  firstName?: string;

  @Field({ nullable: true })
  @ApiProperty({ description: 'Last name', required: false, type: String })
  @IsOptional()
  @IsString()
  lastName?: string;

  @Field({ nullable: true })
  @ApiProperty({ description: 'Email address', required: false, type: String })
  @IsOptional()
  @IsEmail()
  email?: string;

  @Field({ nullable: true })
  @ApiProperty({ description: 'Phone number', required: false, type: String })
  @IsOptional()
  @IsString()
  phone?: string;

  @Field({ nullable: true })
  @ApiProperty({ description: 'Date of birth (YYYY-MM-DD)', required: false, type: String })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;
}

export class StudentResponseDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: Date;
  createdAt: Date;
  updatedAt: Date;
}
