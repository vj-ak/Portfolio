import 'server-only';
import { verify } from '@node-rs/argon2';

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  if (!hash) return false;
  try {
    return await verify(hash, password);
  } catch {
    return false;
  }
}
