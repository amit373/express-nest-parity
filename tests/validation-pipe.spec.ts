import { ValidationPipe } from '@common/pipes/validation.pipe';
import { CreateStudentDto } from '@common/dto/student.dto';
import { BadRequestException } from '@common/exceptions';
import { describe, it, expect, beforeEach } from '@jest/globals';

describe('ValidationPipe', () => {
  let validationPipe: ValidationPipe;

  beforeEach(() => {
    validationPipe = new ValidationPipe();
  });

  it('should validate a valid DTO correctly', async () => {
    const validData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      studentId: 'S123',
    };

    const metadata = { metatype: CreateStudentDto };

    const result = await validationPipe.transform(validData, metadata);

    expect(result).toBeInstanceOf(CreateStudentDto);
    expect(result.firstName).toBe('John');
    expect(result.lastName).toBe('Doe');
    expect(result.email).toBe('john.doe@example.com');
  });

  it('should throw BadRequestException for invalid email', async () => {
    const invalidData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'invalid-email',
    };

    const metadata = { metatype: CreateStudentDto };

    await expect(validationPipe.transform(invalidData, metadata)).rejects.toThrow(
      BadRequestException
    );

    try {
      await validationPipe.transform(invalidData, metadata);
      // Should not reach here
      expect(true).toBe(false);
    } catch (e: any) {
      expect(e).toBeInstanceOf(BadRequestException);
      const msg = e.getResponse();
      expect(typeof msg).toBe('string');
      expect(msg).toContain('email must be an email');
    }
  });

  it('should throw BadRequestException for missing required fields', async () => {
    const invalidData = {
      firstName: 'John',
      // Missing lastName and email
    };

    const metadata = { metatype: CreateStudentDto };

    await expect(validationPipe.transform(invalidData, metadata)).rejects.toThrow(
      BadRequestException
    );

    try {
      await validationPipe.transform(invalidData, metadata);
      expect(true).toBe(false);
    } catch (e: any) {
      expect(e).toBeInstanceOf(BadRequestException);
      const msg = e.getResponse();
      expect(typeof msg).toBe('string');
      expect(msg).toContain('lastName is required');
      expect(msg).toContain('email is required');
      expect(msg).toContain('studentId is required');
    }
  });

  it('should return value as-is when no metatype is provided', async () => {
    const data = { some: 'value' };
    const result = await validationPipe.transform(data, undefined);

    expect(result).toEqual(data);
  });

  it('should return value as-is when metatype is a basic type', async () => {
    const data = 'some string';
    const result = await validationPipe.transform(data, { metatype: String });

    expect(result).toEqual(data);
  });
});
