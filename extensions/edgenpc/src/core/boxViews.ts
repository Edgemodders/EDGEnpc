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
  face: { height: 1.64, distance: 0.4, above: 0 },
  torso: { height: 1.25, distance: 1.4, above: 5 },
  hands: { height: 0.85, distance: 1.2, above: 10 },
  legs: { height: 0.55, distance: 1.8, above: 5 },
  feet: { height: 0.1, distance: 1, above: 20 },
};
/** The man's body is taller: his view's heights over the woman's. */
const ManTaller = 1.07;
/** His face up close, where the taller height alone would look over his brow. */
const ManFace = { height: 1.7, distance: 0.45 };

export function boxPlace(view: BoxView, gender: CharacterGender): BoxPlace {
  const p = Places[view];
  const man = view === "face" ? ManFace : { height: Math.round(p.height * ManTaller * 100) / 100, distance: p.distance };
  const { height, distance } = gender === "male" ? man : p;
  return { around: Front, above: p.above, distance, height, right: 0 };
}

/**
 * The lamp's brightness for a view, in lumen. The box stands the lamp about 2.5 m from a person, where its own 4,000 washes
 * out skin and even 1,200 does (seen in the game, 2026-12-30).
 */
export const boxLamp = (view: BoxView): number => (view === "face" || view === "head" ? 300 : view === "hands" ? 500 : 700);
/** Where the lamp stands: near the front and low, so the brow doesn't shade the eyes. */
export const LampPlace = { around: 75, above: 20 };

/** The lamp as the Shadow Box opens with it (its app/box.mjs). From 0.1.13 its brightness follows its distance, and `auto` says so until someone sets one. */
const BoxOwn = { around: 65, above: 45, brightness: 4000 };

/** What to ask of the lamp for a view. A brightness or a place that is neither the box's own nor EDGEnpc's is the player's, and stays. */
export function lampFor(view: BoxView, now: { around?: number; above?: number; brightness?: number; auto?: boolean } = {}): { around?: number; above?: number; brightness?: number } {
  const bright = (now.auto ?? now.brightness === BoxOwn.brightness) || BoxViews.some((v) => boxLamp(v) === now.brightness);
  const placed = [BoxOwn, LampPlace].some((p) => p.around === now.around && p.above === now.above);
  return { ...(placed ? LampPlace : {}), ...(bright ? { brightness: boxLamp(view) } : {}) };
}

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
