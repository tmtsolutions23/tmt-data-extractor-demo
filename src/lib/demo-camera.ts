// Shared "camera" math for the windowed demos: a fixed 1280×800 canvas is scaled and
// panned inside a responsive viewport so a target rectangle fills the frame.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

export type Rect = { x: number; y: number; w: number; h: number };

export const FULL_SHOT: Rect = { x: 0, y: 0, w: CANVAS_W, h: CANVAS_H };

/** Viewport height for a given width: 16:10 on desktop, taller on phones. */
export function stageHeight(vw: number) {
  return vw >= 640 ? Math.round(vw * 0.625) : Math.min(Math.round(vw * 1.55), 620);
}

export function cameraTransform(r: Rect, vw: number, vh: number) {
  if (!vw || !vh) return "none";
  const s = Math.min(vw / r.w, vh / r.h);
  const cw = CANVAS_W * s;
  const ch = CANVAS_H * s;
  let tx = vw / 2 - (r.x + r.w / 2) * s;
  let ty = vh / 2 - (r.y + r.h / 2) * s;
  tx = cw >= vw ? Math.min(0, Math.max(vw - cw, tx)) : (vw - cw) / 2;
  ty = ch >= vh ? Math.min(0, Math.max(vh - ch, ty)) : (vh - ch) / 2;
  return `translate(${tx}px, ${ty}px) scale(${s})`;
}
