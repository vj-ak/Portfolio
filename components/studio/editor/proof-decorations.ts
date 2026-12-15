import { Extension, type Editor } from '@tiptap/core';
import type { Node as PMNode } from '@tiptap/pm/model';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import type { Check, CheckSeverity } from '@/lib/studio/checks';

type PassageKind = 'heading' | 'image' | 'link';

/** Every check that concerns one passage; the mark shows the gravest. */
export type PassageProof = { severity: CheckSeverity; checks: Check[] };

export type ProofTargets = Record<PassageKind, ReadonlyMap<number, PassageProof>>;

export const NO_PROOFS: ProofTargets = { heading: new Map(), image: new Map(), link: new Map() };

/** Passage-level checks keyed by the heading, image or link they concern; errors outrank advice. */
export function proofTargets(checks: readonly Check[]): ProofTargets {
  const out = { heading: new Map(), image: new Map(), link: new Map() } as Record<PassageKind, Map<number, PassageProof>>;
  for (const check of checks) {
    if (check.target.kind === 'field') continue;
    const map = out[check.target.kind];
    const entry = map.get(check.target.index) ?? { severity: check.severity, checks: [] };
    entry.checks.push(check);
    if (check.severity === 'error') entry.severity = 'error';
    map.set(check.target.index, entry);
  }
  for (const map of Object.values(out)) {
    for (const entry of map.values()) entry.checks.sort((a, b) => (a.severity === b.severity ? 0 : a.severity === 'error' ? -1 : 1));
  }
  return out;
}

/** What a gutter mark announces: its weight, its findings, and where choosing it leads. */
export function markLabel(proof: PassageProof): string {
  const kind = proof.severity === 'error' ? 'Blocking' : 'Suggestion';
  return `${kind}: ${proof.checks.map((c) => c.message).join(' ')} Show it in the margin.`;
}

type Passage = { kind: PassageKind; index: number; from: number; to: number };

/**
 * Headings, images and links in document order, numbered the way the HTML checks count them:
 * adjacent text that shares one link serialises as a single anchor, so it counts once.
 */
export function readPassages(doc: PMNode): Passage[] {
  const out: Passage[] = [];
  const count: Record<PassageKind, number> = { heading: 0, image: 0, link: 0 };
  let open: Passage | null = null;
  let openHref: unknown = null;

  doc.descendants((node, pos) => {
    const link = node.isText ? node.marks.find((m) => m.type.name === 'link') : undefined;
    if (link && open && open.to === pos && openHref === link.attrs.href) {
      open.to = pos + node.nodeSize;
      return;
    }
    open = null;
    if (link) {
      open = { kind: 'link', index: count.link++, from: pos, to: pos + node.nodeSize };
      openHref = link.attrs.href;
      out.push(open);
    } else if (node.type.name === 'heading' || node.type.name === 'image') {
      const kind = node.type.name;
      out.push({ kind, index: count[kind]++, from: pos, to: pos + node.nodeSize });
    }
  });
  return out;
}

export type ProofStorage = { onSelect: ((checkId: string) => void) | null };

/** The gutter mark as a real control: a named button that opens its entry in the margin. */
function markButton(proof: PassageProof, storage: ProofStorage): HTMLElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `proof-gutter proof-gutter--${proof.severity}`;
  button.contentEditable = 'false';
  button.setAttribute('aria-label', markLabel(proof));
  button.title = proof.checks.map((c) => c.message).join('\n');
  button.addEventListener('mousedown', (event) => event.preventDefault());
  button.addEventListener('click', (event) => {
    event.preventDefault();
    storage.onSelect?.(proof.checks[0].id);
  });
  return button;
}

