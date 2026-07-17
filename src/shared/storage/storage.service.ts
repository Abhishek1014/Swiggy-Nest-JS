import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Storage abstraction — implement S3 / local disk behind this interface.
 * Keep controllers free of AWS SDK details.
 */
export abstract class StorageService {
  abstract upload(
    key: string,
    body: Buffer,
    contentType: string,
  ): Promise<{ key: string; url: string }>;

  abstract delete(key: string): Promise<void>;

  abstract getPublicUrl(key: string): string;
}

@Injectable()
export class LocalStorageService extends StorageService {
  constructor(private readonly configService: ConfigService) {
    super();
  }

  upload(
    key: string,
    body: Buffer,
    contentType: string,
  ): Promise<{ key: string; url: string }> {
    void body;
    void contentType;
    // TODO: write to disk or swap for S3 implementation
    return Promise.resolve({ key, url: this.getPublicUrl(key) });
  }

  delete(key: string): Promise<void> {
    void key;
    // TODO
    return Promise.resolve();
  }

  getPublicUrl(key: string): string {
    const cdn = this.configService.get<string>('AWS_CDN') || '';
    return cdn ? `${cdn.replace(/\/$/, '')}/${key}` : `/uploads/${key}`;
  }
}
