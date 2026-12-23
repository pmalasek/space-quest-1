// Master HD Painterly Prop Renderer (renders at native 1280x736 sub-pixel precision!)
// Designed to blend seamlessly with the high-detail Sierra VGA backgrounds across SQ1, SQ2, and SQ3.

function withSmooth(ctx: CanvasRenderingContext2D, fn: () => void): void {
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  fn();
  ctx.restore();
}

function softShadow(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, alpha = 0.45): void {
  ctx.save();
  ctx.fillStyle = `rgba(8, 10, 18, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function radialHalo(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string): void {
  const g = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

// 1. SERVICE MOP / GOLDEN MOP (SQ1 closet & SQ2 dock)
export function drawMopProp(ctx: CanvasRenderingContext2D, x: number, y: number, golden = false): void {
  withSmooth(ctx, () => {
    // Soft grounded shadow under mop head & angled handle cast shadow
    softShadow(ctx, x - 1, y + 4, 9.5, 2.8, 0.52);

    ctx.save();
    ctx.translate(x, y);

    // Subtle cast shadow of handle
    ctx.strokeStyle = 'rgba(10, 12, 20, 0.35)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(4.5, -40);
    ctx.lineTo(1.2, -1);
    ctx.stroke();

    // Rounded handle shaft with cylindrical wood/gold gradient!
    const handleGrad = ctx.createLinearGradient(0, -40, 6, -40);
    if (golden) {
      handleGrad.addColorStop(0, '#8a5c14');
      handleGrad.addColorStop(0.35, '#ffe888');
      handleGrad.addColorStop(0.65, '#d89b24');
      handleGrad.addColorStop(1, '#6b420c');
    } else {
      handleGrad.addColorStop(0, '#5a3818');
      handleGrad.addColorStop(0.35, '#deb072');
      handleGrad.addColorStop(0.7, '#9e6b36');
      handleGrad.addColorStop(1, '#442610');
    }
    ctx.strokeStyle = golden ? '#382208' : '#26160a';
    ctx.lineWidth = 3.1;
    ctx.beginPath();
    ctx.moveTo(3.4, -40);
    ctx.lineTo(0, -3);
    ctx.stroke();

    ctx.strokeStyle = handleGrad;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(3.4, -40);
    ctx.lineTo(0, -3);
    ctx.stroke();

    // Top rubber grip / golden finial cap
    ctx.fillStyle = golden ? '#ffe066' : '#3a4658';
    ctx.strokeStyle = '#1b1d28';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(3.5, -40.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Metallic clamp collar connecting handle to mop head
    const collarGrad = ctx.createLinearGradient(-4, -4, 4, -4);
    collarGrad.addColorStop(0, golden ? '#8a5c14' : '#4a5568');
    collarGrad.addColorStop(0.5, golden ? '#fff0a0' : '#a8b8cc');
    collarGrad.addColorStop(1, golden ? '#6a400c' : '#323c4c');
    ctx.fillStyle = collarGrad;
    ctx.strokeStyle = '#1b1d28';
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.roundRect(-4.5, -5.2, 9, 3.2, 1);
    ctx.fill();
    ctx.stroke();

    // Layered soft cotton mop strands (no blocky rectangle!)
    const strandBase = golden ? '#e6c458' : '#b8b098';
    const strandMid = golden ? '#fff0a8' : '#dfd8c0';
    const strandDark = golden ? '#9a7220' : '#787260';

    ctx.fillStyle = strandDark;
    ctx.strokeStyle = '#241e18';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-6, -2.5);
    ctx.quadraticCurveTo(-8.5, 2.5, -7.2, 5.2);
    ctx.quadraticCurveTo(-3.5, 6.2, 0, 5.4);
    ctx.quadraticCurveTo(3.8, 6.2, 7.4, 5.0);
    ctx.quadraticCurveTo(8.5, 2.2, 6, -2.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Individual soft shaded strands for organic texture
    for (let i = -5.5; i <= 5.5; i += 1.8) {
      ctx.strokeStyle = Math.abs(i) < 2.5 ? strandMid : strandBase;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(i * 0.72, -2);
      ctx.quadraticCurveTo(i * 1.05, 1.8, i * 1.15, 4.8);
      ctx.stroke();
    }

    if (golden) {
      // Subtle metallic sparkle glint on golden mop
      radialHalo(ctx, 2.2, -22, 4.5, 'rgba(255, 240, 140, 0.45)');
    }
    ctx.restore();
  });
}

// 2. IRIDESCENT OIL SPILL (SQ2 Dock)
export function drawOilSpillProp(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  withSmooth(ctx, () => {
    ctx.save();
    ctx.translate(x, y);

    // Organic curved dark oil pool
    const poolGrad = ctx.createRadialGradient(-4, -1, 2, 0, 0, 22);
    poolGrad.addColorStop(0, 'rgba(18, 22, 34, 0.92)');
    poolGrad.addColorStop(0.65, 'rgba(10, 14, 22, 0.88)');
    poolGrad.addColorStop(1, 'rgba(8, 10, 18, 0.0)');
    ctx.fillStyle = poolGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 6.8, 0.05, 0, Math.PI * 2);
    ctx.fill();

    // Iridescent sheen bands shifting gently with time
    const shift = Math.sin(time * 1.8) * 2.5;
    const sheen = ctx.createLinearGradient(-14 + shift, -3, 14 + shift, 3);
    sheen.addColorStop(0, 'rgba(55, 210, 255, 0.26)');
    sheen.addColorStop(0.45, 'rgba(195, 75, 245, 0.28)');
    sheen.addColorStop(0.8, 'rgba(255, 195, 70, 0.22)');
    sheen.addColorStop(1, 'rgba(55, 210, 255, 0.0)');
    ctx.fillStyle = sheen;
    ctx.beginPath();
    ctx.ellipse(-2, -0.5, 15, 3.8, -0.06, 0, Math.PI * 2);
    ctx.fill();

    // Crisp wet specular edge glints
    ctx.strokeStyle = 'rgba(180, 235, 255, 0.35)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.ellipse(-5, -1.6, 7, 1.4, -0.1, Math.PI * 1.05, Math.PI * 1.85);
    ctx.stroke();

    ctx.restore();
  });
}

// 3. STEEL PAPERCLIP (SQ2 Office Desk)
export function drawPaperclipProp(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  withSmooth(ctx, () => {
    softShadow(ctx, x, y + 1.2, 4.5, 1.5, 0.45);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.22);
    ctx.strokeStyle = '#1b2230';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-4.5, -1.8, 9, 3.6, 1.8);
    ctx.stroke();
    ctx.strokeStyle = '#d8e8f8';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.roundRect(-4.5, -1.8, 9, 3.6, 1.8);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(-2.5, -0.5);
    ctx.lineTo(2.5, -0.5);
    ctx.stroke();
    ctx.restore();
  });
}

// 4. COILED BRAIDED NYLON ROPE (SQ2 Crash Site)
export function drawRopeProp(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  withSmooth(ctx, () => {
    softShadow(ctx, x, y + 3.5, 8.5, 2.6, 0.5);
    ctx.save();
    ctx.translate(x, y);
    for (let i = 0; i < 3; i++) {
      const rx = 7.2 - i * 1.4;
      const ry = 3.2 - i * 0.55;
      ctx.strokeStyle = '#2c1e10';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 1.2 - i * 1.1, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = i === 2 ? '#e6c284' : '#c89b54';
      ctx.lineWidth = 1.45;
      ctx.stroke();
    }
    ctx.restore();
  });
}

// 5. VOLCANIC FLINT SHARD (SQ2 Spores Valley)
export function drawFlintProp(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  withSmooth(ctx, () => {
    softShadow(ctx, x, y + 3, 6.5, 2.2, 0.52);
    ctx.save();
    ctx.translate(x, y);
    const g = ctx.createLinearGradient(-5, -4, 5, 4);
    g.addColorStop(0, '#9eb2c8');
    g.addColorStop(0.45, '#465466');
    g.addColorStop(1, '#1e2430');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#10141c';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-6, 2);
    ctx.lineTo(-1, -4.5);
    ctx.lineTo(6, -1);
    ctx.lineTo(3, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Razor edge highlight
    ctx.strokeStyle = '#e8f4ff';
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(-4.5, 1);
    ctx.lineTo(-1, -3.5);
    ctx.lineTo(4.5, -1);
    ctx.stroke();
    ctx.restore();
  });
}

// 6. HUNTER'S MACHETE (SQ2 Hunter Camp)
export function drawMacheteProp(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  withSmooth(ctx, () => {
    softShadow(ctx, x + 2, y + 8, 9, 2.5, 0.45);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.42);
    // Curved steel blade
    const blade = ctx.createLinearGradient(-10, -2, 10, 3);
    blade.addColorStop(0, '#8898ac');
    blade.addColorStop(0.5, '#eef6ff');
    blade.addColorStop(1, '#586678');
    ctx.fillStyle = blade;
    ctx.strokeStyle = '#141822';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-3, -1.8);
    ctx.quadraticCurveTo(6, -3.2, 12, -0.5);
    ctx.quadraticCurveTo(7, 2.6, -3, 1.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Brass guard & leather grip
    ctx.fillStyle = '#d89b28';
    ctx.fillRect(-4.2, -3, 1.6, 6);
    ctx.fillStyle = '#6c3e20';
    ctx.strokeStyle = '#1e120a';
    ctx.beginPath();
    ctx.roundRect(-10.5, -1.6, 6.4, 3.2, 1);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });
}

// 7. ICONIC RED RUBBER TOILET PLUNGER (SQ2 Restroom)
export function drawPlungerProp(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  withSmooth(ctx, () => {
    softShadow(ctx, x, y + 6, 6.5, 2.2, 0.55);
    ctx.save();
    ctx.translate(x, y);
    // Smooth wooden handle
    const wood = ctx.createLinearGradient(-1.2, -24, 1.4, -24);
    wood.addColorStop(0, '#784820');
    wood.addColorStop(0.4, '#e0b072');
    wood.addColorStop(1, '#583214');
    ctx.strokeStyle = '#24140a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(0, 0);
    ctx.stroke();
    ctx.strokeStyle = wood;
    ctx.lineWidth = 1.7;
    ctx.stroke();

    // Glossy domed crimson rubber suction cup!
    const cup = ctx.createRadialGradient(-2, 0.5, 0.5, 0, 3, 7);
    cup.addColorStop(0, '#ff6868');
    cup.addColorStop(0.55, '#c8282c');
    cup.addColorStop(1, '#681016');
    ctx.fillStyle = cup;
    ctx.strokeStyle = '#1c0a0c';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-5.5, 5.5);
    ctx.quadraticCurveTo(-5, -1.5, 0, -1.8);
    ctx.quadraticCurveTo(5, -1.5, 5.5, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Specular rubber shine
    ctx.strokeStyle = 'rgba(255, 210, 210, 0.55)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-2.6, 0.5);
    ctx.quadraticCurveTo(-3.2, 2.5, -3.5, 4);
    ctx.stroke();
    ctx.restore();
  });
}

// 8. GLOWING LUMINESCENT CRYSTAL (SQ2 Labion Gem / SQ3 Orrium)
export function drawGlowCrystalProp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: 'cyan' | 'purple',
  time: number
): void {
  withSmooth(ctx, () => {
    const pulse = 0.65 + Math.sin(time * 4.5) * 0.35;
    radialHalo(
      ctx,
      x,
      y,
      13,
      color === 'cyan' ? `rgba(70, 240, 255, ${pulse * 0.5})` : `rgba(215, 95, 255, ${pulse * 0.5})`
    );
    ctx.save();
    ctx.translate(x, y);
    const g = ctx.createLinearGradient(-4, -7, 4, 6);
    if (color === 'cyan') {
      g.addColorStop(0, '#e8ffff');
      g.addColorStop(0.4, '#48e8ff');
      g.addColorStop(1, '#106898');
    } else {
      g.addColorStop(0, '#ffe8ff');
      g.addColorStop(0.4, '#d855ff');
      g.addColorStop(1, '#5a1498');
    }
    ctx.fillStyle = g;
    ctx.strokeStyle = '#141226';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(4.5, -1.5);
    ctx.lineTo(2.8, 5.5);
    ctx.lineTo(-2.8, 5.5);
    ctx.lineTo(-4.5, -1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Facet specular ridge
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(0, -6.2);
    ctx.lineTo(-1, 3.5);
    ctx.stroke();
    ctx.restore();
  });
}

// 9. PLASMA FUSE TUBE (SQ2 Labyrinth)
export function drawFuseProp(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  withSmooth(ctx, () => {
    const pulse = 0.6 + Math.sin(time * 6) * 0.35;
    radialHalo(ctx, x, y, 11, `rgba(65, 220, 255, ${pulse * 0.55})`);
    softShadow(ctx, x, y + 3.5, 6, 1.8, 0.5);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.2);
    // Glowing cyan glass cylinder
    ctx.fillStyle = '#38d8ff';
    ctx.strokeStyle = '#142030';
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.roundRect(-5.5, -2.2, 11, 4.4, 1.2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d8ffff';
    ctx.fillRect(-3.5, -1, 7, 1.4);
    // Metallic end caps
    ctx.fillStyle = '#a8b8cc';
    ctx.fillRect(-6.5, -2.5, 2.2, 5);
    ctx.fillRect(4.3, -2.5, 2.2, 5);
    ctx.restore();
  });
}

// 10. KEYCARD / DATA CARTRIDGE / MANUAL / REMOTE
export function drawKeycardProp(ctx: CanvasRenderingContext2D, x: number, y: number, stripe = '#a838e8'): void {
  withSmooth(ctx, () => {
    softShadow(ctx, x, y + 2, 5.5, 1.6, 0.45);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#e8eef8';
    ctx.strokeStyle = '#181e2c';
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.roundRect(-5, -3.2, 10, 6.4, 1);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = stripe;
    ctx.fillRect(-4.5, -2.2, 9, 1.8);
    ctx.fillStyle = '#f0c830';
    ctx.fillRect(-3.2, 0.6, 2.4, 1.6);
    ctx.restore();
  });
}

export function drawManualProp(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  withSmooth(ctx, () => {
    softShadow(ctx, x, y + 3.5, 6.5, 2, 0.48);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.15);
    const cov = ctx.createLinearGradient(-5, -4, 5, 4);
    cov.addColorStop(0, '#e0404c');
    cov.addColorStop(1, '#8c1824');
    ctx.fillStyle = cov;
    ctx.strokeStyle = '#1c0a0e';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.roundRect(-5.5, -4, 11, 8, 1);
    ctx.fill();
    ctx.stroke();
    // Gold emblem & page edge
    ctx.fillStyle = '#ffe058';
    ctx.fillRect(-3.2, -2, 6.4, 1.4);
    ctx.fillStyle = '#f4ecd8';
    ctx.fillRect(-5, 3.1, 10, 1);
    ctx.restore();
  });
}

// 11. GLASS SHARD & HORSESHOE MAGNET (SQ1 Kerona)
export function drawGlassShardProp(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  withSmooth(ctx, () => {
    softShadow(ctx, x, y + 3.2, 7.5, 2, 0.42);
    ctx.save();
    ctx.translate(x, y);
    const g = ctx.createLinearGradient(-6, -4, 6, 4);
    g.addColorStop(0, 'rgba(220, 248, 255, 0.92)');
    g.addColorStop(0.5, 'rgba(110, 205, 245, 0.78)');
    g.addColorStop(1, 'rgba(50, 125, 185, 0.85)');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#1c3852';
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(-7, 2);
    ctx.lineTo(-2, -4.5);
    ctx.lineTo(7, -2);
    ctx.lineTo(3, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (Math.sin(time * 5) > 0.3) {
      radialHalo(ctx, -1, -2, 6, 'rgba(255, 255, 255, 0.55)');
    }
    ctx.restore();
  });
}

export function drawMagnetProp(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  withSmooth(ctx, () => {
    softShadow(ctx, x, y + 4, 6, 2, 0.45);
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = '#1c0c10';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, Math.PI * 0.15, Math.PI * 0.85, true);
    ctx.stroke();
    ctx.strokeStyle = '#e03038';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // Brushed steel magnet tips
    ctx.fillStyle = '#dce8f4';
    ctx.fillRect(-5.8, 1, 2.6, 2.6);
    ctx.fillRect(3.2, 1, 2.6, 2.6);
    ctx.restore();
  });
}

// 12. SQ3 HD PROPS: STEEL WIRE, THERMAL DETONATOR, LADDER, COVERALL, VAPORIZER, BELT, ELMO PORTRAIT
export function drawSteelWireProp(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  withSmooth(ctx, () => {
    softShadow(ctx, x, y + 2, 10, 2.4, 0.45);
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = '#121822';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-10, 3);
    ctx.quadraticCurveTo(0, -1, 8, -5);
    ctx.quadraticCurveTo(13, -7, 12, -2);
    ctx.stroke();
    ctx.strokeStyle = '#d4e4f4';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // Insulated dark rubber grip
    ctx.strokeStyle = '#c83838';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-10, 3);
    ctx.lineTo(-5, 1.2);
    ctx.stroke();
    ctx.restore();
  });
}

export function drawThermalDetonatorProp(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  withSmooth(ctx, () => {
    const pulse = 0.55 + Math.sin(time * 6.5) * 0.45;
    softShadow(ctx, x, y + 4.5, 5.5, 1.8, 0.5);
    radialHalo(ctx, x, y - 0.5, 11, `rgba(255, 65, 45, ${pulse * 0.55})`);
    ctx.save();
    ctx.translate(x, y);
    const orb = ctx.createRadialGradient(-1.8, -2, 0.6, 0, 0, 5.5);
    orb.addColorStop(0, '#c8d6e6');
    orb.addColorStop(0.5, '#66768c');
    orb.addColorStop(1, '#263040');
    ctx.fillStyle = orb;
    ctx.strokeStyle = '#10141c';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(0, 0, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Equatorial seam & pulsing crimson trigger LED
    ctx.strokeStyle = '#1c2432';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-4.6, 0);
    ctx.lineTo(4.6, 0);
    ctx.stroke();
    ctx.fillStyle = '#ff3838';
    ctx.beginPath();
    ctx.arc(0, -1.2, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffff98';
    ctx.beginPath();
    ctx.arc(-0.4, -1.5, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

export function drawFoldingLadderProp(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  withSmooth(ctx, () => {
    softShadow(ctx, x, y + 20, 8, 2.4, 0.45);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.14);
    // Brushed aluminum side rails
    for (const rx of [-5.5, 5.5]) {
      ctx.strokeStyle = '#18202c';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(rx, -18);
      ctx.lineTo(rx, 19);
      ctx.stroke();
      ctx.strokeStyle = '#cad8e8';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    // Beveled metallic rungs
    for (let ry = -13; ry <= 14; ry += 6.5) {
      ctx.strokeStyle = '#18202c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-5.5, ry);
      ctx.lineTo(5.5, ry);
      ctx.stroke();
      ctx.strokeStyle = '#eef6ff';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
    ctx.restore();
  });
}

export function drawCoverallProp(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  withSmooth(ctx, () => {
    ctx.save();
    ctx.translate(x, y);
    // Metal coat hanger hook
    ctx.strokeStyle = '#b8c8dc';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(0, -14.5, 1.8, Math.PI, Math.PI * 2.2);
    ctx.moveTo(0, -12.5);
    ctx.lineTo(-6, -9);
    ctx.moveTo(0, -12.5);
    ctx.lineTo(6, -9);
    ctx.stroke();

    // Soft shaded slate-grey ScumSoft janitor coverall!
    const cloth = ctx.createLinearGradient(-7, -10, 7, 14);
    cloth.addColorStop(0, '#7c8ca4');
    cloth.addColorStop(0.5, '#58667c');
    cloth.addColorStop(1, '#343e50');
    ctx.fillStyle = cloth;
    ctx.strokeStyle = '#141a24';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(-7.5, -9);
    ctx.lineTo(7.5, -9);
    ctx.lineTo(9, 2);
    ctx.lineTo(6, 2.5);
    ctx.lineTo(5.5, 14);
    ctx.lineTo(1, 14);
    ctx.lineTo(0, 4);
    ctx.lineTo(-1, 14);
    ctx.lineTo(-5.5, 14);
    ctx.lineTo(-6, 2.5);
    ctx.lineTo(-9, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Red ScumSoft collar & chest badge
    ctx.fillStyle = '#d83444';
    ctx.fillRect(-3, -9, 6, 2.5);
    ctx.fillStyle = '#ffe058';
    ctx.fillRect(1.5, -4.5, 2.5, 1.5);
    ctx.restore();
  });
}

export function drawVaporizerProp(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  withSmooth(ctx, () => {
    const pulse = 0.55 + Math.sin(time * 5.5) * 0.4;
    softShadow(ctx, x, y + 4.5, 8.5, 1.8, 0.45);
    radialHalo(ctx, x + 4, y - 1, 12, `rgba(80, 255, 145, ${pulse * 0.5})`);
    ctx.save();
    ctx.translate(x, y);
    // Ergonomic grip
    ctx.fillStyle = '#2c384a';
    ctx.strokeStyle = '#101620';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.roundRect(-6.5, 0, 3.6, 5.5, 1);
    ctx.fill();
    ctx.stroke();
    // Metallic emitter body
    const body = ctx.createLinearGradient(-8, -3, 8, 2);
    body.addColorStop(0, '#4c7c68');
    body.addColorStop(0.5, '#78a894');
    body.addColorStop(1, '#2a4a3e');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.roundRect(-8, -3.2, 14, 4.8, 1.5);
    ctx.fill();
    ctx.stroke();
    // Glowing emerald glass jello-dissolver barrel
    ctx.fillStyle = '#55ff98';
    ctx.beginPath();
    ctx.roundRect(4.5, -2.5, 5, 3.4, 1);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e8fff0';
    ctx.fillRect(5.2, -1.8, 3.2, 1);
    ctx.restore();
  });
}

export function drawInvisBeltProp(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  withSmooth(ctx, () => {
    const pulse = 0.6 + Math.sin(time * 5.5) * 0.35;
    softShadow(ctx, x, y + 3, 10, 2.5, 0.5);
    radialHalo(ctx, x, y, 14, `rgba(80, 240, 255, ${pulse * 0.55})`);
    ctx.save();
    ctx.translate(x, y);
    // Curved dark tactical belt strap
    ctx.strokeStyle = '#121824';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 3.2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#485870';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    // Glowing holographic cyan buckle
    ctx.fillStyle = '#55ffff';
    ctx.strokeStyle = '#102434';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.roundRect(-3.2, -2.5, 6.4, 5, 1.2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-1.5, -1, 3, 2);
    ctx.restore();
  });
}

export function drawElmoPortraitProp(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  withSmooth(ctx, () => {
    ctx.save();
    ctx.translate(x, y);
    // Soft wall drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.roundRect(-16.5, -21, 35, 45, 2);
    ctx.fill();

    // Ornate carved gold frame
    const gold = ctx.createLinearGradient(-18, -23, 18, 23);
    gold.addColorStop(0, '#ffe480');
    gold.addColorStop(0.35, '#c89224');
    gold.addColorStop(0.7, '#ffe070');
    gold.addColorStop(1, '#784e10');
    ctx.fillStyle = gold;
    ctx.strokeStyle = '#241608';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.roundRect(-18, -23, 36, 46, 2);
    ctx.fill();
    ctx.stroke();

    // Inner painterly portrait canvas
    const bg = ctx.createRadialGradient(0, -6, 2, 0, 0, 22);
    bg.addColorStop(0, '#3a4a68');
    bg.addColorStop(1, '#141a2a');
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#4a300e';
    ctx.lineWidth = 0.8;
    ctx.fillRect(-14, -19, 28, 38);
    ctx.strokeRect(-14, -19, 28, 38);

    // Elmo Pug's crimson executive shoulders & gold tie
    ctx.fillStyle = '#8e1c30';
    ctx.beginPath();
    ctx.moveTo(-12, 19);
    ctx.quadraticCurveTo(-11, 5, 0, 4);
    ctx.quadraticCurveTo(11, 5, 12, 19);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4f6ff';
    ctx.beginPath();
    ctx.moveTo(-3.5, 4.5);
    ctx.lineTo(3.5, 4.5);
    ctx.lineTo(0, 15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f0c830';
    ctx.beginPath();
    ctx.moveTo(-1.4, 5.5);
    ctx.lineTo(1.4, 5.5);
    ctx.lineTo(0.8, 15.5);
    ctx.lineTo(-0.8, 15.5);
    ctx.closePath();
    ctx.fill();

    // Painterly shaded head & slicked hair
    const skin = ctx.createRadialGradient(-2, -6, 1, 0, -4, 8);
    skin.addColorStop(0, '#fde0c4');
    skin.addColorStop(0.7, '#dfa882');
    skin.addColorStop(1, '#a46e4e');
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(0, -4.5, 6.8, 7.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#241610';
    ctx.beginPath();
    ctx.ellipse(0, -10.5, 7.2, 3.6, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a3d2d';
    ctx.fillRect(-3.5, -12.8, 5, 1.1);

    // Smug eyebrows, eyes & evil smirk
    ctx.fillStyle = '#18141c';
    ctx.beginPath();
    ctx.arc(-2.6, -5.2, 0.9, 0, Math.PI * 2);
    ctx.arc(2.6, -5.2, 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#682428';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-2.8, -0.5);
    ctx.quadraticCurveTo(0.5, 1.0, 3.2, -1.2);
    ctx.stroke();

    ctx.restore();
  });
}
