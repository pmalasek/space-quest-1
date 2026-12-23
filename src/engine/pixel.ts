import { Direction, RogerOutfit } from '../types';

export const VIEW_W = 320;
export const VIEW_H = 184;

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

export function drawGradientBands(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  colors: string[]
): void {
  const bandH = h / colors.length;
  for (let i = 0; i < colors.length; i++) {
    rect(ctx, x, y + i * bandH, w, Math.ceil(bandH) + 1, colors[i]);
  }
}

export function drawStarfield(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  time: number,
  seed = 42,
  count = 55
): void {
  rect(ctx, x, y, w, h, '#050814');
  for (let i = 0; i < count; i++) {
    const hash = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
    const fx = hash - Math.floor(hash);
    const hash2 = Math.sin(i * 269.5 + seed * 183.3) * 43758.5453;
    const fy = hash2 - Math.floor(hash2);
    const sx = Math.floor(x + fx * w);
    const sy = Math.floor(y + fy * h);
    const twinkle = Math.sin(time * 3 + i * 1.7) > 0.55;
    const colors = ['#ffffff', '#a8d8ff', '#ffe8a8', '#7898c8'];
    ctx.fillStyle = twinkle ? '#ffffff' : colors[i % colors.length];
    ctx.fillRect(sx, sy, 1, 1);
  }
}

