/* Emberwick Light — HUD.
   One job: everything the player reads outside the canvas — the dialogue bar
   with its typewriter, the inventory strip, the objective line, the hover
   label, the win overlay and toasts. */
'use strict';

/* Small hand-drawn SVG icons for the inventory, one per item. */
const EL_ICONS = {
  lantern: '<svg viewBox="0 0 48 48"><path d="M24 6a8 8 0 0 1 8 8v2h-16v-2a8 8 0 0 1 8-8z" fill="none" stroke="#f5c86b" stroke-width="2.5"/><rect x="15" y="16" width="18" height="22" rx="3" fill="#2b1d12" stroke="#f5c86b" stroke-width="2"/><circle cx="24" cy="27" r="5" fill="#ffd97a"/><rect x="20" y="38" width="8" height="4" fill="#f5c86b"/></svg>',
  notebook: '<svg viewBox="0 0 48 48"><rect x="12" y="8" width="24" height="32" rx="2" fill="#d8c49a" stroke="#7a5c33" stroke-width="2"/><line x1="18" y1="16" x2="30" y2="16" stroke="#7a5c33" stroke-width="2"/><line x1="18" y1="22" x2="30" y2="22" stroke="#7a5c33" stroke-width="2"/><line x1="18" y1="28" x2="26" y2="28" stroke="#7a5c33" stroke-width="2"/></svg>',
  key: '<svg viewBox="0 0 48 48"><circle cx="16" cy="16" r="8" fill="none" stroke="#e8c96a" stroke-width="3"/><line x1="21" y1="21" x2="36" y2="36" stroke="#e8c96a" stroke-width="3"/><line x1="30" y1="30" x2="36" y2="24" stroke="#e8c96a" stroke-width="3"/><line x1="34" y1="34" x2="40" y2="28" stroke="#e8c96a" stroke-width="3"/></svg>',
  oil: '<svg viewBox="0 0 48 48"><rect x="12" y="18" width="20" height="20" rx="3" fill="#8a6f4d" stroke="#e8c96a" stroke-width="2"/><path d="M32 22 L42 12" stroke="#e8c96a" stroke-width="3" fill="none"/><circle cx="42" cy="12" r="2.5" fill="#e8c96a"/><rect x="18" y="12" width="8" height="6" rx="2" fill="#8a6f4d" stroke="#e8c96a" stroke-width="2"/></svg>',
  flint: '<svg viewBox="0 0 48 48"><path d="M14 30 L24 12 L34 30 L24 26 Z" fill="#9aa3ad" stroke="#e8e8e8" stroke-width="2"/><path d="M34 14 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" fill="#ffd97a"/></svg>',
};

let elDialogueQueue = [];
let elTyping = false;
let elTypeTimer = null;
let elShownText = '';
let elCurrentLine = null;

function elDialogueEls() {
  return {
    bar: document.getElementById('dialogue'),
    speaker: document.getElementById('speaker'),
    line: document.getElementById('line'),
    hint: document.getElementById('hint'),
  };
}

/* Queue a line. The bar types it out; a click finishes it, then shows the next.
   A line queued while the previous one has finished showing moves on by
   itself after a short beat, so the player never has to click the bar. */
function elSay(who, text) {
  elDialogueQueue.push({ who: who, text: text });
  if (elTyping) return;
  if (!elCurrentLine) {
    elNextDialogue();
    return;
  }
  const lineRef = elCurrentLine;
  setTimeout(function () {
    if (elCurrentLine === lineRef && !elTyping) {
      elCurrentLine = null;
      elNextDialogue();
    }
  }, 500);
}

