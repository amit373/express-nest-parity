import { Injectable } from '@common/decorators';
import { PipeTransform } from './pipe.interface';
import { validate, ValidationError } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { BadRequestException } from '@common/exceptions';

@Injectable()
export class ValidationPipe implements PipeTransform {
  async transform<T>(
    value: unknown,
    metadata?: { metatype?: new (...args: unknown[]) => T }
  ): Promise<T> {
    // If no metadata is provided, return the value as-is
    if (!metadata?.metatype) {
      return value as T;
    }

    // Skip validation for basic types (string, number, boolean, etc.)
    if (this.isBasicType(metadata.metatype)) {
      return value as T;
    }

    // Convert plain object to class instance
    const object = plainToClass(metadata.metatype as new (...args: unknown[]) => T, value) as T;

    // Validate the object
    const errors = await validate(object as object, {
      skipMissingProperties: false,
      whitelist: true, // Strips properties not in the DTO
      forbidNonWhitelisted: true, // Throws error if non-whitelisted properties exist
    });

    if (errors.length > 0) {
      const collect = (err: ValidationError): string[] => {
        const msgs: string[] = [];
        if (err && err.constraints) {
          const values = Object.values(err.constraints);
          msgs.push(...values);
        }
        if (Array.isArray(err?.children) && err.children.length > 0) {
          err.children.forEach((c: ValidationError) => {
            msgs.push(...collect(c));
          });
        }
        return msgs;
      };
      const messages = errors.flatMap(e => collect(e)).filter((m: string) => Boolean(m));
      const message = messages.length > 0 ? messages.join(', ') : 'Validation failed';
      throw new BadRequestException(message);
    }

    return object;
  }

  private isBasicType(metatype: Function): boolean {
    const types = [String, Boolean, Number, Array, Object];
    return metatype ? types.some(type => metatype === type) : false;
  }
}
