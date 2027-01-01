import { animations } from './animations';
import type { CollageStyle } from './types';
import { scrapbook } from './scrapbook';
import { instant } from './instant';
import { grid } from './grid';
import { magazine } from './magazine';
import { filmstrip } from './filmstrip';
import { mosaic } from './mosaic';
import { arches, bubbles } from './curved';
import { stamps } from './stamps';
import { spotlight } from './spotlight';
import { masonry } from './masonry';
import { photoLine } from './photoLine';
import { honeycomb, diamonds } from './lattice';
import { hearts, petals } from './cutouts';
import { orbit } from './orbit';
import { slant, waves } from './bands';
import { bento } from './bento';
import { gallery } from './gallery';
import { journal } from './journal';
import { tickets, quilt } from './prints';
import { birthday, garden, midnight } from './themes/celebrations';
import { sakura, autumn, snowfall } from './themes/seasons';
import { seaside, airMail } from './themes/travel';
import { deco, neon } from './themes/lights';
import { comic, vinyl } from './themes/pop';
import { cover, folio, cinema, corner } from './highlights/editorial';
import { arcade, halo, bloom, dunes } from './highlights/shapes';
import { slice, keepsake, horizon, inset } from './highlights/layers';

/** Add a module here to expose it automatically in the picker and shared renderer. */
const originals = {
  scrapbook,
  polaroid: instant,
  grid,
  magazine,
  filmstrip,
  mosaic,
  arches,
  bubbles,
  stamps,
  spotlight,
  masonry,
  photoLine,
};
const additions = {
  honeycomb,
  hearts,
  orbit,
  bento,
  slant,
  waves,
  petals,
  diamonds,
  gallery,
  journal,
  tickets,
  quilt,
};
const themes = {
  birthday,
  garden,
  seaside,
  sakura,
  autumn,
  snowfall,
  midnight,
  deco,
  neon,
  airMail,
  comic,
  vinyl,
};
const highlights = {
  cover,
  folio,
  cinema,
  corner,
  arcade,
  halo,
  bloom,
  dunes,
  slice,
  keepsake,
  horizon,
  inset,
};
const collections = {
  Originals: originals,
  'New styles': additions,
  Themes: themes,
  Highlights: highlights,
  Animated: animations,
};
export const collectionNames = Object.keys(collections) as (keyof typeof collections)[];
export const styleRegistry = {
  ...originals,
  ...additions,
  ...themes,
  ...highlights,
  ...animations,
};
export type StyleId = keyof typeof styleRegistry;
export function collectionFor(id: StyleId) {
  return collectionNames.find((name) => id in collections[name])!;
}
export const collageStyles = (Object.keys(styleRegistry) as StyleId[]).map((id) => ({
  id,
  collection: collectionFor(id),
  ...styleRegistry[id],
}));
export function getStyle(id: StyleId): CollageStyle {
  return styleRegistry[id];
}
