import { getImageProps } from 'next/image';
import type { WorkItem } from '@/lib/types';

// Stock photos for the hero's 3D cards, one per featured project. All CC0 (free to use, no credit needed):
//   foody-shopy                      Ali Inay, stocksnap.io/photo/breakfast-food-OC8WX0E0X3
//   ai-wiki-assistant                Gabriel Ghnassia, stocksnap.io/photo/library-books-D8RFKPCP0G
//   notification-middleware          freestocks.org, commons.wikimedia.org/wiki/File:Shopping_freak_(Unsplash).jpg
//   event-ingestion-pipeline         Cameron Kirby, commons.wikimedia.org/wiki/File:Car_trails_on_dual_highway_(Unsplash).jpg
//   enterprise-management-dashboard  Carlos Muza, commons.wikimedia.org/wiki/File:Statistics_on_a_laptop_(Unsplash).jpg
const PHOTOS = new Set([
  'foody-shopy',
  'ai-wiki-assistant',
  'notification-middleware',
  'event-ingestion-pipeline',
  'enterprise-management-dashboard',
]);

/** The picture for a project's card: its stock photo, or its own cover for a project added later. */
export function workCard({ slug, image }: WorkItem): string {
  if (PHOTOS.has(slug)) return `/images/work-cards/${slug}.webp`;
  return image ? getImageProps({ src: image, alt: '', width: 640, height: 400 }).props.src : '';
}
