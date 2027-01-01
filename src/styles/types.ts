import type { StyleSettings, Tile } from '../model';
export type DrawingContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export interface FrameMetrics {
  border: number;
  bottom: number;
  width: number;
  height: number;
}
export interface SceneContext {
  tiles: Tile[];
  width: number;
  height: number;
  edge: number;
  settings: StyleSettings;
}
export interface FrameContext {
  width: number;
  height: number;
  edge: number;
  index: number;
  settings: StyleSettings;
  metrics: FrameMetrics;
}
export interface StyleThumbnail {
  detail?: { path: string; color: string; dash?: string };
  background?: string;
  frame: string;
  image: string;
  border: number;
  bottom: number;
  tiles: Tile[];
}
export interface FrameShape {
  /** Centered path that scales with the frame in the picker, drag surface and canvas. */
  path: (width: number, height: number) => string;
}
/** Styles own composition and decoration. Shared rendering owns images, clipping, and exports. */
export interface CollageStyle {
  motion?: (
    phase: number,
    time: number,
    index: number,
  ) => {
    x?: number;
    y?: number;
    angle?: number;
    opacity?: number;
    scale?: number;
    width?: number;
    zoom?: number;
    pan?: number;
  };
  shape?: FrameShape;
  canRemix: boolean;
  name: string;
  note: string;
  decorationLabel: string | null;
  thumbnail: StyleThumbnail;
  layout: (count: number, settings: StyleSettings, aspects: number[]) => Tile[];
  frame: (width: number, height: number) => FrameMetrics;
  drawBackground?: (ctx: DrawingContext, scene: SceneContext) => void;
  drawFrame: (ctx: DrawingContext, frame: FrameContext) => void;
  drawDecorations?: (ctx: DrawingContext, frame: FrameContext) => void;
}
