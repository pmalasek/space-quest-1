import { VIEW_H, VIEW_W, circle, ellipse, line, orect, poly, rect } from './pixel';

// High-detail modern VGA painterly helpers & crisp ink-outlined sprites for Space Quest III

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

function outlinedPoly(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  fill: string | CanvasGradient,
  stroke = '#0d101c',
  lineWidth = 1.5
): void {
  if (pts.length < 3) return;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// 1. HERO STARSHIP: ALUMINUM MALLARD (Rich multi-tone VGA pixel art!)
// =========================================================================
export function drawAluminumMallard(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1, openHatch = true): void {
  const t = performance.now() * 0.005;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(scale, scale);

  // Soft grounded ambient shadow
  ellipse(ctx, 0, 27, 64, 11, 'rgba(5, 8, 16, 0.62)');
  ellipse(ctx, 0, 27, 46, 6, 'rgba(0, 0, 0, 0.5)');

  // Rear hydraulic landing struts & shock pads
  orect(ctx, -40, 12, 6, 13, '#485468', '#0d101c');
  rect(ctx, -38, 13, 2, 11, '#8a9ab0');
  orect(ctx, -45, 23, 16, 4, '#647286', '#0d101c');
  rect(ctx, -44, 23, 14, 1, '#a8b8cc');

  orect(ctx, 32, 12, 6, 13, '#485468', '#0d101c');
  rect(ctx, 34, 13, 2, 11, '#8a9ab0');
  orect(ctx, 27, 23, 16, 4, '#647286', '#0d101c');
  rect(ctx, 28, 23, 14, 1, '#a8b8cc');

  // Top dorsal stabilizer fin & radar dish
  outlinedPoly(ctx, [[-44, -14], [-34, -24], [-18, -24], [-12, -14]], '#5a687c', '#0d101c', 1.4);
  rect(ctx, -33, -22, 14, 3, '#8898b0');
  rect(ctx, -36, -18, 20, 2, '#d86420');

  // Main contoured metallic hull with gradient shading
  const hullGrad = ctx.createLinearGradient(0, -18, 0, 16);
  hullGrad.addColorStop(0, '#c2d0e2');
  hullGrad.addColorStop(0.35, '#8c9cb2');
  hullGrad.addColorStop(0.75, '#546074');
  hullGrad.addColorStop(1, '#323a4a');
  outlinedPoly(
    ctx,
    [
      [-60, 4],
      [-46, -12],
      [-28, -17],
      [22, -17],
      [48, -7],
      [62, 2],
      [58, 12],
      [46, 15],
      [-48, 15],
      [-58, 11],
    ],
    hullGrad,
    '#0d101c',
    1.6
  );

  // Upper deck armor highlight bevel & panel seams
  poly(ctx, [[-44, -11], [-26, -15], [20, -15], [40, -8], [32, -5], [-40, -5]], 'rgba(220, 235, 255, 0.35)');
  line(ctx, -20, -16, -20, 14, 'rgba(15, 20, 32, 0.55)', 1);
  line(ctx, 14, -16, 14, 14, 'rgba(15, 20, 32, 0.55)', 1);
  line(ctx, -50, 3, 52, 3, 'rgba(15, 20, 32, 0.45)', 1);

  // Iconic Aluminum Mallard double orange racing stripe + weathered rust patches!
  rect(ctx, -44, -4, 88, 5, '#c85618');
  rect(ctx, -44, -4, 88, 2, '#f49034');
  rect(ctx, -40, 2, 74, 2, '#9c3c14');
  // Patchwork welded steel & rust panels
  orect(ctx, -38, 5, 13, 7, '#7e482c', '#18141a');
  rect(ctx, -37, 6, 11, 2, '#a8643c');
  orect(ctx, 16, 5, 16, 7, '#4c586a', '#141822');
  rect(ctx, 18, 7, 2, 2, '#9ab0c8');
  rect(ctx, 28, 7, 2, 2, '#9ab0c8');

  // Swept forward wingtip cannon
  orect(ctx, 48, 4, 15, 4, '#606e82', '#0d101c');
  rect(ctx, 61, 4, 3, 4, '#ff5040');

  // Wraparound multi-tone glass cockpit canopy
  const glassGrad = ctx.createLinearGradient(20, -15, 46, 0);
  glassGrad.addColorStop(0, '#78e8ff');
  glassGrad.addColorStop(0.4, '#2480c4');
  glassGrad.addColorStop(1, '#102848');
  outlinedPoly(ctx, [[18, -15], [44, -7], [50, 0], [18, 0]], glassGrad, '#0d101c', 1.4);
  // Crisp glass specular streak
  poly(ctx, [[21, -13], [36, -8], [32, -6], [21, -10]], 'rgba(230, 250, 255, 0.72)');
  line(ctx, 31, -11, 31, 0, '#182436', 1.2);

  // Twin rear ion thrusters with pulsing cyan glow
  orect(ctx, -63, -5, 11, 15, '#343e50', '#0d101c');
  rect(ctx, -61, -3, 7, 11, '#1c2432');
  const glow = 0.65 + Math.sin(t * 2.4) * 0.25;
  vgaRadialGlow(ctx, -63, 2, 1, 14, `rgba(65, 215, 255, ${glow * 0.6})`);
  rect(ctx, -64, -3, 4, 5, '#55e8ff');
  rect(ctx, -64, 4, 4, 4, '#55e8ff');
  rect(ctx, -64, -2, 2, 3, '#ffffff');
  rect(ctx, -64, 5, 2, 2, '#ffffff');

  // Running navigation lights
  circle(ctx, -45, -13, 1.5, Math.sin(t) > 0 ? '#ff3848' : '#78141c');
  circle(ctx, 52, 1, 1.5, Math.sin(t) > 0 ? '#40ff88' : '#146838');

  // Open ribbed boarding ramp with glowing interior doorway
  if (openHatch) {
    orect(ctx, -10, 4, 18, 10, '#142030', '#0d101c');
    vgaRadialGlow(ctx, -1, 9, 1, 12, 'rgba(255, 210, 110, 0.45)');
    rect(ctx, -8, 5, 14, 8, '#e8a848');
    outlinedPoly(ctx, [[-9, 13], [9, 13], [15, 27], [-15, 27]], '#4a566a', '#0d101c', 1.3);
    for (let ry = 16; ry <= 24; ry += 3) {
      line(ctx, -10 - (ry - 13) * 0.35, ry, 10 + (ry - 13) * 0.35, ry, '#7888a0', 1);
    }
    line(ctx, -9, 13, -15, 27, '#f8c838', 1.2);
    line(ctx, 9, 13, 15, 27, '#f8c838', 1.2);
  }

  ctx.restore();
}

// =========================================================================
// 2. GIANT SPACE RAT (Detailed fur shading, eyes, whiskers & tail)
// =========================================================================
export function drawGiantRatSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const bob = Math.sin(time * 5.2) * 1.2;
  const tailWag = Math.sin(time * 6.5) * 3;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y + bob));

  // Ground shadow
  ellipse(ctx, 2, 11, 20, 4, 'rgba(0, 0, 0, 0.55)');

  // Segmented pink tail curving behind
  ctx.save();
  ctx.strokeStyle = '#12101a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, 5);
  ctx.quadraticCurveTo(-22, 10 + tailWag, -30, 1 - tailWag * 0.6);
  ctx.stroke();
  ctx.strokeStyle = '#d47a8e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Back paws
  orect(ctx, -12, 7, 7, 4, '#c87c8a', '#12101a');
  orect(ctx, 5, 7, 7, 4, '#c87c8a', '#12101a');

  // Fur body with layered VGA shading
  ellipse(ctx, -1, 2, 16, 10, '#12101a');
  ellipse(ctx, -1, 2, 15, 9, '#4a4458');
  ellipse(ctx, 0, 0, 12, 6, '#6d657c');
  ellipse(ctx, 1, -2, 8, 3, '#948aa4'); // cyan/amber tunnel rim highlight!

  // Head & pointed snout
  ellipse(ctx, 13, 2, 9, 6, '#12101a');
  ellipse(ctx, 13, 2, 8, 5, '#686078');
  ellipse(ctx, 14, 0, 6, 3, '#8d849e');

  // Ragged rounded ears
  circle(ctx, 9, -5, 5, '#12101a');
  circle(ctx, 9, -5, 4, '#5a5268');
  circle(ctx, 9, -5, 2.2, '#e2889c');

  // Pink sniffing nose + whiskers
  circle(ctx, 21, 2, 2.4, '#ff7898');
  rect(ctx, 21, 1, 1, 1, '#ffd0dc');
  line(ctx, 19, 3, 26, 0, 'rgba(220,230,245,0.65)', 0.8);
  line(ctx, 19, 4, 26, 5, 'rgba(220,230,245,0.65)', 0.8);

  // Glowing angry red eye with specular dot
  vgaRadialGlow(ctx, 14, 0, 1, 6, 'rgba(255, 40, 40, 0.45)');
  circle(ctx, 14, 0, 2, '#ff2828');
  rect(ctx, 14, -1, 1, 1, '#ffff98');

  // Sharp ivory fangs
  poly(ctx, [[16, 6], [17, 10], [18, 6]], '#fff8e0');
  poly(ctx, [[19, 6], [20, 9], [21, 6]], '#fff8e0');

  ctx.restore();
}

