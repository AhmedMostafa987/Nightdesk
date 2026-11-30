import type { Note, View } from '../types';
import {
  IconMoon,
  IconNote,
  IconPin,
  IconPlus,
  IconSearch,
  IconSun,
  IconTasks,
} from './Icons';

export default function Sidebar({
  open,
  view,
  setView,
  query,
  setQuery,
  tags,
  tagCounts,
  activeTag,
  setActiveTag,
  theme,
  toggleTheme,
  noteCount,
  taskCount,
  pinnedNotes,
  recentNotes,
  onQuickAdd,
  onFocusNote,
}: {
  open: boolean;
  view: View;
  setView: (v: View) => void;
  query: string;
  setQuery: (q: string) => void;
  tags: string[];
  tagCounts: Record<string, number>;
  activeTag: string | null;
  setActiveTag: (t: string | null) => void;
  theme: string;
  toggleTheme: () => void;
  noteCount: number;
  taskCount: number;
  pinnedNotes: Note[];
  recentNotes: Note[];
  onQuickAdd: () => void;
  onFocusNote: (id: string) => void;
}) {
  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand">
        <div className="brand-name">
          night<span>desk</span>
        </div>
      </div>

      <button className="quick-add" onClick={onQuickAdd}>
        <IconPlus size={16} /> New note
      </button>

      <div className="search">
        <span className="search-icon">
          <IconSearch />
        </span>
        <input
          placeholder={view === 'notes' ? 'Search notes…' : 'Search tasks…'}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="view-toggle" role="tablist">
        <button
          role="tab"
          aria-selected={view === 'notes'}
          className={view === 'notes' ? 'active' : ''}
          onClick={() => setView('notes')}
        >
          <IconNote size={15} /> Notes <span className="count">{noteCount}</span>
        </button>
        <button
          role="tab"
          aria-selected={view === 'tasks'}
          className={view === 'tasks' ? 'active' : ''}
          onClick={() => setView('tasks')}
        >
          <IconTasks size={15} /> Tasks <span className="count">{taskCount}</span>
        </button>
      </div>

      <div className="rail-scroll">
        {view === 'notes' && pinnedNotes.length > 0 && (
          <section className="rail-section">
            <div className="rail-label">Bookmarks</div>
            {pinnedNotes.map((n) => (
              <button
                key={n.id}
                className="rail-item"
                onClick={() => onFocusNote(n.id)}
              >
                <span className={`rail-dot tint-${n.color}`} />
                <span className="rail-item-title">{n.title.trim() || 'Untitled'}</span>
              </button>
            ))}
          </section>
        )}

        {view === 'notes' && tags.length > 0 && (
          <section className="rail-section">
            <div className="rail-label">Tags</div>
            <div className="tags">
              <button
                className={`tag-chip ${activeTag === null ? 'active' : ''}`}
                onClick={() => setActiveTag(null)}
              >
                all
              </button>
              {tags.map((t) => (
                <button
                  key={t}
                  className={`tag-chip ${activeTag === t ? 'active' : ''}`}
                  onClick={() => setActiveTag(activeTag === t ? null : t)}
                >
                  #{t}
                  <span className="tag-count">{tagCounts[t] ?? 0}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {view === 'notes' && recentNotes.length > 0 && (
          <section className="rail-section">
            <div className="rail-label">Recent</div>
            {recentNotes.map((n) => (
              <button
                key={n.id}
                className="rail-item"
                onClick={() => onFocusNote(n.id)}
              >
                {n.pinned ? <IconPin size={12} /> : <span className="rail-dot muted" />}
                <span className="rail-item-title">{n.title.trim() || 'Untitled'}</span>
              </button>
            ))}
          </section>
        )}
      </div>

      <div className="sidebar-foot">
        <button className="icon-btn" onClick={toggleTheme}>
          {theme === 'dark' ? <IconSun /> : <IconMoon />}
          {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </div>
      <div className="sync-note">Saved on this device · cloud sync coming in phase 5</div>
    </aside>
  );
}
