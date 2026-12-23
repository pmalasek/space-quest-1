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
export const RENDER_SCALE = 4; // Native 1280x736 HD stage matching the 1280x736 VGA artwork 1:1!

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

// Helper for crisp smooth HD ink-outlined rectangles (renders cleanly at 1280x736!)
export function orect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline = 'rgba(16, 18, 28, 0.88)'
): void {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(0.5, w), Math.max(0.5, h), Math.min(1.2, w * 0.15, h * 0.15));
  ctx.fill();
  ctx.stroke();
  ctx.restore();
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
  if (r <= 0) return;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string
): void {
  if (rx <= 0 || ry <= 0) return;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function poly(ctx: CanvasRenderingContext2D, pts: Array<[number, number]>, color: string): void {
  if (pts.length < 3) return;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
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
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = thickness;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.restore();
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
  const pulse = 0.5 + 0.5 * Math.sin(time * (urgent ? 12 : 6));
  if (pulse < 0.15) return;
  const r = urgent ? 18 : 13;
  const g = ctx.createRadialGradient(x, y, 0.5, x, y, r);
  g.addColorStop(0, `rgba(255, 110, 90, ${pulse * 0.65})`);
  g.addColorStop(0.45, `rgba(255, 45, 45, ${pulse * 0.25})`);
  g.addColorStop(1, 'rgba(255, 30, 30, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, x, y, 2.2, `rgba(255, 190, 170, ${pulse})`);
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
