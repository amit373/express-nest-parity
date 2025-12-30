import { Injectable } from '@common/decorators';
import { ExecutionContext } from '@common/execution-context';
import { Interceptor, CallHandler } from './interceptor.interface';
import { Request, Response, type Express } from 'express';
import multer from 'multer';

export interface FileUploadOptions {
  fieldName?: string;
  maxCount?: number;
  dest?: string;
  limits?: {
    fileSize?: number;
    files?: number;
  };
  fileFilter?: (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => void;
  storage?: multer.StorageEngine;
}

@Injectable()
export class FileInterceptor implements Interceptor {
  private readonly upload: multer.Multer;
  private readonly fieldName: string;
  private readonly maxCount: number;

  constructor(fieldName: string = 'file', options?: FileUploadOptions) {
    this.fieldName = fieldName;
    this.maxCount = options?.maxCount || 1;

    const multerOptions: multer.Options = {
      storage:
        options?.storage ||
        multer.diskStorage({
          destination: options?.dest || './uploads',
          filename: (req, file, cb) => {
            const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
            cb(null, `${file.fieldname}-${uniqueSuffix}-${file.originalname}`);
          },
        }),
      limits: {
        fileSize: options?.limits?.fileSize || 5 * 1024 * 1024, // 5MB default
        files: options?.limits?.files || this.maxCount,
      },
      fileFilter: options?.fileFilter,
    };

    this.upload = multer(multerOptions);
  }

  async intercept(context: ExecutionContext, next: CallHandler): Promise<any> {
    const request = context.switchToHttp().getRequest() as Request;
    const response = context.switchToHttp().getResponse() as Response;

    return new Promise((resolve, reject) => {
      const uploadMiddleware =
        this.maxCount === 1
          ? this.upload.single(this.fieldName)
          : this.upload.array(this.fieldName, this.maxCount);

      uploadMiddleware(request, response, (err: any) => {
        if (err) {
          reject(err);
          return;
        }
        next.handle().then(resolve).catch(reject);
      });
    });
  }
}

@Injectable()
export class FilesInterceptor extends FileInterceptor {
  constructor(fieldName: string = 'files', maxCount: number = 10, options?: FileUploadOptions) {
    super(fieldName, { ...options, maxCount });
  }
}
