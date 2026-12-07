/* Emberwick Light — configuration and game data.
   One job: every constant, item, hotspot and line of dialogue the game uses. */
'use strict';

const EL_CONFIG = {
  width: 1280,
  height: 720,
  title: 'EMBERWICK LIGHT',
  subtitle: 'a point and click game',
};

/* Inventory items. Wren starts with the lantern and the notebook, so the
   inventory strip always shows two objects from the very first frame. */
const EL_ITEMS = {
  lantern: { name: 'Lantern', blurb: 'Your own small lantern. It has seen every storm.' },
  notebook: { name: "Keeper's Notebook", blurb: "Maren's notes, in a careful hand." },
  key: { name: 'Brass Key', blurb: 'Cold as the sea, but it turns.' },
  oil: { name: 'Oil Can', blurb: 'Lamp oil, full to the brim.' },
  flint: { name: 'Flint & Steel', blurb: 'One good spark is all it takes.' },
};

/* Hotspots. x/y/w/h are canvas pixels (1280x720). shape 'circle' uses r.
   Each hotspot names what the cursor label shows and what happens on click. */
const EL_HOTSPOTS = {
  cottage: [
    { id: 'window', shape: 'circle', x: 880, y: 140, r: 82, label: 'Storm Window' },
    { id: 'fireplace', shape: 'rect', x: 48, y: 280, w: 244, h: 280, label: 'Fireplace' },
    { id: 'maren', shape: 'rect', x: 318, y: 398, w: 152, h: 162, label: 'Old Maren' },
    { id: 'note', shape: 'rect', x: 556, y: 458, w: 148, h: 102, label: "Keeper's Note" },
    { id: 'oil', shape: 'rect', x: 876, y: 248, w: 128, h: 84, label: 'Oil Can' },
    { id: 'key', shape: 'rect', x: 1028, y: 318, w: 62, h: 62, label: 'Brass Key' },
    { id: 'door', shape: 'rect', x: 1108, y: 238, w: 124, h: 322, label: 'Lamp Room Door' },
  ],
  lamproom: [
    { id: 'seawindow', shape: 'circle', x: 220, y: 160, r: 92, label: 'The Sea' },
    { id: 'lamp', shape: 'circle', x: 640, y: 300, r: 152, label: 'The Great Lamp' },
    { id: 'flint', shape: 'rect', x: 300, y: 466, w: 128, h: 94, label: 'Flint & Steel' },
    { id: 'stairs', shape: 'rect', x: 40, y: 478, w: 112, h: 142, label: 'Stairs Down' },
  ],
};

/* Dialogue. Maren is the NPC who remembers what Wren has done: her greeting
   changes with the game's stage. Wren's lines are the player's voice. */
const EL_LINES = {
  intro: { who: 'Maren', text: "The lamp's gone dark, Wren. A ship is out there in this storm — and the rocks don't forgive." },
  maren: [
    { who: 'Maren', text: "The lamp's gone dark, Wren. A ship is out there in this storm — and the rocks don't forgive." },
    { who: 'Maren', text: 'Good. The key. Now the lamp room — be quick, the tide will not wait for us.' },
    { who: 'Maren', text: 'Oil her well. A dry lamp is a dead lamp, and the sea is listening.' },
    { who: 'Maren', text: 'Strike it true, girl. One spark is all she needs.' },
    { who: 'Maren', text: 'There she burns! You did it, Wren — the light is back. The ship will see us now.' },
  ],
  wrenKey: { who: 'Wren', text: 'The brass key. Cold as the sea, but it turns.' },
  wrenOil: { who: 'Wren', text: 'Oil can, full. Maren keeps everything shipshape.' },
  wrenFlint: { who: 'Wren', text: 'Flint and steel. One good spark is all it takes.' },
  doorLocked: { who: 'Wren', text: 'Locked tight. The key hangs by the door, where it always has.' },
  doorOpen: { who: 'Wren', text: 'The key turns — up the stairs, then. The lamp room waits.' },
  windowShip: { who: 'Wren', text: "The ship — she's coming in too close. The rocks are right there, under the foam." },
  windowSafe: { who: 'Wren', text: "She's turning away. The light found her in time." },
  note: { who: 'Wren', text: "Maren's note: key by the door, oil on the shelf, flint in the lamp room. Light her before the ship finds the rocks." },
  fireplace: { who: 'Maren', text: 'Warm your hands if you must, but not your feet. The lamp is waiting.' },
  lampDry: { who: 'Wren', text: "The great lamp — dry as bone. She needs oil before she'll burn." },
  lampOiled: { who: 'Wren', text: 'Oiled and ready. Now a spark.' },
  lampNeedsSpark: { who: 'Wren', text: 'Oiled, but dark. She needs a spark — flint and steel.' },
  lampLit: { who: 'Wren', text: 'Burn, you beautiful thing. Burn.' },
  wrongItem: { who: 'Wren', text: "That won't work here." },
  stairs: { who: 'Wren', text: 'Back down, into the warm.' },
};

/* The objective line shown in the top bar, by stage. */
const EL_OBJECTIVES = [
  'Relight the lamp before the ship finds the rocks.',
  'Use the brass key on the lamp room door.',
  'Oil the great lamp, then find a spark.',
  'Strike the flint. Light the lamp.',
  'The light is back. The ship is safe.',
];
