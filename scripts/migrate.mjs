import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';

const dbPath = process.env.DB_PATH || path.join(process.cwd(), 'data', 'cms.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const sqlite = new Database(dbPath);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

const db = drizzle(sqlite);
migrate(db, { migrationsFolder: path.join(process.cwd(), 'drizzle') });
console.log('[db] migrations applied');

const { n } = sqlite.prepare('SELECT COUNT(*) AS n FROM posts').get();
if (n === 0) {
  const seedFile = path.join(process.cwd(), 'data', 'seed.json');
  if (fs.existsSync(seedFile)) {
    const seed = JSON.parse(fs.readFileSync(seedFile, 'utf8'));
    const stmt = sqlite.prepare(
      `INSERT INTO posts (slug, title, excerpt, content, image, tags, status, published_at, created_at, updated_at)
       VALUES (@slug, @title, @excerpt, @content, @image, @tags, 'published', @ts, @ts, @ts)`,
    );
    const insertAll = sqlite.transaction((items) => {
      for (const p of items) {
        const ts = p.isoDate ? Date.parse(p.isoDate) : Date.now();
        stmt.run({
          slug: p.slug,
          title: p.title,
          excerpt: p.excerpt ?? '',
          content: p.content ?? '',
          image: p.image ?? '',
          tags: JSON.stringify(Array.isArray(p.tags) ? p.tags : []),
          ts,
        });
      }
    });
    insertAll(seed);
    console.log(`[db] seeded ${seed.length} posts`);
  } else {
    console.log('[db] no seed.json found; starting empty');
  }
}

sqlite.close();
