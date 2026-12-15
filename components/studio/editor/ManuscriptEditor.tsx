'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import {
  EditorContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  useEditor,
  type Editor,
  type NodeViewProps,
} from '@tiptap/react';
import { Extension, Mark, Node, mergeAttributes } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import {
  LuBold,
  LuCode,
  LuHeading2,
  LuHeading3,
  LuHeading4,
  LuImage,
  LuItalic,
  LuLink,
  LuList,
  LuListOrdered,
  LuMinus,
  LuRedo2,
  LuRemoveFormatting,
  LuSquareCode,
  LuStrikethrough,
  LuTextQuote,
  LuType,
  LuUnderline,
  LuUndo2,
} from 'react-icons/lu';
import { FiX } from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { usePrompt } from '@/components/admin/ConfirmDialog';
import { Skeleton } from '@/components/loading/Skeleton';
import { ManuscriptBones, ToolbarBones } from '@/components/loading/StudioSkeletons';
import { RevealImg } from '@/components/ui/RevealImage';
import { buttonClass, inputClass, labelText } from '@/components/studio/ui';
import { SECTION_PROMPTS } from '@/lib/studio/content-types';
import { GutterMark } from './GutterMark';
import {
  NO_PROOFS,
  ProofDecorations,
  imageProof,
  proofKey,
  type PassageProof,
  type ProofStorage,
  type ProofTargets,
} from './proof-decorations';

export type MediaOption = { filename: string; originalName: string; alt: string };

