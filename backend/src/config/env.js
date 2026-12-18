import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Explicitly load backend/.env regardless of execution working directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const ENV = {
  PORT: parseInt(process.env.PORT || '5000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campus_placement_portal_final',
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN || 'http://localhost:5174',
  ADDITIONAL_ALLOWED_ORIGINS: (process.env.ADDITIONAL_ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5174,http://127.0.0.1:5173')
    .split(',')
    .map(o => o.trim()),
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || 'mitaoe_crpc_placement_portal_jwt_access_secret_key_2026_secured',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'mitaoe_crpc_placement_portal_jwt_refresh_secret_key_2026_secured',
  ACCESS_TOKEN_TTL: process.env.ACCESS_TOKEN_TTL || '15m',
  REFRESH_TOKEN_DAYS: parseInt(process.env.REFRESH_TOKEN_DAYS || '7', 10),
  DEMO_OTP_ENABLED: process.env.DEMO_OTP_ENABLED !== 'false',
  DEMO_OTP_EXPIRY_MINUTES: parseInt(process.env.DEMO_OTP_EXPIRY_MINUTES || '5', 10),
  DEMO_OTP_MAX_ATTEMPTS: parseInt(process.env.DEMO_OTP_MAX_ATTEMPTS || '5', 10),
  STORAGE_DRIVER: process.env.STORAGE_DRIVER || 'local',
  UPLOAD_MAX_SIZE_MB: parseInt(process.env.UPLOAD_MAX_SIZE_MB || '5', 10)
};

export const ALLOWED_ORIGINS = [
  ENV.CLIENT_ORIGIN,
  ...ENV.ADDITIONAL_ALLOWED_ORIGINS
];
