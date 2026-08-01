import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { hash, Algorithm } from '@node-rs/argon2';

const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  console.log('.env already exists — not overwriting. Delete it first to regenerate.');
  process.exit(0);
}

const password = process.argv[2] || 'Admin@12345';
const email = process.env.SEED_ADMIN_EMAIL || 'VijayAkash248@gmail.com';
const username = process.env.SEED_ADMIN_USERNAME || 'admin';

const jwt = crypto.randomBytes(48).toString('base64url');
const session = crypto.randomBytes(48).toString('base64url');
const passwordHash = await hash(password, {
  algorithm: Algorithm.Argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
});

// Escape $ so Next.js .env variable expansion does not mangle the hash.
const escapedHash = passwordHash.replace(/\$/g, '\\$');

const content = `# ==========================================================================
# Single-administrator credentials
# ==========================================================================
ADMIN_EMAIL=${email}
ADMIN_USERNAME=${username}
ADMIN_PASSWORD_HASH=${escapedHash}

# ==========================================================================
# Secrets (auto-generated)
# ==========================================================================
JWT_SECRET=${jwt}
SESSION_SECRET=${session}

# ==========================================================================
# Storage
# ==========================================================================
DB_PATH=./data/cms.db
MEDIA_DIR=./data/media

# ==========================================================================
# Cookies (set to true in production over HTTPS)
# ==========================================================================
COOKIE_SECURE=false
`;

fs.writeFileSync(envPath, content, { mode: 0o600 });
console.log('Created .env');
console.log(`  Sign in at /admin/login  ->  ${username}  /  ${password}`);
console.log('  Change the password before deploying:  npm run gen:password');
