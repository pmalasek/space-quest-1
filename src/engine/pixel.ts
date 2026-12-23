import { Direction, RogerOutfit } from '../types';
import {
  drawAlienBandSprites,
  drawAlienSirenSprite,
  drawBarmanSprite,
  drawCarnivorousPlantSprite,
  drawDeadCrewmanSprite,
  drawElderHologramSprite,
  drawInsuranceSalesmanSprite,
  drawOratSprite,
  drawRogerSprite,
  drawRootMonsterSprite,
  drawSarienGuardSprite,
  drawShadyTraderSprite,
  drawShuttleTopDownSprite,
  drawSkimmerSprite,
  drawSpiderDroidSprite,
  drawSwampMonsterSprite,
  drawTerrorBeastSprite,
  drawTinySprite,
  drawVohaulDroidSprite,
  drawVohaulSprite,
} from './sprites';

export const VIEW_W = 320;
export const VIEW_H = 184;
export const RENDER_SCALE = 2; // Crisp 640x368 pixel-art stage!

// Authentic Space Quest III (1989 SCI0) 16-Color EGA Palette
export const EGA = {
  black: '#000000',
  blue: '#0000AA',
  green: '#00AA00',
  cyan: '#00AAAA',
  red: '#AA0000',
  magenta: '#AA00AA',
  brown: '#AA5500',
  lightGray: '#AAAAAA',
  darkGray: '#555555',
  brightBlue: '#5555FF',
  brightGreen: '#55FF55',
  brightCyan: '#55FFFF',
  brightRed: '#FF5555',
  brightMagenta: '#FF55FF',
  yellow: '#FFFF55',
  white: '#FFFFFF',
};

export function rect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function strokeRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.fillStyle = color;
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  ctx.fillRect(rx, ry, rw, 1);
  ctx.fillRect(rx, ry + rh - 1, rw, 1);
  ctx.fillRect(rx, ry, 1, rh);
  ctx.fillRect(rx + rw - 1, ry, 1, rh);
}

// Helper for crisp black-ink outlined pixel rectangles (classic SCI0 look!)
export function orect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline = '#000000'
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.max(1, Math.round(w));
  const rh = Math.max(1, Math.round(h));
  ctx.fillStyle = outline;
  ctx.fillRect(rx - 1, ry - 1, rw + 2, rh + 2);
  ctx.fillStyle = fill;
  ctx.fillRect(rx, ry, rw, rh);
}

export function ditherRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c1: string,
  c2: string
): void {
  rect(ctx, x, y, w, h, c1);
  ctx.fillStyle = c2;
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  for (let py = ry; py < ry + rh; py += 2) {
    for (let px = rx + ((py % 4 === 0) ? 0 : 1); px < rx + rw; px += 2) {
      ctx.fillRect(px, py, 1, 1);
    }
  }
}

export function circle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string
): void {
  ctx.fillStyle = color;
  const ix = Math.round(cx);
  const iy = Math.round(cy);
  const ir = Math.round(r);
  for (let dy = -ir; dy <= ir; dy++) {
    const dx = Math.floor(Math.sqrt(ir * ir - dy * dy));
    ctx.fillRect(ix - dx, iy + dy, dx * 2 + 1, 1);
  }
}

export function ellipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string
): void {
  ctx.fillStyle = color;
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const irx = Math.max(1, Math.round(rx));
  const iry = Math.max(1, Math.round(ry));
  for (let dy = -iry; dy <= iry; dy++) {
    const ratio = dy / iry;
    const dx = Math.floor(irx * Math.sqrt(Math.max(0, 1 - ratio * ratio)));
    ctx.fillRect(icx - dx, icy + dy, dx * 2 + 1, 1);
  }
}

export function poly(ctx: CanvasRenderingContext2D, pts: Array<[number, number]>, color: string): void {
  if (pts.length < 3) return;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(Math.round(pts[0][0]), Math.round(pts[0][1]));
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(Math.round(pts[i][0]), Math.round(pts[i][1]));
  }
  ctx.closePath();
  ctx.fill();
}

