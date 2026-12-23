import { RoomId } from '../types';
import { VIEW_H, VIEW_W } from './pixel';

// Pre-rendered SCI0 EGA pixel-art backgrounds in public/scenes/ (SQ1 + all 19 SQ2 scenes!)
const AVAILABLE_SCENES: ReadonlySet<RoomId> = new Set<RoomId>([
  // Space Quest I (Epizoda I)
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
  // Space Quest II (Epizoda II) — all 30 scenes unified in SCI0 EGA pixel-art!
  'sq2_station_dock',
  'sq2_station_corridor',
  'sq2_station_office',
  'sq2_station_locker',
  'sq2_station_airlock',
  'sq2_prison_shuttle',
  'sq2_labion_crash',
  'sq2_labion_spores',
  'sq2_labion_hunter',
  'sq2_labion_swamp',
  'sq2_labion_underwater',
  'sq2_labion_jungle',
  'sq2_labion_root',
  'sq2_labion_cave',
  'sq2_labion_labyrinth',
  'sq2_labion_chasm',
  'sq2_labion_clearing',
  'sq2_labion_pad',
  'sq2_asteroid_hangar',
  'sq2_asteroid_corridor',
  'sq2_asteroid_restroom',
  'sq2_asteroid_vents',
  'sq2_asteroid_clones',
  'sq2_asteroid_security',
  'sq2_asteroid_shaft',
  'sq2_vohaul_chamber',
  'sq2_vohaul_jar',
  'sq2_asteroid_escape',
  'sq2_ending_cryo',
]);

const imageCache = new Map<RoomId, HTMLImageElement>();
const loadedSet = new Set<RoomId>();

function sceneUrl(id: RoomId): string {
  return `/scenes/${id}.jpg`;
}

export function preloadAllScenes(): void {
  for (const id of AVAILABLE_SCENES) {
    if (imageCache.has(id)) continue;
    const img = new Image();
    img.onload = () => loadedSet.add(id);
    img.src = sceneUrl(id);
    imageCache.set(id, img);
  }
}

export function drawSceneImage(ctx: CanvasRenderingContext2D, id: RoomId): boolean {
  if (!AVAILABLE_SCENES.has(id)) return false;
  let img = imageCache.get(id);
  if (!img) {
    img = new Image();
    img.onload = () => loadedSet.add(id);
    img.src = sceneUrl(id);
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
