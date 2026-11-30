import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CARD_COLORS, type CardColor, type Note } from '../types';
import {
  IconBold,
  IconBullet,
  IconCheckSquare,
  IconClose,
  IconCode,
  IconHeading,
  IconItalic,
  IconPin,
  IconQuote,
  IconTrash,
} from './Icons';

type Draft = Pick<Note, 'title' | 'body' | 'tags' | 'color' | 'pinned'>;
type Phase = 'opening' | 'open' | 'closing';

const OPEN = -162; // how far the cover swings open (degrees)

export default function NoteEditor({
  note,
  onSave,
  onDelete,
  onClose,
}: {
  note: Note;
  onSave: (d: Draft) => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(note.title);
  const [body, setBody] = useState(note.body);
  const [tags, setTags] = useState(note.tags);
  const [color, setColor] = useState<CardColor>(note.color);
  const [pinned, setPinned] = useState(note.pinned);
  const [tagInput, setTagInput] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [phase, setPhase] = useState<Phase>('opening');
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const reduce = useReducedMotion();

  const save = () => onSave({ title, body, tags, color, pinned });
  // Empty note → discard. Otherwise save, then swing the cover shut and close.
  const close = () => {
    if (!title.trim() && !body.trim() && tags.length === 0) {
      onDelete();
      return;
    }
    save();
    setPhase('closing');
    if (reduce) onClose();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || ((e.metaKey || e.ctrlKey) && e.key === 'Enter'))
        close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, body, tags, color, pinned, phase]);

  const surround = (before: string, after = before) => {
    const ta = bodyRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const sel = value.slice(s, e) || 'text';
    const next = value.slice(0, s) + before + sel + after + value.slice(e);
    setBody(next);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(s + before.length, s + before.length + sel.length);
    });
  };
  const prefixLine = (prefix: string) => {
    const ta = bodyRef.current;
    if (!ta) return;
    const { selectionStart: s, value } = ta;
    const lineStart = value.lastIndexOf('\n', s - 1) + 1;
    const next = value.slice(0, lineStart) + prefix + value.slice(lineStart);
    setBody(next);
    requestAnimationFrame(() => ta.focus());
  };

  const addTag = () => {
    const t = tagInput.trim().replace(/^#/, '').toLowerCase();
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagInput('');
  };

  // The cover exists only while opening/closing; once open it unmounts so the
  // 3D layer never persists during editing.
  const coverMounted = phase !== 'open';
  const coverSpring = reduce
    ? { duration: 0 }
    : { type: 'spring' as const, duration: 0.62, bounce: 0.16 };

  return (
    <motion.div
      className="scrim"
      onClick={close}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
    >
      <div className="book" onClick={(e) => e.stopPropagation()}>
        {/* the flat note page — where all editing happens (cheap) */}
        <div className={`editor tint-${color}`}>
          <motion.div
            className="editor-content"
            initial={{ opacity: 0 }}
            animate={{ opacity: phase === 'closing' ? 0 : 1 }}
            transition={{
              duration: 0.28,
              delay: phase === 'opening' && !reduce ? 0.32 : 0,
            }}
          >
            <div className="editor-head">
              <input
                className="editor-title"
                placeholder="Untitled note"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <button
                className={`editor-pin ${pinned ? 'on' : ''}`}
                onClick={() => setPinned((p) => !p)}
                title={pinned ? 'Unpin' : 'Pin to top'}
              >
                <IconPin size={15} />
                {pinned ? 'Pinned' : 'Pin'}
              </button>
              <button className="tool" onClick={close} title="Close book" aria-label="Close">
                <IconClose />
              </button>
            </div>

            <div className="editor-toolbar">
              <button className="tool" onClick={() => surround('**')} title="Bold" aria-label="Bold">
                <IconBold />
              </button>
              <button className="tool" onClick={() => surround('*')} title="Italic" aria-label="Italic">
                <IconItalic />
              </button>
              <button className="tool" onClick={() => surround('`')} title="Code" aria-label="Code">
                <IconCode />
              </button>
              <span className="tool-sep" />
              <button className="tool" onClick={() => prefixLine('# ')} title="Heading" aria-label="Heading">
                <IconHeading />
              </button>
              <button className="tool" onClick={() => prefixLine('- ')} title="Bullet list" aria-label="Bullet list">
                <IconBullet />
              </button>
              <button className="tool" onClick={() => prefixLine('- [ ] ')} title="Checklist" aria-label="Checklist">
                <IconCheckSquare />
              </button>
              <button className="tool" onClick={() => prefixLine('> ')} title="Quote" aria-label="Quote">
                <IconQuote />
              </button>
              <span className="tool-sep" />
              <button
                className="tool tool-text"
                onClick={() => setShowPreview((p) => !p)}
                title="Toggle preview"
              >
                {showPreview ? 'Edit' : 'Preview'}
              </button>
            </div>

            <div className="editor-body">
              {showPreview ? (
                <div className="editor-preview">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {body || '*Nothing to preview yet.*'}
                  </ReactMarkdown>
                </div>
              ) : (
                <textarea
                  ref={bodyRef}
                  autoFocus
                  placeholder="Write it down… markdown supported (⌘/Ctrl+Enter to close)"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                />
              )}
            </div>

            <div className="editor-foot">
              <div className="color-dots">
                {CARD_COLORS.map((c) => (
                  <button
                    key={c}
                    className={`color-dot tint-${c} ${c === color ? 'sel' : ''}`}
                    style={{ background: 'var(--card-paper)' }}
                    onClick={() => setColor(c)}
                    title={c}
                    aria-label={`Color ${c}`}
                  />
                ))}
              </div>
              <input
                className="tag-input"
                placeholder="#tag + Enter"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTag()}
              />
              {tags.map((t) => (
                <button
                  key={t}
                  className="tool tool-text tag-pill"
                  onClick={() => setTags(tags.filter((x) => x !== t))}
                  title="Remove tag"
                >
                  #{t} ✕
                </button>
              ))}
              <div className="editor-actions">
                <button className="btn-ghost" onClick={onDelete} title="Delete note" aria-label="Delete note">
                  <IconTrash size={15} />
                </button>
                <button className="btn-solid" onClick={close}>
                  Done
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* the brown cover — 3D swing only during open/close, then unmounts */}
        {coverMounted && (
          <motion.div
            className="book-cover"
            aria-hidden="true"
            style={{ transformPerspective: 1500 }}
            initial={{ rotateY: phase === 'closing' ? OPEN : 0 }}
            animate={{ rotateY: phase === 'closing' ? 0 : OPEN }}
            transition={coverSpring}
            onAnimationComplete={() => {
              if (phase === 'opening') setPhase('open');
              else if (phase === 'closing') onClose();
            }}
          >
            <div className="book-cover-face">
              <div className="book-cover-title">
                {title.trim() || 'Untitled'}
                <small>nightdesk</small>
              </div>
            </div>
            <div className="book-cover-inside" />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
