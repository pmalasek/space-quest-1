import { Direction, RogerOutfit } from '../types';

export const VIEW_W = 320;
export const VIEW_H = 184;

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
// AUTHENTIC SPACE QUEST III (1989 SCI0) BLACK-OUTLINED CHARACTER SPRITES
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
  const s = scale;
  const px = (dx: number, dy: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(
      Math.round(x + dx * s),
      Math.round(y + dy * s),
      Math.max(1, Math.round(w * s)),
      Math.max(1, Math.round(h * s))
    );
  };
  const opx = (dx: number, dy: number, w: number, h: number, c: string) => {
    px(dx - 1, dy - 1, w + 2, h + 2, '#000000');
    px(dx, dy, w, h, c);
  };

  // Crisp grounded pixel shadow
  ellipse(ctx, x, y + 1, 8 * s, 2.6 * s, 'rgba(0,0,0,0.55)');

  const stride = Math.sin(walkFrame * 1.9) * 2.6;
  const armSwing = Math.cos(walkFrame * 1.9) * 2.0;
  const facingLeft = dir === 'left';
  const flip = facingLeft ? -1 : 1;

  if (outfit === 'janitor') {
    // Classic SQ3 Roger Wilco: Bold black outline, light-grey/dark-grey shaded jumpsuit, bright red collar, golden hair!
    // Left & Right Legs
    opx(-4, -12 + Math.max(0, stride), 3, 10, '#AAAAAA');
    px(-4, -12 + Math.max(0, stride), 1, 10, '#FFFFFF'); // highlight
    opx(1, -12 + Math.max(0, -stride), 3, 10, '#888888');
    // Boots
    opx(-5, -3 + Math.max(0, stride), 4, 3, '#303440');
    opx(1, -3 + Math.max(0, -stride), 4, 3, '#222630');

    // Arms behind/beside torso
    opx(-7, -23 + armSwing, 2, 10, '#AAAAAA');
    opx(5, -23 - armSwing, 2, 10, '#888888');
    px(-7, -13 + armSwing, 2, 2, '#F4C49C'); // hands
    px(5, -13 - armSwing, 2, 2, '#E0AC82');

    // Torso (grey janitor jumpsuit with shading + red stripe + belt)
    opx(-5, -25, 10, 14, '#AAAAAA');
    px(-5, -25, 3, 14, '#CCCCCC'); // left light
    px(2, -25, 3, 14, '#777777'); // right shadow
    px(-5, -25, 10, 3, '#CC2222'); // iconic red shoulder yoke
    px(-2, -25, 4, 2, '#FF5555');
    px(-5, -14, 10, 2, '#1A1E28'); // belt
    px(-1, -14, 2, 2, '#FFFF55'); // gold buckle

    // Head with black outline
    opx(-4, -34, 8, 8, '#F4C49C');
    px(2, -34, 2, 8, '#D8A078'); // jaw shade

    // Iconic SQ3 Blonde Flat-Top Hair!
    opx(-5, -38, 10, 5, '#FFFF55');
    px(-5, -38, 10, 2, '#FFFF88');
    px(2, -36, 3, 3, '#CC9911');
    px(-5, -35, 2, 4, '#DDAA22');

    // Expressive eyes & mouth
    if (dir !== 'up') {
      const eOff = dir === 'down' ? 0 : flip * 1.5;
      px(-2 + eOff, -31, 1, 2, '#000000');
      px(1 + eOff, -31, 1, 2, '#000000');
      px(-1 + eOff, -28, 3, 1, '#AA5544');
    } else {
      px(-4, -34, 8, 6, '#DDAA22');
    }
  } else if (outfit === 'spacesuit') {
    if (hasJetpack) {
      opx(-8, -26, 3, 12, '#AAAAAA');
      opx(5, -26, 3, 12, '#888888');
      px(-7, -14, 2, 4, '#FF5555');
      px(5, -14, 2, 4, '#FF5555');
      px(-7, -12, 2, 3, '#FFFF55');
      px(5, -12, 2, 3, '#FFFF55');
    }
    opx(-4, -12 + Math.max(0, stride), 3, 10, '#FFFFFF');
    opx(1, -12 + Math.max(0, -stride), 3, 10, '#CCCCCC');
    opx(-5, -3 + Math.max(0, stride), 4, 3, '#555555');
    opx(1, -3 + Math.max(0, -stride), 4, 3, '#555555');
    opx(-8, -24 + armSwing, 3, 10, '#E8EEF8');
    opx(5, -24 - armSwing, 3, 10, '#C8D0DC');
    opx(-6, -26, 12, 15, '#FFFFFF');
    px(2, -26, 4, 15, '#CCCCCC');
    opx(-4, -22, 8, 5, '#555555'); // life support chest pack
    px(-3, -21, 2, 2, '#FF5555');
    px(0, -21, 2, 2, '#55FF55');
    // Bubble Helmet
    opx(-5, -37, 10, 10, '#FFFFFF');
    if (dir !== 'up') {
      const vOff = dir === 'down' ? 0 : flip * 1;
      opx(-3 + vOff, -35, 6, 5, '#0000AA');
      px(-2 + vOff, -34, 3, 2, '#55FFFF');
    }
  } else {
    // Sarien Disguise (Bold red helmet + grey/crimson armor!)
    opx(-4, -12 + Math.max(0, stride), 3, 10, '#555555');
    opx(1, -12 + Math.max(0, -stride), 3, 10, '#383844');
    opx(-5, -3 + Math.max(0, stride), 4, 3, '#181820');
    opx(1, -3 + Math.max(0, -stride), 4, 3, '#181820');
    opx(-7, -24 + armSwing, 2, 10, '#888898');
    opx(5, -24 - armSwing, 2, 10, '#666678');
    opx(-5, -26, 10, 14, '#888898');
    opx(-4, -24, 8, 7, '#AA0000');
    px(-3, -23, 3, 5, '#FF5555');
    px(-5, -14, 10, 2, '#111118');
    // Sarien Helmet
    opx(-5, -37, 10, 10, '#AA0000');
    px(-4, -36, 4, 4, '#FF5555');
    if (dir !== 'up') {
      const vOff = dir === 'down' ? 0 : flip * 1;
      opx(-3 + vOff, -33, 6, 3, '#000000');
      px(-2 + vOff, -32, 4, 1, '#FF5555');
    }
  }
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
  const s = scale;
  const px = (dx: number, dy: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(
      Math.round(x + dx * s),
      Math.round(y + dy * s),
      Math.max(1, Math.round(w * s)),
      Math.max(1, Math.round(h * s))
    );
  };
  const opx = (dx: number, dy: number, w: number, h: number, c: string) => {
    px(dx - 1, dy - 1, w + 2, h + 2, '#000000');
    px(dx, dy, w, h, c);
  };

  ellipse(ctx, x, y + 1, 9 * s, 3 * s, 'rgba(0,0,0,0.55)');
  const stride = Math.sin(walkFrame * 2) * 2.2;
  const flip = facingLeft ? -1 : 1;

  opx(-4, -12 + stride, 3, 11, '#555555');
  opx(1, -12 - stride, 3, 11, '#383844');
  opx(-5, -3 + stride, 4, 3, '#101018');
  opx(1, -3 - stride, 4, 3, '#101018');
  opx(-6, -27, 12, 15, '#777788');
  opx(-5, -25, 10, 8, '#AA0000');
  px(-4, -24, 4, 5, '#FF5555');
  opx(-5, -38, 10, 11, '#AA0000');
  px(-4, -37, 4, 4, '#FF5555');
  opx(-3 + flip, -34, 6, 3, '#000000');
  px(-2 + flip, -33, 4, 1, '#FF5555');
  px(-2 + flip, -29, 4, 2, '#55FF55'); // green Sarien alien jaw!

  if (aiming) {
    opx(flip > 0 ? 4 : -14, -22, 10, 3, '#AAAAAA');
    px(flip > 0 ? 13 : -16, -22, 3, 3, '#FF5555');
  } else {
    opx(flip > 0 ? 5 : -8, -21, 3, 8, '#AAAAAA');
  }
}

