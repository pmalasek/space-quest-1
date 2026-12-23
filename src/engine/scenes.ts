import { RoomId } from '../types';
import { VIEW_H, VIEW_W } from './pixel';

// All 12 Space Quest III (1989 SCI0 EGA) pixel-art backgrounds in public/scenes/
const AVAILABLE_SCENES: ReadonlySet<RoomId> = new Set<RoomId>([
  'arcada_closet',
  'arcada_corridor',
  'arcada_bridge',
  'arcada_hangar',
  'kerona_crash',
  'kerona_orat',
  'ulence_street',
  'ulence_bar',
  'ulence_shop',
  'deltaur_hull',
  'deltaur_armory',
  'ending_xenon',
]);

const imageCache = new Map<RoomId, HTMLImageElement>();
const loadedSet = new Set<RoomId>();

export function preloadAllScenes(): void {
  for (const id of AVAILABLE_SCENES) {
    if (imageCache.has(id)) continue;
    const img = new Image();
    img.onload = () => loadedSet.add(id);
    img.src = `./scenes/${id}.jpg`;
    imageCache.set(id, img);
  }
}

export function drawSceneImage(ctx: CanvasRenderingContext2D, id: RoomId): boolean {
  if (!AVAILABLE_SCENES.has(id)) return false;
  let img = imageCache.get(id);
  if (!img) {
    img = new Image();
    img.onload = () => loadedSet.add(id);
    img.src = `./scenes/${id}.jpg`;
    imageCache.set(id, img);
  }
  if (!loadedSet.has(id) || img.naturalWidth === 0) {
    return false;
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'medium';
  ctx.drawImage(img, 0, 0, VIEW_W, VIEW_H);
  ctx.imageSmoothingEnabled = false;
  return true;
}