// =========================================================================
// 3. TERMINATOR ARNOID ANNIHILATOR (High-detail cybernetic bounty hunter!)
// =========================================================================
export function drawTerminatorSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, facingLeft = true): void {
  const step = Math.sin(time * 6.5) * 1.8;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (facingLeft) ctx.scale(-1, 1);

  // Ground shadow
  ellipse(ctx, 0, 2, 12, 3.5, 'rgba(0,0,0,0.58)');

  // Heavy armored combat boots & cybernetic legs
  orect(ctx, -7, -14 + step * 0.4, 6, 14, '#2c3444', '#0d101c');
  rect(ctx, -5, -13 + step * 0.4, 2, 11, '#58667c');
  orect(ctx, -8, -4 + step * 0.4, 8, 5, '#1c202c', '#0d101c');

  orect(ctx, 1, -14 - step * 0.4, 6, 14, '#2c3444', '#0d101c');
  rect(ctx, 3, -13 - step * 0.4, 2, 11, '#58667c');
  orect(ctx, 1, -4 - step * 0.4, 8, 5, '#1c202c', '#0d101c');

  // Muscular leather biker jacket & metal chest plate
  orect(ctx, -10, -31, 20, 17, '#222634', '#0d101c');
  rect(ctx, -9, -30, 5, 15, '#383e52'); // jacket lapel highlight
  rect(ctx, 4, -30, 5, 15, '#383e52');
  // Metallic endoskeleton chest core
  orect(ctx, -4, -29, 8, 12, '#6c7c92', '#0d101c');
  rect(ctx, -2, -27, 4, 8, '#a4b8d0');

  // Glowing cyan Optical Invisibility Belt at waist!
  const beltGlow = 0.65 + Math.sin(time * 6) * 0.3;
  vgaRadialGlow(ctx, 0, -15, 1, 12, `rgba(80, 235, 255, ${beltGlow * 0.5})`);
  orect(ctx, -10, -17, 20, 4, '#36465c', '#0d101c');
  rect(ctx, -3, -17, 6, 4, '#55ffff');
  rect(ctx, -1, -16, 2, 2, '#ffffff');

  // Back shoulder & chrome cybernetic arm holding detailed plasma rifle
  orect(ctx, -13, -30, 5, 14, '#2e3444', '#0d101c');
  orect(ctx, 8, -30, 6, 13, '#4c586c', '#0d101c');
  rect(ctx, 10, -29, 2, 11, '#98aac0');
  // Plasma rifle
  orect(ctx, 4, -22, 19, 5, '#58687c', '#0d101c');
  rect(ctx, 6, -21, 15, 2, '#a8b8cc');
  orect(ctx, 21, -22, 4, 5, '#ff3848', '#0d101c');
  vgaRadialGlow(ctx, 24, -20, 1, 8, 'rgba(255, 50, 60, 0.55)');

  // Sculpted head, flattop hair, mirrored shades & glowing crimson cyber-eye
  orect(ctx, -6, -42, 12, 11, '#d8a482', '#0d101c');
  rect(ctx, -5, -41, 4, 9, '#f0c4a0'); // cheek light
  orect(ctx, -7, -44, 14, 4, '#2c1e18', '#0d101c'); // flattop hair
  rect(ctx, -5, -43, 8, 1, '#584034');
  // Mirrored sunglasses
  orect(ctx, -4, -38, 10, 4, '#10141e', '#080a10');
  rect(ctx, -3, -37, 3, 1, '#58c8ff');
  // Glowing red cybernetic targeting eye!
  vgaRadialGlow(ctx, 3, -36, 1, 6, 'rgba(255, 30, 40, 0.65)');
  rect(ctx, 2, -37, 2, 2, '#ff2838');
  rect(ctx, 3, -37, 1, 1, '#ffff98');

  ctx.restore();
}

