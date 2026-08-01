'use server';

import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/auth/session';
import { slugify } from '@/lib/utils';
import {
  createProject,
  deleteProject,
  moveProject,
  projectSlugExists,
  updateProject,
  type ProjectInput,
} from '@/lib/repositories/projects';
import type { ArchitectureDiagram, ArchitectureNode } from '@/lib/types';

export type ProjectActionState = { error?: string; ok?: boolean } | null;

function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? '').trim();
}
function nn(fd: FormData, key: string): string | null {
  const s = str(fd, key);
  return s || null;
}
function strList(fd: FormData, key: string): string[] {
  try {
    const v = JSON.parse(String(fd.get(key) ?? '[]'));
    return Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean) : [];
  } catch {
    return [];
  }
}
function objList(fd: FormData, key: string): Record<string, string>[] {
  try {
    const v = JSON.parse(String(fd.get(key) ?? '[]'));
    return Array.isArray(v) ? (v as Record<string, string>[]) : [];
  } catch {
    return [];
  }
}

const KINDS = ['client', 'service', 'ai', 'data'] as const;
function toKind(k: unknown): ArchitectureNode['kind'] {
  const s = String(k);
  return (KINDS as readonly string[]).includes(s) ? (s as ArchitectureNode['kind']) : 'service';
}

function parse(fd: FormData): ProjectInput {
  const pipeline: ArchitectureNode[] = objList(fd, 'pipeline')
    .map((n) => ({
      label: String(n.label ?? '').trim(),
      sub: n.sub ? String(n.sub).trim() : undefined,
      kind: toKind(n.kind),
    }))
    .filter((n) => n.label);
  const stores = objList(fd, 'stores')
    .map((s) => ({ label: String(s.label ?? '').trim(), sub: s.sub ? String(s.sub).trim() : undefined }))
    .filter((s) => s.label);
  const architectureDiagram: ArchitectureDiagram | null =
    pipeline.length || stores.length ? { pipeline, stores: stores.length ? stores : undefined } : null;

  const github = str(fd, 'linksGithub');
  const live = str(fd, 'linksLive');

  return {
    slug: slugify(str(fd, 'slug') || str(fd, 'title')),
    title: str(fd, 'title').slice(0, 160),
    year: str(fd, 'year').slice(0, 20),
    role: str(fd, 'role').slice(0, 80),
    category: str(fd, 'category').slice(0, 80),
    summary: str(fd, 'summary').slice(0, 400),
    tech: strList(fd, 'tech'),
    featured: fd.get('featured') === 'on',
    image: str(fd, 'image').slice(0, 500),
    imageAlt: str(fd, 'imageAlt').slice(0, 200),
    links: { github: github || undefined, live: live || undefined },
    problem: nn(fd, 'problem'),
    challenge: nn(fd, 'challenge'),
    approach: strList(fd, 'approach'),
    architectureSummary: nn(fd, 'architectureSummary'),
    architectureDiagram,
    impact: objList(fd, 'impact')
      .map((m) => ({ value: String(m.value ?? '').trim(), label: String(m.label ?? '').trim() }))
      .filter((m) => m.value || m.label),
    timeline: objList(fd, 'timeline')
      .map((t) => ({ phase: String(t.phase ?? '').trim(), detail: String(t.detail ?? '').trim() }))
      .filter((t) => t.phase || t.detail),
    lessons: strList(fd, 'lessons'),
    screens: objList(fd, 'screens')
      .map((s) => ({
        src: String(s.src ?? '').trim(),
        alt: String(s.alt ?? '').trim(),
        caption: String(s.caption ?? '').trim(),
      }))
      .filter((s) => s.src),
  };
}

function revalidate(slug?: string) {
  revalidatePath('/admin/projects');
  revalidatePath('/');
  revalidatePath('/sitemap.xml');
  if (slug) revalidatePath(`/work/${slug}`);
}

export async function createProjectAction(
  _prev: ProjectActionState,
  fd: FormData,
): Promise<ProjectActionState> {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized.' };
  const input = parse(fd);
  if (!input.title || !input.slug) return { error: 'Title and slug are required.' };
  if (await projectSlugExists(input.slug)) return { error: 'That slug is already in use.' };
  const row = await createProject(input);
  revalidate(row.slug);
  return { ok: true };
}

export async function updateProjectAction(
  id: number,
  _prev: ProjectActionState,
  fd: FormData,
): Promise<ProjectActionState> {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized.' };
  const input = parse(fd);
  if (!input.title || !input.slug) return { error: 'Title and slug are required.' };
  if (await projectSlugExists(input.slug, id)) return { error: 'That slug is already in use.' };
  await updateProject(id, input);
  revalidate(input.slug);
  return { ok: true };
}

export async function deleteProjectAction(id: number): Promise<void> {
  const session = await getSession();
  if (!session) return;
  await deleteProject(id);
  revalidate();
}

export async function moveProjectAction(id: number, dir: -1 | 1): Promise<void> {
  const session = await getSession();
  if (!session) return;
  await moveProject(id, dir);
  revalidate();
}
