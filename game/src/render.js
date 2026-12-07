/* Emberwick Light — render.
   One job: paint the two scenes on the canvas, every frame, from the state.
   All art is drawn in code: layered gradients, soft shapes, a vignette —
   no image files, no network. */
'use strict';

/* Deterministic speckles for a painted texture that never flickers. */
function elLcg(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const elRand = elLcg(20261206);
const EL_SPECKLES = [];
for (let i = 0; i < 260; i++) {
  EL_SPECKLES.push({ x: elRand() * 1280, y: elRand() * 720, r: 0.6 + elRand() * 1.8, a: 0.03 + elRand() * 0.05 });
}

let elHoverId = null;
let elFocusId = null;

function elRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function elVignette(ctx) {
  const g = ctx.createRadialGradient(640, 360, 320, 640, 360, 760);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(10,6,4,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
}

function elSpeckle(ctx) {
  ctx.save();
  ctx.fillStyle = '#ffffff';
  for (const p of EL_SPECKLES) {
    ctx.globalAlpha = p.a;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/* --- shared pieces --- */

function elDrawRain(ctx, x, y, w, h, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(190,210,235,0.35)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 26; i++) {
    const rx = x + ((i * 97) % w);
    const ry = y + (((i * 173 + t * 260) % (h + 40)) - 20);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 6, ry + 16);
    ctx.stroke();
  }
  ctx.restore();
}

function elDrawShip(ctx, x, y, scale, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.4) * 3 * scale);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#141a24';
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(52, 0);
  ctx.lineTo(38, 16);
  ctx.lineTo(-38, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-6, -34, 5, 34);
  ctx.fillRect(12, -24, 4, 24);
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(30, -8, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* Wren, the player character: dark coat, red scarf, small lantern. */
function elDrawWren(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(t * 2) * 1.5;
  /* lantern glow */
  const glow = ctx.createRadialGradient(26, 8 + bob, 4, 26, 8 + bob, 70);
  glow.addColorStop(0, 'rgba(255,205,110,0.5)');
  glow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(26, 8 + bob, 70, 0, Math.PI * 2);
  ctx.fill();
  /* coat */
  ctx.fillStyle = '#3a2f2a';
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.quadraticCurveTo(-18, -52, -8, -58);
  ctx.lineTo(8, -58);
  ctx.quadraticCurveTo(18, -52, 14, 0);
  ctx.closePath();
  ctx.fill();
  /* head + hair */
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(0, -66, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.arc(0, -69, 11, Math.PI, Math.PI * 2);
  ctx.fill();
  /* red scarf */
  ctx.strokeStyle = '#b8322e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-10, -56);
  ctx.quadraticCurveTo(0, -50, 12, -56);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, -54);
  ctx.quadraticCurveTo(16, -38 + bob, 12, -26 + bob);
  ctx.stroke();
  /* lantern in hand */
  ctx.strokeStyle = '#8a6f4d';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(20, -2 + bob, 12, 16);
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(26, 6 + bob, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* --- cottage scene --- */

function elDrawCottage(ctx, t) {
  const s = EL_STATE;
  /* wall */
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#6b543d');
  wall.addColorStop(1, '#4a3828');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 560);
  /* stone courses */
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 2;
  for (let y = 70; y < 560; y += 70) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  /* floor */
  const floor = ctx.createLinearGradient(0, 560, 0, 720);
  floor.addColorStop(0, '#5d4126');
  floor.addColorStop(1, '#3c2a18');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, 1280, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  for (let x = 0; x < 1280; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 30, 720);
    ctx.stroke();
  }
  /* ceiling beam */
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(0, 0, 1280, 24);
  ctx.fillStyle = 'rgba(255,220,150,0.08)';
  ctx.fillRect(0, 24, 1280, 3);
  /* framed nautical chart on the wall */
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(296, 116, 128, 104);
  ctx.fillStyle = '#d8c49a';
  ctx.fillRect(304, 124, 112, 88);
  ctx.strokeStyle = '#7a5c33';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(312, 196);
  ctx.quadraticCurveTo(350, 150, 408, 140);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(392, 152, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(392, 140);
  ctx.lineTo(392, 164);
  ctx.moveTo(380, 152);
  ctx.lineTo(404, 152);
  ctx.stroke();
  ctx.fillStyle = '#7a5c33';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('Emberwick', 318, 204);
  /* round storm window */
  ctx.save();
  ctx.beginPath();
  ctx.arc(880, 140, 82, 0, Math.PI * 2);
  ctx.clip();
  const sea = ctx.createLinearGradient(0, 60, 0, 220);
  sea.addColorStop(0, '#1d2f4a');
  sea.addColorStop(0.6, '#274b63');
  sea.addColorStop(1, '#0e1a28');
  ctx.fillStyle = sea;
  ctx.fillRect(798, 58, 164, 164);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  for (let i = 0; i < 5; i++) {
    const wy = 120 + i * 18 + Math.sin(t * 1.2 + i) * 4;
    ctx.fillRect(806, wy, 148, 3);
  }
  elDrawShip(ctx, 880, 176, 0.7, t);
  elDrawRain(ctx, 798, 58, 164, 164, t);
  ctx.restore();
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(880, 140, 82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(880, 58);
  ctx.lineTo(880, 222);
  ctx.moveTo(798, 140);
  ctx.lineTo(962, 140);
  ctx.stroke();
  /* fireplace */
  const fireGlow = ctx.createRadialGradient(170, 470, 10, 170, 470, 190);
  fireGlow.addColorStop(0, 'rgba(255,150,60,0.5)');
  fireGlow.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = fireGlow;
  ctx.fillRect(0, 280, 360, 280);
  ctx.fillStyle = '#3a3230';
  elRoundRect(ctx, 48, 280, 244, 280, 8);
  ctx.fill();
  ctx.fillStyle = '#191411';
  elRoundRect(ctx, 84, 400, 172, 160, 6);
  ctx.fill();
  const flick = 0.75 + Math.sin(t * 9) * 0.12 + Math.sin(t * 23) * 0.08;
  ctx.save();
  ctx.globalAlpha = flick;
  const flame = ctx.createRadialGradient(170, 500, 4, 170, 500, 74);
  flame.addColorStop(0, '#ffe08a');
  flame.addColorStop(0.5, '#ff8c2e');
  flame.addColorStop(1, 'rgba(200,40,10,0)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.moveTo(170, 430);
  ctx.quadraticCurveTo(205, 480, 170, 545);
  ctx.quadraticCurveTo(135, 480, 170, 430);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(84, 540, 172, 20);
  /* Maren in her armchair */
  ctx.fillStyle = '#5a2e2e';
  elRoundRect(ctx, 318, 430, 152, 130, 14);
  ctx.fill();
  /* shawl, wider at the shoulders */
  ctx.fillStyle = '#7a6a8a';
  ctx.beginPath();
  ctx.moveTo(366, 440);
  ctx.lineTo(422, 440);
  ctx.lineTo(436, 510);
  ctx.lineTo(352, 510);
  ctx.closePath();
  ctx.fill();
  /* head with a grey bun */
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(394, 420, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfc4b4';
  ctx.beginPath();
  ctx.arc(394, 404, 18, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(394, 398, 7, 0, Math.PI * 2);
  ctx.fill();
  /* desk with the keeper's note */
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(556, 500, 148, 14);
  ctx.fillRect(566, 514, 10, 46);
  ctx.fillRect(684, 514, 10, 46);
  ctx.fillStyle = '#e8dcc0';
  ctx.save();
  ctx.translate(630, 478);
  ctx.rotate(-0.06);
  ctx.fillRect(-34, -16, 68, 32);
  ctx.strokeStyle = '#7a5c33';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-26, -8 + i * 9);
    ctx.lineTo(26, -8 + i * 9);
    ctx.stroke();
  }
  ctx.restore();
  /* shelf with the oil can */
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(876, 330, 128, 10);
  if (!s.flags.oilTaken) {
    ctx.fillStyle = '#8a6f4d';
    elRoundRect(ctx, 912, 288, 56, 42, 4);
    ctx.fill();
    ctx.strokeStyle = '#e8c96a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(968, 296);
    ctx.lineTo(990, 272);
    ctx.stroke();
    ctx.fillStyle = '#e8c96a';
    ctx.fillRect(926, 278, 22, 10);
  }
  /* key hook */
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(1059, 330, 10, 0.3, Math.PI * 1.4);
  ctx.stroke();
  if (!s.flags.keyTaken) {
    ctx.strokeStyle = '#e8c96a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(1059, 352, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1059, 360);
    ctx.lineTo(1059, 378);
    ctx.moveTo(1059, 368);
    ctx.lineTo(1067, 374);
    ctx.moveTo(1059, 374);
    ctx.lineTo(1067, 380);
    ctx.stroke();
  }
  /* lamp room door */
  const doorGlow = ctx.createLinearGradient(1108, 238, 1232, 238);
  doorGlow.addColorStop(0, '#4a3220');
  doorGlow.addColorStop(1, '#33241a');
  ctx.fillStyle = doorGlow;
  elRoundRect(ctx, 1108, 238, 124, 322, 6);
  ctx.fill();
  ctx.strokeStyle = '#1c130c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1108, 330);
  ctx.lineTo(1232, 330);
  ctx.moveTo(1108, 440);
  ctx.lineTo(1232, 440);
  ctx.stroke();
  if (!s.flags.doorOpen) {
    ctx.fillStyle = '#c9a13a';
    ctx.beginPath();
    ctx.arc(1220, 400, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6f4d';
    ctx.fillRect(1214, 408, 12, 18);
  } else {
    const stairGlow = ctx.createLinearGradient(1108, 238, 1232, 560);
    stairGlow.addColorStop(0, 'rgba(255,205,110,0.85)');
    stairGlow.addColorStop(1, 'rgba(255,205,110,0.25)');
    ctx.fillStyle = stairGlow;
    elRoundRect(ctx, 1116, 246, 108, 306, 4);
    ctx.fill();
    ctx.fillStyle = '#2e2118';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(1116, 500 - i * 42, 108, 10);
    }
  }
  /* Wren */
  elDrawWren(ctx, 780, 560, t);
  elSpeckle(ctx);
  elVignette(ctx);
}

/* --- lamp room scene --- */

function elDrawLamproom(ctx, t) {
  const s = EL_STATE;
  const lit = s.flags.lampLit;
  /* round stone walls */
  const wall = ctx.createRadialGradient(640, 330, 60, 640, 360, 700);
  wall.addColorStop(0, lit ? '#5a4632' : '#3d3a44');
  wall.addColorStop(1, lit ? '#2e2018' : '#17161e');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let r = 160; r < 720; r += 110) {
    ctx.beginPath();
    ctx.arc(640, 330, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  /* floor */
  ctx.fillStyle = '#241d18';
  ctx.beginPath();
  ctx.ellipse(640, 640, 560, 80, 0, 0, Math.PI * 2);
  ctx.fill();
  /* sea window */
  ctx.save();
  ctx.beginPath();
  ctx.arc(220, 160, 92, 0, Math.PI * 2);
  ctx.clip();
  const sea = ctx.createLinearGradient(0, 68, 0, 252);
  sea.addColorStop(0, '#1d2f4a');
  sea.addColorStop(1, '#0e1a28');
  ctx.fillStyle = sea;
  ctx.fillRect(128, 68, 184, 184);
  elDrawShip(ctx, lit ? 240 : 220, 196, 0.8, t);
  elDrawRain(ctx, 128, 68, 184, 184, t);
  ctx.restore();
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(220, 160, 92, 0, Math.PI * 2);
  ctx.stroke();
  /* the great lamp */
  const lampGlow = ctx.createRadialGradient(640, 300, 10, 640, 300, lit ? 320 : 120);
  lampGlow.addColorStop(0, lit ? 'rgba(255,210,120,0.85)' : 'rgba(120,140,180,0.10)');
  lampGlow.addColorStop(1, 'rgba(255,210,120,0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath();
  ctx.arc(640, 300, lit ? 320 : 120, 0, Math.PI * 2);
  ctx.fill();
  /* pedestal with brass trim */
  ctx.fillStyle = '#2e2620';
  elRoundRect(ctx, 560, 440, 160, 120, 8);
  ctx.fill();
  ctx.strokeStyle = '#8a6f4d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(560, 452);
  ctx.lineTo(720, 452);
  ctx.stroke();
  ctx.fillStyle = '#1c1611';
  ctx.fillRect(580, 520, 120, 40);
  /* fresnel lens: brass frame, glass prisms, a bulb at the heart */
  ctx.save();
  ctx.beginPath();
  ctx.arc(640, 300, 150, 0, Math.PI * 2);
  ctx.clip();
  const glass = ctx.createRadialGradient(640, 300, 10, 640, 300, 150);
  if (lit) {
    glass.addColorStop(0, '#fff3c4');
    glass.addColorStop(0.5, '#ffd97a');
    glass.addColorStop(1, '#c98a2e');
  } else {
    glass.addColorStop(0, '#4a5468');
    glass.addColorStop(0.5, '#2a3040');
    glass.addColorStop(1, '#14161f');
  }
  ctx.fillStyle = glass;
  ctx.fillRect(490, 150, 300, 300);
  /* prism spokes */
  ctx.strokeStyle = lit ? 'rgba(120,70,10,0.45)' : 'rgba(200,210,230,0.28)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(640, 300);
    ctx.lineTo(640 + Math.cos(a) * 148, 300 + Math.sin(a) * 148);
    ctx.stroke();
  }
  /* two faint rings, not a target */
  ctx.strokeStyle = lit ? 'rgba(120,70,10,0.3)' : 'rgba(200,210,230,0.18)';
  for (const r of [52, 104]) {
    ctx.beginPath();
    ctx.arc(640, 300, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  /* the bulb at the heart */
  ctx.fillStyle = lit ? '#fff8dc' : '#3d465c';
  ctx.beginPath();
  ctx.arc(640, 300, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lit ? '#c98a2e' : '#59637a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(640, 300, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  /* brass frame + cap */
  ctx.strokeStyle = '#a8842f';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(640, 300, 150, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#6b5222';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(640, 300, 157, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#2e2620';
  elRoundRect(ctx, 600, 128, 80, 26, 6);
  ctx.fill();
  ctx.strokeStyle = '#a8842f';
  ctx.lineWidth = 2.5;
  elRoundRect(ctx, 600, 128, 80, 26, 6);
  ctx.stroke();
  /* rotating beam when lit */
  if (lit) {
    const ang = t * 0.35;
    ctx.save();
    ctx.translate(640, 300);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, 620, 0);
    beam.addColorStop(0, 'rgba(255,225,140,0.55)');
    beam.addColorStop(1, 'rgba(255,225,140,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(620, -90);
    ctx.lineTo(620, 90);
    ctx.lineTo(0, 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  /* flint table, clear of the inventory strip */
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(300, 520, 128, 12);
  ctx.fillRect(310, 532, 10, 28);
  ctx.fillRect(408, 532, 10, 28);
  if (!s.flags.flintTaken) {
    ctx.fillStyle = '#9aa3ad';
    ctx.beginPath();
    ctx.moveTo(354, 486);
    ctx.lineTo(372, 520);
    ctx.lineTo(336, 520);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.arc(384, 498, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  /* stairs down, clear of the inventory strip */
  ctx.fillStyle = '#0e0b09';
  elRoundRect(ctx, 40, 478, 112, 142, 8);
  ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 4;
  elRoundRect(ctx, 40, 478, 112, 142, 8);
  ctx.stroke();
  ctx.fillStyle = '#2e2118';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(48, 590 - i * 26, 96, 8);
  }
  /* Wren, by the lamp */
  elDrawWren(ctx, 520, 605, t);
  elSpeckle(ctx);
  elVignette(ctx);
}

/* Hotspot sparkle + hover/focus ring, so hotspots read as usable. */
function elDrawHotspotMarks(ctx, t) {
  const list = EL_HOTSPOTS[EL_STATE.scene];
  for (const h of list) {
    if (h.id === 'key' && EL_STATE.flags.keyTaken) continue;
    if (h.id === 'oil' && EL_STATE.flags.oilTaken) continue;
    if (h.id === 'flint' && EL_STATE.flags.flintTaken) continue;
    const cx = h.shape === 'circle' ? h.x : h.x + h.w / 2;
    const cy = h.shape === 'circle' ? h.y : h.y + h.h / 2;
    const pulse = 0.5 + Math.sin(t * 3 + cx * 0.01) * 0.3;
    ctx.save();
    ctx.globalAlpha = 0.35 + pulse * 0.4;
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#ffd97a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 9 + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    const active = elHoverId === h.id || elFocusId === h.id;
    if (active) {
      ctx.save();
      ctx.strokeStyle = '#ffe9a8';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#ffd97a';
      ctx.shadowBlur = 14;
      if (h.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.r + 4, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        elRoundRect(ctx, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 10);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}

/* One frame: paint the current scene, then the hotspot marks. */
function elRender(ctx, t) {
  ctx.clearRect(0, 0, EL_CONFIG.width, EL_CONFIG.height);
  if (EL_STATE.scene === 'cottage') elDrawCottage(ctx, t);
  else elDrawLamproom(ctx, t);
  elDrawHotspotMarks(ctx, t);
}