// =========================================================================
// 4. FESTER BLATZ (Sleazy Alien Merchant at World o' Wonders!)
// =========================================================================
export function drawFesterBlatzSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const wave = Math.sin(time * 3.2) * 1.8;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Flashy velvet purple suit jacket with gold lapels emerging from behind counter
  orect(ctx, -13, -24, 26, 21, '#7a2098', '#12081c');
  poly(ctx, [[-12, -24], [-4, -24], [-2, -8], [-12, -8]], '#9e38c2');
  // Gold vest & flashy medallion
  orect(ctx, -5, -23, 10, 18, '#d8a828', '#2a1808');
  rect(ctx, -3, -22, 6, 15, '#ffe060');
  circle(ctx, 0, -14, 2.5, '#ff48a8');

  // Gesturing green alien hands resting on counter
  ellipse(ctx, -12, -4, 4, 3, '#4ab85c');
  ellipse(ctx, 12, -4, 4, 3, '#4ab85c');

  // Expressive green alien head with shading
  ellipse(ctx, 0, -34, 10, 10, '#0d1810');
  ellipse(ctx, 0, -34, 9, 9, '#48b858');
  ellipse(ctx, -2, -36, 6, 6, '#76e07c');

  // Animated glowing antennae
  line(ctx, -5, -42, -9, -49 + wave, '#0d1810', 3);
  line(ctx, 5, -42, 9, -49 - wave, '#0d1810', 3);
  line(ctx, -5, -42, -9, -49 + wave, '#68d878', 1.5);
  line(ctx, 5, -42, 9, -49 - wave, '#68d878', 1.5);
  vgaRadialGlow(ctx, -9, -49 + wave, 1, 5, 'rgba(255, 240, 90, 0.55)');
  vgaRadialGlow(ctx, 9, -49 - wave, 1, 5, 'rgba(255, 240, 90, 0.55)');
  circle(ctx, -9, -49 + wave, 2, '#ffff60');
  circle(ctx, 9, -49 - wave, 2, '#ffff60');

  // Retro mirrored sunglasses + wide sleazy toothy grin!
  orect(ctx, -7, -37, 14, 4, '#141824', '#080a10');
  rect(ctx, -6, -36, 4, 1, '#ff70d8');
  rect(ctx, 2, -36, 4, 1, '#55ffff');
  orect(ctx, -5, -30, 10, 3, '#ffffff', '#142414');
  line(ctx, -5, -29, 5, -29, '#243424', 0.8);

  ctx.restore();
}