// In-manuscript image: drag the edge or pick a preset width (stored as a percentage), and name it.
function ResizableImage({ node, updateAttributes, selected, editor, decorations }: NodeViewProps) {
  const prompt = usePrompt();
  const src = node.attrs.src as string;
  const alt = (node.attrs.alt as string | null) ?? '';
  const title = (node.attrs.title as string | null) ?? undefined;
  const width = node.attrs.width as number | null;
  const wrapperRef = useRef<HTMLDivElement>(null);
  const proof = imageProof(decorations);
  const proofStorage = (editor.storage as unknown as Record<string, ProofStorage | undefined>).studioProofs;

  function startResize(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const container = wrapper.parentElement as HTMLElement | null;
    const containerWidth = container?.getBoundingClientRect().width ?? wrapper.getBoundingClientRect().width;
    const startX = e.clientX;
    const startWidth = wrapper.getBoundingClientRect().width;
    const onMove = (ev: MouseEvent) => {
      const next = startWidth + (ev.clientX - startX);
      updateAttributes({ width: Math.max(15, Math.min(100, Math.round((next / containerWidth) * 100))) });
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  async function editAlt() {
    const next = await prompt({
      title: 'Alt text',
      message: 'Describe what the image shows for readers who cannot see it.',
      defaultValue: alt,
      placeholder: 'A diagram of the request flow',
      confirmLabel: 'Save',
    });
    if (next !== null) updateAttributes({ alt: next.trim() || null });
  }

  const editable = editor.isEditable;
  return (
    <NodeViewWrapper
      ref={wrapperRef}
      className="group relative my-4 block max-w-full"
      style={{ width: width ? `${width}%` : undefined }}
    >
      {proof && editable && <GutterMark proof={proof} onSelect={(id) => proofStorage?.onSelect?.(id)} />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        title={title}
        draggable={false}
        className={cn('block w-full border-2', selected ? 'border-accent' : 'border-transparent')}
      />
      {editable && (
        // A night island over the picture, like the Studio rail.
        <div
          className={cn(
            'dark absolute left-1/2 top-2 flex -translate-x-1/2 items-center gap-0.5 rounded-md bg-[var(--color-night)] p-0.5 opacity-0 shadow-lg transition-opacity focus-within:opacity-100 group-hover:opacity-100',
            selected && 'opacity-100',
          )}
        >
          {[25, 50, 75, 100].map((p) => (
            <button
              key={p}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => updateAttributes({ width: p === 100 ? null : p })}
              aria-pressed={(width ?? 100) === p}
              className="rounded px-1.5 py-1 font-mono text-eyebrow text-ink-secondary transition-colors hover:bg-elevated hover:text-ink aria-pressed:text-ink"
            >
              {p === 100 ? 'Full' : `${p}%`}
            </button>
          ))}
          <span aria-hidden className="mx-0.5 h-4 w-px bg-border" />
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={editAlt}
            className={cn(
              'rounded px-1.5 py-1 font-mono text-eyebrow transition-colors hover:bg-elevated hover:text-ink',
              alt ? 'text-ink-secondary' : 'text-accent',
            )}
          >
            {alt ? 'Alt text' : 'Add alt text'}
          </button>
        </div>
      )}
      {editable && (
        <span
          onMouseDown={startResize}
          aria-hidden
          className={cn(
            'absolute right-0 top-1/2 h-10 w-2 -translate-y-1/2 cursor-ew-resize rounded-l bg-accent opacity-0 transition-opacity group-hover:opacity-100',
            selected && 'opacity-100',
          )}
        />
      )}
    </NodeViewWrapper>
  );
}

// Image node kept in the ProseMirror schema and HTML output; width persists as an inline percentage.
const ImageNode = Node.create({
  name: 'image',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      src: { default: null },
      alt: { default: null },
      title: { default: null },
      width: {
        default: null,
        parseHTML: (el) => {
          const w = (el as HTMLElement).style?.width ?? '';
          if (w.endsWith('%')) {
            const n = parseFloat(w);
            return Number.isFinite(n) ? n : null;
          }
          return null;
        },
        renderHTML: (attrs) => (attrs.width ? { style: `width: ${attrs.width}%` } : {}),
      },
    };
  },
  parseHTML() {
    return [{ tag: 'img[src]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['img', mergeAttributes(HTMLAttributes)];
  },
  addNodeView() {
    return ReactNodeViewRenderer(ResizableImage);
  },
});

// Inline text colour stored as a span style.
const TextColor = Mark.create({
  name: 'textColor',
  addAttributes() {
    return {
      color: {
        default: null,
        parseHTML: (el) => (el as HTMLElement).style?.color || null,
        renderHTML: (attrs) => (attrs.color ? { style: `color: ${attrs.color}` } : {}),
      },
    };
  },
  parseHTML() {
    return [{ tag: 'span[style*="color"]', consuming: false }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes), 0];
  },
});

// Articles written before the Studio style passages with classes (blog-intro, blog-serial,
// blog-highlight) that the public stylesheet still honours. Keeping them means editing an old
// article never quietly strips its styling.
const ClassedSpan = Mark.create({
  name: 'classedSpan',
  priority: 90,
  addAttributes() {
    return {
      class: {
        default: null,
        parseHTML: (el) => (el as HTMLElement).getAttribute('class'),
        renderHTML: (attrs) => (attrs.class ? { class: attrs.class } : {}),
      },
    };
  },
  parseHTML() {
    return [{ tag: 'span[class]', consuming: false }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes), 0];
  },
});

const BlockClasses = Extension.create({
  name: 'blockClasses',
  addGlobalAttributes() {
    return [
      {
        types: ['paragraph', 'heading', 'blockquote', 'bulletList', 'orderedList', 'listItem'],
        attributes: {
          class: {
            default: null,
            parseHTML: (el) => el.getAttribute('class'),
            renderHTML: (attrs) => (attrs.class ? { class: attrs.class } : {}),
          },
        },
      },
    ];
  },
});

type Props = {
  value: string;
  onChange: (html: string) => void;
  mediaItems?: MediaOption[];
  proofs?: ProofTargets;
  /** A mark about the body as a whole (empty or thin), shown in the gutter at its start. */
  bodyProof?: PassageProof | null;
  /** Choosing any gutter mark: opens its entry in the margin. */
  onProofSelect?: (checkId: string) => void;
  onReady?: (editor: Editor | null) => void;
  /** Sticky offset for the toolbar, below the editor's own top bar. */
  toolbarClassName?: string;
};