function decorate(doc: PMNode, targets: ProofTargets, storage: ProofStorage): DecorationSet {
  const decorations: Decoration[] = [];
  for (const passage of readPassages(doc)) {
    const proof = targets[passage.kind].get(passage.index);
    if (!proof) continue;
    const key = `${passage.kind}:${passage.index}:${proof.severity}:${proof.checks.map((c) => c.id).join(',')}`;
    if (passage.kind === 'image') {
      // Images draw their own mark in their node view, from this decoration's spec.
      decorations.push(Decoration.node(passage.from, passage.to, { 'data-proof': proof.severity }, { proof }));
      continue;
    }
    const widgetAt = passage.kind === 'heading' ? passage.from + 1 : passage.from;
    decorations.push(
      Decoration.widget(widgetAt, () => markButton(proof, storage), {
        side: -1,
        key,
        ignoreSelection: true,
        stopEvent: () => true,
      }),
    );
    if (passage.kind === 'link') {
      decorations.push(Decoration.inline(passage.from, passage.to, { 'data-proof': proof.severity }));
    }
  }
  return DecorationSet.create(doc, decorations);
}

export const proofKey = new PluginKey<ProofTargets>('studioProofs');

/** Draws the margin's proof marks beside the passages they concern (DESIGN.md › Studio). */
export const ProofDecorations = Extension.create<Record<string, never>, ProofStorage>({
  name: 'studioProofs',
  addStorage() {
    return { onSelect: null };
  },
  addProseMirrorPlugins() {
    const storage = this.storage;
    let cache: { doc: PMNode; targets: ProofTargets; set: DecorationSet } | null = null;
    return [
      new Plugin<ProofTargets>({
        key: proofKey,
        state: {
          init: () => NO_PROOFS,
          apply: (tr, value) => (tr.getMeta(proofKey) as ProofTargets | undefined) ?? value,
        },
        props: {
          decorations(state) {
            const targets = proofKey.getState(state) ?? NO_PROOFS;
            if (cache && cache.doc === state.doc && cache.targets === targets) return cache.set;
            cache = { doc: state.doc, targets, set: decorate(state.doc, targets, storage) };
            return cache.set;
          },
        },
      }),
    ];
  },
});

/** The proof a node decoration carries for an image's node view, if any. */
export function imageProof(decorations: readonly Decoration[]): PassageProof | null {
  for (const decoration of decorations) {
    const proof = (decoration.spec as { proof?: PassageProof } | undefined)?.proof;
    if (proof) return proof;
  }
  return null;
}

/** Lights an element briefly, then lets it settle; reduced motion skips the fade. */
export function flash(el: Element | null | undefined) {
  if (!el) return;
  el.classList.remove('proof-flash', 'proof-flash-settle');
  el.classList.add('proof-flash');
  window.setTimeout(() => el.classList.add('proof-flash-settle'), 900);
  window.setTimeout(() => el.classList.remove('proof-flash', 'proof-flash-settle'), 2200);
}

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

/** Moves the cursor to the passage a check points at, scrolls it into view and marks it. */
export function revealPassage(editor: Editor, kind: PassageKind, index: number): boolean {
  const passage = readPassages(editor.state.doc).find((p) => p.kind === kind && p.index === index);
  if (!passage) return false;

  let el: Element | null = null;
  if (kind === 'link') {
    const at = editor.view.domAtPos(Math.min(passage.from + 1, passage.to));
    const node = at.node.nodeType === 3 ? at.node.parentElement : (at.node as Element);
    el = node?.closest('a') ?? node;
    editor.chain().focus(undefined, { scrollIntoView: false }).setTextSelection({ from: passage.from, to: passage.to }).run();
  } else if (kind === 'image') {
    el = editor.view.nodeDOM(passage.from) as Element | null;
    editor.chain().focus(undefined, { scrollIntoView: false }).setNodeSelection(passage.from).run();
  } else {
    el = editor.view.nodeDOM(passage.from) as Element | null;
    editor.chain().focus(undefined, { scrollIntoView: false }).setTextSelection(passage.to - 1).run();
  }
  el?.scrollIntoView({ block: 'center', behavior: scrollBehavior() });
  flash(el);
  return true;
}

/** Focuses a form field by id, scrolls it into view and marks it. */
export function revealField(id: string): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ block: 'center', behavior: scrollBehavior() });
  (el as HTMLElement).focus({ preventScroll: true });
  flash(el.closest('[data-field]') ?? el);
  return true;
}