// =========================================================================
// 5. CEO ELMO PUG (ScumSoft Boss!)
// =========================================================================
export function drawElmoPugSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const bob = Math.sin(time * 3.5) * 0.6;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  ellipse(ctx, 0, 2, 10, 3, 'rgba(0,0,0,0.5)');
  // Tailored black slacks & polished shoes
  orect(ctx, -6, -12, 5, 12, '#201c2c', '#0a0810');
  orect(ctx, 1, -12, 5, 12, '#201c2c', '#0a0810');
  // Crimson executive power suit
  orect(ctx, -9, -28, 18, 16, '#8e1830', '#10080e');
  rect(ctx, -8, -27, 5, 14, '#b82844');
  // Crisp white shirt & gold power tie
  poly(ctx, [[-3, -27], [3, -27], [1, -15], [-1, -15]], '#f4f6ff');
  rect(ctx, -1, -26, 2, 10, '#f0c830');
  // Smug sculpted head
  orect(ctx, -6, -39 + bob, 12, 11, '#ebb894', '#100a0a');
  rect(ctx, -5, -38 + bob, 5, 8, '#fad2b2');
  // Slicked-back executive hair
  orect(ctx, -7, -41 + bob, 14, 4, '#241610', '#0a080c');
  rect(ctx, -4, -40 + bob, 7, 1, '#583c2c');
  // Eyes & smug smirk
  rect(ctx, -4, -35 + bob, 2, 2, '#14141e');
  rect(ctx, 2, -35 + bob, 2, 2, '#14141e');
  rect(ctx, -3, -31 + bob, 6, 1, '#782428');

  ctx.restore();
}

