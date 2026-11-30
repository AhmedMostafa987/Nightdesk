// Core data model for Nightdesk. Shared between notes + tasks and (later) Supabase.

export type CardColor =
  | 'paper'
  | 'amber'
  | 'teal'
  | 'rose'
  | 'violet'
  | 'slate';

export const CARD_COLORS: CardColor[] = [
  'paper',
  'amber',
  'teal',
  'rose',
  'violet',
  'slate',
];

export interface Note {
  id: string;
  title: string;
  body: string; // markdown
  tags: string[];
  color: CardColor;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
}

export type TaskPriority = 'low' | 'normal' | 'high';

export interface Task {
  id: string;
  text: string;
  done: boolean;
  priority: TaskPriority;
  createdAt: number;
  completedAt: number | null;
  dueDate: number | null;
}

export type View = 'notes' | 'tasks';
