import type { StyleId } from './styles/registry';
export type Layout = StyleId;
export interface StyleSettings {
  ratio: number;
  background: string;
  spacing: number;
  decorations: boolean;
  seed: number;
}
export interface Settings extends StyleSettings {
  layout: Layout;
}
export interface Photo {
  id: string;
  name: string;
  url: string;
  poster?: string;
  width: number;
  height: number;
}
export interface Crop {
  zoom?: number;
  x: number;
  y: number;
  fit: boolean;
}
export interface Editor {
  ids: string[];
  highlightId?: string;
  settings: Settings;
  crops: Record<string, Crop>;
}
export interface Tile {
  x: number;
  y: number;
  w: number;
  h: number;
  angle: number;
}
