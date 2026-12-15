// Rain filling a small pond. Shapes shared by every style version of this idea.
//
// | Frames  | Beat           | Rain pond                                                   |
// |---------|----------------|-------------------------------------------------------------|
// | 0–24    | actor enters   | a storm cloud drifts in from the right                      |
// | 24–42   | gets ready     | the cloud swells and darkens, the sky dims                  |
// | 42–96   | main action    | rain falls                                                  |
// | 44–100  | result grows   | the dry hollow fills with water, ripples spread             |
// | 96–126  | leaves         | rain stops, the cloud drifts off right, the sky clears      |
// | 104–150 | aftermath      | two lotus pads unfurl and a lotus flower opens (steam[0..2]) |
//
// Timing comes from storyAt() in ../story.ts; only the drawing changes.
import { KETTLE_REST } from "../story";

// Cloud, drawn around its own origin. Flat bottom at y 60, scalloped top.
export const CLOUD =
  "M-280,60 L-272,12 A62,62 0 0 1 -160,-32 A86,86 0 0 1 -10,-72 A96,96 0 0 1 150,-42 A74,74 0 0 1 252,0 A46,46 0 0 1 280,60 Z";
export const CLOUD_Y = 250;
// Cloud centre x from the story's kettle x: rests at 540, starts and ends fully off screen.
export const cloudX = (kx: number) => 540 + (kx - KETTLE_REST.x) * 1.5;

// Pond: a hollow in the ground, centred like the cup.
export const POND = { cx: 540, cy: 900, rx: 330, ry: 96 };
export const pondRim = `M${POND.cx - POND.rx},${POND.cy} A${POND.rx},${POND.ry} 0 1,0 ${POND.cx + POND.rx},${POND.cy} A${POND.rx},${POND.ry} 0 1,0 ${POND.cx - POND.rx},${POND.cy} Z`;
export const waterAt = (level: number) => ({
  cx: 540,
  cy: 914 - 14 * level,
  rx: 60 + 262 * level,
  ry: 18 + 76 * level,
});

// Rain falls from just under the cloud down to the ground line.
export const RAIN_TOP = 300;
export const RAIN_BOTTOM = 940;

// Lotus pad around its own centre, with the notch to the right.
export const LOTUS_PAD = "M0,0 L64,-10 A66,24 0 1,0 62,12 Z";
export const LOTUS_PETAL = "M0,0 Q-22,-34 0,-78 Q22,-34 0,0 Z";
export const AFTERMATH = [
  { x: 405, y: 905, kind: "pad" as const, scale: 1.3 },
  { x: 690, y: 918, kind: "pad" as const, scale: 1.05 },
  { x: 548, y: 892, kind: "flower" as const, scale: 1 },
];
