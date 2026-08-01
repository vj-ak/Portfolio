import { randomBytes } from 'node:crypto';

const generate = () => randomBytes(48).toString('base64url');

console.log('Add these to your .env file:\n');
console.log(`JWT_SECRET=${generate()}`);
console.log(`SESSION_SECRET=${generate()}`);
