import React, { createContext, useContext } from 'react';
import type { FormulaColor, LightChannel } from '../animation/timeline';

export type TreeChannelMode = 'base' | LightChannel;

export const TreeChannelContext = createContext<TreeChannelMode>('base');

export function channelClass(ch: FormulaColor, mode: TreeChannelMode = 'base'): string {
  if (ch === 'W') return 'ch-W';
  if (mode === 'base') {
    return `ch-${ch}-base`;
  }
  return `ch-${ch}-lit`;
}

/** Wraps SVG math primitives in a live-lit color channel group */
export const Ch: React.FC<{
  c?: FormulaColor;
  x?: number;
  y?: number;
  children: React.ReactNode;
}> = ({ c = 'W', x = 0, y = 0, children }) => {
  const mode = useContext(TreeChannelContext);
  if (mode !== 'base' && c !== mode) {
    return null;
  }
  return (
    <g
      className={channelClass(c, mode)}
      transform={x !== 0 || y !== 0 ? `translate(${x}, ${y})` : undefined}
    >
      {children}
    </g>
  );
};

/** Monoline hand-lettered text glyph(s) */
export const Txt: React.FC<{
  x?: number;
  y?: number;
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
  c?: FormulaColor;
  italic?: boolean;
  children: React.ReactNode;
}> = ({ x = 0, y = 0, size = 30, anchor = 'start', c, italic = false, children }) => {
  const el = (
    <text
      x={x}
      y={y}
      fontSize={size}
      textAnchor={anchor}
      fill="currentColor"
      className="physics-tree-font"
      fontStyle={italic ? 'italic' : 'normal'}
    >
      {children}
    </text>
  );
  return c ? <Ch c={c}>{el}</Ch> : el;
};

/** Hand-drawn horizontal fraction bar */
export const Bar: React.FC<{
  x: number;
  y: number;
  w: number;
  strokeWidth?: number;
  c?: FormulaColor;
}> = ({ x, y, w, strokeWidth = 2.6, c }) => {
  // Subtle organic hand-drawn slight wave in the fraction bar
  const midX = x + w * 0.5;
  const d = `M ${x} ${y} Q ${midX} ${y - 0.8} ${x + w} ${y + 0.3}`;
  const el = (
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  );
  return c ? <Ch c={c}>{el}</Ch> : el;
};

/** Hand-drawn vector arrow placed directly above a symbol centered at (cx, topY) */
export const VecArrow: React.FC<{
  cx: number;
  y: number;
  w?: number;
  c?: FormulaColor;
}> = ({ cx, y, w = 20, c }) => {
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const d = `M ${x0} ${y} L ${x1} ${y} M ${x1 - 5.5} ${y - 4.2} L ${x1} ${y} L ${x1 - 5.5} ${y + 3.8}`;
  const el = (
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
  return c ? <Ch c={c}>{el}</Ch> : el;
};

/** Hand-drawn operator hat (^) for Ĥ */
export const OperatorHat: React.FC<{
  cx: number;
  y: number;
  w?: number;
  c?: FormulaColor;
}> = ({ cx, y, w = 18, c }) => {
  const half = w / 2;
  const d = `M ${cx - half} ${y + 5} L ${cx} ${y - 3.5} L ${cx + half} ${y + 5}`;
  const el = (
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
  return c ? <Ch c={c}>{el}</Ch> : el;
};

/** Hand-drawn square root radical starting at (x, y) covering width `w` and height `h` */
export const Radical: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  strokeWidth?: number;
  c?: FormulaColor;
}> = ({ x, y, w, h, strokeWidth = 2.6, c }) => {
  // Starts with small tick, dips to bottom-left, rises steeply to top-left roof, then extends right
  const tickY = y + h * 0.56;
  const bottomY = y + h;
  const d = `M ${x} ${tickY} L ${x + 5} ${tickY - 3} L ${x + 12} ${bottomY} L ${x + 21} ${y} L ${x + 21 + w} ${y}`;
  const el = (
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
  return c ? <Ch c={c}>{el}</Ch> : el;
};

/** Hand-drawn closed contour integral ∮ */
export const ContourIntegral: React.FC<{
  x: number;
  y: number;
  h?: number;
  c?: FormulaColor;
}> = ({ x, y, h = 56, c }) => {
  const top = y - h * 0.55;
  const bot = y + h * 0.45;
  const mid = y - h * 0.05;
  const el = (
    <g>
      <path
        d={`M ${x + 13} ${top + 4} C ${x + 9} ${top - 5}, ${x + 3} ${top + 1}, ${x + 3} ${top + 12} L ${x - 2} ${bot - 10} C ${x - 3} ${bot + 2}, ${x - 9} ${bot + 5}, ${x - 12} ${bot - 2}`}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.8}
        strokeLinecap="round"
      />
      <ellipse
        cx={x + 0.5}
        cy={mid}
        rx={7.2}
        ry={8.2}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
      />
    </g>
  );
  return c ? <Ch c={c}>{el}</Ch> : el;
};

/** Hand-drawn Nabla (∇) inverted triangle */
export const Nabla: React.FC<{
  x: number;
  y: number;
  size?: number;
  c?: FormulaColor;
}> = ({ x, y, size = 24, c }) => {
  const topY = y - size * 0.82;
  const botY = y;
  const half = size * 0.48;
  const d = `M ${x - half} ${topY} L ${x + half} ${topY} L ${x} ${botY} Z`;
  const el = (
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
  return c ? <Ch c={c}>{el}</Ch> : el;
};

/** Hand-drawn right implication arrow (→) */
export const RightArrow: React.FC<{
  x: number;
  y: number;
  w?: number;
  c?: FormulaColor;
}> = ({ x, y, w = 22, c }) => {
  const d = `M ${x} ${y} L ${x + w} ${y} M ${x + w - 7} ${y - 5.5} L ${x + w} ${y} L ${x + w - 7} ${y + 5.5}`;
  const el = (
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
  return c ? <Ch c={c}>{el}</Ch> : el;
};

/** Hand-drawn reduced Planck constant ħ */
export const HBar: React.FC<{
  x: number;
  y: number;
  size?: number;
  c?: FormulaColor;
}> = ({ x, y, size = 30, c }) => {
  const el = (
    <g>
      <text
        x={x}
        y={y}
        fontSize={size}
        fill="currentColor"
        className="physics-tree-font"
      >
        h
      </text>
      <path
        d={`M ${x - 2.5} ${y - size * 0.56} L ${x + size * 0.44} ${y - size * 0.72}`}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.3}
        strokeLinecap="round"
      />
    </g>
  );
  return c ? <Ch c={c}>{el}</Ch> : el;
};

/** Hand-drawn vertical absolute value bars |...| */
export const AbsBar: React.FC<{
  x: number;
  y0: number;
  y1: number;
  c?: FormulaColor;
}> = ({ x, y0, y1, c }) => {
  const el = (
    <path
      d={`M ${x} ${y0} L ${x} ${y1}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
    />
  );
  return c ? <Ch c={c}>{el}</Ch> : el;
};