/** Each empty paragraph says what it is for: the section it opens, or the first line of a page. */
function sectionPrompt({ editor, node, pos }: { editor: Editor; node: { type: { name: string } }; pos: number }): string {
  if (node.type.name !== 'paragraph') return '';
  if (editor.isEmpty) return 'Start writing…';
  const $pos = editor.state.doc.resolve(pos);
  const index = $pos.index();
  const previous = index > 0 ? $pos.parent.child(index - 1) : null;
  if (previous?.type.name !== 'heading') return '';
  const section = previous.textContent.trim();
  if (!section) return '';
  return SECTION_PROMPTS[section] ?? `Write the “${section}” section.`;
}

/** The manuscript's body: TipTap on the page itself, with the published article's typography. */
export function ManuscriptEditor({
  value,
  onChange,
  mediaItems = [],
  proofs = NO_PROOFS,
  bodyProof,
  onProofSelect,
  onReady,
  toolbarClassName,
}: Props) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  const onReadyRef = useRef(onReady);
  const onProofSelectRef = useRef(onProofSelect);
  const [, forceRender] = useState(0);

  useEffect(() => {
    onChangeRef.current = onChange;
    onReadyRef.current = onReady;
    onProofSelectRef.current = onProofSelect;
  });

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        link: {
          openOnClick: false,
          HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
        },
      }),
      Placeholder.configure({ placeholder: sectionPrompt, showOnlyCurrent: false }),
      ImageNode,
      TextColor,
      ClassedSpan,
      BlockClasses,
      ProofDecorations,
    ],
    content: value,
    editorProps: {
      attributes: {
        id: 'field-content',
        class: 'prose-editorial max-w-none min-h-[40vh] pb-16 focus:outline-none',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': 'Article body',
      },
    },
    onUpdate: ({ editor: e }) => onChangeRef.current(e.getHTML()),
  });

  // Gutter marks drawn inside the editor reach the margin through the extension's storage.
  useEffect(() => {
    if (!editor) return;
    const storage = (editor.storage as unknown as Record<string, ProofStorage | undefined>).studioProofs;
    if (storage) storage.onSelect = (id) => onProofSelectRef.current?.(id);
  }, [editor]);

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [editor, value]);

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    editor.view.dispatch(editor.state.tr.setMeta(proofKey, proofs).setMeta('addToHistory', false));
  }, [editor, proofs]);

  useEffect(() => {
    onReadyRef.current?.(editor);
    return () => onReadyRef.current?.(null);
  }, [editor]);

  // useEditor does not re-render on selection changes; the toolbar's pressed states need it.
  useEffect(() => {
    if (!editor) return;
    const rerender = () => forceRender((n) => n + 1);
    editor.on('transaction', rerender);
    return () => {
      editor.off('transaction', rerender);
    };
  }, [editor]);

  function insertImage(src: string, alt: string) {
    if (!editor || !src) return;
    editor.chain().focus().insertContent({ type: 'image', attrs: { src, alt: alt || null } }).run();
    setPickerOpen(false);
  }

  if (!editor) {
    // The toolbar and page in blind, in the boxes the real ones take, so nothing moves when the
    // editor mounts; the navigation line keeps running until it has.
    return (
      <Skeleton label="Opening the manuscript…" hold>
        <ToolbarBones className={toolbarClassName} />
        <ManuscriptBones />
      </Skeleton>
    );
  }

  return (
    <div ref={wrapperRef} className="relative">
      <Toolbar editor={editor} onInsertImage={() => setPickerOpen(true)} className={toolbarClassName} />
      <div className="pt-6">
        <div className="proof-anchor text-[1.0625rem] leading-[1.7]">
          {bodyProof && <GutterMark proof={bodyProof} onSelect={(id) => onProofSelectRef.current?.(id)} />}
          <EditorContent editor={editor} />
        </div>
      </div>
      <SelectionBubble editor={editor} wrapperRef={wrapperRef} />
      {pickerOpen && <ImagePicker mediaItems={mediaItems} onClose={() => setPickerOpen(false)} onSelect={insertImage} />}
    </div>
  );
}

