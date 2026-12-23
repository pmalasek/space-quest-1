// High-Detail Native 1280x736 Painterly VGA Sprites & Props for Space Quest II
// Built to match the richness, lighting, and precision of the HD SQ2 backgrounds.

function withSmooth(ctx: CanvasRenderingContext2D, fn: () => void): void {
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  fn();
  ctx.restore();
}

function halo(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string): void {
  const g = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

function shadow(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, alpha = 0.48): void {
  ctx.fillStyle = `rgba(6, 10, 18, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// =========================================================================
// 1. LABION SWAMP MONSTER (Amphibious Reptilian Lurker + Concentric Ripples!)
// =========================================================================
export function drawSwampMonsterHD(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  withSmooth(ctx, () => {
    const bob = Math.sin(time * 2.2) * 1.4;
    ctx.translate(x, y + bob);

    // Animated concentric glowing emerald water ripples!
    for (let i = 0; i < 2; i++) {
      const phase = (time * 0.55 + i * 0.5) % 1;
      const rx = 14 + phase * 18;
      const ry = 4.2 + phase * 5;
      const alpha = (1 - phase) * 0.55;
      ctx.strokeStyle = `rgba(95, 255, 185, ${alpha})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(0, 3.5, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Dark submerged shadow in lagoon
    ctx.fillStyle = 'rgba(4, 24, 18, 0.72)';
    ctx.beginPath();
    ctx.ellipse(0, 2.5, 19, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted mossy reptilian snout & skull dome emerging from water
    const headGrad = ctx.createRadialGradient(-4, -5, 1.5, 0, -1, 17);
    headGrad.addColorStop(0, '#5ad680');
    headGrad.addColorStop(0.45, '#257248');
    headGrad.addColorStop(0.85, '#113a26');
    headGrad.addColorStop(1, '#081e14');
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = '#071610';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-16, 2.5);
    ctx.quadraticCurveTo(-15, -5.5, -8, -7.5);
    ctx.quadraticCurveTo(-5, -11, -2.5, -8.5);
    ctx.quadraticCurveTo(0, -9.5, 2.5, -8.5);
    ctx.quadraticCurveTo(5, -11, 8, -7.5);
    ctx.quadraticCurveTo(15, -5.5, 16, 2.5);
    ctx.quadraticCurveTo(0, 5.5, -16, 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dorsal scaly ridge bumps & wet specular highlights
    ctx.fillStyle = 'rgba(135, 245, 175, 0.32)';
    ctx.beginPath();
    ctx.ellipse(-6, -6.5, 3.2, 1.4, -0.2, 0, Math.PI * 2);
    ctx.ellipse(5, -6.5, 3.2, 1.4, 0.2, 0, Math.PI * 2);
    ctx.ellipse(0, -3.5, 6.5, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Submerged nostrils
    ctx.fillStyle = '#071810';
    ctx.beginPath();
    ctx.ellipse(-3.2, 0.4, 1.2, 0.7, 0.2, 0, Math.PI * 2);
    ctx.ellipse(3.2, 0.4, 1.2, 0.7, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Expressive glowing amber-yellow reptilian eyes with vertical crimson slit pupils!
    const blink = Math.sin(time * 1.7) > -0.88;
    for (const ex of [-5.8, 5.8]) {
      // Eye socket hood
      ctx.fillStyle = '#184c30';
      ctx.strokeStyle = '#071610';
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.ellipse(ex, -6.2, 3.6, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (blink) {
        halo(ctx, ex, -5.8, 6.5, 'rgba(255, 235, 80, 0.45)');
        const eyeGrad = ctx.createRadialGradient(ex - 0.6, -6.3, 0.4, ex, -5.8, 2.8);
        eyeGrad.addColorStop(0, '#ffffb8');
        eyeGrad.addColorStop(0.55, '#ffd838');
        eyeGrad.addColorStop(1, '#c87010');
        ctx.fillStyle = eyeGrad;
        ctx.beginPath();
        ctx.ellipse(ex, -5.8, 2.6, 2.0, 0, 0, Math.PI * 2);
        ctx.fill();
        // Vertical crimson-black reptilian slit pupil
        ctx.fillStyle = '#680c14';
        ctx.beginPath();
        ctx.ellipse(ex, -5.8, 0.7, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
        // Specular eye catchlight
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 0.9, -6.4, 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Wet glowing waterline foam hugging the snout
    ctx.strokeStyle = 'rgba(150, 255, 220, 0.65)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-15.5, 2.6);
    ctx.quadraticCurveTo(0, 5.2, 15.5, 2.6);
    ctx.stroke();
  });
}

// =========================================================================
// 2. SLUDGE VOHAUL (Cybernetic Mad Scientist in Glass Life-Support Dome!)
// =========================================================================
export function drawVohaulHD(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, dead: boolean): void {
  withSmooth(ctx, () => {
    const pulse = dead ? 0 : Math.sin(time * 3.5) * 0.6;
    shadow(ctx, x, y + 2, 22, 5.5, 0.55);
    ctx.translate(x, y + pulse);

    // Cybernetic life-support chair base & arm consoles
    const metal = ctx.createLinearGradient(-18, -22, 18, 0);
    metal.addColorStop(0, '#8090a8');
    metal.addColorStop(0.5, '#485468');
    metal.addColorStop(1, '#202634');
    ctx.fillStyle = metal;
    ctx.strokeStyle = '#0d1018';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.roundRect(-18, -19, 36, 19, 3);
    ctx.fill();
    ctx.stroke();

    // Glowing chair diagnostic LEDs
    ctx.fillStyle = dead ? '#303844' : '#ff4050';
    ctx.fillRect(-14, -15, 5, 2.5);
    ctx.fillStyle = dead ? '#303844' : '#55ff88';
    ctx.fillRect(9, -15, 5, 2.5);
    ctx.fillStyle = dead ? '#20242c' : '#ffe048';
    ctx.fillRect(-6, -6, 12, 2.5);

    // Velvet purple villain robe & broad shoulders
    const robe = ctx.createLinearGradient(-13, -24, 13, -6);
    robe.addColorStop(0, '#b840d8');
    robe.addColorStop(0.5, '#721894');
    robe.addColorStop(1, '#3a0c52');
    ctx.fillStyle = robe;
    ctx.beginPath();
    ctx.moveTo(-13, -6);
    ctx.quadraticCurveTo(-14, -22, -7, -25);
    ctx.lineTo(7, -25);
    ctx.quadraticCurveTo(14, -22, 13, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Metallic collar ring supporting the glass life-support dome
    ctx.fillStyle = '#9aa8bc';
    ctx.beginPath();
    ctx.roundRect(-11, -27, 22, 3.5, 1.2);
    ctx.fill();
    ctx.stroke();

    // Sludge Vohaul's gnarly green head (slumped if dead!)
    const headY = dead ? -31 : -35;
    const headTilt = dead ? 0.35 : 0;
    ctx.save();
    ctx.translate(dead ? 2 : 0, headY);
    ctx.rotate(headTilt);

    const skin = ctx.createRadialGradient(-2, -3, 1, 0, 0, 9);
    skin.addColorStop(0, '#96e878');
    skin.addColorStop(0.6, '#4c9c40');
    skin.addColorStop(1, '#245220');
    ctx.fillStyle = skin;
    ctx.strokeStyle = '#102410';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7.2, 8.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Creepy furrowed brow & evil glowing crimson eyes
    if (!dead) {
      halo(ctx, -2.6, -1.2, 4.5, 'rgba(255, 55, 55, 0.5)');
      halo(ctx, 2.6, -1.2, 4.5, 'rgba(255, 55, 55, 0.5)');
      ctx.fillStyle = '#ff3848';
      ctx.beginPath();
      ctx.ellipse(-2.6, -1.2, 1.7, 1.2, 0.15, 0, Math.PI * 2);
      ctx.ellipse(2.6, -1.2, 1.7, 1.2, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffff98';
      ctx.fillRect(-2.8, -1.6, 0.8, 0.8);
      ctx.fillRect(2.4, -1.6, 0.8, 0.8);
      // Wicked sneer
      ctx.strokeStyle = '#183414';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-3.5, 3.6);
      ctx.quadraticCurveTo(0, 5.2, 3.5, 3.0);
      ctx.stroke();
    } else {
      // X-X eyes when defeated!
      ctx.strokeStyle = '#182c14';
      ctx.lineWidth = 0.8;
      for (const ex of [-2.6, 2.6]) {
        ctx.beginPath();
        ctx.moveTo(ex - 1.3, -2.2);
        ctx.lineTo(ex + 1.3, 0);
        ctx.moveTo(ex + 1.3, -2.2);
        ctx.lineTo(ex - 1.3, 0);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Translucent curved glass life-support dome OVER Vohaul's head!
    const domeGrad = ctx.createRadialGradient(-4, -40, 1, 0, -35, 13);
    domeGrad.addColorStop(0, dead ? 'rgba(160,180,200,0.22)' : 'rgba(140, 245, 255, 0.34)');
    domeGrad.addColorStop(0.7, dead ? 'rgba(80,100,120,0.12)' : 'rgba(55, 175, 225, 0.18)');
    domeGrad.addColorStop(1, 'rgba(30, 80, 120, 0.38)');
    ctx.fillStyle = domeGrad;
    ctx.strokeStyle = dead ? 'rgba(140,160,180,0.6)' : 'rgba(160, 245, 255, 0.78)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(0, -35, 11.2, Math.PI * 0.92, Math.PI * 0.08, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Specular curved glass highlight streak
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, -35, 8.8, Math.PI * 1.15, Math.PI * 1.48);
    ctx.stroke();
  });
}

// =========================================================================
// 3. VOHAUL SECURITY DROID V-900 (Brushed Chrome Hover-Droid + Rubik's Cube!)
// =========================================================================
export function drawVohaulDroidHD(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  distracted = false
): void {
  withSmooth(ctx, () => {
    const hover = Math.sin(time * 4.6) * 2.2;
    shadow(ctx, x, y + 2, 12, 3.6, 0.45);
    halo(ctx, x, y + 1, 13, 'rgba(65, 175, 255, 0.32)');
    ctx.translate(x, y - 8 + hover);

    // Pulsing blue antigrav plasma jet beneath chassis
    const jetH = 5 + Math.sin(time * 16) * 1.8;
    const jet = ctx.createLinearGradient(0, 0, 0, jetH + 3);
    jet.addColorStop(0, '#b8f4ff');
    jet.addColorStop(0.5, '#3898ff');
    jet.addColorStop(1, 'rgba(30, 80, 255, 0)');
    ctx.fillStyle = jet;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(4, 0);
    ctx.lineTo(0, jetH + 3);
    ctx.closePath();
    ctx.fill();

    // Brushed chrome armored torso
    const bodyGrad = ctx.createLinearGradient(-10, -24, 10, 0);
    bodyGrad.addColorStop(0, '#dce8f6');
    bodyGrad.addColorStop(0.45, '#8696ac');
    bodyGrad.addColorStop(1, '#343e50');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#0f141e';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.roundRect(-10, -16, 20, 15, 5);
    ctx.fill();
    ctx.stroke();

    // Shoulder weapon pods / articulated arms
    ctx.fillStyle = '#5c6a80';
    ctx.beginPath();
    ctx.roundRect(-13.5, -14, 4, 9, 1.5);
    ctx.roundRect(9.5, -14, 4, 9, 1.5);
    ctx.fill();
    ctx.stroke();

    // Armored spherical chrome sensor head
    const headGrad = ctx.createRadialGradient(-3, -24, 1, 0, -22, 9);
    headGrad.addColorStop(0, '#eef6ff');
    headGrad.addColorStop(0.55, '#8898b0');
    headGrad.addColorStop(1, '#323c4e');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.ellipse(0, -22, 8.2, 6.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sweeping glowing visor eye (crimson when patrolling, golden when absorbed by Rubik's Cube!)
    ctx.fillStyle = '#121620';
    ctx.beginPath();
    ctx.roundRect(-6.2, -24.2, 12.4, 3.6, 1.6);
    ctx.fill();
    const eyeX = Math.sin(time * (distracted ? 7 : 4)) * 3.4;
    const eyeCol = distracted ? '#ffe048' : '#ff3040';
    halo(ctx, eyeX, -22.4, 6.5, distracted ? 'rgba(255, 224, 72, 0.55)' : 'rgba(255, 48, 64, 0.6)');
    ctx.fillStyle = eyeCol;
    ctx.beginPath();
    ctx.arc(eyeX, -22.4, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeX, -22.6, 0.6, 0, Math.PI * 2);
    ctx.fill();

    // Colorful Rubik's Cube held right in front of chest when distracted!
    if (distracted) {
      ctx.save();
      ctx.translate(0, -8.5);
      ctx.rotate(Math.sin(time * 6) * 0.25);
      ctx.fillStyle = '#10141c';
      ctx.fillRect(-5, -5, 10, 10);
      const cols = ['#ff3840', '#ffe038', '#3888ff', '#40e068', '#ffffff', '#ff8820', '#3888ff', '#ff3840', '#40e068'];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          ctx.fillStyle = cols[r * 3 + c];
          ctx.fillRect(-4.2 + c * 3, -4.2 + r * 3, 2.4, 2.4);
        }
      }
      ctx.restore();
    } else {
      // Glowing chest core
      ctx.fillStyle = '#38d8ff';
      ctx.beginPath();
      ctx.arc(0, -9, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

// =========================================================================
// 4. GIANT CARNIVOROUS PLANT — CHŇAPAVKA (Lush Painted Jungle Maw!)
// =========================================================================
export function drawCarnivorousPlantHD(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  wilted: boolean
): void {
  withSmooth(ctx, () => {
    shadow(ctx, x, y + 2, 18, 4.5, 0.45);
    const sway = wilted ? 0 : Math.sin(time * 3.4) * 2.2;
    ctx.translate(x, y);

    // Broad veined jungle base leaves
    const leafGrad = ctx.createLinearGradient(-18, -6, 18, 2);
    leafGrad.addColorStop(0, '#185424');
    leafGrad.addColorStop(0.5, '#3cb852');
    leafGrad.addColorStop(1, '#14441e');
    ctx.fillStyle = leafGrad;
    ctx.strokeStyle = '#0c2412';
    ctx.lineWidth = 0.8;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(dir * 12, -10, dir * 19, -2);
      ctx.quadraticCurveTo(dir * 10, 4, 0, 1);
      ctx.fill();
      ctx.stroke();
    }

    if (wilted) {
      // Droopy, stunned wilted stalk with green stink cloud!
      ctx.strokeStyle = '#143818';
      ctx.lineWidth = 5.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-4, -18, 12, -10);
      ctx.stroke();
      ctx.strokeStyle = '#4e7844';
      ctx.lineWidth = 3.4;
      ctx.stroke();

      // Droopy closed bulb lying sideways
      ctx.fillStyle = '#844456';
      ctx.strokeStyle = '#1c1018';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.ellipse(15, -6, 9, 6, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rising cartoon green stink fumes from the jockstrap!
      for (let i = 0; i < 3; i++) {
        const sy = -14 - ((time * 12 + i * 9) % 18);
        const sx = 12 + Math.sin(time * 3 + i * 2) * 5;
        halo(ctx, sx, sy, 5, 'rgba(130, 255, 90, 0.45)');
      }
      return;
    }

    // Thick muscular vine stem arching up
    ctx.strokeStyle = '#0c2612';
    ctx.lineWidth = 6.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-4, -14, sway, -24);
    ctx.stroke();
    ctx.strokeStyle = '#38a848';
    ctx.lineWidth = 4.2;
    ctx.stroke();

    // Giant spotted crimson-magenta Venus flytrap head!
    ctx.save();
    ctx.translate(sway, -29);
    const chomp = Math.sin(time * 5.2) * 0.12;
    const headGrad = ctx.createRadialGradient(-4, -4, 2, 0, 0, 16);
    headGrad.addColorStop(0, '#ff6890');
    headGrad.addColorStop(0.55, '#c41c48');
    headGrad.addColorStop(1, '#580a22');
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = '#1a0610';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14.5, 11.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gaping dark throat & glistening white fangs!
    ctx.fillStyle = '#260410';
    ctx.beginPath();
    ctx.ellipse(0, 1, 10.5, 5.5 + chomp * 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8dc';
    for (let tx = -7.5; tx <= 7.5; tx += 3.7) {
      ctx.beginPath();
      ctx.moveTo(tx - 1.2, -3.5);
      ctx.lineTo(tx, 0.5);
      ctx.lineTo(tx + 1.2, -3.5);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tx - 1.1, 5.5);
      ctx.lineTo(tx, 2.2);
      ctx.lineTo(tx + 1.1, 5.5);
      ctx.fill();
    }
    // Glowing alien spots on upper hood
    ctx.fillStyle = '#ff98f0';
    ctx.beginPath();
    ctx.arc(-6, -6.5, 1.8, 0, Math.PI * 2);
    ctx.arc(0, -8, 2.0, 0, Math.PI * 2);
    ctx.arc(6.5, -6, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

// =========================================================================
// 5. LABION TERROR BEAST (Furry Horned Purple Jungle Monster!)
// =========================================================================
export function drawTerrorBeastHD(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  distracted: boolean
): void {
  withSmooth(ctx, () => {
    const hop = distracted ? Math.abs(Math.sin(time * 7)) * 5 : Math.sin(time * 3.5) * 1.2;
    shadow(ctx, x, y + 2, 19, 5, 0.48);
    ctx.translate(x, y - hop);

    // Muscular furry legs & clawed feet
    ctx.fillStyle = '#4e1668';
    ctx.strokeStyle = '#14061e';
    ctx.lineWidth = 0.85;
    for (const lx of [-8, 4]) {
      ctx.beginPath();
      ctx.roundRect(lx, -12, 7.5, 12, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff4d8';
      ctx.fillRect(lx + 1, -1.5, 1.6, 2.2);
      ctx.fillRect(lx + 4.5, -1.5, 1.6, 2.2);
      ctx.fillStyle = '#4e1668';
    }

    // Hulking furry purple torso with toxic-green stripes
    const fur = ctx.createRadialGradient(-4, -22, 2, 0, -18, 18);
    fur.addColorStop(0, '#c858e8');
    fur.addColorStop(0.55, '#7c24a0');
    fur.addColorStop(1, '#360c4c');
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.ellipse(0, -19, 15.5, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing toxic-green tiger stripes on belly
    ctx.strokeStyle = '#68f060';
    ctx.lineWidth = 1.6;
    for (const sy of [-22, -17, -12]) {
      ctx.beginPath();
      ctx.moveTo(-6, sy);
      ctx.quadraticCurveTo(0, sy + 1.5, 6, sy);
      ctx.stroke();
    }

    // Curved ivory horns!
    ctx.fillStyle = '#fff4d4';
    ctx.strokeStyle = '#241810';
    ctx.lineWidth = 0.8;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 7, -30);
      ctx.quadraticCurveTo(dir * 16, -34, dir * 13, -41);
      ctx.quadraticCurveTo(dir * 10, -35, dir * 4, -32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Fierce glowing yellow eyes & fanged grin
    for (const ex of [-5.2, 5.2]) {
      halo(ctx, ex, -25, 5, 'rgba(255, 255, 80, 0.5)');
      ctx.fillStyle = '#ffff68';
      ctx.beginPath();
      ctx.ellipse(ex, -25, 2.4, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#180820';
      ctx.beginPath();
      ctx.arc(ex, -25, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#90142c';
    ctx.beginPath();
    ctx.ellipse(0, -18.5, 6.5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4.5, -20.5, 1.8, 2.5);
    ctx.fillRect(2.7, -20.5, 1.8, 2.5);

    // Floating glowing pink hearts when charmed by Roger's whistle!
    if (distracted) {
      const hy = -44 - ((time * 18) % 14);
      halo(ctx, 0, hy, 8, 'rgba(255, 90, 220, 0.5)');
      ctx.fillStyle = '#ff58d8';
      ctx.beginPath();
      ctx.arc(-2.4, hy, 2.6, 0, Math.PI * 2);
      ctx.arc(2.4, hy, 2.6, 0, Math.PI * 2);
      ctx.moveTo(-4.8, hy + 1);
      ctx.lineTo(0, hy + 6);
      ctx.lineTo(4.8, hy + 1);
      ctx.fill();
    }
  });
}

// =========================================================================
// 6. LABION ROOT MONSTER (Living Gnarled Jungle Tree Roots!)
// =========================================================================
export function drawRootMonsterHD(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  chopped: boolean
): void {
  withSmooth(ctx, () => {
    shadow(ctx, x, y + 2, 22, 5, 0.45);
    ctx.translate(x, y);

    if (chopped) {
      // Cleanly chopped splintered root stumps on either side of path
      for (const dir of [-1, 1]) {
        ctx.fillStyle = '#6a3e22';
        ctx.strokeStyle = '#1e1008';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.roundRect(dir * 12 - 5, -9, 10, 9, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#d8b078';
        ctx.beginPath();
        ctx.ellipse(dir * 12, -9, 4.8, 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    const sway = Math.sin(time * 4) * 2;
    // Writhing thick gnarled mahogany tentacles
    for (const [ox, tx, ty] of [[-14, -22, -16], [14, 22, -18], [-8, -16, -32], [8, 16, -30]]) {
      ctx.strokeStyle = '#1e1008';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(ox, 0);
      ctx.quadraticCurveTo(ox * 1.1 + sway, ty * 0.5, tx + sway * 1.4, ty);
      ctx.stroke();
      ctx.strokeStyle = '#7e4828';
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    // Central knotted bark trunk with bioluminescent moss
    const bark = ctx.createRadialGradient(-4, -20, 2, 0, -16, 18);
    bark.addColorStop(0, '#a8683a');
    bark.addColorStop(0.55, '#6a3a20');
    bark.addColorStop(1, '#2c160a');
    ctx.fillStyle = bark;
    ctx.strokeStyle = '#160a06';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(sway * 0.4, -18, 14, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing emerald moss cap
    ctx.fillStyle = '#4cd868';
    ctx.beginPath();
    ctx.ellipse(sway * 0.4, -31, 11, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Menacing glowing amber-red eyes inside shadowed hollow
    for (const ex of [-5, 5]) {
      halo(ctx, ex + sway * 0.4, -21, 5.5, 'rgba(255, 80, 40, 0.6)');
      ctx.fillStyle = '#ff4838';
      ctx.beginPath();
      ctx.ellipse(ex + sway * 0.4, -21, 2.5, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffff78';
      ctx.beginPath();
      ctx.arc(ex + sway * 0.4, -21, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

// =========================================================================
// 7. MYSTERIOUS CAVE SIREN (Hooded Alien Enchantress!)
// =========================================================================
export function drawAlienSirenHD(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  withSmooth(ctx, () => {
    const bob = Math.sin(time * 2.4) * 1.6;
    halo(ctx, x, y - 16 + bob, 22, 'rgba(205, 85, 255, 0.28)');
    shadow(ctx, x, y + 2, 11, 3, 0.45);
    ctx.translate(x, y + bob);

    // Flowing velvet violet-magenta hooded cloak
    const cloak = ctx.createLinearGradient(-10, -34, 10, 0);
    cloak.addColorStop(0, '#d868f8');
    cloak.addColorStop(0.5, '#7c20a4');
    cloak.addColorStop(1, '#340c4c');
    ctx.fillStyle = cloak;
    ctx.strokeStyle = '#12061e';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.quadraticCurveTo(-9, -18, -6, -24);
    ctx.quadraticCurveTo(-8, -34, 0, -36);
    ctx.quadraticCurveTo(8, -34, 6, -24);
    ctx.quadraticCurveTo(9, -18, 10, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Shadowed hood interior + pale alien face with luminous cyan eyes
    ctx.fillStyle = '#140822';
    ctx.beginPath();
    ctx.ellipse(0, -28.5, 4.8, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0b8f0';
    ctx.beginPath();
    ctx.ellipse(0, -28, 3.6, 4.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#78f4ff';
    ctx.beginPath();
    ctx.arc(-1.5, -28.5, 0.9, 0, Math.PI * 2);
    ctx.arc(1.5, -28.5, 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff4888';
    ctx.fillRect(-1.2, -25.8, 2.4, 0.9);
  });
}

// =========================================================================
// 8. TOP-DOWN VOHAUL SHUTTLE (Asteroid Belt Minigame!)
// =========================================================================
export function drawShuttleTopDownHD(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  withSmooth(ctx, () => {
    const jitter = Math.sin(time * 24) * 0.5;
    ctx.translate(x, y + 6 + jitter);

    // Twin animated orange-cyan thruster flames
    const fl = 8 + Math.sin(time * 32) * 3;
    halo(ctx, 0, 12, 12, 'rgba(255, 140, 40, 0.55)');
    ctx.fillStyle = '#ff7820';
    ctx.beginPath();
    ctx.moveTo(-4, 7);
    ctx.lineTo(4, 7);
    ctx.lineTo(0, 8 + fl);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffa0';
    ctx.beginPath();
    ctx.moveTo(-2, 7);
    ctx.lineTo(2, 7);
    ctx.lineTo(0, 6 + fl * 0.65);
    ctx.closePath();
    ctx.fill();

    // Swept metallic fuselage & crimson wing stripes
    const hull = ctx.createLinearGradient(-15, -14, 15, 8);
    hull.addColorStop(0, '#dce8f8');
    hull.addColorStop(0.5, '#8696ac');
    hull.addColorStop(1, '#3e485c');
    ctx.fillStyle = hull;
    ctx.strokeStyle = '#0e121c';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(5, -4);
    ctx.lineTo(15, 4);
    ctx.lineTo(14, 8);
    ctx.lineTo(4, 6);
    ctx.lineTo(3, 8);
    ctx.lineTo(-3, 8);
    ctx.lineTo(-4, 6);
    ctx.lineTo(-14, 8);
    ctx.lineTo(-15, 4);
    ctx.lineTo(-5, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d83044';
    ctx.fillRect(-11, 2, 5, 3);
    ctx.fillRect(6, 2, 5, 3);

    // Glossy cyan glass cockpit canopy
    const glass = ctx.createLinearGradient(0, -9, 0, 1);
    glass.addColorStop(0, '#a8f4ff');
    glass.addColorStop(1, '#1e68a8');
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.ellipse(0, -4, 3.2, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
}

// =========================================================================
// 9. EXTRA HD ROOM PROPS FOR SQ2 (Skeleton, Steam Jet, Oxygen Mask)
// =========================================================================
export function drawPrisonerSkeletonHD(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  withSmooth(ctx, () => {
    shadow(ctx, x + 8, y + 4, 22, 5, 0.5);
    ctx.translate(x, y);
    // Tattered orange-brown jumpsuit remnants
    ctx.fillStyle = '#5a3628';
    ctx.strokeStyle = '#1c100c';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.ellipse(10, 1, 14, 5, 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bleached ivory ribcage & limb bones
    ctx.strokeStyle = '#e8e2cc';
    ctx.lineWidth = 1.6;
    for (let rx = 2; rx <= 14; rx += 3.5) {
      ctx.beginPath();
      ctx.arc(rx, 0, 3.2, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(14, 1);
    ctx.lineTo(25, 3);
    ctx.moveTo(14, 2);
    ctx.lineTo(23, -2);
    ctx.stroke();

    // Detailed bleached skull!
    const skull = ctx.createRadialGradient(-4, -3, 1, -3, -1, 6);
    skull.addColorStop(0, '#fffdf0');
    skull.addColorStop(0.7, '#d4ccb0');
    skull.addColorStop(1, '#8c846c');
    ctx.fillStyle = skull;
    ctx.strokeStyle = '#1a1814';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.ellipse(-3, -1.5, 5.2, 4.8, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Dark hollow eye sockets
    ctx.fillStyle = '#141210';
    ctx.beginPath();
    ctx.arc(-5, -2, 1.3, 0, Math.PI * 2);
    ctx.arc(-1.5, -1.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function drawVolumetricSteamHD(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, sealed: boolean): void {
  withSmooth(ctx, () => {
    if (sealed) {
      // Glossy hardened golden-amber Labion resin patch sealing the cracked pipe!
      const res = ctx.createRadialGradient(x - 2, y - 2, 1, x, y, 12);
      res.addColorStop(0, '#ffe878');
      res.addColorStop(0.55, '#d88c1c');
      res.addColorStop(1, '#743e08');
      ctx.fillStyle = res;
      ctx.strokeStyle = '#2c1604';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(x, y, 11, 7.5, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 220, 0.6)';
      ctx.beginPath();
      ctx.ellipse(x - 3, y - 2.5, 3.5, 1.5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    // Billowing volumetric white-cyan steam clouds shooting sideways!
    for (let i = 0; i < 6; i++) {
      const p = ((time * 1.4 + i / 6) % 1);
      const dir = i % 2 === 0 ? -1 : 1;
      const sx = x + dir * (6 + p * 34);
      const sy = y - p * 10 + Math.sin(time * 5 + i) * 3;
      const r = 6 + p * 13;
      const a = (1 - p) * 0.42;
      halo(ctx, sx, sy, r, `rgba(220, 245, 255, ${a})`);
    }
  });
}
