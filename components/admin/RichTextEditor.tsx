'use client';

import { useEffect, useRef, useState } from 'react';
import {
  useEditor,
  EditorContent,
  ReactNodeViewRenderer,
  NodeViewWrapper,
  type Editor,
  type NodeViewProps,
} from '@tiptap/react';
import { Node, mergeAttributes } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import {
  FiBold,
  FiCode,
  FiCornerUpLeft,
  FiCornerUpRight,
  FiImage,
  FiItalic,
  FiLink,
  FiList,
  FiX,
} from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { usePrompt } from './ConfirmDialog';

// In-editor resizable image: drag the handle or pick a preset width (stored as a percentage).
function ResizableImage({ node, updateAttributes, selected, editor }: NodeViewProps) {
  const src = node.attrs.src as string;
  const alt = (node.attrs.alt as string | null) ?? '';
  const title = (node.attrs.title as string | null) ?? undefined;
  const width = node.attrs.width as number | null;
  const wrapperRef = useRef<HTMLDivElement>(null);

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
      const pct = Math.max(15, Math.min(100, Math.round((next / containerWidth) * 100)));
      updateAttributes({ width: pct });
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  const editable = editor.isEditable;
  return (
    <NodeViewWrapper
      ref={wrapperRef}
      className="group relative my-4 block max-w-full"
      style={{ width: width ? `${width}%` : undefined }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        title={title}
        draggable={false}
        className={cn('block w-full rounded-md border', selected ? 'border-accent' : 'border-transparent')}
      />
      {editable && (
        <div
          className={cn(
            'absolute left-1/2 top-2 flex -translate-x-1/2 gap-1 rounded-md bg-black/70 px-1 py-0.5 opacity-0 transition-opacity group-hover:opacity-100',
            selected && 'opacity-100',
          )}
        >
          {[25, 50, 75, 100].map((p) => (
            <button
              key={p}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => updateAttributes({ width: p === 100 ? null : p })}
              className="rounded px-1.5 py-0.5 text-[0.65rem] font-mono text-white transition-colors hover:bg-white/20"
            >
              {p === 100 ? 'Full' : `${p}%`}
            </button>
          ))}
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

// Image node kept in the ProseMirror schema + HTML output; width persists as an inline percentage.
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

type MediaItem = { filename: string; originalName: string; alt: string };

type Props = {
  value: string;
  onChange: (html: string) => void;
  mediaItems?: MediaItem[];
};

export function RichTextEditor({ value, onChange, mediaItems = [] }: Props) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ link: false }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
      }),
      Placeholder.configure({ placeholder: 'Write your post…' }),
      ImageNode,
    ],
    content: value,
    editorProps: {
      attributes: {
        class: 'prose-editorial min-h-[320px] max-w-none px-4 py-3 focus:outline-none',
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [editor, value]);

  function insertImage(src: string, alt = '') {
    if (!editor || !src) return;
    editor.chain().focus().insertContent({ type: 'image', attrs: { src, alt } }).run();
    setPickerOpen(false);
  }

  if (!editor) {
    return (
      <div className="rounded-md border border-border bg-elevated px-4 py-3 text-caption text-ink-muted">
        Loading editor…
      </div>
    );
  }

  return (
    <div className="rounded-md border border-border bg-elevated">
      <Toolbar editor={editor} onInsertImage={() => setPickerOpen(true)} />
      <EditorContent editor={editor} />
      {pickerOpen && (
        <ImagePicker
          mediaItems={mediaItems}
          onClose={() => setPickerOpen(false)}
          onSelect={insertImage}
        />
      )}
    </div>
  );
}

function Toolbar({ editor, onInsertImage }: { editor: Editor; onInsertImage: () => void }) {
  const prompt = usePrompt();
  const setLink = async () => {
    const previous = editor.getAttributes('link').href as string | undefined;
    const url = await prompt({
      title: 'Add link',
      placeholder: 'https://example.com',
      defaultValue: previous ?? 'https://',
      confirmLabel: 'Apply',
      cancelLabel: 'Cancel',
    });
    if (url === null) return;
    if (url.trim() === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run();
  };

  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-border px-2 py-1.5">
      <Btn onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} label="Undo">
        <FiCornerUpLeft className="h-4 w-4" />
      </Btn>
      <Btn onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} label="Redo">
        <FiCornerUpRight className="h-4 w-4" />
      </Btn>
      <Divider />
      <Btn active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
        H2
      </Btn>
      <Btn active={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
        H3
      </Btn>
      <Divider />
      <Btn active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()} label="Bold">
        <FiBold className="h-4 w-4" />
      </Btn>
      <Btn active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()} label="Italic">
        <FiItalic className="h-4 w-4" />
      </Btn>
      <Btn active={editor.isActive('link')} onClick={setLink} label="Link">
        <FiLink className="h-4 w-4" />
      </Btn>
      <Divider />
      <Btn active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()} label="Bullet list">
        <FiList className="h-4 w-4" />
      </Btn>
      <Btn active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()} label="Quote">
        &ldquo;&rdquo;
      </Btn>
      <Btn active={editor.isActive('codeBlock')} onClick={() => editor.chain().focus().toggleCodeBlock().run()} label="Code block">
        <FiCode className="h-4 w-4" />
      </Btn>
      <Divider />
      <Btn onClick={onInsertImage} label="Insert image">
        <FiImage className="h-4 w-4" />
      </Btn>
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
  label?: string;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`flex h-8 min-w-8 items-center justify-center rounded px-2 text-caption font-mono transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        active ? 'bg-accent text-accent-contrast' : 'text-ink-secondary hover:bg-surface hover:text-ink'
      }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span className="mx-1 h-5 w-px bg-border" aria-hidden />;
}

function ImagePicker({
  mediaItems,
  onClose,
  onSelect,
}: {
  mediaItems: MediaItem[];
  onClose: () => void;
  onSelect: (src: string, alt?: string) => void;
}) {
  const [url, setUrl] = useState('');
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-border bg-surface p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-h3 text-ink">Insert image</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-ink-muted transition-colors hover:text-ink"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>
        <div className="mb-4 flex gap-2">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste an image URL"
            className="flex-1 rounded-md border border-border bg-elevated px-3 py-2 text-body text-ink outline-none focus:border-accent"
          />
          <button
            type="button"
            onClick={() => url && onSelect(url)}
            className="rounded-md bg-accent px-4 py-2 text-caption font-mono uppercase tracking-wider text-accent-contrast transition-colors hover:bg-accent-hover"
          >
            Insert
          </button>
        </div>
        {mediaItems.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {mediaItems.map((m) => (
              <button
                key={m.filename}
                type="button"
                onClick={() => onSelect(`/media/${m.filename}`, m.alt)}
                className="overflow-hidden rounded-md border border-border transition-colors hover:border-accent"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/media/${m.filename}`}
                  alt={m.alt || m.originalName}
                  className="aspect-[16/10] w-full object-cover"
                  loading="lazy"
                />
              </button>
            ))}
          </div>
        ) : (
          <p className="text-caption text-ink-muted">
            No media yet. Upload images in the Media section, or paste a URL above.
          </p>
        )}
      </div>
    </div>
  );
}