function Toolbar({ editor, onInsertImage, className }: { editor: Editor; onInsertImage: () => void; className?: string }) {
  // Groups wrap as whole units, so a narrow column never strands a single control on its own row.
  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className={cn('z-20 -mx-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border bg-bg px-2 py-1.5 sm:sticky', className)}
    >
      <div role="group" aria-label="History" className="flex items-center gap-0.5">
        <Btn onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} label="Undo (Ctrl+Z)">
          <LuUndo2 aria-hidden className="h-4 w-4" />
        </Btn>
        <Btn onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} label="Redo (Ctrl+Shift+Z)">
          <LuRedo2 aria-hidden className="h-4 w-4" />
        </Btn>
      </div>
      <div role="group" aria-label="Headings" className="flex items-center gap-0.5">
        <Btn active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} label="Section heading (H2)">
          <LuHeading2 aria-hidden className="h-4 w-4" />
        </Btn>
        <Btn active={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} label="Subsection heading (H3)">
          <LuHeading3 aria-hidden className="h-4 w-4" />
        </Btn>
        <Btn active={editor.isActive('heading', { level: 4 })} onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()} label="Minor heading (H4)">
          <LuHeading4 aria-hidden className="h-4 w-4" />
        </Btn>
      </div>
      <div role="group" aria-label="Text" className="flex items-center gap-0.5">
        <InlineControls editor={editor} />
      </div>
      <div role="group" aria-label="Blocks" className="flex items-center gap-0.5">
        <Btn active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()} label="Bulleted list">
          <LuList aria-hidden className="h-4 w-4" />
        </Btn>
        <Btn active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()} label="Numbered list">
          <LuListOrdered aria-hidden className="h-4 w-4" />
        </Btn>
        <Btn active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()} label="Quote">
          <LuTextQuote aria-hidden className="h-4 w-4" />
        </Btn>
        <Btn active={editor.isActive('codeBlock')} onClick={() => editor.chain().focus().toggleCodeBlock().run()} label="Code block">
          <LuSquareCode aria-hidden className="h-4 w-4" />
        </Btn>
        <Btn onClick={() => editor.chain().focus().setHorizontalRule().run()} label="Divider">
          <LuMinus aria-hidden className="h-4 w-4" />
        </Btn>
      </div>
      <div role="group" aria-label="Insert and clear" className="flex items-center gap-0.5">
        <Btn onClick={onInsertImage} label="Insert image">
          <LuImage aria-hidden className="h-4 w-4" />
        </Btn>
        <Btn onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()} label="Clear formatting">
          <LuRemoveFormatting aria-hidden className="h-4 w-4" />
        </Btn>
      </div>
    </div>
  );
}

/** Character-level formatting, shared by the toolbar and the selection bubble. */
function InlineControls({ editor }: { editor: Editor }) {
  const prompt = usePrompt();
  const setLink = async () => {
    const previous = editor.getAttributes('link').href as string | undefined;
    const url = await prompt({
      title: previous ? 'Edit link' : 'Add link',
      message: 'A full address, or a path on this site such as /writing/slug. Leave empty to remove the link.',
      placeholder: 'https://example.com',
      defaultValue: previous ?? '',
      confirmLabel: 'Apply',
    });
    if (url === null) return;
    const href = url.trim();
    const chain = editor.chain().focus().extendMarkRange('link');
    if (!href) chain.unsetLink().run();
    else chain.setLink({ href }).run();
  };

  return (
    <>
      <Btn active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()} label="Bold (Ctrl+B)">
        <LuBold aria-hidden className="h-4 w-4" />
      </Btn>
      <Btn active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()} label="Italic (Ctrl+I)">
        <LuItalic aria-hidden className="h-4 w-4" />
      </Btn>
      <Btn active={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()} label="Underline (Ctrl+U)">
        <LuUnderline aria-hidden className="h-4 w-4" />
      </Btn>
      <Btn active={editor.isActive('strike')} onClick={() => editor.chain().focus().toggleStrike().run()} label="Strikethrough">
        <LuStrikethrough aria-hidden className="h-4 w-4" />
      </Btn>
      <Btn active={editor.isActive('code')} onClick={() => editor.chain().focus().toggleCode().run()} label="Inline code">
        <LuCode aria-hidden className="h-4 w-4" />
      </Btn>
      <Btn active={editor.isActive('link')} onClick={setLink} label="Link">
        <LuLink aria-hidden className="h-4 w-4" />
      </Btn>
      <ColorControl editor={editor} />
    </>
  );
}