export function drawDeadCrewman(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ellipse(ctx, x + 1, y + 2, 17, 5, 'rgba(0,0,0,0.55)');
  orect(ctx, x - 13, y - 5, 16, 7, '#0000AA');
  rect(ctx, x - 12, y - 4, 14, 2, '#5555FF');
  orect(ctx, x - 16, y - 4, 4, 5, '#333340');
  orect(ctx, x + 3, y - 5, 6, 6, '#F4C49C');
  rect(ctx, x + 6, y - 6, 4, 3, '#AA5500');
  // Glinting keycard edge peeking out!
  rect(ctx, x - 3, y - 3, 4, 3, '#FFFF55');
}

export function drawSpiderDroid(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ellipse(ctx, x, y + 4, 13, 3.5, 'rgba(0,0,0,0.55)');
  const legAnim = Math.sin(time * 14) * 3;
  // Black-outlined mechanical legs
  line(ctx, x - 5, y - 6, x - 14, y + 2 + legAnim, '#000000', 3);
  line(ctx, x - 5, y - 6, x - 14, y + 2 + legAnim, '#AAAAAA', 1);
  line(ctx, x - 3, y - 5, x - 10, y + 4 - legAnim, '#000000', 3);
  line(ctx, x - 3, y - 5, x - 10, y + 4 - legAnim, '#888888', 1);
  line(ctx, x + 5, y - 6, x + 14, y + 2 - legAnim, '#000000', 3);
  line(ctx, x + 5, y - 6, x + 14, y + 2 - legAnim, '#AAAAAA', 1);
  line(ctx, x + 3, y - 5, x + 10, y + 4 + legAnim, '#000000', 3);
  line(ctx, x + 3, y - 5, x + 10, y + 4 + legAnim, '#888888', 1);
  // Armored dome
  ellipse(ctx, x, y - 9, 10, 7, '#000000');
  ellipse(ctx, x, y - 9, 9, 6, '#AAAAAA');
  ellipse(ctx, x - 1, y - 11, 6, 3, '#FFFFFF');
  // Red scanner visor
  const eyeX = x + Math.sin(time * 7) * 3;
  orect(ctx, x - 5, y - 10, 10, 3, '#000000');
  rect(ctx, eyeX - 1, y - 10, 3, 3, '#FF5555');
}

