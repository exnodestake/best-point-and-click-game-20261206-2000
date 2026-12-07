/* Emberwick Light — input.
   One job: mouse and keyboard. The cursor answers back: it names the hotspot
   under it, and Tab walks the hotspots for keyboard play. */
'use strict';

function elVisibleHotspots() {
  return EL_HOTSPOTS[EL_STATE.scene].filter(function (h) {
    if (h.id === 'key' && EL_STATE.flags.keyTaken) return false;
    if (h.id === 'oil' && EL_STATE.flags.oilTaken) return false;
    if (h.id === 'flint' && EL_STATE.flags.flintTaken) return false;
    return true;
  });
}

function elHitHotspot(cx, cy) {
  const list = elVisibleHotspots();
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (h.shape === 'circle') {
      const dx = cx - h.x;
      const dy = cy - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return h;
    } else if (cx >= h.x && cx <= h.x + h.w && cy >= h.y && cy <= h.y + h.h) {
      return h;
    }
  }
  return null;
}

/* Map a pointer event to canvas pixels (the canvas is CSS-scaled). */
function elCanvasPoint(canvas, ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) * (EL_CONFIG.width / rect.width),
    y: (ev.clientY - rect.top) * (EL_CONFIG.height / rect.height),
  };
}

function elStagePoint(canvas, ev) {
  const stage = document.getElementById('stage');
  const rect = stage.getBoundingClientRect();
  return { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
}

function elFocusNext(dir) {
  const list = elVisibleHotspots();
  if (list.length === 0) return;
  let idx = list.findIndex(function (h) { return h.id === elFocusId; });
  idx = (idx + dir + list.length) % list.length;
  elFocusId = list[idx].id;
  elSound('click');
}

function elInitInput(canvas) {
  canvas.addEventListener('pointermove', function (ev) {
    const p = elCanvasPoint(canvas, ev);
    const h = elHitHotspot(p.x, p.y);
    elHoverId = h ? h.id : null;
    canvas.style.cursor = h ? 'pointer' : 'default';
    if (h) {
      const sp = elStagePoint(canvas, ev);
      elHoverLabel(h.label, sp.x, sp.y);
    } else {
      elHoverLabel(null);
    }
  });

  canvas.addEventListener('pointerleave', function () {
    elHoverId = null;
    elHoverLabel(null);
  });

  canvas.addEventListener('pointerdown', function (ev) {
    elAudio();
    const p = elCanvasPoint(canvas, ev);
    const h = elHitHotspot(p.x, p.y);
    if (h) elActivateHotspot(h.id);
  });

  canvas.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Tab') {
      ev.preventDefault();
      elFocusNext(ev.shiftKey ? -1 : 1);
    } else if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') {
      ev.preventDefault();
      elFocusNext(1);
    } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') {
      ev.preventDefault();
      elFocusNext(-1);
    } else if ((ev.key === 'Enter' || ev.key === ' ') && elFocusId) {
      ev.preventDefault();
      elAudio();
      elActivateHotspot(elFocusId);
    } else if (ev.key === 'Escape') {
      EL_STATE.selected = null;
      elRefreshInventory();
    } else if (ev.key >= '1' && ev.key <= '5') {
      const idx = Number(ev.key) - 1;
      const id = EL_STATE.inventory[idx];
      if (id) {
        EL_STATE.selected = EL_STATE.selected === id ? null : id;
        elRefreshInventory();
        elSound('click');
      }
    } else if (ev.key === 'm' || ev.key === 'M') {
      EL_STATE.muted = !EL_STATE.muted;
      document.getElementById('mute').textContent = EL_STATE.muted ? 'Sound: off' : 'Sound: on';
    }
  });
}