// =========================================================================
// 6. GIANT NUKEM DUKEM COMBAT MECHS (Beveled VGA armor, cannons & cockpit!)
// =========================================================================
export function drawCombatMech(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  isPlayer: boolean,
  time: number,
  punching = false
): void {
  const idle = Math.sin(time * 4 + (isPlayer ? 0 : 2)) * 1.8;
  const pBright = isPlayer ? '#58b4ff' : '#ff5864';
  const pMid = isPlayer ? '#286cc4' : '#c42434';
  const pDark = isPlayer ? '#163c78' : '#741220';
  const trim = isPlayer ? '#80f4ff' : '#ffb840';
  const dir = isPlayer ? 1 : -1;

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(dir, 1);

  // Heavy grounded spotlight shadow
  ellipse(ctx, 0, 5, 28, 7, 'rgba(0,0,0,0.62)');

  // Articulated hydraulic mech legs & armored feet
  for (const lx of [-13, 6]) {
    orect(ctx, lx, -28, 10, 26, '#384458', '#0d101c');
    rect(ctx, lx + 2, -26, 3, 22, '#687890'); // hydraulic piston shine
    orect(ctx, lx - 3, -18, 15, 7, pMid, '#0d101c'); // knee armor
    rect(ctx, lx - 2, -17, 13, 2, pBright);
    orect(ctx, lx - 4, -6, 17, 8, pDark, '#0d101c'); // heavy steel foot
    rect(ctx, lx - 3, -5, 15, 3, pMid);
  }

  // Waist turbine & groin armor
  orect(ctx, -14, -34 + idle * 0.5, 28, 9, '#2c3446', '#0d101c');
  rect(ctx, -10, -32 + idle * 0.5, 20, 4, '#5a687e');

  // Massive beveled armored torso
  const torsoGrad = ctx.createLinearGradient(-20, -64 + idle, 20, -30 + idle);
  torsoGrad.addColorStop(0, pBright);
  torsoGrad.addColorStop(0.5, pMid);
  torsoGrad.addColorStop(1, pDark);
  outlinedPoly(
    ctx,
    [
      [-21, -56 + idle],
      [-14, -66 + idle],
      [14, -66 + idle],
      [21, -56 + idle],
      [18, -32 + idle],
      [-18, -32 + idle],
    ],
    torsoGrad,
    '#0d101c',
    1.8
  );
  // Chest armor vents & glowing power core
  orect(ctx, -12, -39 + idle, 24, 6, '#1e2636', '#0d101c');
  for (let vx = -9; vx <= 9; vx += 6) {
    rect(ctx, vx, -38 + idle, 3, 4, trim);
  }

  // Armored glass cockpit canopy with pilot silhouette inside!
  orect(ctx, -10, -58 + idle, 21, 15, '#102034', '#0d101c');
  const visorGrad = ctx.createLinearGradient(-9, -57 + idle, 10, -44 + idle);
  visorGrad.addColorStop(0, trim);
  visorGrad.addColorStop(0.55, pMid);
  visorGrad.addColorStop(1, '#0e1828');
  ctx.fillStyle = visorGrad;
  ctx.fillRect(-9, Math.round(-57 + idle), 19, 13);
  // Pilot helmet silhouette
  circle(ctx, 1, -51 + idle, 4, 'rgba(15, 20, 34, 0.72)');
  // Specular glass streak
  poly(ctx, [[-8, -56 + idle], [2, -56 + idle], [-4, -46 + idle], [-8, -46 + idle]], 'rgba(255,255,255,0.38)');

  // Heavy twin shoulder missile / laser pods!
  orect(ctx, -26, -68 + idle, 13, 14, pDark, '#0d101c');
  rect(ctx, -25, -67 + idle, 11, 4, pBright);
  circle(ctx, -20, -60 + idle, 3, trim);

  orect(ctx, 14, -68 + idle, 13, 14, pDark, '#0d101c');
  rect(ctx, 15, -67 + idle, 11, 4, pBright);
  vgaRadialGlow(ctx, 26, -61 + idle, 1, 8, isPlayer ? 'rgba(90,235,255,0.55)' : 'rgba(255,90,60,0.55)');
  circle(ctx, 21, -60 + idle, 3, trim);

  // Articulated hydraulic punching gauntlet + impact flash!
  const armReach = punching ? 22 : 5;
  orect(ctx, 14, -50 + idle, 14 + armReach, 10, '#4c5a70', '#0d101c');
  rect(ctx, 16, -49 + idle, 10 + armReach, 3, '#98aac2');
  orect(ctx, 24 + armReach, -53 + idle, 13, 16, pMid, '#0d101c');
  rect(ctx, 26 + armReach, -52 + idle, 9, 4, pBright);
  rect(ctx, 34 + armReach, -50 + idle, 3, 10, trim);

  if (punching) {
    vgaRadialGlow(ctx, 38 + armReach, -45 + idle, 2, 18, isPlayer ? 'rgba(100, 240, 255, 0.8)' : 'rgba(255, 120, 60, 0.8)');
  }

  ctx.restore();
}