export function drawOrat(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, dead: boolean): void {
  if (dead) {
    ellipse(ctx, x, y + 2, 29, 10, '#000000');
    ellipse(ctx, x, y + 2, 27, 8, '#00AA00');
    ellipse(ctx, x, y + 1, 18, 5, '#55FF55');
    ellipse(ctx, x - 15, y - 2, 6, 3, '#55FF55');
    ellipse(ctx, x + 17, y + 4, 7, 3, '#00AA00');
    return;
  }
  const breathe = Math.sin(time * 4.5) * 1.5;
  ellipse(ctx, x, y + 6, 28, 7, 'rgba(0,0,0,0.6)');
  // Outlined massive beast
  ellipse(ctx, x, y - 15 + breathe, 24, 20, '#000000');
  ellipse(ctx, x, y - 15 + breathe, 22, 18, '#00AA00');
  ellipse(ctx, x - 3, y - 19 + breathe, 17, 13, '#55CC44');
  // Back spikes
  for (let i = 0; i < 4; i++) {
    poly(
      ctx,
      [
        [x + 8 + i * 3, y - 30 + i * 5],
        [x + 17 + i * 3, y - 33 + i * 5],
        [x + 13 + i * 3, y - 22 + i * 5],
      ],
      '#000000'
    );
    poly(
      ctx,
      [
        [x + 9 + i * 3, y - 29 + i * 5],
        [x + 15 + i * 3, y - 31 + i * 5],
        [x + 12 + i * 3, y - 23 + i * 5],
      ],
      '#FFFF55'
    );
  }
  // Gaping toothed maw
  ellipse(ctx, x - 10, y - 12 + breathe, 12, 9, '#000000');
  ellipse(ctx, x - 10, y - 12 + breathe, 10, 7, '#AA0000');
  for (let i = 0; i < 4; i++) {
    orect(ctx, x - 18 + i * 4, y - 18 + breathe, 2, 4, '#FFFFFF');
    orect(ctx, x - 17 + i * 4, y - 8 + breathe, 2, 3, '#FFFFFF');
  }
  // Eyes
  circle(ctx, x - 12, y - 25 + breathe, 4, '#000000');
  circle(ctx, x - 12, y - 25 + breathe, 3, '#FFFF55');
  rect(ctx, x - 13, y - 26 + breathe, 2, 2, '#000000');
  circle(ctx, x - 3, y - 26 + breathe, 4, '#000000');
  circle(ctx, x - 3, y - 26 + breathe, 3, '#FFFF55');
  rect(ctx, x - 4, y - 27 + breathe, 2, 2, '#000000');
  // Drool
  const droolY = (time * 22) % 11;
  orect(ctx, x - 14, y - 5 + droolY, 2, 4, '#55FF55');
  // Claws
  orect(ctx, x - 21, y + 1, 8, 5, '#008800');
  orect(ctx, x + 6, y + 1, 9, 5, '#008800');
}

