/* A hand-built, warm illustrated desk: a book (the only clickable thing) on a
   wooden desk, with a coffee mug, a pen, and soft window light. Pure SVG so it
   stays crisp and I can place every element by exact coordinate. */

export default function DeskScene({
  onOpen,
  count,
}: {
  onOpen: () => void;
  count: number;
}) {
  return (
    <div className="desk-scene">
      <svg
        viewBox="0 0 1200 760"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="A notebook on a desk"
      >
        <defs>
          <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ece0c8" />
            <stop offset="1" stopColor="#e0cea9" />
          </linearGradient>
          <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c99a61" />
            <stop offset="0.5" stopColor="#b5834b" />
            <stop offset="1" stopColor="#9a6a37" />
          </linearGradient>
          <linearGradient id="cover" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6b4a37" />
            <stop offset="1" stopColor="#4d3527" />
          </linearGradient>
          <linearGradient id="pages" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6eeda" />
            <stop offset="1" stopColor="#e4d7ba" />
          </linearGradient>
          <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fff6e2" stopOpacity="0.95" />
            <stop offset="1" stopColor="#fff6e2" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="mug" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f2ede4" />
            <stop offset="0.55" stopColor="#e7ded0" />
            <stop offset="0.56" stopColor="#c9b596" />
            <stop offset="1" stopColor="#bda884" />
          </linearGradient>
          <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <filter id="soft2" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="26" />
          </filter>
        </defs>

        {/* wall + desk */}
        <rect x="0" y="0" width="1200" height="392" fill="url(#wall)" />
        <rect x="0" y="360" width="1200" height="400" fill="url(#wood)" />
        {/* wood grain */}
        <g stroke="#8c6031" strokeOpacity="0.18" strokeWidth="2" fill="none">
          <path d="M0 430 C 300 424, 900 438, 1200 430" />
          <path d="M0 500 C 400 494, 800 508, 1200 500" />
          <path d="M0 578 C 350 572, 850 586, 1200 578" />
          <path d="M0 660 C 300 654, 900 668, 1200 660" />
        </g>
        <rect x="0" y="360" width="1200" height="6" fill="#7c5326" opacity="0.5" />

        {/* window light (upper right) */}
        <ellipse cx="980" cy="150" rx="360" ry="300" fill="url(#glow)" filter="url(#soft2)" />
        <g stroke="#fff4dd" strokeOpacity="0.35" strokeWidth="6">
          <line x1="860" y1="20" x2="860" y2="330" />
          <line x1="1030" y1="20" x2="1030" y2="330" />
        </g>

        {/* coffee mug */}
        <ellipse cx="905" cy="470" rx="115" ry="26" fill="#3a250f" opacity="0.28" filter="url(#soft)" />
        <path
          d="M835 360 h150 a14 14 0 0 1 14 14 v78 a89 40 0 0 1 -178 0 v-78 a14 14 0 0 1 14 -14 z"
          fill="url(#mug)"
        />
        <path d="M999 378 a44 40 0 0 1 0 74 v-20 a26 24 0 0 0 0 -34 z" fill="#ddd0bd" />
        <ellipse cx="910" cy="360" rx="89" ry="26" fill="#e9e1d3" />
        <ellipse cx="910" cy="362" rx="74" ry="20" fill="#6f4a2e" />
        <ellipse cx="910" cy="360" rx="74" ry="20" fill="#7d5636" />

        {/* pen */}
        <g transform="rotate(24 1010 610)">
          <rect x="905" y="600" width="210" height="15" rx="7.5" fill="#161616" />
          <rect x="905" y="600" width="150" height="15" rx="7.5" fill="#242424" />
          <path d="M1115 600 l26 7.5 -26 7.5 z" fill="#c9c9c9" />
          <rect x="928" y="598" width="6" height="30" rx="3" fill="#c9c9c9" />
        </g>

        {/* ---- BOOK (the only interactive element) ---- */}
        <g className="scene-book" onClick={onOpen} tabIndex={0} role="button" aria-label="Open notebook">
          {/* soft ground shadow */}
          <ellipse cx="530" cy="612" rx="290" ry="52" fill="#2a1a0c" opacity="0.34" filter="url(#soft)" />
          {/* page block thickness (front + fore-edge) */}
          <polygon points="345,605 760,585 760,611 345,631" fill="url(#pages)" />
          <polygon points="720,415 760,585 760,611 720,441" fill="#e7dabd" />
          <g stroke="#c9b78f" strokeWidth="1.4" opacity="0.7">
            <line x1="350" y1="612" x2="756" y2="592" />
            <line x1="352" y1="619" x2="757" y2="599" />
          </g>
          {/* the cover */}
          <polygon points="380,430 720,415 760,585 345,605" fill="url(#cover)" />
          {/* linen sheen */}
          <polygon points="380,430 720,415 760,585 345,605" fill="#fff" opacity="0.05" />
          {/* spine (bound left edge) */}
          <polygon points="380,430 345,605 372,608 405,433" fill="#3d2a20" />
          {/* embossed title frame */}
          <polygon
            points="430,470 690,458 718,558 405,573"
            fill="none"
            stroke="#caa886"
            strokeOpacity="0.5"
            strokeWidth="2"
          />
          <text
            x="555"
            y="525"
            textAnchor="middle"
            transform="rotate(-2.2 555 520)"
            fontFamily="Fraunces, Georgia, serif"
            fontSize="40"
            fontWeight="600"
            fill="#e7d3b6"
          >
            Nightdesk
          </text>
          {/* ribbon bookmark */}
          <polygon points="662,420 686,418 700,660 672,662" fill="#c98b5a" />
        </g>

        {/* hint */}
        <text
          x="530"
          y="712"
          textAnchor="middle"
          fontFamily="'JetBrains Mono', monospace"
          fontSize="17"
          letterSpacing="3"
          fill="#5a3f24"
          opacity="0.75"
        >
          {count} NOTES · CLICK THE BOOK TO OPEN
        </text>
      </svg>
    </div>
  );
}