// =========================================================================
// 7. TWO GUYS FROM ANDROMEDA IN TRANSLUCENT JELLO STASIS VAT!
// =========================================================================
export function drawTwoGuysInJello(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, rescued: boolean): void {
  const bob = Math.sin(time * 2.4) * 2;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y + bob));

  // Heavy industrial hoist chain & gantry hook from ceiling
  line(ctx, 0, -70, 0, -29, '#0d101c', 5);
  line(ctx, 0, -70, 0, -29, '#8898b0', 2.5);
  for (let cy = -64; cy <= -32; cy += 6) {
    rect(ctx, -2, cy, 4, 2, '#c8d8ec');
  }

  if (!rescued) {
    // Vivid emerald aura around gelatin tank
    vgaRadialGlow(ctx, 0, 0, 10, 52, 'rgba(65, 255, 145, 0.45)');

    // Glass vat back wall & glowing emerald gelatin fill
    const jelloGrad = ctx.createLinearGradient(-30, -28, 30, 28);
    jelloGrad.addColorStop(0, 'rgba(80, 255, 155, 0.78)');
    jelloGrad.addColorStop(0.5, 'rgba(24, 195, 105, 0.84)');
    jelloGrad.addColorStop(1, 'rgba(14, 125, 72, 0.9)');
    ctx.fillStyle = jelloGrad;
    ctx.fillRect(-30, -26, 60, 52);

    // Detailed Mark Crowe (left) & Scott Murphy (right) suspended inside!
    const wave = Math.sin(time * 4) * 2;
    // Mark Crowe (left)
    orect(ctx, -19, -8, 12, 22, '#2c68b8', '#0a2418');
    rect(ctx, -17, -6, 4, 18, '#4c8ce0');
    circle(ctx, -13, -14, 5.5, '#f0c49a');
    rect(ctx, -18, -19, 10, 3, '#583820'); // brown hair
    rect(ctx, -16, -15, 6, 2, '#182030'); // glasses
    line(ctx, -20, -4, -24, -12 + wave, '#f0c49a', 2.5); // waving arm

    // Scott Murphy (right)
    orect(ctx, 7, -6, 12, 22, '#c85828', '#0a2418');
    rect(ctx, 9, -4, 4, 18, '#e87c48');
    circle(ctx, 13, -12, 5.5, '#f0c49a');
    rect(ctx, 8, -17, 10, 3, '#c89838'); // blonde hair
    rect(ctx, 10, -9, 6, 2, '#a87828'); // mustache/beard
    line(ctx, 19, -2, 24, -10 - wave, '#f0c49a', 2.5); // waving arm

    // Rising animated jello bubbles
    circle(ctx, -23, 20 - ((time * 14) % 40), 2.2, 'rgba(200, 255, 225, 0.75)');
    circle(ctx, 22, 16 - ((time * 11) % 36), 1.8, 'rgba(200, 255, 225, 0.7)');
    circle(ctx, 0, 22 - ((time * 9) % 38), 2.5, 'rgba(200, 255, 225, 0.65)');

    // Glass specular reflection sheen & ink border
    rect(ctx, -26, -24, 5, 48, 'rgba(235, 255, 245, 0.34)');
    rect(ctx, 22, -24, 3, 48, 'rgba(180, 255, 215, 0.22)');
    ctx.strokeStyle = '#0c2418';
    ctx.lineWidth = 2;
    ctx.strokeRect(-30, -26, 60, 52);
  }

  // Heavy riveted top & bottom steel containment caps
  orect(ctx, -34, -32, 68, 9, '#3e4c60', '#0d101c');
  rect(ctx, -32, -31, 64, 3, '#788ca4');
  rect(ctx, -26, -28, 6, 3, rescued ? '#ff3848' : '#55ff88');
  rect(ctx, 20, -28, 6, 3, rescued ? '#ff3848' : '#ff55dd');

  orect(ctx, -34, 24, 68, 9, '#3e4c60', '#0d101c');
  rect(ctx, -32, 25, 64, 3, '#687a92');

  ctx.restore();
}

