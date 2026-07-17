/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { plainToInstance } from 'class-transformer';
import {
  IsNumber,
  IsString,
  IsNotEmpty,
  IsOptional,
  validateSync,
} from 'class-validator';

class EnvironmentVariables {
  @IsString()
  @IsNotEmpty()
  DATABASE_URL: string;

  @IsString()
  @IsNotEmpty()
  JWT_SECRET: string;

  @IsString()
  @IsNotEmpty()
  JWT_EXPIRES_IN: string;

  @IsString()
  @IsNotEmpty()
  SERVER_TYPE: string;

  @IsNumber()
  PORT: number;

  @IsNumber()
  @IsOptional()
  PORT_APP?: number;

  @IsNumber()
  @IsOptional()
  PORT_ADMIN?: number;

  @IsString()
  @IsOptional()
  NODE_ENV?: string;

  @IsString()
  @IsOptional()
  CORS_ORIGIN?: string;

  @IsString()
  @IsOptional()
  AWS_BUCKET?: string;

  @IsString()
  @IsOptional()
  AWS_CDN?: string;

  @IsString()
  @IsOptional()
  AWS_ACCESS_KEY_ID?: string;

  @IsString()
  @IsOptional()
  AWS_SECRET_ACCESS_KEY?: string;

  @IsString()
  @IsOptional()
  AWS_REGION?: string;
}

function parsePort(value: unknown, fallback: number): number {
  if (typeof value === 'number' && !Number.isNaN(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = parseInt(value, 10);
    return Number.isNaN(parsed) ? fallback : parsed;
  }
  return fallback;
}

export function validate(config: Record<string, any>) {
  const serverType = config.SERVER_TYPE || 'app';
  const portApp = parsePort(config.PORT_APP, 3000);
  const portAdmin = parsePort(config.PORT_ADMIN, 3001);
  const defaultPort = serverType === 'admin' ? portAdmin : portApp;
  const port = parsePort(config.PORT, defaultPort);

  const validatedConfig = plainToInstance(
    EnvironmentVariables,
    {
      ...config,
      SERVER_TYPE: serverType,
      PORT: port,
      PORT_APP: portApp,
      PORT_ADMIN: portAdmin,
    },
    { enableImplicitConversion: true },
  );
  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(`Environment validation failed: ${errors.toString()}`);
  }
  return validatedConfig;
}
