import { Injectable } from '@common/decorators';
import { PipeTransform } from './pipe.interface';
import { BadRequestException } from '@common/exceptions';
import { type Express } from 'express';

export interface FileValidationOptions {
  maxSize?: number; // in bytes
  allowedMimeTypes?: string[];
  allowedExtensions?: string[];
  required?: boolean;
}

@Injectable()
export class FileValidationPipe implements PipeTransform {
  constructor(private readonly options: FileValidationOptions = {}) {}

  transform(
    file: Express.Multer.File | undefined,
    metadata?: { metatype?: new (...args: any[]) => any }
  ): Express.Multer.File {
    console.log('🚀 ~ FileValidationPipe ~ transform ~ metadata:', metadata);
    if (this.options.required && !file) {
      throw new BadRequestException('File is required');
    }

    if (!file) {
      return file as any;
    }

    // Validate file size
    if (this.options.maxSize && file.size > this.options.maxSize) {
      throw new BadRequestException(
        `File size exceeds maximum allowed size of ${this.options.maxSize} bytes`
      );
    }

    // Validate MIME type
    if (this.options.allowedMimeTypes && !this.options.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `File type ${file.mimetype} is not allowed. Allowed types: ${this.options.allowedMimeTypes.join(', ')}`
      );
    }

    // Validate file extension
    if (this.options.allowedExtensions) {
      const extension = file.originalname.split('.').pop()?.toLowerCase();
      if (!extension || !this.options.allowedExtensions.includes(extension)) {
        throw new BadRequestException(
          `File extension .${extension} is not allowed. Allowed extensions: ${this.options.allowedExtensions.join(', ')}`
        );
      }
    }

    return file;
  }
}