// =========================================================================
// 8. SCUMSOFT INTERCEPTOR FIGHTER (For Act III Space Battle!)
// =========================================================================
export function drawScumSoftFighter(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const bank = Math.sin(time * 3.5) * 2;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Twin glowing cyan thruster flares
  vgaRadialGlow(ctx, -10, 4, 1, 9, 'rgba(255, 90, 50, 0.55)');
  vgaRadialGlow(ctx, 10, 4, 1, 9, 'rgba(255, 90, 50, 0.55)');

  // Swept gunmetal-and-crimson interceptor wings
  outlinedPoly(
    ctx,
    [
      [-26, 6 + bank],
      [-10, -4],
      [0, -13],
      [10, -4],
      [26, 6 - bank],
      [16, 10 - bank * 0.5],
      [0, 6],
      [-16, 10 + bank * 0.5],
    ],
    '#525e74',
    '#0d101c',
    1.5
  );
  // Crimson wing accents & specular fuselage ridge
  poly(ctx, [[-21, 5 + bank], [-11, -1], [-8, 5], [-16, 7 + bank * 0.5]], '#d8283c');
  poly(ctx, [[21, 5 - bank], [11, -1], [8, 5], [16, 7 - bank * 0.5]], '#d8283c');
  poly(ctx, [[-5, -2], [0, -11], [5, -2], [0, 3]], '#96a8c0');

  // Glowing crimson cockpit canopy
  ellipse(ctx, 0, -2, 4.5, 5.5, '#120810');
  ellipse(ctx, 0, -2, 3.5, 4.5, '#ff3848');
  rect(ctx, -2, -5, 2, 3, '#ffd0a8');

  // Tactical HUD targeting corner brackets
  ctx.strokeStyle = '#55ff88';
  ctx.lineWidth = 1.2;
  const bx = 28;
  const by = 16;
  const cl = 7;
  // Top-left
  line(ctx, -bx, -by, -bx + cl, -by, '#55ff88', 1.2);
  line(ctx, -bx, -by, -bx, -by + cl, '#55ff88', 1.2);
  // Top-right
  line(ctx, bx, -by, bx - cl, -by, '#55ff88', 1.2);
  line(ctx, bx, -by, bx, -by + cl, '#55ff88', 1.2);
  // Bottom-left
  line(ctx, -bx, by, -bx + cl, by, '#55ff88', 1.2);
  line(ctx, -bx, by, -bx, by - cl, '#55ff88', 1.2);
  // Bottom-right
  line(ctx, bx, by, bx - cl, by, '#55ff88', 1.2);
  line(ctx, bx, by, bx, by - cl, '#55ff88', 1.2);

  ctx.restore();
}

