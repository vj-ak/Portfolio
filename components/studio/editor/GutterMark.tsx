'use client';

import { cn } from '@/lib/utils';
import { markLabel, type PassageProof } from './proof-decorations';

/** A proof mark in the manuscript's gutter: named by its findings, it opens them in the margin. */
export function GutterMark({
  proof,
  onSelect,
  className,
}: {
  proof: PassageProof;
  onSelect: (checkId: string) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      contentEditable={false}
      aria-label={markLabel(proof)}
      title={proof.checks.map((c) => c.message).join('\n')}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => onSelect(proof.checks[0].id)}
      className={cn('proof-gutter', `proof-gutter--${proof.severity}`, className)}
    />
  );
}