export function drawPerspectiveFloor(
  ctx: CanvasRenderingContext2D,
  yStart: number,
  yEnd: number,
  baseColor: string,
  lineColor: string,
  tiles = 8
): void {
  rect(ctx, 0, yStart, VIEW_W, yEnd - yStart, baseColor);
  for (let i = 0; i <= tiles; i++) {
    const t = i / tiles;
    const y = yStart + t * t * (yEnd - yStart);
    rect(ctx, 0, y, VIEW_W, 1, lineColor);
  }
  const vanishX = VIEW_W / 2;
  const vanishY = yStart - 30;
  for (let x = -120; x <= VIEW_W + 120; x += 32) {
    line(ctx, vanishX + (x - vanishX) * 0.25, yStart, x, yEnd, lineColor);
  }
}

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
  // x, y is Roger's feet center!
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

  // Ground shadow
  ellipse(ctx, x, y, 7 * s, 2.5 * s, 'rgba(0,0,0,0.42)');

  const stride = Math.sin(walkFrame * 1.8) * 2.4;
  const armSwing = Math.cos(walkFrame * 1.8) * 1.8;
  const facingLeft = dir === 'left';
  const flip = facingLeft ? -1 : 1;

  if (outfit === 'janitor') {
    // Classic SQ1 Roger Wilco: Grey jumpsuit, red/blue trim, blonde hair
    // Legs
    px(-4, -10 + Math.max(0, stride), 3, 9, '#5e6b7c');
    px(1, -10 + Math.max(0, -stride), 3, 9, '#4c5766');
    // Boots
    px(-4, -2 + Math.max(0, stride), 4, 2, '#222630');
    px(1, -2 + Math.max(0, -stride), 4, 2, '#222630');
    // Torso
    px(-5, -22, 10, 12, '#8b9bb0');
    px(-5, -13, 10, 2, '#2a3444'); // belt
    px(-1, -13, 2, 2, '#e8c030'); // buckle
    // Janitor collar stripe
    px(-4, -22, 8, 2, '#c83838');
    // Arms
    px(-7, -21 + armSwing, 2, 9, '#7a8a9e');
    px(5, -21 - armSwing, 2, 9, '#7a8a9e');
    // Hands
    px(-7, -12 + armSwing, 2, 2, '#f2c29b');
    px(5, -12 - armSwing, 2, 2, '#f2c29b');
    // Head
    px(-4, -30, 8, 8, '#f2c29b');
    // Blonde hair (classic Roger broom-head!)
    px(-5, -33, 10, 4, '#f0cc40');
    px(-5, -30, 2, 3, '#d8b028');
    px(3, -30, 2, 3, '#d8b028');
    // Face
    if (dir !== 'up') {
      const eyeOff = dir === 'down' ? 0 : flip * 1.5;
      px(-2 + eyeOff, -27, 1, 2, '#182030');
      px(1 + eyeOff, -27, 1, 2, '#182030');
      px(-1 + eyeOff, -24, 3, 1, '#b86850');
    } else {
      px(-4, -30, 8, 5, '#e8c234');
    }
  } else if (outfit === 'spacesuit') {
    // Jetpack behind spacesuit if equipped
    if (hasJetpack) {
      px(-7, -24, 3, 10, '#90a4b8');
      px(4, -24, 3, 10, '#90a4b8');
      px(-6, -14, 2, 3, '#ff7820');
      px(4, -14, 2, 3, '#ff7820');
      px(-6, -12, 1, 2, '#ffe850');
      px(5, -12, 1, 2, '#ffe850');
    }
    // Bulky white EVA spacesuit
    px(-4, -10 + Math.max(0, stride), 3, 9, '#dce4f0');
    px(1, -10 + Math.max(0, -stride), 3, 9, '#c4d0e0');
    px(-5, -2 + Math.max(0, stride), 4, 2, '#607080');
    px(1, -2 + Math.max(0, -stride), 4, 2, '#607080');
    // Torso
    px(-6, -23, 12, 13, '#edf2fa');
    px(-4, -20, 8, 4, '#3a4a60'); // chest pack
    px(-3, -19, 2, 2, '#e83838');
    px(0, -19, 2, 2, '#40d870');
    // Arms
    px(-8, -22 + armSwing, 3, 9, '#d4deec');
    px(5, -22 - armSwing, 3, 9, '#d4deec');
    // Helmet
    px(-5, -33, 10, 10, '#f4f8ff');
    if (dir !== 'up') {
      const vOff = dir === 'down' ? 0 : flip * 1;
      px(-3 + vOff, -31, 6, 5, '#2868b8');
      px(-2 + vOff, -30, 2, 2, '#88d8ff');
    }
  } else {
    // Sarien uniform disguise!
    px(-4, -10 + Math.max(0, stride), 3, 9, '#484c5c');
    px(1, -10 + Math.max(0, -stride), 3, 9, '#383c4c');
    px(-4, -2 + Math.max(0, stride), 4, 2, '#181820');
    px(1, -2 + Math.max(0, -stride), 4, 2, '#181820');
    // Torso armor
    px(-5, -23, 10, 13, '#788090');
    px(-4, -21, 8, 6, '#c82828'); // red Sarien chestplate
    px(-5, -13, 10, 2, '#202028');
    // Arms
    px(-7, -22 + armSwing, 2, 9, '#687080');
    px(5, -22 - armSwing, 2, 9, '#687080');
    // Red Sarien helmet with dark visor
    px(-5, -33, 10, 10, '#b82020');
    px(-6, -30, 12, 2, '#881818');
    if (dir !== 'up') {
      const vOff = dir === 'down' ? 0 : flip * 1;
      px(-3 + vOff, -29, 6, 3, '#10141c');
      px(-2 + vOff, -28, 4, 1, '#ff4848');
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
  ellipse(ctx, x, y, 8 * s, 3 * s, 'rgba(0,0,0,0.45)');
  const stride = Math.sin(walkFrame * 2) * 2;
  const flip = facingLeft ? -1 : 1;

  // Legs
  px(-4, -11 + stride, 3, 10, '#3c4050');
  px(1, -11 - stride, 3, 10, '#2c3040');
  px(-4, -2 + stride, 4, 2, '#14141c');
  px(1, -2 - stride, 4, 2, '#14141c');
  // Torso
  px(-6, -24, 12, 13, '#687084');
  px(-5, -22, 10, 7, '#c82020');
  px(-6, -14, 12, 2, '#1c1c24');
  // Helmet
  px(-5, -35, 10, 11, '#b81c1c');
  px(-3 + flip, -31, 6, 3, '#121218');
  px(-2 + flip, -30, 4, 1, '#ff3838');
  // Green Sarien chin
  px(-2 + flip, -26, 4, 2, '#58a848');
  // Pulseray rifle
  if (aiming) {
    px(flip > 0 ? 4 : -13, -20, 9, 3, '#505c6c');
    px(flip > 0 ? 12 : -15, -20, 3, 3, '#ff4040');
  } else {
    px(flip > 0 ? 4 : -8, -19, 4, 7, '#505c6c');
  }
}

export function drawDeadCrewman(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ellipse(ctx, x, y + 2, 16, 4, 'rgba(0,0,0,0.45)');
  // Scorch mark
  ellipse(ctx, x + 2, y + 1, 14, 5, '#1e1c24');
  // Body lying down
  rect(ctx, x - 12, y - 4, 15, 6, '#385898');
  rect(ctx, x - 14, y - 3, 4, 4, '#242838'); // boots
  rect(ctx, x + 3, y - 4, 6, 5, '#e8b890'); // head
  rect(ctx, x + 6, y - 5, 4, 3, '#583820'); // hair
  // Little scorch smoke puff
  rect(ctx, x - 4, y - 6, 3, 2, '#c83030');
}

export function drawEscapePod(ctx: CanvasRenderingContext2D, x: number, y: number, crashed = false, time = 0): void {
  if (crashed) {
    // Crater & smoking tilted pod on Kerona
    ellipse(ctx, x, y + 8, 38, 10, '#6a3818');
    ellipse(ctx, x, y + 7, 32, 7, '#4a2410');
    // Tilted body
    poly(
      ctx,
      [
        [x - 24, y + 4],
        [x - 16, y - 18],
        [x + 20, y - 10],
        [x + 26, y + 8],
      ],
      '#cfd8e4'
    );
    poly(
      ctx,
      [
        [x - 16, y - 18],
        [x + 4, y - 16],
        [x + 20, y - 10],
        [x + 14, y - 2],
        [x - 12, y - 6],
      ],
      '#94a6bc'
    );
    // Cracked glass canopy
    poly(
      ctx,
      [
        [x - 6, y - 13],
        [x + 12, y - 9],
        [x + 9, y - 1],
        [x - 8, y - 5],
      ],
      '#48b8e8'
    );
    line(ctx, x - 2, y - 11, x + 5, y - 3, '#e8f8ff');
    line(ctx, x + 4, y - 10, x + 1, y - 4, '#ffffff');
    // Smoke puffs rising
    for (let i = 0; i < 4; i++) {
      const sy = y - 18 - ((time * 14 + i * 11) % 36);
      const sx = x - 14 + Math.sin(time * 2 + i) * 5;
      circle(ctx, sx, sy, 3 + (i % 2), 'rgba(90,90,100,0.6)');
    }
  } else {
    // Pristine escape pod in Arcada hangar
    ellipse(ctx, x, y + 18, 28, 7, 'rgba(0,0,0,0.45)');
    // Landing struts
    rect(ctx, x - 20, y + 8, 4, 10, '#506070');
    rect(ctx, x + 16, y + 8, 4, 10, '#506070');
    // Main capsule hull
    ellipse(ctx, x, y - 2, 26, 16, '#dce6f2');
    ellipse(ctx, x, y - 5, 22, 11, '#f0f6ff');
    rect(ctx, x - 24, y - 2, 48, 4, '#c83838'); // red stripe
    // Window
    ellipse(ctx, x + 8, y - 5, 8, 6, '#3888d8');
    ellipse(ctx, x + 10, y - 7, 3, 2, '#98e8ff');
    // Hatch
    rect(ctx, x - 14, y - 10, 12, 14, '#9aa8bc');
    strokeRect(ctx, x - 14, y - 10, 12, 14, '#405064');
  }
}

export function drawSpiderDroid(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ellipse(ctx, x, y + 4, 12, 3, 'rgba(0,0,0,0.4)');
  const legAnim = Math.sin(time * 14) * 3;
  // 4 mechanical spider legs
  line(ctx, x - 5, y - 6, x - 13, y + 2 + legAnim, '#607080', 2);
  line(ctx, x - 3, y - 5, x - 9, y + 4 - legAnim, '#506070', 2);
  line(ctx, x + 5, y - 6, x + 13, y + 2 - legAnim, '#607080', 2);
  line(ctx, x + 3, y - 5, x + 9, y + 4 + legAnim, '#506070', 2);
  // Armored dome body
  ellipse(ctx, x, y - 8, 9, 6, '#8c9cb0');
  ellipse(ctx, x, y - 10, 7, 4, '#b8c8dc');
  // Glowing red scanner eye
  const eyeX = x + Math.sin(time * 6) * 3;
  rect(ctx, x - 5, y - 9, 10, 3, '#1c2028');
  rect(ctx, eyeX - 1, y - 9, 3, 3, '#ff2828');
}

export function drawOrat(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, dead: boolean): void {
  if (dead) {
    // Smoking green goo crater!
    ellipse(ctx, x, y + 2, 28, 9, '#3a6828');
    ellipse(ctx, x, y + 1, 20, 6, '#60a838');
    ellipse(ctx, x - 14, y - 3, 6, 3, '#78c848');
    ellipse(ctx, x + 16, y + 4, 7, 3, '#509030');
    return;
  }
  const breathe = Math.sin(time * 4) * 1.5;
  ellipse(ctx, x, y + 6, 26, 7, 'rgba(0,0,0,0.45)');
  // Massive muscular body
  ellipse(ctx, x, y - 14 + breathe, 22, 18, '#5a7838');
  ellipse(ctx, x - 3, y - 18 + breathe, 18, 13, '#749848');
  // Spiky back ridge
  for (let i = 0; i < 4; i++) {
    poly(
      ctx,
      [
        [x + 8 + i * 3, y - 28 + i * 5],
        [x + 15 + i * 3, y - 31 + i * 5],
        [x + 12 + i * 3, y - 22 + i * 5],
      ],
      '#c8b858'
    );
  }
  // Huge gaping mouth
  ellipse(ctx, x - 10, y - 12 + breathe, 11, 8, '#681828');
  ellipse(ctx, x - 11, y - 11 + breathe, 8, 5, '#a82838');
  // Sharp teeth
  for (let i = 0; i < 4; i++) {
    rect(ctx, x - 18 + i * 4, y - 18 + breathe, 2, 4, '#f8f0d8');
    rect(ctx, x - 17 + i * 4, y - 8 + breathe, 2, 3, '#f8f0d8');
  }
  // Glowing yellow eyes
  circle(ctx, x - 12, y - 24 + breathe, 3, '#ffe830');
  rect(ctx, x - 13, y - 25 + breathe, 2, 2, '#181818');
  circle(ctx, x - 3, y - 25 + breathe, 3, '#ffe830');
  rect(ctx, x - 4, y - 26 + breathe, 2, 2, '#181818');
  // Drool
  const droolY = (time * 20) % 10;
  rect(ctx, x - 14, y - 5 + droolY, 2, 4, '#a8f870');
  // Claws
  rect(ctx, x - 20, y + 1, 7, 5, '#486028');
  rect(ctx, x + 6, y + 1, 8, 5, '#486028');
}

export function drawElderHologram(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  // Stone pedestal
  rect(ctx, x - 14, y, 28, 12, '#605868');
  rect(ctx, x - 11, y - 3, 22, 4, '#80788c');
  rect(ctx, x - 6, y - 4, 12, 2, '#40e8ff');
  // Hologram cone
  const flicker = 0.65 + Math.sin(time * 18) * 0.12;
  ctx.fillStyle = `rgba(64, 232, 255, ${flicker * 0.22})`;
  poly(
    ctx,
    [
      [x - 6, y - 4],
      [x + 6, y - 4],
      [x + 18, y - 44],
      [x - 18, y - 44],
    ],
    `rgba(64, 232, 255, ${flicker * 0.22})`
  );
  // Floating wise alien head
  const bob = Math.sin(time * 2.5) * 2;
  ellipse(ctx, x, y - 26 + bob, 11, 14, `rgba(96, 238, 255, ${flicker})`);
  ellipse(ctx, x, y - 28 + bob, 8, 10, `rgba(180, 250, 255, ${flicker})`);
  // Glowing eyes
  rect(ctx, x - 5, y - 28 + bob, 3, 2, '#ffffff');
  rect(ctx, x + 2, y - 28 + bob, 3, 2, '#ffffff');
  // Mouth
  rect(ctx, x - 3, y - 20 + bob, 6, 1 + (Math.sin(time * 7) > 0 ? 1 : 0), '#106080');
  // Scanline shimmer
  for (let sy = y - 40; sy < y - 10; sy += 3) {
    rect(ctx, x - 12, sy, 24, 1, 'rgba(200,255,255,0.22)');
  }
}

export function drawSkimmer(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, topDown = false): void {
  if (topDown) {
    // Arcade desert view (pointing UP)
    ellipse(ctx, x, y + 4, 12, 16, 'rgba(0,0,0,0.35)');
    poly(
      ctx,
      [
        [x, y - 16],
        [x + 11, y + 6],
        [x + 7, y + 13],
        [x - 7, y + 13],
        [x - 11, y + 6],
      ],
      '#d85828'
    );
    poly(
      ctx,
      [
        [x, y - 12],
        [x + 6, y + 4],
        [x - 6, y + 4],
      ],
      '#f08840'
    );
    // Cockpit with Roger
    ellipse(ctx, x, y - 1, 4, 5, '#3898e8');
    circle(ctx, x, y, 2, '#f0cc40');
    // Hover thrusters
    const flame = 4 + Math.sin(time * 30) * 2;
    rect(ctx, x - 6, y + 13, 3, flame, '#48e8ff');
    rect(ctx, x + 3, y + 13, 3, flame, '#48e8ff');
  } else {
    // Side view parked skimmer
    const hover = Math.sin(time * 5) * 1.5;
    ellipse(ctx, x, y + 6, 26, 5, 'rgba(0,0,0,0.4)');
    poly(
      ctx,
      [
        [x - 24, y + hover],
        [x - 14, y - 9 + hover],
        [x + 18, y - 7 + hover],
        [x + 26, y + hover],
        [x + 18, y + 4 + hover],
        [x - 20, y + 4 + hover],
      ],
      '#d85828'
    );
    rect(ctx, x - 12, y - 4 + hover, 26, 3, '#f0a848');
    ellipse(ctx, x - 2, y - 8 + hover, 8, 4, '#58c8f8');
    rect(ctx, x - 22, y + 3 + hover, 10, 2, '#40e8ff');
    rect(ctx, x + 10, y + 3 + hover, 10, 2, '#40e8ff');
  }
}

export function drawStarGenerator(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, shieldUp: boolean, armed: boolean): void {
  // Massive glowing pedestal
  rect(ctx, x - 30, y + 8, 60, 14, '#384054');
  rect(ctx, x - 24, y + 2, 48, 8, '#505c74');
  // Vertical energy coils
  rect(ctx, x - 22, y - 42, 6, 46, '#708098');
  rect(ctx, x + 16, y - 42, 6, 46, '#708098');
  rect(ctx, x - 24, y - 46, 48, 6, '#505c74');

  // Pulsing star core!
  const pulse = Math.sin(time * (armed ? 16 : 5)) * 3;
  const coreColor = armed ? '#ff3838' : '#38e8ff';
  const innerColor = armed ? '#ffe860' : '#ffffff';
  circle(ctx, x, y - 20, 14 + pulse, armed ? 'rgba(255,48,48,0.35)' : 'rgba(56,232,255,0.3)');
  circle(ctx, x, y - 20, 9 + pulse * 0.5, coreColor);
  circle(ctx, x, y - 20, 5, innerColor);

  // Orbiting plasma rings
  const ox = Math.cos(time * 4) * 14;
  const oy = Math.sin(time * 4) * 5;
  circle(ctx, x + ox, y - 20 + oy, 2, '#ffe878');
  circle(ctx, x - ox, y - 20 - oy, 2, '#ffe878');

  // Protective forcefield barrier
  if (shieldUp) {
    for (let sx = x - 34; sx <= x + 34; sx += 8) {
      const alpha = 0.35 + Math.sin(time * 10 + sx) * 0.15;
      rect(ctx, sx, y - 54, 2, 72, `rgba(255, 64, 180, ${alpha})`);
    }
    strokeRect(ctx, x - 36, y - 54, 72, 72, '#ff50c8');
  }
}

export function drawAlienBartender(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  // Multi-eyed green alien behind the bar
  rect(ctx, x - 8, y - 16, 16, 16, '#582848'); // apron/shirt
  rect(ctx, x - 6, y - 14, 12, 12, '#e8e0d0');
  // Head
  ellipse(ctx, x, y - 22, 7, 7, '#68b858');
  // 3 eyes!
  rect(ctx, x - 4, y - 24, 2, 2, '#ffe840');
  rect(ctx, x - 1, y - 26, 2, 2, '#ffe840');
  rect(ctx, x + 2, y - 24, 2, 2, '#ffe840');
  // Wiping glass animation
  const armX = Math.sin(time * 5) * 2;
  rect(ctx, x + 6 + armX, y - 12, 4, 6, '#68b858');
  rect(ctx, x + 8 + armX, y - 15, 4, 5, '#80e0ff');
}

export function drawTinySalesman(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  // Classic Tiny: loud plaid suit, big green alien grin!
  ellipse(ctx, x, y + 1, 8, 3, 'rgba(0,0,0,0.4)');
  rect(ctx, x - 5, y - 10, 4, 10, '#c86020');
  rect(ctx, x + 1, y - 10, 4, 10, '#c86020');
  // Plaid jacket
  rect(ctx, x - 7, y - 22, 14, 13, '#d83878');
  rect(ctx, x - 5, y - 22, 2, 13, '#f0d040');
  rect(ctx, x + 3, y - 22, 2, 13, '#f0d040');
  rect(ctx, x - 7, y - 17, 14, 2, '#f0d040');
  // Waving arm
  const wave = Math.sin(time * 7) * 3;
  rect(ctx, x + 7, y - 22 + wave, 3, 7, '#d83878');
  // Alien head
  ellipse(ctx, x, y - 28, 6, 6, '#70c898');
  rect(ctx, x - 3, y - 30, 2, 2, '#181818');
  rect(ctx, x + 1, y - 30, 2, 2, '#181818');
  rect(ctx, x - 3, y - 26, 6, 2, '#ffffff'); // big sales grin
  // Antennae
  line(ctx, x - 3, y - 33, x - 6, y - 38, '#70c898');
  line(ctx, x + 3, y - 33, x + 6, y - 38, '#70c898');
  circle(ctx, x - 6, y - 38, 1.5, '#f0e040');
  circle(ctx, x + 6, y - 38, 1.5, '#f0e040');
}

export function drawUsedSpaceship(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ellipse(ctx, x, y + 16, 44, 10, 'rgba(0,0,0,0.4)');
  // Rusty landing legs
  rect(ctx, x - 28, y + 4, 5, 13, '#685048');
  rect(ctx, x + 23, y + 4, 5, 13, '#685048');
  // Main quirky retro hull
  ellipse(ctx, x, y - 6, 40, 17, '#a89078');
  ellipse(ctx, x, y - 10, 34, 11, '#c8b098');
  // Patchwork plates & rust
  rect(ctx, x - 20, y - 10, 14, 8, '#887060');
  rect(ctx, x + 6, y - 8, 16, 7, '#c84838');
  // Bubble canopy
  ellipse(ctx, x - 4, y - 18, 13, 8, '#48b8e0');
  ellipse(ctx, x - 7, y - 21, 5, 3, '#b8f4ff');
  // Exhaust nozzles
  rect(ctx, x - 44, y - 10, 7, 10, '#484858');
  if (Math.sin(time * 6) > 0.2) {
    circle(ctx, x - 46, y - 6, 3, 'rgba(180,180,180,0.5)');
  }
}