// =========================================================================
// 9. MARK & SCOTT CELEBRATING AT SIERRA ON-LINE (Finale!)
// =========================================================================
export function drawTwoGuysCelebration(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const cheer = Math.abs(Math.sin(time * 4.5)) * 2.5;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Mark Crowe (left)
  ellipse(ctx, -10, 2, 7, 2.5, 'rgba(0,0,0,0.4)');
  orect(ctx, -14, -10, 4, 10, '#283850', '#0d101c');
  orect(ctx, -9, -10, 4, 10, '#283850', '#0d101c');
  orect(ctx, -15, -22 - cheer, 11, 13, '#3070c8', '#0d101c');
  circle(ctx, -10, -27 - cheer, 4.5, '#f0c49a');
  rect(ctx, -14, -31 - cheer, 8, 2.5, '#583820');
  line(ctx, -15, -20 - cheer, -19, -28 - cheer, '#f0c49a', 2);

  // Scott Murphy (right)
  ellipse(ctx, 10, 2, 7, 2.5, 'rgba(0,0,0,0.4)');
  orect(ctx, 6, -10, 4, 10, '#383028', '#0d101c');
  orect(ctx, 11, -10, 4, 10, '#383028', '#0d101c');
  orect(ctx, 5, -22 - cheer * 0.8, 11, 13, '#d06028', '#0d101c');
  circle(ctx, 10, -27 - cheer * 0.8, 4.5, '#f0c49a');
  rect(ctx, 6, -31 - cheer * 0.8, 8, 2.5, '#d0a038');
  line(ctx, 16, -20 - cheer * 0.8, 20, -28 - cheer * 0.8, '#f0c49a', 2);

  ctx.restore();
}

// =========================================================================
// 10. HEAVY MAGNETIC GRABBER CLAW (For Act I Crane Cab!)
// =========================================================================
export function drawGrabberClaw(ctx: CanvasRenderingContext2D, cx: number, clawY: number, time: number): void {
  // Heavy steel trolley carriage riding on overhead rail (y=18..30)
  orect(ctx, cx - 15, 17, 30, 12, '#d89820', '#0d101c');
  rect(ctx, cx - 13, 18, 26, 3, '#ffe068');
  for (let hx = cx - 12; hx < cx + 10; hx += 6) {
    rect(ctx, hx, 24, 3, 4, '#181c24');
  }
  // Braided steel winch cable
  line(ctx, cx, 29, cx, clawY, '#0d101c', 5);
  line(ctx, cx, 29, cx, clawY, '#a8b8cc', 2.5);
  line(ctx, cx - 1, 29, cx - 1, clawY, '#eef6ff', 1);

  // Magnetic claw housing + glowing cyan electromagnet coil!
  const glow = 0.6 + Math.sin(time * 7) * 0.35;
  vgaRadialGlow(ctx, cx, clawY + 12, 2, 16, `rgba(75, 225, 255, ${glow * 0.55})`);
  orect(ctx, cx - 13, clawY, 26, 10, '#c8881c', '#0d101c');
  rect(ctx, cx - 11, clawY + 1, 22, 3, '#ffd858');
  rect(ctx, cx - 5, clawY + 6, 10, 4, '#55ffff');

  // Articulated pincer jaws
  outlinedPoly(
    ctx,
    [
      [cx - 12, clawY + 8],
      [cx - 19, clawY + 17],
      [cx - 13, clawY + 25],
      [cx - 9, clawY + 23],
      [cx - 13, clawY + 17],
      [cx - 8, clawY + 10],
    ],
    '#8090a4',
    '#0d101c',
    1.3
  );
  outlinedPoly(
    ctx,
    [
      [cx + 12, clawY + 8],
      [cx + 19, clawY + 17],
      [cx + 13, clawY + 25],
      [cx + 9, clawY + 23],
      [cx + 13, clawY + 17],
      [cx + 8, clawY + 10],
    ],
    '#8090a4',
    '#0d101c',
    1.3
  );
}