const PRESET_COLORS = ['#dc143c', '#c0392b', '#1e8e5a', '#2563eb', '#b7791f', '#7c3aed', '#111827'];

function ColorControl({ editor }: { editor: Editor }) {
  const [open, setOpen] = useState(false);
  const [hex, setHex] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const rangeRef = useRef({ from: 0, to: 0 });
  const current = (editor.getAttributes('textColor').color as string | undefined) ?? '';

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as HTMLElement)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Capture the selection when opening so typing a code (which blurs the editor) still colours it.
  const toggle = () => {
    const { from, to } = editor.state.selection;
    rangeRef.current = { from, to };
    setHex(/^#[0-9a-fA-F]{6}$/.test(current) ? current.slice(1) : '');
    setOpen((v) => !v);
  };

  const apply = (color: string | null) => {
    const { from, to } = rangeRef.current;
    const chain = editor.chain().focus();
    if (to > from) chain.setTextSelection({ from, to });
    if (color) chain.setMark('textColor', { color }).run();
    else chain.unsetMark('textColor').run();
    setOpen(false);
  };

  const applyHex = () => {
    const v = hex.trim().replace(/^#/, '');
    if (/^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(v)) apply(`#${v}`);
  };

  const pickerValue = /^[0-9a-fA-F]{6}$/.test(hex) ? `#${hex}` : /^#[0-9a-fA-F]{6}$/.test(current) ? current : PRESET_COLORS[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Text colour"
        aria-expanded={open}
        title="Text colour"
        onMouseDown={(e) => e.preventDefault()}
        onClick={toggle}
        className={cn(
          'flex h-8 min-w-8 flex-col items-center justify-center rounded px-2 transition-colors',
          open ? 'bg-surface text-ink' : 'text-ink-secondary hover:bg-surface hover:text-ink',
        )}
      >
        <LuType aria-hidden className="h-4 w-4" />
        <span className="mt-0.5 block h-1 w-4 rounded-sm" style={{ backgroundColor: current || 'currentColor' }} />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-max rounded-md border border-border bg-elevated p-2 shadow-lg">
          <div className="grid grid-cols-7 gap-1">
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Colour ${c}`}
                title={c}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => apply(c)}
                className="h-6 w-6 rounded border border-border"
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            <input
              type="color"
              aria-label="Pick a colour"
              value={pickerValue}
              onChange={(e) => apply(e.target.value)}
              className="h-8 w-8 shrink-0 cursor-pointer rounded border border-border bg-transparent p-0"
            />
            <div className="flex h-8 items-center rounded-md border border-border bg-bg focus-within:border-accent">
              <span className="pl-2 font-mono text-xs text-ink-muted">#</span>
              <input
                type="text"
                value={hex}
                onChange={(e) => setHex(e.target.value.replace(/[^0-9a-fA-F]/g, '').slice(0, 6))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    applyHex();
                  }
                }}
                placeholder="dc143c"
                aria-label="Hex colour code"
                className="w-16 bg-transparent px-1 font-mono text-xs text-ink focus:outline-none"
              />
            </div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={applyHex} className={buttonClass('secondary', 'sm')}>
              Apply
            </button>
          </div>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => apply(null)}
            className={buttonClass('quiet', 'sm', 'mt-1.5 w-full')}
          >
            Clear colour
          </button>
        </div>
      )}
    </div>
  );
}

// Floating formatting bar above a text selection.
function SelectionBubble({ editor, wrapperRef }: { editor: Editor; wrapperRef: RefObject<HTMLDivElement | null> }) {
  const bubbleRef = useRef<HTMLDivElement>(null);
  const { from, to, empty } = editor.state.selection;
  const show = editor.isFocused && !empty && to > from && !editor.isActive('image') && !editor.isActive('codeBlock');

  useLayoutEffect(() => {
    const el = bubbleRef.current;
    const wrap = wrapperRef.current;
    if (!el || !wrap) return;
    const start = editor.view.coordsAtPos(from);
    const end = editor.view.coordsAtPos(to);
    const rect = wrap.getBoundingClientRect();
    const centerX = (start.left + end.left) / 2 - rect.left;
    const half = el.offsetWidth / 2;
    el.style.left = `${Math.max(half + 6, Math.min(centerX, rect.width - half - 6))}px`;
    el.style.top = `${Math.min(start.top, end.top) - rect.top - 10}px`;
  });

  if (!show) return null;
  return (
    <div
      ref={bubbleRef}
      role="toolbar"
      aria-label="Selection formatting"
      className="absolute z-30 flex -translate-x-1/2 -translate-y-full items-center gap-0.5 rounded-md border border-border bg-elevated px-1 py-1 shadow-lg"
    >
      <InlineControls editor={editor} />
    </div>
  );
}

function Btn({
  active,
  onClick,
  label,
  disabled,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  label: string;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active === undefined ? undefined : active}
      title={label}
      className={cn(
        'flex h-8 min-w-8 items-center justify-center rounded px-1.5 transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        active ? 'bg-ink text-bg' : 'text-ink-secondary hover:bg-surface hover:text-ink',
      )}
    >
      {children}
    </button>
  );
}

function ImagePicker({
  mediaItems,
  onClose,
  onSelect,
}: {
  mediaItems: MediaOption[];
  onClose: () => void;
  onSelect: (src: string, alt: string) => void;
}) {
  const [url, setUrl] = useState('');
  const [alt, setAlt] = useState('');
  const urlRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    urlRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const validUrl = /^(https?:\/\/|\/(?!\/))\S+$/.test(url.trim());

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={onClose} role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="image-picker-title"
        className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-lg border border-border bg-elevated shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <h2 id="image-picker-title" className="font-display text-xl text-ink">
            Insert image
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className={buttonClass('quiet', 'icon-sm')}>
            <FiX aria-hidden className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-5 overflow-y-auto px-5 py-4">
          <form
            className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
            onSubmit={(e) => {
              e.preventDefault();
              if (validUrl) onSelect(url.trim(), alt.trim());
            }}
          >
            <div className="space-y-1.5">
              <label htmlFor="image-url" className={labelText}>
                Image address
              </label>
              <input
                id="image-url"
                ref={urlRef}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://… or /media/…"
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="image-alt" className={labelText}>
                Alt text
              </label>
              <input
                id="image-alt"
                value={alt}
                onChange={(e) => setAlt(e.target.value)}
                placeholder="What the image shows"
                className={inputClass}
              />
            </div>
            <button type="submit" disabled={!validUrl} className={buttonClass('primary', 'md')}>
              Insert
            </button>
          </form>

          <div>
            <p className={labelText}>From the media library</p>
            {mediaItems.length > 0 ? (
              <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {mediaItems.map((m) => (
                  <li key={m.filename}>
                    <button
                      type="button"
                      onClick={() => onSelect(`/media/${m.filename}`, m.alt)}
                      className="group block w-full overflow-hidden rounded-md border border-border text-left transition-colors hover:border-accent focus-visible:border-accent"
                    >
                      <span className="image-well relative block aspect-[16/10] bg-surface">
                        <RevealImg src={`/media/${m.filename}`} alt="" loading="lazy" className="h-full w-full object-cover" />
                      </span>
                      <span className="block truncate px-2 py-1.5 text-xs text-ink-secondary">
                        {m.alt || <span className="text-accent">No alt text</span>}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-ink-muted">No uploads yet. Add images under Media, or use an address above.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
