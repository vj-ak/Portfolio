// Plain-language wording for activity-log actions, shared by the Desk and the Activity page.
const PAST_TENSE: Record<string, string> = {
  created: 'Created',
  saved: 'Saved',
  updated: 'Updated the live article',
  deleted: 'Deleted',
  duplicated: 'Duplicated',
  revision_restored: 'Restored a revision',
  categorised: 'Changed categories on',
  submit_review: 'Submitted for review',
  approve: 'Approved',
  request_changes: 'Requested changes on',
  back_to_draft: 'Returned to draft',
  publish: 'Published',
  published: 'Published',
  schedule: 'Scheduled',
  unschedule: 'Unscheduled',
  unpublish: 'Unpublished',
  archive: 'Archived',
  restore: 'Restored to draft',
  uploaded: 'Uploaded',
  replaced: 'Replaced',
  renamed: 'Renamed',
  reordered: 'Reordered',
  part_added: 'Added a part to',
  part_removed: 'Removed a part from',
  login: 'Signed in',
  logout: 'Signed out',
};

export function describeActivityAction(action: string): string {
  if (PAST_TENSE[action]) return PAST_TENSE[action];
  const words = action.replace(/[_.]+/g, ' ').trim();
  return words ? words[0].toUpperCase() + words.slice(1) : 'Changed';
}

export function activityHref(entityType: string, entityId: number | null): string | null {
  if (entityId === null) return null;
  if (entityType === 'article') return `/admin/articles/${entityId}`;
  if (entityType === 'series') return `/admin/series/${entityId}`;
  return null;
}
