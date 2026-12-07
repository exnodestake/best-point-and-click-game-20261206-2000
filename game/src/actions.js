/* Emberwick Light — actions.
   One job: what happens when the player clicks a hotspot. The puzzle chain is
   story-first: key opens the door, oil feeds the lamp, flint lights it. */
'use strict';

function elGoScene(name) {
  EL_STATE.scene = name;
  elHoverLabel(null);
  elSetObjective(EL_OBJECTIVES[elStage()]);
}

/* Try to use the selected inventory item on a hotspot. Returns true when the
   item fits, so the caller knows the click was spent. */
function elTryUseItem(item, hotspot) {
  const s = EL_STATE;
  if (item === 'key' && hotspot === 'door' && s.scene === 'cottage' && !s.flags.doorOpen) {
    elUnlockDoor();
    return true;
  }
  if (item === 'oil' && hotspot === 'lamp' && s.scene === 'lamproom' && !s.flags.lampOiled) {
    elOilLamp();
    return true;
  }
  if (item === 'flint' && hotspot === 'lamp' && s.scene === 'lamproom' && s.flags.lampOiled && !s.flags.lampLit) {
    elLightLamp();
    return true;
  }
  return false;
}

function elUnlockDoor() {
  EL_STATE.flags.doorOpen = true;
  elSound('door');
  elSay(EL_LINES.doorOpen.who, EL_LINES.doorOpen.text);
  setTimeout(function () { elGoScene('lamproom'); }, 900);
}

function elOilLamp() {
  EL_STATE.flags.lampOiled = true;
  elSound('pickup');
  elSay(EL_LINES.lampOiled.who, EL_LINES.lampOiled.text);
}

function elLightLamp() {
  EL_STATE.flags.lampLit = true;
  EL_STATE.flags.won = true;
  EL_STATE.wonAt = Date.now();
  elSound('ignite');
  elSound('win');
  elSay(EL_LINES.lampLit.who, EL_LINES.lampLit.text);
  elSay(EL_LINES.maren[4].who, EL_LINES.maren[4].text);
  setTimeout(elShowWin, 5000);
}

/* The click resolver: a selected item is tried first, otherwise the hotspot's
   own context action runs. */
function elActivateHotspot(id) {
  const s = EL_STATE;
  s.clicks++;
  elSound('click');
  if (s.selected) {
    if (elTryUseItem(s.selected, id)) {
      s.selected = null;
      elRefreshInventory();
      elSetObjective(EL_OBJECTIVES[elStage()]);
      return;
    }
    elSay(EL_LINES.wrongItem.who, EL_LINES.wrongItem.text);
    elSound('error');
    s.selected = null;
    elRefreshInventory();
    return;
  }
  if (s.scene === 'cottage') elCottageAction(id);
  else elLamproomAction(id);
  elRefreshInventory();
  elSetObjective(EL_OBJECTIVES[elStage()]);
}

function elCottageAction(id) {
  const s = EL_STATE;
  switch (id) {
    case 'key':
      if (!s.flags.keyTaken) {
        s.flags.keyTaken = true;
        elAddItem('key');
        elSound('pickup');
        elSay(EL_LINES.wrenKey.who, EL_LINES.wrenKey.text);
        elToast('Brass Key added to inventory');
      } else {
        elSay('Wren', 'The hook is empty. The key is with me now.');
      }
      break;
    case 'oil':
      if (!s.flags.oilTaken) {
        s.flags.oilTaken = true;
        elAddItem('oil');
        elSound('pickup');
        elSay(EL_LINES.wrenOil.who, EL_LINES.wrenOil.text);
        elToast('Oil Can added to inventory');
      } else {
        elSay('Wren', 'The shelf is bare where the oil can stood.');
      }
      break;
    case 'door':
      if (s.flags.doorOpen) {
        elGoScene('lamproom');
      } else if (elHasItem('key')) {
        elUnlockDoor();
      } else {
        elSay(EL_LINES.doorLocked.who, EL_LINES.doorLocked.text);
        elSound('error');
      }
      break;
    case 'window':
      elSay(s.flags.lampLit ? EL_LINES.windowSafe.who : EL_LINES.windowShip.who,
        s.flags.lampLit ? EL_LINES.windowSafe.text : EL_LINES.windowShip.text);
      break;
    case 'maren':
      elSay(EL_LINES.maren[elStage()].who, EL_LINES.maren[elStage()].text);
      break;
    case 'note':
      elSay(EL_LINES.note.who, EL_LINES.note.text);
      break;
    case 'fireplace':
      elSay(EL_LINES.fireplace.who, EL_LINES.fireplace.text);
      break;
    default:
      break;
  }
}

function elLamproomAction(id) {
  const s = EL_STATE;
  switch (id) {
    case 'flint':
      if (!s.flags.flintTaken) {
        s.flags.flintTaken = true;
        elAddItem('flint');
        elSound('pickup');
        elSay(EL_LINES.wrenFlint.who, EL_LINES.wrenFlint.text);
        elToast('Flint & Steel added to inventory');
      } else {
        elSay('Wren', 'Nothing left on the table but dust.');
      }
      break;
    case 'lamp':
      if (s.flags.lampLit) {
        elSay('Wren', 'The great lamp burns steady, throwing her light across the sea.');
      } else if (!s.flags.lampOiled) {
        if (elHasItem('oil')) elOilLamp();
        else elSay(EL_LINES.lampDry.who, EL_LINES.lampDry.text);
      } else if (elHasItem('flint')) {
        elLightLamp();
      } else {
        elSay(EL_LINES.lampNeedsSpark.who, EL_LINES.lampNeedsSpark.text);
      }
      break;
    case 'seawindow':
      elSay(s.flags.lampLit ? EL_LINES.windowSafe.who : EL_LINES.windowShip.who,
        s.flags.lampLit ? EL_LINES.windowSafe.text : EL_LINES.windowShip.text);
      break;
    case 'stairs':
      elGoScene('cottage');
      elSay(EL_LINES.stairs.who, EL_LINES.stairs.text);
      break;
    default:
      break;
  }
}
