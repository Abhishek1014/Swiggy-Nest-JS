/**
 * ============================================================================
 * STORAGE MODULE — file uploads abstraction
 * ============================================================================
 * Controllers/services should depend on StorageService (abstract),
 * not on AWS SDK directly. Swap LocalStorageService for S3 later
 * without changing feature code.
 * ============================================================================
 */
import { Module } from '@nestjs/common';
import { LocalStorageService, StorageService } from './storage.service';

@Module({
  providers: [
    {
      provide: StorageService,
      useClass: LocalStorageService,
    },
  ],
  exports: [StorageService],
})
export class StorageModule {}
