import { hash, Algorithm } from '@node-rs/argon2';
import readline from 'node:readline';

function ask(query, mask = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true,
    });
    if (mask) {
      rl._writeToOutput = (str) => {
        if (str.includes(query) || str.trim().length === 0) rl.output.write(str);
        else rl.output.write('*');
      };
    }
    rl.question(query, (answer) => {
      rl.output.write('\n');
      rl.close();
      resolve(answer.trim());
    });
  });
}

const password = process.argv[2] || (await ask('New admin password: ', true));

if (!password || password.length < 10) {
  console.error('Password must be at least 10 characters.');
  process.exit(1);
}

const digest = await hash(password, {
  algorithm: Algorithm.Argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
});

// Escape $ so Next.js .env variable expansion does not mangle the hash.
const escaped = digest.replace(/\$/g, '\\$');
console.log('\nAdd this to your .env file:\n');
console.log(`ADMIN_PASSWORD_HASH=${escaped}`);
