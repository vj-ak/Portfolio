import 'server-only';
import { recordActivity } from '@/lib/repositories/activity';
import { publishDueScheduledPosts } from '@/lib/repositories/posts';

let started = false;

// A durable, server-side scheduler (SRS 11.3.10): scheduled articles live in the database, and
// this loop publishes any that are due on boot and then every minute.
export function startScheduler(): void {
  if (started) return;
  started = true;

  const tick = () => {
    try {
      const published = publishDueScheduledPosts();
      for (const row of published) {
        recordActivity({
          actor: 'scheduler',
          action: 'published',
          entityType: 'article',
          entityId: row.id,
          entityLabel: row.title,
          detail: 'Published on schedule',
        });
      }
      if (published.length > 0) console.log(`[scheduler] published ${published.length} scheduled article(s)`);
    } catch (e) {
      console.error('[scheduler] error', e);
    }
  };

  tick();
  const timer = setInterval(tick, 60_000);
  timer.unref?.();
}
