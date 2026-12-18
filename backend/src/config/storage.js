import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const STORAGE_PATHS = {
  BASE: path.resolve(__dirname, '../../storage'),
  PROFILE_PHOTOS: path.resolve(__dirname, '../../storage/profile-photos'),
  RESUMES: path.resolve(__dirname, '../../storage/resumes')
};
