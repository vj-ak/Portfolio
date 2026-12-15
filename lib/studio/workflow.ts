import type { PostStatus } from './enums';

export const STATUS_LABELS: Record<PostStatus, string> = {
  draft: 'Draft',
  in_review: 'In review',
  changes_requested: 'Changes requested',
  ready: 'Ready',
  scheduled: 'Scheduled',
  published: 'Published',
  archived: 'Archived',
};

/** Statuses whose edits wait in the autosave buffer until the owner applies them. */
export const PUBLIC_BOUND_STATUSES: readonly PostStatus[] = ['published', 'scheduled'];

export function isPublicBound(status: PostStatus): boolean {
  return PUBLIC_BOUND_STATUSES.includes(status);
}

// Roles and capabilities (SRS 5). The deployment runs a single admin; the map lets Editor and
// Author accounts be added without touching the workflow rules.
export type Role = 'admin' | 'editor' | 'author';

export type Capability =
  | 'articles.view'
  | 'articles.create'
  | 'articles.edit'
  | 'articles.submit'
  | 'articles.approve'
  | 'articles.publish'
  | 'taxonomy.manage'
  | 'media.manage'
  | 'settings.manage'
  | 'content.delete';

const ROLE_CAPABILITIES: Record<Role, readonly Capability[]> = {
  admin: [
    'articles.view',
    'articles.create',
    'articles.edit',
    'articles.submit',
    'articles.approve',
    'articles.publish',
    'taxonomy.manage',
    'media.manage',
    'settings.manage',
    'content.delete',
  ],
  editor: [
    'articles.view',
    'articles.create',
    'articles.edit',
    'articles.submit',
    'articles.approve',
    'articles.publish',
    'taxonomy.manage',
    'media.manage',
  ],
  author: ['articles.view', 'articles.create', 'articles.edit', 'articles.submit', 'media.manage'],
};

export function can(role: Role, capability: Capability): boolean {
  return ROLE_CAPABILITIES[role].includes(capability);
}

// Allowed transitions (SRS 11.2) and the capability each one needs.
const EDGES: Record<PostStatus, Partial<Record<PostStatus, Capability>>> = {
  draft: { in_review: 'articles.submit', ready: 'articles.approve' },
  in_review: { changes_requested: 'articles.approve', ready: 'articles.approve' },
  changes_requested: { draft: 'articles.edit' },
  ready: { scheduled: 'articles.publish', published: 'articles.publish' },
  scheduled: { published: 'articles.publish', draft: 'articles.publish' },
  published: { draft: 'articles.publish', archived: 'articles.publish' },
  archived: { draft: 'articles.edit' },
};

export function canTransition(from: PostStatus, to: PostStatus, role: Role = 'admin'): boolean {
  const capability = EDGES[from][to];
  return capability !== undefined && can(role, capability);
}

/**
 * The shortest chain of allowed transitions from one status to another, at most `maxSteps` long,
 * or null. A composite action such as "Publish" on a draft walks draft → ready → published, so
 * every step is still a valid, individually authorised transition.
 */
export function transitionPath(
  from: PostStatus,
  to: PostStatus,
  role: Role = 'admin',
  maxSteps = 2,
): PostStatus[] | null {
  if (from === to) return null;
  const queue: PostStatus[][] = [[from]];
  const seen = new Set<PostStatus>([from]);
  while (queue.length > 0) {
    const path = queue.shift()!;
    if (path.length - 1 >= maxSteps) continue;
    const last = path[path.length - 1];
    for (const next of Object.keys(EDGES[last]) as PostStatus[]) {
      if (seen.has(next) || !canTransition(last, next, role)) continue;
      const extended = [...path, next];
      if (next === to) return extended.slice(1);
      seen.add(next);
      queue.push(extended);
    }
  }
  return null;
}

export const workflowIntents = [
  'submit_review',
  'approve',
  'request_changes',
  'back_to_draft',
  'publish',
  'schedule',
  'unschedule',
  'unpublish',
  'archive',
  'restore',
] as const;
export type WorkflowIntent = (typeof workflowIntents)[number];

export const INTENT_TARGET: Record<WorkflowIntent, PostStatus> = {
  submit_review: 'in_review',
  approve: 'ready',
  request_changes: 'changes_requested',
  back_to_draft: 'draft',
  publish: 'published',
  schedule: 'scheduled',
  unschedule: 'draft',
  unpublish: 'draft',
  archive: 'archived',
  restore: 'draft',
};

export const INTENT_LABELS: Record<WorkflowIntent, string> = {
  submit_review: 'Submit for review',
  approve: 'Approve',
  request_changes: 'Request changes',
  back_to_draft: 'Back to draft',
  publish: 'Publish',
  schedule: 'Schedule',
  unschedule: 'Unschedule',
  unpublish: 'Unpublish',
  archive: 'Archive',
  restore: 'Restore to draft',
};

// Each intent applies only from these statuses, so one target status never maps to two
// meanings (unpublishing and unscheduling both return an article to draft).
const INTENT_FROM: Record<WorkflowIntent, readonly PostStatus[]> = {
  submit_review: ['draft'],
  approve: ['in_review', 'draft'],
  request_changes: ['in_review'],
  back_to_draft: ['changes_requested'],
  publish: ['draft', 'in_review', 'ready', 'scheduled'],
  schedule: ['draft', 'in_review', 'ready'],
  unschedule: ['scheduled'],
  unpublish: ['published'],
  archive: ['published'],
  restore: ['archived'],
};

/** The transition chain an intent performs from `from`, or null when it does not apply. */
export function intentPath(intent: WorkflowIntent, from: PostStatus, role: Role = 'admin'): PostStatus[] | null {
  if (!INTENT_FROM[intent].includes(from)) return null;
  return transitionPath(from, INTENT_TARGET[intent], role);
}

export function availableIntents(status: PostStatus, role: Role = 'admin'): WorkflowIntent[] {
  return workflowIntents.filter((intent) => intentPath(intent, status, role) !== null);
}

/** Intents that run the publishing checks and refuse on any blocking error. */
export const GATED_INTENTS: readonly WorkflowIntent[] = ['approve', 'publish', 'schedule'];
