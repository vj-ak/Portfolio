import 'server-only';
import { publishDueScheduledPosts } from '@/lib/repositories/posts';

let started = false;

// Publishes any due scheduled posts on boot, then every minute.
export function startScheduler(): void {
  if (started) return;
  started = true;

  const tick = async () => {
    try {
      const n = await publishDueScheduledPosts();
      if (n > 0) console.log(`[scheduler] published ${n} scheduled post(s)`);
    } catch (e) {
      console.error('[scheduler] error', e);
    }
  };

  void tick();
  const timer = setInterval(tick, 60_000);
  timer.unref?.();
}
