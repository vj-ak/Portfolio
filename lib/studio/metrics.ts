import { countCodeBlocks, htmlToText, readHeadings, readImages } from './html';

export const DEFAULT_WORDS_PER_MINUTE = 225;

export type ContentMetrics = {
  words: number;
  characters: number;
  headings: number;
  images: number;
  codeBlocks: number;
  /** Whole minutes, never below one. */
  readingTime: number;
};

export function countWords(text: string): number {
  if (!text) return 0;
  return text.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

export function readingMinutes(words: number, wordsPerMinute = DEFAULT_WORDS_PER_MINUTE): number {
  const wpm = Number.isFinite(wordsPerMinute) && wordsPerMinute > 0 ? wordsPerMinute : DEFAULT_WORDS_PER_MINUTE;
  return Math.max(1, Math.ceil(words / wpm));
}

/** Counts from the article's visible content (SRS 8.7). */
export function computeMetrics(html: string, wordsPerMinute = DEFAULT_WORDS_PER_MINUTE): ContentMetrics {
  const text = htmlToText(html);
  const words = countWords(text);
  return {
    words,
    characters: text.length,
    headings: readHeadings(html).length,
    images: readImages(html).length,
    codeBlocks: countCodeBlocks(html),
    readingTime: readingMinutes(words, wordsPerMinute),
  };
}
