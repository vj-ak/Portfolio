import path from 'node:path';

export const MEDIA_DIR =
  process.env.MEDIA_DIR || path.join(process.cwd(), 'data', 'media');
