import { useMemo, useState } from 'react';
import type { Task, TaskPriority } from '../types';
import { IconCheck, IconPlus, IconTrash } from './Icons';

const PRIOS: TaskPriority[] = ['normal', 'high', 'low'];
const rank = { high: 0, normal: 1, low: 2 } as const;

const startOfDay = (t: number) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
const toInput = (t: number | null) => {
  if (!t) return '';
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
};
const fromInput = (v: string): number | null => {
  if (!v) return null;
  const [y, m, d] = v.split('-').map(Number);
  return new Date(y, m - 1, d, 12).getTime();
};
const dueLabel = (t: number | null) => {
  if (!t) return null;
  const today = startOfDay(Date.now());
  const day = startOfDay(t);
  const diff = Math.round((day - today) / 86400000);
  if (diff < 0) return `${-diff}d overdue`;
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff < 7)
    return new Date(t).toLocaleDateString(undefined, { weekday: 'short' });
  return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

type Bucket = 'overdue' | 'today' | 'upcoming' | 'someday' | 'done';
const bucketOf = (t: Task): Bucket => {
  if (t.done) return 'done';
  if (!t.dueDate) return 'someday';
  const today = startOfDay(Date.now());
  const day = startOfDay(t.dueDate);
  if (day < today) return 'overdue';
  if (day === today) return 'today';
  return 'upcoming';
};
const GROUPS: { key: Bucket; label: string }[] = [
  { key: 'overdue', label: 'Overdue' },
  { key: 'today', label: 'Today' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'someday', label: 'Someday' },
  { key: 'done', label: 'Done' },
];

export default function TaskPanel({
  tasks,
  onAdd,
  onToggle,
  onDelete,
  onCyclePriority,
  onSetDue,
  query,
}: {
  tasks: Task[];
  onAdd: (text: string, priority: TaskPriority, dueDate: number | null) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onCyclePriority: (id: string) => void;
  onSetDue: (id: string, dueDate: number | null) => void;
  query: string;
}) {
  const [text, setText] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('normal');
  const [due, setDue] = useState('');

  const q = query.trim().toLowerCase();
  const filtered = useMemo(
    () => (q ? tasks.filter((t) => t.text.toLowerCase().includes(q)) : tasks),
    [tasks, q],
  );

  const grouped = useMemo(() => {
    const g: Record<Bucket, Task[]> = {
      overdue: [], today: [], upcoming: [], someday: [], done: [],
    };
    filtered.forEach((t) => g[bucketOf(t)].push(t));
    const sortOpen = (a: Task, b: Task) =>
      rank[a.priority] - rank[b.priority] ||
      (a.dueDate ?? Infinity) - (b.dueDate ?? Infinity) ||
      b.createdAt - a.createdAt;
    (['overdue', 'today', 'upcoming', 'someday'] as Bucket[]).forEach((k) =>
      g[k].sort(sortOpen),
    );
    g.done.sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0));
    return g;
  }, [filtered]);

  const submit = () => {
    const v = text.trim();
    if (!v) return;
    onAdd(v, priority, fromInput(due));
    setText('');
    setDue('');
  };

  const empty = filtered.length === 0;

  return (
    <div className="notepad">
      <div className="notepad-binding" aria-hidden="true">
        {Array.from({ length: 11 }).map((_, i) => (
          <span key={i} className="ring" />
        ))}
      </div>
      <div className="notepad-body">
        <div className="task-add">
          <button
            className={`task-prio prio-${priority}`}
            title={`Priority: ${priority} (click to change)`}
            onClick={() => setPriority(PRIOS[(PRIOS.indexOf(priority) + 1) % PRIOS.length])}
          />
          <input
            placeholder="What needs to be done?"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
          />
          <input
            className="task-add-date"
            type="date"
            value={due}
            title="Due date (optional)"
            onChange={(e) => setDue(e.target.value)}
          />
          <button className="task-add-btn" onClick={submit}>
            <IconPlus size={15} /> Add
          </button>
        </div>

        {empty ? (
          <div className="notepad-empty">
            <div className="notepad-empty-mark">✻</div>
            <h3>{q ? 'No matching tasks' : 'A clear desk'}</h3>
            <p>
              {q
                ? 'Try a different search.'
                : 'Jot the first thing above. Set a priority with the dot, a due date with the calendar.'}
            </p>
          </div>
        ) : (
          GROUPS.map(({ key, label }) =>
            grouped[key].length === 0 ? null : (
              <section key={key} className="task-group">
                <div className={`task-section-label ${key}`}>
                  {label} · {grouped[key].length}
                </div>
                {grouped[key].map((t) => (
                  <TaskRow
                    key={t.id}
                    task={t}
                    onToggle={onToggle}
                    onDelete={onDelete}
                    onCyclePriority={onCyclePriority}
                    onSetDue={onSetDue}
                  />
                ))}
              </section>
            ),
          )
        )}
      </div>
    </div>
  );
}

function TaskRow({
  task,
  onToggle,
  onDelete,
  onCyclePriority,
  onSetDue,
}: {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onCyclePriority: (id: string) => void;
  onSetDue: (id: string, dueDate: number | null) => void;
}) {
  const label = dueLabel(task.dueDate);
  const overdue = !task.done && task.dueDate && startOfDay(task.dueDate) < startOfDay(Date.now());
  return (
    <div className={`task-row ${task.done ? 'done' : ''}`}>
      <button
        className={`task-check ${task.done ? 'done' : ''}`}
        onClick={() => onToggle(task.id)}
        aria-label={task.done ? 'Mark as not done' : 'Mark as done'}
      >
        {task.done && <IconCheck size={14} />}
      </button>
      {!task.done && (
        <button
          className={`task-prio prio-${task.priority}`}
          onClick={() => onCyclePriority(task.id)}
          title={`Priority: ${task.priority}`}
        />
      )}
      <span className="task-text">{task.text}</span>

      <label className={`task-due ${overdue ? 'overdue' : ''} ${label ? '' : 'unset'}`}>
        <span>{label ?? '+ date'}</span>
        <input
          type="date"
          value={toInput(task.dueDate)}
          onChange={(e) => onSetDue(task.id, fromInput(e.target.value))}
          aria-label="Set due date"
        />
      </label>

      <button className="task-del" onClick={() => onDelete(task.id)} aria-label="Delete task">
        <IconTrash size={15} />
      </button>
    </div>
  );
}
