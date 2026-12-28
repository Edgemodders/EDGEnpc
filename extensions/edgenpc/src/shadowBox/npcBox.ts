// See in Game (ND): the built NPC in the Shadow Box, and the box's view brought to the part being worked on. Shared by the
// Character tab and the MCP server; no VS Code. The box's client (shadowBox.ts) is EDGEfab's file, used as it is.

import { boxLamp, BoxLamps, boxPlace, type BoxView } from "../core/boxViews";
import type { NpcPreview } from "../core/boxPreview";
import type { CharacterGender } from "../core/character";
import { callShadowBox, type BoxAnswer, type BoxState } from "./shadowBox";

const Tool = "EDGEnpc";
/** The box's answer with its lamp, which every one of its calls gives. */
type State = BoxState & { light?: { brightness?: number } };

export const npcKey = (id: string) => `edgenpc-npc:${id}`;

/** Whether the character's NPC is what the open box holds. */
export const isInBox = (state: BoxState, id: string) => state.open && state.objects.some((o) => o.key === npcKey(id));

/** Moves the view to a part of the body, and turns the lamp down for a close-up unless the player set it themselves. */
export async function lookInBox(view: BoxView, gender: CharacterGender): Promise<BoxAnswer<State>> {
  const looked = await callShadowBox<State>(Tool, "look", boxPlace(view, gender));
  if (!looked.ok) return looked;
  const now = looked.result.light?.brightness;
  // The lamp aims at the view's height only when it is moved, so it is always asked; no distance, which would pin it.
  return callShadowBox<State>(Tool, "light", now !== undefined && BoxLamps.includes(now) ? { brightness: boxLamp(view) } : {});
}

/**
 * The NPC shown in place of what was in the box, time running so they breathe and blink. Without `view`, one already
 * there keeps the player's view, so before and after can be compared; a new one is seen whole, from the front.
 */
export async function showNpcInBox(p: NpcPreview, view?: BoxView): Promise<BoxAnswer<State>> {
  const before = await callShadowBox<State>(Tool, "state");
  if (!before.ok) return before;
  const there = isInBox(before.result, p.id);
  const shown = await callShadowBox<State>(
    Tool,
    "show",
    [{ entity: p.entity, title: p.title, key: npcKey(p.id), size: { height: p.gender === "male" ? 1.9 : 1.8, width: 0.8 } }],
    { title: p.title, files: [p.archive], time: "running" },
  );
  if (!shown.ok || (there && !view)) return shown;
  return lookInBox(view ?? "whole", p.gender);
}