export function line(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  thickness = 1
): void {
  ctx.fillStyle = color;
  let ix0 = Math.round(x0);
  let iy0 = Math.round(y0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const dx = Math.abs(ix1 - ix0);
  const dy = Math.abs(iy1 - iy0);
  const sx = ix0 < ix1 ? 1 : -1;
  const sy = iy0 < iy1 ? 1 : -1;
  let err = dx - dy;
  while (true) {
    ctx.fillRect(ix0, iy0, thickness, thickness);
    if (ix0 === ix1 && iy0 === iy1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      ix0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      iy0 += sy;
    }
  }
}

// =========================================================================
// HANDCRAFTED SHADED PIXEL-ART SPRITES (delegated to sprites.ts!)
// =========================================================================

export function drawRoger(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  dir: Direction,
  walkFrame: number,
  outfit: RogerOutfit,
  hasJetpack = false
): void {
  drawRogerSprite(ctx, x, y, scale, dir, walkFrame, outfit, hasJetpack);
}

export function drawSarienGuard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  facingLeft: boolean,
  walkFrame: number,
  aiming = false
): void {
  drawSarienGuardSprite(ctx, x, y, scale, facingLeft, walkFrame, aiming);
}

export function drawDeadCrewman(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  drawDeadCrewmanSprite(ctx, x, y);
}

export function drawSpiderDroid(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  drawSpiderDroidSprite(ctx, x, y, time);
}

export function drawOrat(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, dead: boolean): void {
  drawOratSprite(ctx, x, y, time, dead);
}

export function drawElderHologram(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  drawElderHologramSprite(ctx, x, y, time);
}

export function drawSkimmer(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, topDown = false): void {
  drawSkimmerSprite(ctx, x, y, time, topDown);
}

export function drawAlienBartender(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  drawBarmanSprite(ctx, x, y, time);
}

export function drawAlienBand(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  drawAlienBandSprites(ctx, x, y, time);
}

export function drawTinySalesman(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  drawTinySprite(ctx, x, y, time);
}

export function drawShadyTrader(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  drawShadyTraderSprite(ctx, x, y);
}

export function drawVohaul(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, dead = false): void {
  drawVohaulSprite(ctx, x, y, time, dead);
}

export function drawTerrorBeast(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, distracted = false): void {
  drawTerrorBeastSprite(ctx, x, y, time, distracted);
}

export function drawCarnivorousPlant(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, wilted = false): void {
  drawCarnivorousPlantSprite(ctx, x, y, time, wilted);
}

export function drawSwampMonster(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  drawSwampMonsterSprite(ctx, x, y, time);
}

export function drawVohaulDroid(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, distracted = false): void {
  drawVohaulDroidSprite(ctx, x, y, time, distracted);
}

export function drawInsuranceSalesman(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  drawInsuranceSalesmanSprite(ctx, x, y, time);
}

export function drawAlienSiren(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  drawAlienSirenSprite(ctx, x, y, time);
}

export function drawRootMonster(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, chopped = false): void {
  drawRootMonsterSprite(ctx, x, y, time, chopped);
}

export function drawShuttleTopDown(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  drawShuttleTopDownSprite(ctx, x, y, time);
}

export function drawAlertLight(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, urgent = false): void {
  const on = Math.sin(time * (urgent ? 14 : 7)) > 0;
  if (on) {
    circle(ctx, x, y, urgent ? 15 : 11, 'rgba(255, 45, 45, 0.25)');
    circle(ctx, x, y, 3, '#FF5555');
  }
}

export function drawStarGeneratorForcefield(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  shieldUp: boolean,
  armed: boolean
): void {
  // Animated pulsing star core overlay
  const pulse = Math.sin(time * (armed ? 16 : 5)) * 3;
  circle(ctx, x, y - 16, 13 + pulse, armed ? 'rgba(255,48,48,0.45)' : 'rgba(85,255,255,0.32)');
  circle(ctx, x, y - 16, 6 + pulse * 0.4, armed ? '#FFFF55' : '#FFFFFF');

  if (shieldUp) {
    for (let sx = x - 34; sx <= x + 34; sx += 7) {
      const alpha = 0.4 + Math.sin(time * 10 + sx) * 0.18;
      rect(ctx, sx, y - 54, 2, 74, `rgba(255, 85, 255, ${alpha})`);
    }
    strokeRect(ctx, x - 36, y - 54, 72, 74, '#FF55FF');
  }
}
