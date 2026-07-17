/**
 * @SkipTransform() — do NOT wrap this response in { statusCode, message, data }.
 * Use for health checks, file downloads, or third-party webhook replies.
 */
import { SetMetadata } from '@nestjs/common';

export const SKIP_TRANSFORM_KEY = 'skipTransform';
export const SkipTransform = () => SetMetadata(SKIP_TRANSFORM_KEY, true);
