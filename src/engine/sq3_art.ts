import { VIEW_H, VIEW_W, circle, ellipse, line, orect, poly, rect } from './pixel';

// Rich VGA painterly helpers for Space Quest III (high-detail lighting, gradients, sprites)

export function vgaGradRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  stops: Array<[number, string]>,
  horizontal = false
): void {
  const g = horizontal
    ? ctx.createLinearGradient(x, y, x + w, y)
    : ctx.createLinearGradient(x, y, x, y + h);
  for (const [pos, col] of stops) g.addColorStop(pos, col);
  ctx.fillStyle = g;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function vgaRadialGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  colorInner: string,
  colorOuter = 'rgba(0,0,0,0)'
): void {
  const g = ctx.createRadialGradient(cx, cy, rInner, cx, cy, rOuter);
  g.addColorStop(0, colorInner);
  g.addColorStop(1, colorOuter);
  ctx.fillStyle = g;
  ctx.fillRect(Math.floor(cx - rOuter), Math.floor(cy - rOuter), Math.ceil(rOuter * 2), Math.ceil(rOuter * 2));
}

export function vgaStars(ctx: CanvasRenderingContext2D, seed: number, count: number, maxY = VIEW_H, time = 0): void {
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    const x = Math.floor(rand() * VIEW_W);
    const y = Math.floor(rand() * maxY);
    const bright = rand();
    const twinkle = Math.sin(time * (1.8 + bright * 3) + i * 1.7) > 0.3;
    if (bright > 0.85) {
      rect(ctx, x, y, 2, 2, twinkle ? '#ffffff' : '#a8d8ff');
    } else if (bright > 0.5) {
      rect(ctx, x, y, 1, 1, twinkle ? '#e8f4ff' : '#7898c8');
    } else {
      rect(ctx, x, y, 1, 1, '#586888');
    }
  }
}

export function vgaLightShaft(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  wTop: number,
  wBot: number,
  color: string
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1 - wTop / 2, y1);
  ctx.lineTo(x1 + wTop / 2, y1);
  ctx.lineTo(x2 + wBot / 2, y2);
  ctx.lineTo(x2 - wBot / 2, y2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawMetalFloor(ctx: CanvasRenderingContext2D, yTop: number, c1 = '#2b3446', c2 = '#171d29'): void {
  vgaGradRect(ctx, 0, yTop, VIEW_W, VIEW_H - yTop, [
    [0, c1],
    [0.5, c2],
    [1, '#0e121a'],
  ]);
  // Perspective floor seams
  ctx.strokeStyle = 'rgba(140, 175, 220, 0.16)';
  ctx.lineWidth = 1;
  for (let y = yTop + 6; y < VIEW_H; y += 10) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(VIEW_W / 2 + i * 24, yTop);
    ctx.lineTo(VIEW_W / 2 + i * 56, VIEW_H);
    ctx.stroke();
  }
}

export function drawAluminumMallard(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1, openHatch = true): void {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(scale, scale);

  // Shadow on deck
  ellipse(ctx, 0, 26, 62, 10, 'rgba(0,0,0,0.55)');

  // Landing struts
  rect(ctx, -38, 12, 5, 14, '#505868');
  rect(ctx, -42, 23, 13, 3, '#788498');
  rect(ctx, 32, 12, 5, 14, '#505868');
  rect(ctx, 28, 23, 13, 3, '#788498');

  // Swept wing hull
  poly(
    ctx,
    [
      [-58, 6],
      [-32, -16],
      [26, -16],
      [60, 2],
      [54, 14],
      [-52, 14],
    ],
    '#6c788a'
  );
  // Metallic upper highlight & rust patches (iconic Aluminum Mallard look!)
  poly(
    ctx,
    [
      [-50, 4],
      [-28, -14],
      [22, -14],
      [52, 1],
      [44, 6],
      [-44, 6],
    ],
    '#9aa8bc'
  );
  // Orange stripe & patched hull plates
  rect(ctx, -32, -4, 66, 5, '#d86824');
  rect(ctx, -18, -3, 12, 3, '#f09038');
  rect(ctx, 10, 4, 14, 6, '#586274');
  rect(ctx, -38, 5, 10, 5, '#8c5030'); // rust patch

  // Cockpit canopy
  poly(
    ctx,
    [
      [18, -14],
      [44, -6],
      [48, 0],
      [18, 0],
    ],
    '#1c3858'
  );
  poly(
    ctx,
    [
      [22, -12],
      [40, -6],
      [42, -3],
      [22, -3],
    ],
    '#50c8f0'
  );

  // Rear thrusters
  orect(ctx, -60, -2, 10, 12, '#303848');
  rect(ctx, -62, 0, 3, 8, '#38b8ff');

  // Open boarding ramp
  if (openHatch) {
    poly(
      ctx,
      [
        [-8, 12],
        [10, 12],
        [16, 26],
        [-14, 26],
      ],
      '#384458'
    );
    line(ctx, -8, 12, -14, 26, '#f0c030', 1);
    line(ctx, 10, 12, 16, 26, '#f0c030', 1);
  }

  ctx.restore();
}