function elNextDialogue() {
  const els = elDialogueEls();
  if (elDialogueQueue.length === 0) {
    elCurrentLine = null;
    els.hint.textContent = '';
    return;
  }
  const item = elDialogueQueue.shift();
  elCurrentLine = item;
  elTyping = true;
  els.speaker.textContent = item.who;
  els.line.textContent = '';
  els.hint.textContent = '…';
  elShownText = '';
  let i = 0;
  clearInterval(elTypeTimer);
  elTypeTimer = setInterval(function () {
    i += 2;
    elShownText = item.text.slice(0, i);
    els.line.textContent = elShownText;
    if (i >= item.text.length) {
      clearInterval(elTypeTimer);
      elTyping = false;
      els.hint.textContent = 'click to continue';
      /* Flow on by itself when more lines wait: the player never has to
         click the bar to hear what happened. */
      if (elDialogueQueue.length > 0) {
        const lineRef = item;
        setTimeout(function () {
          if (elCurrentLine === lineRef && !elTyping) {
            elCurrentLine = null;
            elNextDialogue();
          }
        }, 900);
      }
    }
  }, 18);
}

/* Click on the dialogue bar: finish the line, or move to the next one. */
function elAdvanceDialogue() {
  const els = elDialogueEls();
  if (!elCurrentLine) return;
  if (elTyping) {
    clearInterval(elTypeTimer);
    elTyping = false;
    els.line.textContent = elCurrentLine.text;
    els.hint.textContent = 'click to continue';
    return;
  }
  elCurrentLine = null;
  elNextDialogue();
}

/* Rebuild the inventory strip from the state. Clicking a slot selects it. */
function elRefreshInventory() {
  const strip = document.getElementById('inventory');
  strip.innerHTML = '';
  EL_STATE.inventory.forEach(function (id, index) {
    const item = EL_ITEMS[id];
    const slot = document.createElement('button');
    slot.className = 'slot' + (EL_STATE.selected === id ? ' selected' : '');
    slot.setAttribute('data-item', id);
    slot.setAttribute('title', item.name + ' — ' + item.blurb);
    slot.innerHTML = EL_ICONS[id] + '<span class="slot-name">' + item.name + '</span><span class="slot-key">' + (index + 1) + '</span>';
    slot.addEventListener('click', function (ev) {
      ev.stopPropagation();
      elSound('click');
      EL_STATE.selected = EL_STATE.selected === id ? null : id;
      elRefreshInventory();
    });
    strip.appendChild(slot);
  });
}

function elSetObjective(text) {
  document.getElementById('objective').textContent = text;
}

function elHoverLabel(text, x, y) {
  const label = document.getElementById('hover-label');
  if (!text) {
    label.style.display = 'none';
    return;
  }
  label.textContent = text;
  label.style.display = 'block';
  label.style.left = (x + 18) + 'px';
  label.style.top = (y - 12) + 'px';
}

function elToast(text) {
  const toast = document.getElementById('toast');
  toast.textContent = text;
  toast.style.opacity = '1';
  clearTimeout(toast._t);
  toast._t = setTimeout(function () { toast.style.opacity = '0'; }, 2200);
}

/* Win overlay: the light is back, with the run's own numbers. */
function elShowWin() {
  if (!EL_STATE.flags.won) return;
  const secs = Math.round(((EL_STATE.wonAt || Date.now()) - EL_STATE.startedAt) / 1000);
  const mins = Math.floor(secs / 60);
  const rest = secs % 60;
  document.getElementById('win-time').textContent = mins + 'm ' + rest + 's';
  document.getElementById('win-clicks').textContent = String(EL_STATE.clicks);
  document.getElementById('win').style.display = 'flex';
}

function elHideWin() {
  document.getElementById('win').style.display = 'none';
}

function elInitHud() {
  document.getElementById('dialogue').addEventListener('click', elAdvanceDialogue);
  document.getElementById('mute').addEventListener('click', function () {
    EL_STATE.muted = !EL_STATE.muted;
    document.getElementById('mute').textContent = EL_STATE.muted ? 'Sound: off' : 'Sound: on';
  });
  document.getElementById('restart').addEventListener('click', function () {
    elReset();
    elHideWin();
    elRefreshInventory();
    elSetObjective(EL_OBJECTIVES[0]);
    elSay(EL_LINES.intro.who, EL_LINES.intro.text);
  });
  document.getElementById('play-again').addEventListener('click', function () {
    elReset();
    elHideWin();
    elRefreshInventory();
    elSetObjective(EL_OBJECTIVES[0]);
    elSay(EL_LINES.intro.who, EL_LINES.intro.text);
  });
}
