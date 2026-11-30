import { useEffect, useMemo, useState } from 'react';
import Sidebar from './components/Sidebar';
import Notebook from './components/Notebook';
import TaskPanel from './components/TaskPanel';
import { IconMenu } from './components/Icons';
import { uid, useLocalStorage } from './useLocalStorage';
import type { Note, Task, TaskPriority, View } from './types';

const seedNotes: Note[] = [
  {
    id: uid(),
    title: 'Welcome to Nightdesk',
    body:
      'This is your notebook. Tap the book to open it, then flip through your notes with the arrows.\n\n- The **left page** of the first spread is your index\n- Tap any page to write on it\n- Bookmark a note to pin a coloured tab on the edge',
    tags: ['welcome'],
    color: 'amber',
    pinned: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: uid(),
    title: 'Groceries',
    body: '- Coffee beans\n- Oat milk\n- Olive oil\n- Something green',
    tags: ['daily'],
    color: 'teal',
    pinned: false,
    createdAt: Date.now() - 1,
    updatedAt: Date.now() - 1,
  },
];

const seedTasks: Task[] = [
  { id: uid(), text: 'Finish the quarterly report', done: false, priority: 'high', createdAt: Date.now(), completedAt: null, dueDate: Date.now() },
  { id: uid(), text: 'Reply to Sam about the demo', done: false, priority: 'normal', createdAt: Date.now() - 1, completedAt: null, dueDate: null },
  { id: uid(), text: 'Water the plants', done: true, priority: 'low', createdAt: Date.now() - 2, completedAt: Date.now() - 1, dueDate: null },
];

export default function App() {
  const [notes, setNotes] = useLocalStorage<Note[]>('nightdesk.notes', seedNotes);
  const [tasks, setTasks] = useLocalStorage<Task[]>('nightdesk.tasks', seedTasks);
  const [theme, setTheme] = useLocalStorage<string>('nightdesk.theme', 'dark');

  const [view, setView] = useState<View>('notes');
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [focusNoteId, setFocusNoteId] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    setNotes((p) =>
      p.filter((n) => n.title.trim() || n.body.trim() || n.tags.length > 0),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const allTags = useMemo(
    () => [...new Set(notes.flatMap((n) => n.tags))].sort(),
    [notes],
  );
  const tagCounts = useMemo(() => {
    const m: Record<string, number> = {};
    notes.forEach((n) => n.tags.forEach((t) => (m[t] = (m[t] || 0) + 1)));
    return m;
  }, [notes]);
  const pinnedNotes = useMemo(() => notes.filter((n) => n.pinned), [notes]);
  const recentNotes = useMemo(
    () => [...notes].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 5),
    [notes],
  );

  // ---- note actions ----
  const createNote = (): Note => {
    const now = Date.now();
    const n: Note = {
      id: uid(),
      title: '',
      body: '',
      tags: activeTag ? [activeTag] : [],
      color: 'paper',
      pinned: false,
      createdAt: now,
      updatedAt: now,
    };
    setNotes((p) => [n, ...p]);
    return n;
  };
  const saveNote = (id: string, patch: Partial<Note>) =>
    setNotes((p) =>
      p.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n)),
    );
  const deleteNote = (id: string) =>
    setNotes((p) => p.filter((n) => n.id !== id));

  const focusNote = (id: string) => {
    setView('notes');
    setMenuOpen(false);
    setFocusNoteId(id);
  };
  const quickAdd = () => {
    const n = createNote();
    focusNote(n.id);
  };

  // ---- task actions ----
  const addTask = (text: string, priority: TaskPriority, dueDate: number | null) =>
    setTasks((p) => [
      { id: uid(), text, done: false, priority, createdAt: Date.now(), completedAt: null, dueDate },
      ...p,
    ]);
  const toggleTask = (id: string) =>
    setTasks((p) =>
      p.map((t) =>
        t.id === id
          ? { ...t, done: !t.done, completedAt: !t.done ? Date.now() : null }
          : t,
      ),
    );
  const deleteTask = (id: string) =>
    setTasks((p) => p.filter((t) => t.id !== id));
  const cyclePriority = (id: string) => {
    const order: TaskPriority[] = ['normal', 'high', 'low'];
    setTasks((p) =>
      p.map((t) =>
        t.id === id
          ? { ...t, priority: order[(order.indexOf(t.priority) + 1) % 3] }
          : t,
      ),
    );
  };
  const setTaskDue = (id: string, dueDate: number | null) =>
    setTasks((p) => p.map((t) => (t.id === id ? { ...t, dueDate } : t)));

  const openTaskCount = tasks.filter((t) => !t.done).length;

  return (
    <div className="app">
      <Sidebar
        open={menuOpen}
        view={view}
        setView={(v) => {
          setView(v);
          setMenuOpen(false);
        }}
        query={query}
        setQuery={setQuery}
        tags={allTags}
        tagCounts={tagCounts}
        activeTag={activeTag}
        setActiveTag={setActiveTag}
        theme={theme}
        toggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        noteCount={notes.length}
        taskCount={openTaskCount}
        pinnedNotes={pinnedNotes}
        recentNotes={recentNotes}
        onQuickAdd={quickAdd}
        onFocusNote={focusNote}
      />

      <main className="desk">
        <div className="mobile-bar">
          <button className="icon-btn" onClick={() => setMenuOpen((o) => !o)}>
            <IconMenu />
          </button>
          <div className="brand-name" style={{ fontSize: '1.1rem' }}>
            night<span style={{ color: 'var(--lamp)' }}>desk</span>
          </div>
        </div>

        <div className="board">
          {view === 'notes' ? (
            <Notebook
              notes={notes}
              onCreate={createNote}
              onSave={saveNote}
              onDelete={deleteNote}
              query={query}
              activeTag={activeTag}
              onClearFilter={() => {
                setQuery('');
                setActiveTag(null);
              }}
              focusNoteId={focusNoteId}
              onFocusHandled={() => setFocusNoteId(null)}
            />
          ) : (
            <TaskPanel
              tasks={tasks}
              onAdd={addTask}
              onToggle={toggleTask}
              onDelete={deleteTask}
              onCyclePriority={cyclePriority}
              onSetDue={setTaskDue}
              query={query}
            />
          )}
        </div>
      </main>
    </div>
  );
}