export function drawGiantRatSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const bob = Math.sin(time * 5) * 1.5;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y + bob));
  // Tail
  line(ctx, -12, 6, -26, 2 + Math.sin(time * 6) * 2, '#d88898', 2);
  // Body
  ellipse(ctx, 0, 4, 14, 9, '#605868');
  ellipse(ctx, 2, 2, 10, 6, '#7c7484');
  // Head & snout
  ellipse(ctx, 13, 3, 7, 5, '#7c7484');
  circle(ctx, 19, 3, 2, '#ff88a0'); // pink nose
  // Ears
  circle(ctx, 9, -4, 4, '#504858');
  circle(ctx, 9, -4, 2, '#d88898');
  // Glowing red eyes
  rect(ctx, 13, 1, 2, 2, '#ff2828');
  // Sharp teeth
  rect(ctx, 16, 6, 1, 2, '#ffffff');
  rect(ctx, 18, 6, 1, 2, '#ffffff');
  ctx.restore();
}

export function drawTerminatorSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, facingLeft = true): void {
  const step = Math.sin(time * 7) * 2;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (facingLeft) ctx.scale(-1, 1);

  // Shadow
  ellipse(ctx, 0, 2, 10, 3, 'rgba(0,0,0,0.5)');
  // Heavy cybernetic boots & legs
  orect(ctx, -6, -12 + step * 0.4, 5, 12, '#3a4252');
  orect(ctx, 1, -12 - step * 0.4, 5, 12, '#3a4252');
  // Torso (leather jacket + metallic chest)
  orect(ctx, -8, -28, 16, 16, '#282c38');
  rect(ctx, -5, -26, 10, 11, '#586478');
  // Invisibility belt glowing at waist!
  rect(ctx, -8, -14, 16, 3, '#40c8ff');
  rect(ctx, -2, -14, 4, 3, '#ffffff');
  // Arms + laser rifle
  orect(ctx, -11, -26, 4, 12, '#383e4e');
  orect(ctx, 7, -26, 5, 11, '#383e4e');
  orect(ctx, 6, -20, 14, 3, '#8898a8');
  rect(ctx, 18, -20, 3, 3, '#ff3030');
  // Head + sunglasses + glowing red eye
  orect(ctx, -5, -38, 10, 10, '#d8a888');
  rect(ctx, -5, -39, 10, 3, '#382820');
  rect(ctx, -3, -34, 8, 3, '#101018');
  rect(ctx, 2, -33, 2, 2, '#ff2020');

  ctx.restore();
}

export function drawFesterBlatzSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const wave = Math.sin(time * 3) * 1.5;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  // Flashy green-gold alien merchant torso behind counter
  orect(ctx, -10, -24, 20, 20, '#8828a8');
  rect(ctx, -4, -22, 8, 14, '#f0d040');
  // Alien head
  ellipse(ctx, 0, -32, 8, 9, '#58c868');
  // Antennae
  line(ctx, -4, -40, -7, -46 + wave, '#58c868', 2);
  line(ctx, 4, -40, 7, -46 - wave, '#58c868', 2);
  circle(ctx, -7, -46 + wave, 2, '#ffff55');
  circle(ctx, 7, -46 - wave, 2, '#ffff55');
  // Sleazy smile & shades
  rect(ctx, -5, -34, 10, 3, '#181828');
  rect(ctx, -3, -28, 6, 2, '#ffffff');
  ctx.restore();
}

