// Small inline icon set — no external icon library, keeps the bundle lean.
type P = { size?: number };
const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

export const IconSearch = ({ size = 16 }: P) => (
  <svg {...base(size)}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);
export const IconNote = ({ size = 16 }: P) => (
  <svg {...base(size)}>
    <path d="M5 3h9l5 5v13H5z" />
    <path d="M14 3v5h5" />
    <path d="M8 13h7M8 17h5" />
  </svg>
);
export const IconCheck = ({ size = 16 }: P) => (
  <svg {...base(size)}>
    <path d="m5 12 4.5 4.5L19 6" />
  </svg>
);
export const IconTasks = ({ size = 16 }: P) => (
  <svg {...base(size)}>
    <path d="M4 6.5 6 8.5 9.5 5" />
    <path d="M4 15.5 6 17.5 9.5 14" />
    <path d="M13 7h7M13 16h7" />
  </svg>
);
export const IconPlus = ({ size = 16 }: P) => (
  <svg {...base(size)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const IconPin = ({ size = 16 }: P) => (
  <svg {...base(size)}>
    <path d="M9 3h6l-1 6 3 3v2H7v-2l3-3z" />
    <path d="M12 14v7" />
  </svg>
);
export const IconTrash = ({ size = 16 }: P) => (
  <svg {...base(size)}>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
  </svg>
);
export const IconSun = ({ size = 16 }: P) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19" />
  </svg>
);
export const IconMoon = ({ size = 16 }: P) => (
  <svg {...base(size)}>
    <path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z" />
  </svg>
);
export const IconMenu = ({ size = 20 }: P) => (
  <svg {...base(size)}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);
export const IconClose = ({ size = 18 }: P) => (
  <svg {...base(size)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
export const IconBold = ({ size = 16 }: P) => (
  <svg {...base(size)}>
    <path d="M7 5h5.5a3.5 3.5 0 0 1 0 7H7zM7 12h6.5a3.5 3.5 0 0 1 0 7H7z" />
  </svg>
);
export const IconItalic = ({ size = 16 }: P) => (
  <svg {...base(size)}>
    <path d="M14 5h5M6 19h5M14.5 5 10 19" />
  </svg>
);
export const IconCode = ({ size = 16 }: P) => (
  <svg {...base(size)}>
    <path d="m9 8-4 4 4 4M15 8l4 4-4 4" />
  </svg>
);
export const IconHeading = ({ size = 16 }: P) => (
  <svg {...base(size)}>
    <path d="M6 5v14M16 5v14M6 12h10" />
  </svg>
);
export const IconBullet = ({ size = 16 }: P) => (
  <svg {...base(size)}>
    <path d="M9 6h11M9 12h11M9 18h11" />
    <circle cx="4.5" cy="6" r="1.1" />
    <circle cx="4.5" cy="12" r="1.1" />
    <circle cx="4.5" cy="18" r="1.1" />
  </svg>
);
export const IconCheckSquare = ({ size = 16 }: P) => (
  <svg {...base(size)}>
    <path d="M3.5 7 5 8.5 8 5.5" />
    <path d="M3.5 16 5 17.5 8 14.5" />
    <path d="M12 7h8M12 16h8" />
  </svg>
);
export const IconQuote = ({ size = 16 }: P) => (
  <svg {...base(size)}>
    <path d="M6 7h4v4c0 2.2-1.3 3.5-3.5 4M14 7h4v4c0 2.2-1.3 3.5-3.5 4" />
  </svg>
);
export const IconChevronLeft = ({ size = 22 }: P) => (
  <svg {...base(size)}>
    <path d="m15 6-6 6 6 6" />
  </svg>
);
export const IconChevronRight = ({ size = 22 }: P) => (
  <svg {...base(size)}>
    <path d="m9 6 6 6-6 6" />
  </svg>
);
