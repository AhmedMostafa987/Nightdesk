import { useRef } from 'react';
import type { Note } from '../types';

// A physical paper card. On pointer move it tilts toward the cursor and lifts
// off the desk (translateZ), and the specular highlight (--gx/--gy) tracks the
// pointer so the light appears to slide across the paper. This is the signature.
export default function NoteCard({
  note,
  onOpen,
}: {
  note: Note;
  onOpen: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width; // 0..1
    const py = (e.clientY - r.top) / r.height;
    const rotY = (px - 0.5) * 11; // tilt left/right
    const rotX = (0.5 - py) * 11; // tilt up/down
    const lift = note.pinned ? 34 : 24;
    el.style.transform = `translateZ(${lift}px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    el.style.setProperty('--gx', `${px * 100}%`);
    el.style.setProperty('--gy', `${py * 100}%`);
  };

  const reset = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = note.pinned ? 'translateZ(10px)' : 'translateZ(0)';
  };

  const preview = note.body.replace(/[#*`>_\-[\]]/g, '').trim();
  const date = new Date(note.updatedAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="card-wrap">
      <div
        ref={ref}
        className={`card tint-${note.color} ${note.pinned ? 'pinned' : ''}`}
        style={{ transform: note.pinned ? 'translateZ(10px)' : undefined }}
        onPointerMove={move}
        onPointerLeave={reset}
        onClick={onOpen}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen();
          }
        }}
      >
        {note.pinned && <span className="card-pin" aria-label="Pinned" />}
        {note.title && <div className="card-title">{note.title}</div>}
        {preview && <div className="card-body">{preview}</div>}
        {note.tags.length > 0 && (
          <div className="card-tags">
            {note.tags.map((t) => (
              <span key={t}>#{t}</span>
            ))}
          </div>
        )}
        <div className="card-date">{date}</div>
      </div>
    </div>
  );
}
