import type { Post } from '../types';
import hostinger from '@/content/writing/hostinger-deploy.json';
import mistakes from '@/content/writing/mistakes-to-strengths.json';
import orchestrating from '@/content/writing/orchestrating-intelligence.json';
import { designingRbac } from '@/content/writing/designing-rbac';
import { groundingLlms } from '@/content/writing/grounding-llms';
import { pragmaticCicd } from '@/content/writing/pragmatic-cicd';

const jsonPosts = [hostinger, mistakes, orchestrating].map((p) => p as Post);

export const posts: Post[] = [
  ...jsonPosts,
  designingRbac,
  groundingLlms,
  pragmaticCicd,
].sort((a, b) => new Date(b.isoDate).getTime() - new Date(a.isoDate).getTime());

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}
