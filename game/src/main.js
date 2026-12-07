/* Emberwick Light — boot and game loop.
   One job: start the game, paint every frame, and expose a small handle the
   maker's own play-tests use (window.__game). */
'use strict';

function elBoot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  elInitHud();
  elInitInput(canvas);
  elRefreshInventory();
  elSetObjective(EL_OBJECTIVES[0]);
  elSay(EL_LINES.intro.who, EL_LINES.intro.text);

  let start = null;
  function frame(ts) {
    if (start === null) start = ts;
    const t = (ts - start) / 1000;
    elRender(ctx, t);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* Handle for the maker's own browser tests: read state, click hotspots by
     id, and check what the dialogue bar shows. */
  window.__game = {
    state: EL_STATE,
    hotspots: EL_HOTSPOTS,
    items: EL_ITEMS,
    activate: elActivateHotspot,
    say: elSay,
    stage: elStage,
    canvas: canvas,
    dialogueText: function () {
      return document.getElementById('line').textContent;
    },
    inventoryIds: function () {
      return EL_STATE.inventory.slice();
    },
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', elBoot);
} else {
  elBoot();
}