export function drawElderHologram(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const flicker = 0.72 + Math.sin(time * 18) * 0.14;
  poly(
    ctx,
    [
      [x - 7, y - 2],
      [x + 7, y - 2],
      [x + 20, y - 46],
      [x - 20, y - 46],
    ],
    `rgba(85, 255, 255, ${flicker * 0.22})`
  );
  const bob = Math.sin(time * 2.5) * 2;
  ellipse(ctx, x, y - 26 + bob, 12, 15, `rgba(0, 170, 170, ${flicker})`);
  ellipse(ctx, x, y - 28 + bob, 9, 11, `rgba(85, 255, 255, ${flicker})`);
  rect(ctx, x - 5, y - 29 + bob, 3, 2, '#FFFFFF');
  rect(ctx, x + 2, y - 29 + bob, 3, 2, '#FFFFFF');
  rect(ctx, x - 3, y - 20 + bob, 6, 1 + (Math.sin(time * 7) > 0 ? 1 : 0), '#0000AA');
  for (let sy = y - 42; sy < y - 10; sy += 3) {
    rect(ctx, x - 14, sy, 28, 1, 'rgba(255,255,255,0.24)');
  }
}

export function drawSkimmer(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, topDown = false): void {
  if (topDown) {
    ellipse(ctx, x, y + 4, 13, 17, 'rgba(0,0,0,0.45)');
    poly(
      ctx,
      [
        [x, y - 18],
        [x + 13, y + 7],
        [x + 8, y + 15],
        [x - 8, y + 15],
        [x - 13, y + 7],
      ],
      '#000000'
    );
    poly(
      ctx,
      [
        [x, y - 16],
        [x + 11, y + 6],
        [x + 7, y + 13],
        [x - 7, y + 13],
        [x - 11, y + 6],
      ],
      '#AA5500'
    );
    poly(
      ctx,
      [
        [x, y - 12],
        [x + 6, y + 4],
        [x - 6, y + 4],
      ],
      '#FF5555'
    );
    ellipse(ctx, x, y - 1, 4, 5, '#55FFFF');
    circle(ctx, x, y, 2, '#FFFF55');
    const flame = 4 + Math.sin(time * 30) * 2;
    rect(ctx, x - 6, y + 14, 3, flame, '#55FFFF');
    rect(ctx, x + 3, y + 14, 3, flame, '#55FFFF');
  } else {
    const hover = Math.sin(time * 5) * 1.5;
    ellipse(ctx, x, y + 6, 26, 5, 'rgba(0,0,0,0.5)');
    poly(
      ctx,
      [
        [x - 25, y + hover],
        [x - 14, y - 10 + hover],
        [x + 19, y - 8 + hover],
        [x + 27, y + hover],
        [x + 19, y + 5 + hover],
        [x - 21, y + 5 + hover],
      ],
      '#000000'
    );
    poly(
      ctx,
      [
        [x - 23, y + hover],
        [x - 13, y - 8 + hover],
        [x + 17, y - 6 + hover],
        [x + 25, y + hover],
        [x + 17, y + 3 + hover],
        [x - 19, y + 3 + hover],
      ],
      '#AA5500'
    );
    rect(ctx, x - 12, y - 3 + hover, 26, 3, '#FFFF55');
    ellipse(ctx, x - 2, y - 8 + hover, 8, 4, '#55FFFF');
    rect(ctx, x - 20, y + 3 + hover, 9, 2, '#55FFFF');
    rect(ctx, x + 9, y + 3 + hover, 9, 2, '#55FFFF');
  }
}