export function drawElmoPugSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const bob = Math.sin(time * 3.5);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ellipse(ctx, 0, 2, 9, 3, 'rgba(0,0,0,0.45)');
  // Suit legs
  orect(ctx, -5, -11, 4, 11, '#282038');
  orect(ctx, 1, -11, 4, 11, '#282038');
  // Evil CEO crimson suit
  orect(ctx, -8, -26, 16, 15, '#982038');
  rect(ctx, -2, -25, 4, 12, '#f0f0f8');
  rect(ctx, -1, -24, 2, 9, '#f0c030');
  // Smug head
  orect(ctx, -5, -36 + bob * 0.5, 10, 10, '#f0c4a0');
  rect(ctx, -6, -38 + bob * 0.5, 12, 3, '#281810');
  rect(ctx, -3, -32 + bob * 0.5, 2, 2, '#101018');
  rect(ctx, 2, -32 + bob * 0.5, 2, 2, '#101018');
  rect(ctx, -2, -28 + bob * 0.5, 5, 1, '#602020');
  ctx.restore();
}

export function drawCombatMech(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  isPlayer: boolean,
  time: number,
  punching = false
): void {
  const idle = Math.sin(time * 4 + (isPlayer ? 0 : 2)) * 2;
  const primary = isPlayer ? '#3888d8' : '#d83040';
  const trim = isPlayer ? '#78d8ff' : '#ff8838';
  const dir = isPlayer ? 1 : -1;

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(dir, 1);

  // Ground shadow
  ellipse(ctx, 0, 4, 24, 6, 'rgba(0,0,0,0.55)');

  // Heavy mech legs
  orect(ctx, -14, -26, 10, 26, '#485468');
  orect(ctx, 4, -26, 10, 26, '#485468');
  orect(ctx, -17, -6, 14, 7, primary);
  orect(ctx, 3, -6, 14, 7, primary);

  // Armored torso
  orect(ctx, -18, -58 + idle, 36, 32, primary);
  rect(ctx, -14, -54 + idle, 28, 24, '#2c3648');
  // Cockpit visor
  orect(ctx, -8, -50 + idle, 18, 12, '#142030');
  rect(ctx, -6, -48 + idle, 14, 8, trim);
  // Shoulder cannons
  orect(ctx, -22, -60 + idle, 10, 10, trim);
  orect(ctx, 12, -60 + idle, 10, 10, trim);

  // Punching arm
  const armReach = punching ? 18 : 4;
  orect(ctx, 14, -46 + idle, 14 + armReach, 10, '#687488');
  orect(ctx, 24 + armReach, -48 + idle, 10, 14, trim);

  ctx.restore();
}

export function drawTwoGuysInJello(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, rescued: boolean): void {
  const bob = Math.sin(time * 2.5) * 2;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y + bob));

  // Chain holding tank
  line(ctx, 0, -56, 0, -26, '#8898a8', 3);

  if (!rescued) {
    // Glowing emerald gelatin stasis vat!
    vgaRadialGlow(ctx, 0, 0, 6, 42, 'rgba(60,255,130,0.45)');
    orect(ctx, -28, -26, 56, 52, 'rgba(40, 210, 110, 0.72)', '#103820');
    // Two Guys (Mark & Scott) silhouettes suspended inside!
    // Guy 1 (left)
    orect(ctx, -16, -12, 10, 22, '#3068b8');
    circle(ctx, -11, -16, 5, '#e8c098');
    // Guy 2 (right)
    orect(ctx, 6, -10, 10, 22, '#c86030');
    circle(ctx, 11, -14, 5, '#e8c098');
    // Bubbles inside jello
    circle(ctx, -20, -14 + ((time * 12) % 24), 2, '#b8ffd8');
    circle(ctx, 19, -8 + ((time * 9) % 20), 2, '#b8ffd8');
    // Glass sheen
    rect(ctx, -24, -22, 4, 44, 'rgba(255,255,255,0.28)');
  } else {
    // Empty shattered tank frame
    orect(ctx, -28, -26, 56, 8, '#405060');
    orect(ctx, -28, 18, 56, 8, '#405060');
  }

  ctx.restore();
}
