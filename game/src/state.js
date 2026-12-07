/* Emberwick Light — game state.
   One job: the mutable state and the small helpers that read it. */
'use strict';

/* The whole game fits in this one object. Wren starts carrying her lantern
   and the keeper's notebook, so the inventory strip is never empty. */
const EL_STATE = {
  scene: 'cottage', // 'cottage' | 'lamproom'
  inventory: ['lantern', 'notebook'],
  selected: null, // selected inventory item id, or null
  flags: {
    keyTaken: false,
    oilTaken: false,
    doorOpen: false,
    lampOiled: false,
    flintTaken: false,
    lampLit: false,
    won: false,
  },
  clicks: 0,
  startedAt: Date.now(),
  wonAt: null,
  muted: false,
};

/* Progress stage, 0-4. Maren's greeting and the top-bar objective follow it. */
function elStage() {
  const f = EL_STATE.flags;
  if (f.lampLit) return 4;
  if (f.lampOiled) return 3;
  if (f.doorOpen) return 2;
  if (f.keyTaken) return 1;
  return 0;
}

function elHasItem(id) {
  return EL_STATE.inventory.indexOf(id) !== -1;
}

function elAddItem(id) {
  if (!elHasItem(id)) EL_STATE.inventory.push(id);
}

function elReset() {
  EL_STATE.scene = 'cottage';
  EL_STATE.inventory = ['lantern', 'notebook'];
  EL_STATE.selected = null;
  EL_STATE.flags = {
    keyTaken: false,
    oilTaken: false,
    doorOpen: false,
    lampOiled: false,
    flintTaken: false,
    lampLit: false,
    won: false,
  };
  EL_STATE.clicks = 0;
  EL_STATE.startedAt = Date.now();
  EL_STATE.wonAt = null;
}