export function drawAlienBartender(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  orect(ctx, x - 8, y - 16, 16, 15, '#AA00AA');
  rect(ctx, x - 6, y - 14, 12, 12, '#FFFFFF');
  ellipse(ctx, x, y - 22, 8, 8, '#000000');
  ellipse(ctx, x, y - 22, 7, 7, '#00AA00');
  rect(ctx, x - 4, y - 24, 2, 2, '#FFFF55');
  rect(ctx, x - 1, y - 26, 2, 2, '#FFFF55');
  rect(ctx, x + 2, y - 24, 2, 2, '#FFFF55');
  const armX = Math.sin(time * 5) * 2;
  orect(ctx, x + 6 + armX, y - 12, 4, 6, '#55FF55');
  orect(ctx, x + 8 + armX, y - 16, 4, 5, '#55FFFF');
}

export function drawAlienBand(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const bob = Math.sin(time * 9) * 2;
  // Musician 1 (cyan alien w/ sax)
  ellipse(ctx, x - 12, y - 18 + bob, 6, 7, '#000000');
  ellipse(ctx, x - 12, y - 18 + bob, 5, 6, '#5555FF');
  orect(ctx, x - 16, y - 11 + bob, 8, 12, '#0000AA');
  orect(ctx, x - 7, y - 13 + bob, 5, 8, '#FFFF55');
  // Musician 2 (magenta alien w/ synth)
  ellipse(ctx, x + 12, y - 16 - bob, 6, 7, '#000000');
  ellipse(ctx, x + 12, y - 16 - bob, 5, 6, '#FF55FF');
  orect(ctx, x + 8, y - 9 - bob, 8, 11, '#AA00AA');
}

export function drawTinySalesman(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ellipse(ctx, x, y + 1, 9, 3, 'rgba(0,0,0,0.5)');
  orect(ctx, x - 5, y - 10, 4, 10, '#AA5500');
  orect(ctx, x + 1, y - 10, 4, 10, '#AA5500');
  // Loud plaid jacket
  orect(ctx, x - 7, y - 23, 14, 13, '#FF55FF');
  rect(ctx, x - 5, y - 23, 2, 13, '#FFFF55');
  rect(ctx, x + 3, y - 23, 2, 13, '#FFFF55');
  rect(ctx, x - 7, y - 17, 14, 2, '#FFFF55');
  const wave = Math.sin(time * 7) * 3;
  orect(ctx, x + 7, y - 23 + wave, 3, 7, '#FF55FF');
  ellipse(ctx, x, y - 29, 7, 7, '#000000');
  ellipse(ctx, x, y - 29, 6, 6, '#55FF55');
  rect(ctx, x - 3, y - 31, 2, 2, '#000000');
  rect(ctx, x + 1, y - 31, 2, 2, '#000000');
  rect(ctx, x - 3, y - 27, 6, 2, '#FFFFFF');
  line(ctx, x - 3, y - 35, x - 6, y - 40, '#000000', 2);
  line(ctx, x + 3, y - 35, x + 6, y - 40, '#000000', 2);
  circle(ctx, x - 6, y - 40, 2, '#FFFF55');
  circle(ctx, x + 6, y - 40, 2, '#FFFF55');
}

export function drawShadyTrader(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ellipse(ctx, x, y + 1, 9, 3, 'rgba(0,0,0,0.5)');
  orect(ctx, x - 6, y - 24, 12, 24, '#555555');
  rect(ctx, x - 5, y - 23, 3, 22, '#777777');
  ellipse(ctx, x, y - 29, 6, 6, '#000000');
  ellipse(ctx, x, y - 29, 5, 5, '#55AA55');
  orect(ctx, x - 7, y - 34, 14, 3, '#222230');
  orect(ctx, x - 4, y - 38, 8, 4, '#222230');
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
