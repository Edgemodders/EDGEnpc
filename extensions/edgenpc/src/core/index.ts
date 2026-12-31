// EDGEnpc's core (docs/design.md), no VS Code: shared by the extension and the MCP server.

export { dataDir, deskDir, readSettings, slug, writeSettings, type SharedSettings } from "./common/config";
export { callOf, startBridge, BridgeExe } from "./common/bridge";
export { assetById, isInside, libraryAssets, libraryConfigFile, libraryFolder, libraryFolders, libraryRoot, readAsset, safeFolder, setLibraryRoot, LibraryError, type LibraryAsset, type LibraryFolder } from "./common/library";
export { handlesOf, onDisk, projectFolders, readGameJson, toGame, GameFileError, type ProjectFolders } from "./common/project";
export { crop, decode, encodePng, PixelsError, type Pixels } from "./common/pixels";

export {
  choicesOf, describeCharacter, findCharacter, genderWord, isCharacterFolder, listCharacters, newCharacter, readCharacter, setChoices, setGender,
  CharacterError, CharacterGenders, CharacterSuffix, Doll,
  type CharacterAsset, type CharacterGender, type CharacterItem, type CharacterRecord, type DollBody, type NewCharacterRequest,
} from "./character";
export {
  activeOptions, chooseIn, controlStates, findControl, keptCreator, parseCreator, randomChoices, readCreator, readPreset, valueOf,
  CreatorError, CreatorFiles, CreatorGroups,
  type ControlState, type Creator, type CreatorChoice, type CreatorControl, type CreatorGroup, type CreatorKind, type CreatorOption, type CreatorPart,
} from "./creator";
export { changedControls, characterControls, chooseControls, randomize, startOver, usePreset, type DesignResult } from "./choose";
export { clothesOf, setClothes } from "./character";
export {
  findItem, findSlot, iconFile, itemIcon, itemMeshes, keptWardrobe, readWardrobe, slotItems, BaseSlots, WardrobeError,
  type IconRef, type Wardrobe, type WardrobeItem, type WardrobeSlot,
} from "./wardrobe";
export {
  archiveSizes, clothingModChanged, describeClothingMod, expandPath, forgetClothingMod, keepClothingMod, keptClothingMods, megabytes, pathHash, readClothingMod, readYaml, slotWords,
  ClothingModError, type ClothingMod, type ModColor, type ModPiece, type ModRefit,
} from "./clothingMod";
export { characterWardrobe, dress, dressIn, dressedWords, wornOf, type DressPick, type DressResult, type Worn } from "./dress";
export { addCharacterToProject, npcNames, npcParts, NpcBase, NpcError, NpcFaceGraph, type NpcAddRequest, type NpcAddResult, type NpcNames, type NpcPart } from "./npc";
export { designKey, packNpcPreview, previewDir, previewName, prunePreviews, PreviewMod, type NpcPreview } from "./boxPreview";
export { boxLamp, boxPlace, lampFor, LampPlace, BoxViews, boxViewWords, viewOfClothes, viewOfControl, type BoxPlace, type BoxView } from "./boxViews";
export { isInBox, lookInBox, npcKey, showNpcInBox } from "../shadowBox/npcBox";
export { addCharacterToLibrary, type CharacterLibraryResult } from "./characterLibrary";
export { projectCharacters, type ProjectCharacter } from "./projectCharacters";
export { bakeGlb, composeFaceRig, facePicks, faceRigs, rigModelSpace, FaceFeatures, type BakeResult, type FaceFeature, type FacePicks } from "./faceBake";
