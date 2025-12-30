import { Injectable } from '@common/decorators';
import { LoggerService } from '@common/logger';
import * as fs from 'fs';
import * as path from 'path';

export interface FileStorageOptions {
  destination?: string;
  baseUrl?: string;
}

@Injectable()
export class FileStorageService {
  private logger = new LoggerService('FileStorageService');
  private defaultDestination = './uploads';
  private defaultBaseUrl = '/uploads';

  constructor(private options: FileStorageOptions = {}) {
    this.ensureDirectoryExists(this.getDestination());
  }

  private getDestination(): string {
    return this.options.destination || this.defaultDestination;
  }

  private ensureDirectoryExists(dirPath: string): void {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
      this.logger.log(`Created directory: ${dirPath}`);
    }
  }

  getFileUrl(filename: string): string {
    const baseUrl = this.options.baseUrl || this.defaultBaseUrl;
    return `${baseUrl}/${filename}`;
  }

  deleteFile(filename: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const filePath = path.join(this.getDestination(), filename);
      fs.unlink(filePath, err => {
        if (err) {
          this.logger.error(`Failed to delete file: ${filePath}`, err?.message || err?.toString());
          reject(err);
        } else {
          this.logger.log(`Deleted file: ${filePath}`);
          resolve();
        }
      });
    });
  }

  fileExists(filename: string): boolean {
    const filePath = path.join(this.getDestination(), filename);
    return fs.existsSync(filePath);
  }
}
