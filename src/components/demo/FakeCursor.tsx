"use client";

export type CursorState = { x: number; y: number; show: boolean; click: boolean; ms: number };

export const HIDDEN_CURSOR: CursorState = { x: 640, y: 430, show: false, click: false, ms: 0 };

/** An animated mouse pointer positioned in canvas coordinates. */
export default function FakeCursor({ cursor }: { cursor: CursorState }) {
  return (
    <div
      className="pointer-events-none absolute"
      style={{
        left: cursor.x,
        top: cursor.y,
        opacity: cursor.show ? 1 : 0,
        transition: `left ${cursor.ms}ms cubic-bezier(0.45, 0, 0.2, 1), top ${cursor.ms}ms cubic-bezier(0.45, 0, 0.2, 1), opacity 250ms`,
        zIndex: 50,
      }}
    >
      {cursor.click && <span className="intake-ripple absolute -left-5 -top-5 h-10 w-10 rounded-full border-2 border-white" />}
      <svg
        width="26"
        height="30"
        viewBox="0 0 26 30"
        style={{
          transform: cursor.click ? "scale(0.85)" : "scale(1)",
          transition: "transform 120ms",
          filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.35))",
        }}
      >
        <path d="M2 2 L2 24 L8 18.5 L12.5 28 L16.5 26.2 L12 17 L20 17 Z" fill="#111" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export function CtrlButton({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/[0.08] hover:text-slate-100"
    >
      {children}
      {label}
    </button>
  );
}
