import 'server-only';
import { and, count, desc, eq, type SQL } from 'drizzle-orm';
import { db } from '@/lib/db';
import { activityLog, type ActivityRow } from '@/lib/db/schema';

export type ActivityInput = {
  actor: string;
  action: string;
  entityType: 'article' | 'series' | 'category' | 'tag' | 'media' | 'settings' | 'session';
  entityId?: number | null;
  entityLabel?: string;
  detail?: string;
};

/** Appends one administrative or publishing event (SRS 18.15). Never throws into the caller. */
export function recordActivity(input: ActivityInput): void {
  try {
    db.insert(activityLog)
      .values({
        actor: input.actor,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        entityLabel: (input.entityLabel ?? '').slice(0, 300),
        detail: (input.detail ?? '').slice(0, 1000),
      })
      .run();
  } catch (error) {
    console.error('[activity] could not record event', input.action, error);
  }
}

export async function recentActivity(limit = 8): Promise<ActivityRow[]> {
  return db.select().from(activityLog).orderBy(desc(activityLog.createdAt), desc(activityLog.id)).limit(limit).all();
}

export async function listActivity(options: {
  entityType?: string;
  entityId?: number;
  page?: number;
  pageSize?: number;
}): Promise<{ rows: ActivityRow[]; total: number }> {
  const conditions: SQL[] = [];
  if (options.entityType) conditions.push(eq(activityLog.entityType, options.entityType));
  if (options.entityId) conditions.push(eq(activityLog.entityId, options.entityId));
  const where = conditions.length ? and(...conditions) : undefined;
  const pageSize = options.pageSize ?? 50;
  const page = Math.max(1, options.page ?? 1);
  const rows = db
    .select()
    .from(activityLog)
    .where(where)
    .orderBy(desc(activityLog.createdAt), desc(activityLog.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize)
    .all();
  const total = db.select({ n: count() }).from(activityLog).where(where).get()?.n ?? 0;
  return { rows, total };
}
