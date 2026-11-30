import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CARD_COLORS, type CardColor, type Note } from '../types';
import { IconChevronLeft, IconChevronRight, IconClose, IconPin, IconPlus } from './Icons';
import DeskScene from './DeskScene';

/* ------------------------------------------------------------------ *
 * A notebook you open and flip through. Notes are pages, newest first.
 *   spread 0 : [ index ] [ note 0 ]
 *   spread s : [ note 2s-1 ] [ note 2s ]
 * Pinned notes get a coloured tab on the fore-edge you can jump to.
 * ------------------------------------------------------------------ */

type PageKind =
  | { kind: 'index' }
  | { kind: 'note'; note: Note }
  | { kind: 'blank' };

type Phase = 'closed' | 'opening' | 'open' | 'closing';

export default function Notebook({
  notes,
  onCreate,
  onSave,
  onDelete,
  query,
  activeTag,
  onClearFilter,
  focusNoteId,
  onFocusHandled,
}: {
  notes: Note[];
  onCreate: () => Note;
  onSave: (id: string, patch: Partial<Note>) => void;
  onDelete: (id: string) => void;
  query: string;
  activeTag: string | null;
  onClearFilter: () => void;
  focusNoteId: string | null;
  onFocusHandled: () => void;
}) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>('closed');
  const [spread, setSpread] = useState(0);
  const [turn, setTurn] = useState<null | { dir: 'next' | 'prev'; from: number }>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const filtering = !!(query.trim() || activeTag);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes
      .filter((n) => (activeTag ? n.tags.includes(activeTag) : true))
      .filter((n) =>
        q
          ? (n.title + ' ' + n.body + ' ' + n.tags.join(' ')).toLowerCase().includes(q)
          : true,
      )
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [notes, query, activeTag]);

  // A live search/tag should reveal results — open the book and go to page 1.
  useEffect(() => {
    if (filtering && phase === 'closed') setPhase(reduce ? 'open' : 'open');
    setSpread(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, activeTag]);

  const totalSpreads = Math.max(1, 1 + Math.ceil(Math.max(0, list.length - 1) / 2));

  const spreadPages = (s: number): { left: PageKind; right: PageKind } => {
    if (s <= 0)
      return {
        left: { kind: 'index' },
        right: list[0] ? { kind: 'note', note: list[0] } : { kind: 'blank' },
      };
    const li = 2 * s - 1;
    const ri = 2 * s;
    return {
      left: list[li] ? { kind: 'note', note: list[li] } : { kind: 'blank' },
      right: list[ri] ? { kind: 'note', note: list[ri] } : { kind: 'blank' },
    };
  };
  const spreadOfIndex = (i: number) => (i <= 0 ? 0 : Math.ceil(i / 2));

  const cur = spreadPages(spread);
  const canNext = spread < totalSpreads - 1;
  const canPrev = spread > 0;

  const openBook = () => setPhase(reduce ? 'open' : 'opening');
  const closeBook = () => {
    setEditingId(null);
    setPhase(reduce ? 'closed' : 'closing');
  };

  const go = (dir: 'next' | 'prev') => {
    if (turn || phase !== 'open') return;
    if (dir === 'next' && !canNext) return;
    if (dir === 'prev' && !canPrev) return;
    if (reduce) {
      setSpread((s) => s + (dir === 'next' ? 1 : -1));
      return;
    }
    setTurn({ dir, from: spread });
  };
  const finishTurn = () => {
    if (!turn) return;
    setSpread((s) => s + (turn.dir === 'next' ? 1 : -1));
    setTurn(null);
  };

  const jumpTo = (id: string) => {
    const i = list.findIndex((n) => n.id === id);
    if (i >= 0) {
      setSpread(spreadOfIndex(i));
      setEditingId(null);
    }
  };
  const createNote = () => {
    const n = onCreate();
    setSpread(0);
    setEditingId(n.id);
  };

  // Sidebar asked to focus a specific note → open the book and flip to it.
  useEffect(() => {
    if (!focusNoteId) return;
    setPhase('open');
    jumpTo(focusNoteId);
    onFocusHandled();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusNoteId]);

  const pinned = list.filter((n) => n.pinned);
  const coverSpring = reduce
    ? { duration: 0 }
    : { type: 'spring' as const, duration: 0.9, bounce: 0.12 };

  // ---------- closed: the hand-built desk scene (only the book opens it) ----------
  if (phase === 'closed') {
    return (
      <div className="nb-stage">
        {filtering && <FilterBar list={list} query={query} onClear={onClearFilter} />}
        <DeskScene onOpen={openBook} count={notes.length} />
      </div>
    );
  }

  const turningFrom = turn ? spreadPages(turn.from) : null;
  const turningTo = turn
    ? spreadPages(turn.from + (turn.dir === 'next' ? 1 : -1))
    : null;
  const animating = phase === 'opening' || phase === 'closing';

  return (
    <div className={`nb-stage ${animating ? 'animating' : ''}`}>
      {filtering && <FilterBar list={list} query={query} onClear={onClearFilter} />}

      <button
        className={`nb-arrow left ${canPrev ? '' : 'disabled'}`}
        onClick={() => go('prev')}
        aria-label="Previous pages"
        disabled={!canPrev || !!turn || phase !== 'open'}
      >
        <IconChevronLeft />
      </button>

      <motion.div
        className="nb-book"
        role="group"
        aria-label="Notebook"
        initial={reduce ? false : { scale: 0.86, y: 26, rotateX: 10 }}
        animate={
          phase === 'closing'
            ? { scale: 0.86, y: 26, rotateX: 10 }
            : { scale: 1, y: 0, rotateX: 0 }
        }
        transition={reduce ? { duration: 0 } : { duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
      >
        <div className="nb-spread">
          <motion.div
            className="nb-page left"
            initial={reduce ? false : { opacity: animating ? 0 : 1 }}
            animate={{ opacity: phase === 'closing' ? 0 : 1 }}
            transition={{ duration: 0.4, delay: phase === 'opening' ? 0.34 : 0 }}
          >
            <PageView
              page={turn?.dir === 'next' ? cur.left : (turningTo?.left ?? cur.left)}
              editingId={editingId}
              onEdit={setEditingId}
              onSave={onSave}
              onDelete={(id) => {
                onDelete(id);
                setEditingId(null);
              }}
              onJump={jumpTo}
              list={list}
              onCreate={createNote}
            />
          </motion.div>

          <div className="nb-page right">
            <PageView
              page={turn?.dir === 'prev' ? cur.right : (turningTo?.right ?? cur.right)}
              editingId={editingId}
              onEdit={setEditingId}
              onSave={onSave}
              onDelete={(id) => {
                onDelete(id);
                setEditingId(null);
              }}
              onJump={jumpTo}
              list={list}
              onCreate={createNote}
            />
          </div>

          <AnimatePresence>
            {turn && turningFrom && turningTo && (
              <motion.div
                key={`${turn.dir}-${turn.from}`}
                className={`nb-turn ${turn.dir}`}
                initial={{ rotateY: 0 }}
                animate={{ rotateY: turn.dir === 'next' ? -180 : 180 }}
                transition={
                  reduce ? { duration: 0 } : { type: 'spring', duration: 0.72, bounce: 0.14 }
                }
                onAnimationComplete={finishTurn}
                style={{
                  transformOrigin: turn.dir === 'next' ? 'left center' : 'right center',
                  transformPerspective: 1800,
                }}
              >
                <div className="nb-turn-face front">
                  <PageSnapshot page={turn.dir === 'next' ? turningFrom.right : turningFrom.left} list={list} />
                </div>
                <div className="nb-turn-face back">
                  <PageSnapshot page={turn.dir === 'next' ? turningTo.left : turningTo.right} list={list} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {animating && (
              <motion.div
                className="nb-opencover"
                aria-hidden="true"
                initial={{ rotateY: phase === 'closing' ? -178 : 0 }}
                animate={{ rotateY: phase === 'closing' ? 0 : -178 }}
                transition={coverSpring}
                onAnimationComplete={() =>
                  setPhase(phase === 'closing' ? 'closed' : 'open')
                }
                style={{ transformOrigin: 'left center', transformPerspective: 1900 }}
              >
                <div className="nb-opencover-face front">
                  <span className="nb-closed-frame" />
                  <span className="nb-closed-label">
                    Nightdesk
                    <small>{notes.length} notes</small>
                  </span>
                </div>
                <div className="nb-opencover-face back" />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="nb-spine" aria-hidden="true" />
        </div>

        {/* pinned notes → coloured tabs on the fore-edge */}
        {phase === 'open' && pinned.length > 0 && (
          <div className="nb-tabs" aria-label="Bookmarks">
            {pinned.map((n) => (
              <button
                key={n.id}
                className={`nb-tab tint-${n.color}`}
                title={n.title.trim() || 'Untitled'}
                onClick={() => jumpTo(n.id)}
              >
                <span>{n.title.trim() || 'Untitled'}</span>
              </button>
            ))}
          </div>
        )}

        <div className="nb-foot">
          <button className="nb-close" onClick={closeBook} disabled={animating}>
            Close book
          </button>
          <span className="nb-page-num">
            {spread === 0 ? 'Index' : `Spread ${spread + 1} of ${totalSpreads}`}
          </span>
        </div>
      </motion.div>

      <button
        className={`nb-arrow right ${canNext ? '' : 'disabled'}`}
        onClick={() => go('next')}
        aria-label="Next pages"
        disabled={!canNext || !!turn || phase !== 'open'}
      >
        <IconChevronRight />
      </button>
    </div>
  );
}

/* --------------------------- filter banner --------------------------- */
function FilterBar({
  list,
  query,
  onClear,
}: {
  list: Note[];
  query: string;
  onClear: () => void;
}) {
  return (
    <div className="nb-filter">
      <span>
        {list.length} {list.length === 1 ? 'match' : 'matches'}
        {query.trim() ? ` for “${query.trim()}”` : ''}
      </span>
      <button onClick={onClear} aria-label="Clear filter">
        <IconClose size={14} /> Clear
      </button>
    </div>
  );
}

/* ----------------------------- a live page ----------------------------- */
function PageView({
  page,
  editingId,
  onEdit,
  onSave,
  onDelete,
  onJump,
  list,
  onCreate,
}: {
  page: PageKind;
  editingId: string | null;
  onEdit: (id: string | null) => void;
  onSave: (id: string, patch: Partial<Note>) => void;
  onDelete: (id: string) => void;
  onJump: (id: string) => void;
  list: Note[];
  onCreate: () => void;
}) {
  if (page.kind === 'blank')
    return <div className="nb-page-inner nb-empty-page" aria-hidden="true" />;

  if (page.kind === 'index')
    return (
      <div className="nb-page-inner nb-index">
        <div className="nb-index-head">
          <h2>Contents</h2>
          <button className="nb-new" onClick={onCreate}>
            <IconPlus size={14} /> New
          </button>
        </div>
        {list.length === 0 ? (
          <p className="nb-index-empty">No notes here yet.</p>
        ) : (
          <ol className="nb-index-list">
            {list.map((n) => (
              <li key={n.id}>
                <button className="nb-index-item" onClick={() => onJump(n.id)}>
                  {n.pinned && <span className={`nb-index-dot tint-${n.color}`} />}
                  <span className="nb-index-title">{n.title.trim() || 'Untitled'}</span>
                  <span className="nb-index-date">{shortDate(n.createdAt)}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>
    );

  const note = page.note;
  const editing = editingId === note.id;
  return (
    <div className="nb-page-inner nb-note-page">
      {editing ? (
        <NoteEdit note={note} onSave={onSave} onDelete={onDelete} onDone={() => onEdit(null)} />
      ) : (
        <button className="nb-note-view" onClick={() => onEdit(note.id)}>
          <div className="nb-note-date">
            {longDate(note.createdAt)}
            {note.pinned && <IconPin size={13} />}
          </div>
          <h3 className="nb-note-title">{note.title.trim() || 'Untitled'}</h3>
          <div className="nb-note-body">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {note.body || '_Empty page — tap to write._'}
            </ReactMarkdown>
          </div>
          {note.tags.length > 0 && (
            <div className="nb-note-tags">
              {note.tags.map((t) => (
                <span key={t}>#{t}</span>
              ))}
            </div>
          )}
        </button>
      )}
    </div>
  );
}

/* ---- cheap static snapshot for the flipping page (plain text, no markdown) ---- */
function PageSnapshot({ page, list }: { page: PageKind; list: Note[] }) {
  if (page.kind === 'blank') return <div className="nb-page-inner nb-empty-page" />;
  if (page.kind === 'index')
    return (
      <div className="nb-page-inner nb-index">
        <div className="nb-index-head">
          <h2>Contents</h2>
        </div>
        <ol className="nb-index-list">
          {list.slice(0, 12).map((n) => (
            <li key={n.id}>
              <span className="nb-index-item" style={{ pointerEvents: 'none' }}>
                <span className="nb-index-title">{n.title.trim() || 'Untitled'}</span>
                <span className="nb-index-date">{shortDate(n.createdAt)}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    );
  const note = page.note;
  const plain = note.body.replace(/[#*`>_[\]]/g, '').trim();
  return (
    <div className="nb-page-inner nb-note-page">
      <div className="nb-note-date">{longDate(note.createdAt)}</div>
      <h3 className="nb-note-title">{note.title.trim() || 'Untitled'}</h3>
      <div className="nb-note-body nb-snapshot">{plain}</div>
    </div>
  );
}

/* ------------------------- inline page editor ------------------------- */
function NoteEdit({
  note,
  onSave,
  onDelete,
  onDone,
}: {
  note: Note;
  onSave: (id: string, patch: Partial<Note>) => void;
  onDelete: (id: string) => void;
  onDone: () => void;
}) {
  const [title, setTitle] = useState(note.title);
  const [body, setBody] = useState(note.body);
  const [color, setColor] = useState<CardColor>(note.color);
  const [pinned, setPinned] = useState(note.pinned);

  const commit = () => {
    if (!title.trim() && !body.trim()) {
      onDelete(note.id);
      return;
    }
    onSave(note.id, { title, body, color, pinned });
    onDone();
  };

  return (
    <div className="nb-edit">
      <input
        className="nb-edit-title"
        placeholder="Title"
        value={title}
        autoFocus
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        className="nb-edit-body"
        placeholder="Write on the page… markdown supported"
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <div className="nb-edit-tools">
        <button
          className={`nb-edit-pin ${pinned ? 'on' : ''}`}
          onClick={() => setPinned((p) => !p)}
          title={pinned ? 'Remove bookmark' : 'Bookmark this note'}
        >
          <IconPin size={14} />
          {pinned ? 'Bookmarked' : 'Bookmark'}
        </button>
        <div className="nb-edit-colors">
          {CARD_COLORS.map((c) => (
            <button
              key={c}
              className={`nb-edit-dot tint-${c} ${c === color ? 'sel' : ''}`}
              onClick={() => setColor(c)}
              aria-label={`Colour ${c}`}
              title={c}
            />
          ))}
        </div>
      </div>
      <div className="nb-edit-actions">
        <button className="nb-edit-del" onClick={() => onDelete(note.id)}>
          Delete
        </button>
        <button className="nb-edit-done" onClick={commit}>
          Done
        </button>
      </div>
    </div>
  );
}

const shortDate = (t: number) =>
  new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const longDate = (t: number) =>
  new Date(t).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
