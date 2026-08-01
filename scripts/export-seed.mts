import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import hostinger from '../content/writing/hostinger-deploy.json';
import mistakes from '../content/writing/mistakes-to-strengths.json';
import orchestrating from '../content/writing/orchestrating-intelligence.json';
import { designingRbac } from '../content/writing/designing-rbac';
import { groundingLlms } from '../content/writing/grounding-llms';
import { pragmaticCicd } from '../content/writing/pragmatic-cicd';

const seed = [hostinger, mistakes, orchestrating, designingRbac, groundingLlms, pragmaticCicd];

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
mkdirSync(dir, { recursive: true });
const file = path.join(dir, 'seed.json');
writeFileSync(file, JSON.stringify(seed, null, 2));
console.log(`[seed] wrote ${seed.length} posts to ${file}`);
