import {
  getChannelGlowStyle,
  getChannelRgb,
} from '../animation/timeline';
import { getSantaFlightPose, getThrownGifts } from '../animation/santaFlight';
import {
  CARD_LANGUAGES,
  generateHolidayCodeLines,
  getCardTheme,
  getOccasionHeadline,
  type HolidayCardConfig,
} from './greetingCard';

const CARD_WIDTH = 1200;
const CARD_HEIGHT = 675;

function wrapCodeLine(ctx: CanvasRenderingContext2D, line: string, maxWidth: number): string[] {
  if (ctx.measureText(line).width <= maxWidth) return [line];
  const indentMatch = line.match(/^(\s*)/);
  const indent = (indentMatch ? indentMatch[1] : '') + '  ';
  const words = line.split(' ');
  const out: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) out.push(current);
      current = `${indent}${word}`;
    }
  }
  if (current) out.push(current);
  return out;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Clones the exact live main Programming Christmas Tree SVG (star, teal garland,
 * all 14 rows of glowing programming code, trunk, 6 code gifts, flying Santa & reindeer,
 * thrown gifts, and crescent moon) and rasterizes it into an HTMLImageElement so the
 * greeting card displays the exact same tree seen on the main screen.
 */
async function snapshotMainTreeImage(): Promise<HTMLImageElement | null> {
  if (typeof document === 'undefined') return null;
  const liveSvg = document.querySelector<SVGSVGElement>('[data-testid="physics-tree-svg"]');
  if (!liveSvg) return null;

  const clone = liveSvg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', '1080');
  clone.setAttribute('height', '1550');
  clone.setAttribute('viewBox', '0 -110 1080 1550');

  // Ensure all channels glow vividly on the greeting card even if opened during a blackout beat
  const colorR = getChannelRgb('R', 1);
  const glowR = getChannelGlowStyle('R', 1);
  const colorG = getChannelRgb('G', 1);
  const glowG = getChannelGlowStyle('G', 1);
  const colorY = getChannelRgb('Y', 1);
  const glowY = getChannelGlowStyle('Y', 1);

  clone.style.setProperty('--color-R', colorR);
  clone.style.setProperty('--glow-R', glowR);
  clone.style.setProperty('--color-G', colorG);
  clone.style.setProperty('--glow-G', glowG);
  clone.style.setProperty('--color-Y', colorY);
  clone.style.setProperty('--glow-Y', glowY);
  clone.style.setProperty('--star-aura-opacity', '0.96');
  clone.style.setProperty('--star-inner-opacity', '1');
  clone.style.setProperty('--star-scale', '1.015');
  clone.style.setProperty(
    '--star-filter',
    'drop-shadow(0 0 15px rgba(255, 232, 92, 0.92)) drop-shadow(0 0 36px rgba(255, 194, 48, 0.66))'
  );

  // If Santa is momentarily wrapping off the far screen edges, place him at a scenic
  // mid-sky flight & gift-toss frame so he & his reindeer are always clearly showcased on the card!
  const liveSantaX = Number(liveSvg.dataset.santaX ?? 'NaN');
  if (!Number.isFinite(liveSantaX) || liveSantaX < 25 || liveSantaX > 700) {
    const showcaseT = 1.9;
    const pose = getSantaFlightPose(showcaseT);
    const santaGroup = clone.querySelector<SVGGElement>('#santa-flight-group');
    if (santaGroup) {
      santaGroup.setAttribute(
        'transform',
        `translate(${pose.x.toFixed(1)}, ${pose.y.toFixed(1)}) rotate(${pose.tiltDeg.toFixed(2)})`
      );
    }
    const gifts = getThrownGifts(showcaseT);
    for (let i = 0; i < gifts.length; i++) {
      const g = gifts[i];
      const node = clone.querySelector<SVGGElement>(`#thrown-gift-${i}`);
      if (!node) continue;
      if (g.visible) {
        node.setAttribute(
          'transform',
          `translate(${g.x.toFixed(1)}, ${g.y.toFixed(1)}) rotate(${g.rotationDeg.toFixed(1)}) scale(${g.scale.toFixed(2)})`
        );
        node.setAttribute('opacity', g.opacity.toFixed(3));
      } else {
        node.setAttribute('opacity', '0');
      }
    }
  }

  // Embed exact stylesheet rules inside the standalone SVG so fonts & glowing channels render identically
  const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  styleEl.textContent = `
    .physics-tree-font {
      font-family: 'Shantell Sans', 'Comic Sans MS', 'Chalkboard SE', 'Noto Sans Math', sans-serif;
      font-weight: 500;
    }
    .ch-W { color: #f8f8f8; }
    .ch-R { color: ${colorR}; filter: ${glowR}; }
    .ch-G { color: ${colorG}; filter: ${glowG}; }
    .ch-Y { color: ${colorY}; filter: ${glowY}; }
  `;
  clone.insertBefore(styleEl, clone.firstChild);

  const xml = new XMLSerializer().serializeToString(clone);
  const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

/**
 * Renders a crisp 1200x675 high-resolution holiday code-art greeting card onto a Canvas,
 * embedding the EXACT live main Programming Christmas Tree (star, garland, all 14 rows of
 * programming code, trunk, code gifts, flying Santa & reindeer) on the left panel.
 */
export async function renderGreetingCardCanvas(
  canvas: HTMLCanvasElement,
  config: HolidayCardConfig
): Promise<void> {
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const theme = getCardTheme(config.theme);
  const headline = getOccasionHeadline(config.occasion);
  const recipient = config.recipient.trim() || 'World';
  const sender = config.sender.trim() || 'Santa.dev';
  const langMeta = CARD_LANGUAGES.find((l) => l.id === config.language) ?? CARD_LANGUAGES[0];

  const treeImg = await snapshotMainTreeImage();

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, CARD_WIDTH, CARD_HEIGHT);
  bg.addColorStop(0, theme.bgStart);
  bg.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Subtle ambient background code-snowfall tokens
  const snowTokens = [
    { t: '0', x: 52, y: 74, a: 0.22 },
    { t: '1', x: 96, y: 212, a: 0.16 },
    { t: '{ }', x: 64, y: 352, a: 0.18 },
    { t: '01', x: 54, y: 502, a: 0.2 },
    { t: '=>', x: 462, y: 590, a: 0.17 },
    { t: ';', x: 458, y: 98, a: 0.2 },
    { t: '0', x: 1138, y: 74, a: 0.18 },
    { t: '1', x: 1110, y: 618, a: 0.2 },
    { t: '//', x: 642, y: 54, a: 0.15 },
    { t: '&&', x: 960, y: 632, a: 0.16 },
  ];
  ctx.save();
  ctx.font = '500 16px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  for (const tok of snowTokens) {
    ctx.fillStyle = `rgba(220, 238, 250, ${tok.a})`;
    ctx.fillText(tok.t, tok.x, tok.y);
  }
  ctx.restore();

  // Subtle card frame
  ctx.save();
  roundRectPath(ctx, 20, 20, CARD_WIDTH - 40, CARD_HEIGHT - 40, 24);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Left half: EXACT main Programming Christmas Tree SVG snapshot (proportionally fit)
  if (treeImg) {
    const slotX = 32;
    const slotY = 26;
    const slotW = 454;
    const slotH = 623;
    const aspect = 1080 / 1550;
    let drawW = slotW;
    let drawH = drawW / aspect;
    if (drawH > slotH) {
      drawH = slotH;
      drawW = drawH * aspect;
    }
    const drawX = slotX + (slotW - drawW) / 2;
    const drawY = slotY + (slotH - drawH) / 2;
    ctx.drawImage(treeImg, drawX, drawY, drawW, drawH);
  }

  // Vertical hairline divider
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(498, 58);
  ctx.lineTo(498, CARD_HEIGHT - 58);
  ctx.stroke();
  ctx.restore();

  // Right half: greeting header + terminal code card + signature
  const rightX = 534;
  const rightW = 614;

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  // Eyebrow
  ctx.font = '600 14px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = theme.accent;
  ctx.fillText(`// HOLIDAY CODE GREETING • ${langMeta.label.toUpperCase()}`, rightX, 66);

  // Main headline
  ctx.font = '700 36px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(headline, rightX, 98, rightW);

  // Recipient line
  ctx.font = '500 20px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fillText(`For ${recipient}`, rightX, 148, rightW);

  // Terminal code container
  const boxY = 194;
  const boxH = 368;
  roundRectPath(ctx, rightX, boxY, rightW, boxH, 16);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.13)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Terminal header strip
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  roundRectPath(ctx, rightX, boxY, rightW, 38, 16);
  ctx.fill();

  const dots = ['#FF5F56', '#FFBD2E', '#27C93F'];
  dots.forEach((c, idx) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(rightX + 22 + idx * 18, boxY + 19, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.font = '500 13px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.fillText(langMeta.ext, rightX + 86, boxY + 12);

  // Syntax-colored wrapped code lines
  ctx.font = '500 16.5px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
  const rawLines = generateHolidayCodeLines(config);
  const wrappedLines: string[] = [];
  for (const raw of rawLines) {
    wrappedLines.push(...wrapCodeLine(ctx, raw, rightW - 64));
  }

  const maxLines = 11;
  const visibleLines = wrappedLines.slice(0, maxLines);
  visibleLines.forEach((line, idx) => {
    const y = boxY + 56 + idx * 27;
    // Line number
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillText(String(idx + 1).padStart(2, ' '), rightX + 16, y);

    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('# ')) {
      ctx.fillStyle = theme.codeComment;
    } else if (trimmed.includes('"')) {
      ctx.fillStyle = theme.codeString;
    } else if (
      /^(const|export|def|return|fn|let|int|#include|print|println|std::cout)/.test(trimmed)
    ) {
      ctx.fillStyle = theme.codeKeyword;
    } else {
      ctx.fillStyle = '#E6F1F5';
    }
    ctx.fillText(line, rightX + 50, y, rightW - 64);
  });

  // Footer signature
  ctx.font = '600 18px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillStyle = theme.accentSecondary;
  ctx.fillText(`— ${sender}`, rightX, 588, rightW - 180);

  ctx.textAlign = 'right';
  ctx.font = '500 13.5px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.fillText('{ 01 • holiday.code }', rightX + rightW, 592);
  ctx.restore();
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}
