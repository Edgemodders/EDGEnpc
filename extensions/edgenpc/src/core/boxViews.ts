// NDc, the camera to the feature (docs/plan.md, "Seeing a design while it is made"): which part of the body a control or
// a wardrobe slot is about, and where the Shadow Box's view and lamp stand for it. The box keeps its own camera; these
// are the numbers its look() and light() take.

import type { CharacterGender } from "./character";

export const BoxViews = ["whole", "head", "face", "torso", "hands", "legs", "feet"] as const;
export type BoxView = (typeof BoxViews)[number];

export const boxViewWords: Record<BoxView, string> = {
  whole: "Whole body", head: "Head", face: "Face", torso: "Torso", hands: "Hands", legs: "Legs", feet: "Feet",
};

export interface BoxPlace {
  around: number;
  above: number;
  distance: number;
  height: number;
  right: number;
}

/** The front of a character standing as shown, in the box's degrees. */
const Front = 90;

/** Where the view stands for the woman's body, in metres over the floor and from the body. */
const Places: Record<BoxView, { height: number; distance: number; above: number }> = {
  whole: { height: 0.9, distance: 3, above: 5 },
  head: { height: 1.6, distance: 0.95, above: 3 },
  face: { height: 1.58, distance: 0.6, above: 0 },
  torso: { height: 1.25, distance: 1.4, above: 5 },
  hands: { height: 0.85, distance: 1.2, above: 10 },
  legs: { height: 0.55, distance: 1.8, above: 5 },
  feet: { height: 0.1, distance: 1, above: 20 },
};
/** The man's body is taller: his view's heights over the woman's. */
const ManTaller = 1.07;

export function boxPlace(view: BoxView, gender: CharacterGender): BoxPlace {
  const p = Places[view];
  return { around: Front, above: p.above, distance: p.distance, height: Math.round(p.height * (gender === "male" ? ManTaller : 1) * 100) / 100, right: 0 };
}

/** The lamp's brightness for a view, in lumen: the box's own 4,000 washes out a face up close (ND0, 2026-12-28). */
export const boxLamp = (view: BoxView): number => (view === "face" || view === "head" ? 1200 : view === "whole" ? 4000 : 2000);
/** Every brightness EDGEnpc sets: a lamp at any other is the player's, and stays. */
export const BoxLamps = [...new Set(BoxViews.map(boxLamp))];

/** The view for a Body and Face control, by its slot in the game's creator. */
export function viewOfControl(slot: string): BoxView {
  if (/^nails/.test(slot)) return "hands";
  if (/^(hair|cyberware|piercings|ear$)/.test(slot)) return "head";
  if (/^(breast|chest|nipples|body_scars|body_tattoo)/.test(slot)) return "torso";
  if (/^(genitals|penis|pubic|body|skin_color$)/.test(slot)) return "whole";
  return "face";
}

/** The view for a wardrobe slot (wardrobe.ts's BaseSlots ids). */
export function viewOfClothes(slot: string): BoxView {
  const views: Record<string, BoxView> = {
    head: "head", face: "face", outer_torso: "torso", inner_torso: "torso", legs: "legs", feet: "feet", outfit: "whole", underwear_top: "torso", underwear_bottom: "whole",
  };
  return views[slot] ?? "whole";
}
