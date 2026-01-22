import type { BgaAnimations as BgaAnimationsType } from "../bga-animations";
import type { BgaCards as BgaCardsType } from "../bga-cards";
import {
  BgaZoom as BgaZoomType,
  ZoomManager as ZoomManagerType,
} from "../bga-zoom";

export const BgaAnimations: typeof BgaAnimationsType =
  await globalThis.importEsmLib("bga-animations", "1.x");

export const BgaCards: typeof BgaCardsType = await globalThis.importEsmLib(
  "bga-cards",
  "1.x",
);

export const [BgaHelp, BgaZoom]: [any, typeof BgaZoomType] =
  await globalThis.importDojoLibs([
    g_gamethemeurl + "modules/js/bga-help.js",
    g_gamethemeurl + "modules/js/bga-zoom.js",
  ]);
