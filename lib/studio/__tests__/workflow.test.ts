import { describe, expect, it } from 'vitest';
import { postStatuses } from '@/lib/studio/enums';
import {
  availableIntents,
  can,
  canTransition,
  INTENT_TARGET,
  intentPath,
  transitionPath,
  workflowIntents,
  type Role,
} from '@/lib/studio/workflow';

const roles: Role[] = ['admin', 'editor', 'author'];

describe('can', () => {
  it('keeps approval and publishing away from authors', () => {
    expect(can('author', 'articles.submit')).toBe(true);
    expect(can('author', 'articles.approve')).toBe(false);
    expect(can('author', 'articles.publish')).toBe(false);
  });

  it('lets editors run the workflow but not manage settings or delete content', () => {
    expect(can('editor', 'articles.approve')).toBe(true);
    expect(can('editor', 'articles.publish')).toBe(true);
    expect(can('editor', 'settings.manage')).toBe(false);
    expect(can('editor', 'content.delete')).toBe(false);
  });
});

describe('canTransition', () => {
  it('allows only direct edges of the workflow', () => {
    expect(canTransition('draft', 'in_review')).toBe(true);
    expect(canTransition('ready', 'published')).toBe(true);
    expect(canTransition('draft', 'published')).toBe(false);
    expect(canTransition('changes_requested', 'published')).toBe(false);
    expect(canTransition('changes_requested', 'ready')).toBe(false);
    expect(canTransition('draft', 'draft')).toBe(false);
  });

  it('requires the capability of the edge', () => {
    expect(canTransition('draft', 'in_review', 'author')).toBe(true);
    expect(canTransition('in_review', 'ready', 'author')).toBe(false);
    expect(canTransition('ready', 'published', 'author')).toBe(false);
    expect(canTransition('ready', 'published', 'editor')).toBe(true);
  });
});

describe('transitionPath', () => {
  it('publishes a draft in two steps through ready', () => {
    expect(transitionPath('draft', 'published')).toEqual(['ready', 'published']);
    expect(transitionPath('in_review', 'published')).toEqual(['ready', 'published']);
  });

  it('uses a direct edge when there is one', () => {
    expect(transitionPath('ready', 'published')).toEqual(['published']);
  });

  it('stops at maxSteps, which defaults to two', () => {
    expect(transitionPath('draft', 'published', 'admin', 1)).toBeNull();
    expect(transitionPath('changes_requested', 'published')).toBeNull();
    expect(transitionPath('changes_requested', 'published', 'admin', 3)).toEqual(['draft', 'ready', 'published']);
  });

  it('returns null when already at the target', () => {
    expect(transitionPath('draft', 'draft')).toBeNull();
  });

  it('only walks edges the role may take', () => {
    expect(transitionPath('draft', 'published', 'author')).toBeNull();
    expect(transitionPath('in_review', 'draft', 'author', 10)).toBeNull();
    expect(transitionPath('draft', 'published', 'editor')).toEqual(['ready', 'published']);
  });
});

describe('intentPath', () => {
  it('publishes from draft and review through ready, and from ready or scheduled directly', () => {
    expect(intentPath('publish', 'draft')).toEqual(['ready', 'published']);
    expect(intentPath('publish', 'in_review')).toEqual(['ready', 'published']);
    expect(intentPath('publish', 'ready')).toEqual(['published']);
    expect(intentPath('publish', 'scheduled')).toEqual(['published']);
    expect(intentPath('schedule', 'draft')).toEqual(['ready', 'scheduled']);
  });

  it('does not let an article with changes requested publish directly', () => {
    expect(intentPath('publish', 'changes_requested')).toBeNull();
    expect(intentPath('schedule', 'changes_requested')).toBeNull();
    expect(intentPath('back_to_draft', 'changes_requested')).toEqual(['draft']);
  });

  it('unpublishes only from published, and unschedules only from scheduled', () => {
    expect(intentPath('unpublish', 'published')).toEqual(['draft']);
    expect(intentPath('unschedule', 'scheduled')).toEqual(['draft']);
    expect(intentPath('unschedule', 'published')).toBeNull();
    for (const status of postStatuses.filter((s) => s !== 'published')) {
      expect(intentPath('unpublish', status)).toBeNull();
    }
  });

  it('refuses intents the role is not authorised for', () => {
    expect(intentPath('approve', 'in_review', 'author')).toBeNull();
    expect(intentPath('publish', 'draft', 'author')).toBeNull();
    expect(intentPath('publish', 'ready', 'author')).toBeNull();
    expect(intentPath('submit_review', 'draft', 'author')).toEqual(['in_review']);
  });

  it('always walks individually allowed transitions that end at the intent target', () => {
    for (const role of roles) {
      for (const from of postStatuses) {
        for (const intent of workflowIntents) {
          const path = intentPath(intent, from, role);
          if (!path) continue;
          expect(path.at(-1)).toBe(INTENT_TARGET[intent]);
          [from, ...path.slice(0, -1)].forEach((step, i) => {
            expect(canTransition(step, path[i], role)).toBe(true);
          });
        }
      }
    }
  });
});

describe('availableIntents', () => {
  it('offers an admin every action that applies to the status', () => {
    expect(availableIntents('draft')).toEqual(['submit_review', 'approve', 'publish', 'schedule']);
    expect(availableIntents('in_review')).toEqual(['approve', 'request_changes', 'publish', 'schedule']);
    expect(availableIntents('changes_requested')).toEqual(['back_to_draft']);
    expect(availableIntents('ready')).toEqual(['publish', 'schedule']);
    expect(availableIntents('scheduled')).toEqual(['publish', 'unschedule']);
    expect(availableIntents('published')).toEqual(['unpublish', 'archive']);
    expect(availableIntents('archived')).toEqual(['restore']);
  });

  it('limits an author to submitting, revising and restoring', () => {
    expect(availableIntents('draft', 'author')).toEqual(['submit_review']);
    expect(availableIntents('in_review', 'author')).toEqual([]);
    expect(availableIntents('changes_requested', 'author')).toEqual(['back_to_draft']);
    expect(availableIntents('ready', 'author')).toEqual([]);
    expect(availableIntents('published', 'author')).toEqual([]);
    expect(availableIntents('archived', 'author')).toEqual(['restore']);
  });
});
