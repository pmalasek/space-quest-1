import { GameId, RoomId } from './types';

export type AppRoute = 'hub' | GameId;

export interface EpisodeMeta {
  id: GameId;
  episodeNumber: string;
  shortTag: string;
  routePath: string;
  icon: string;
  title: string;
  subtitle: string;
  pageTitle: string;
  sierraTag: string;
  tagline: string;
  roadmap: string;
  roomCount: number;
  maxScore: number;
  startRoom: RoomId;
  savePrefix: string;
  parserPlaceholder: string;
}

export const EPISODES: Record<GameId, EpisodeMeta> = {
  sq1: {
    id: 'sq1',
    episodeNumber: 'EPIZODA I',
    shortTag: 'SQ1',
    routePath: '/sq1',
    icon: '🚀',
    title: 'SPACE QUEST I',
    subtitle: 'SÁRIENSKÁ HROZBA',
    pageTitle: 'Space Quest I: Sárienská hrozba — Epizoda I',
    sierraTag: 'EPIZODA I • SIERRA SCI0 EGA REMAKE',
    tagline: 'Kompletní 3-aktové dobrodružství vesmírného údržbáře Rogera Wilca.',
    roadmap: 'Arcada → Poušť Kerona & Ulence Flats → Bitevní loď Deltaur',
    roomCount: 27,
    maxScore: 242,
    startRoom: 'arcada_closet',
    savePrefix: 'sq1_vga_save_slot_',
    parserPlaceholder: 'Příkaz (např. rozhledni se, vezmi mop, otevri dvere, pouzij vodu na orat, napoveda)...',
  },
  sq2: {
    id: 'sq2',
    episodeNumber: 'EPIZODA II',
    shortTag: 'SQ2',
    routePath: '/sq2',
    icon: '🛸',
    title: 'SPACE QUEST II',
    subtitle: 'VOHAULOVA POMSTA',
    pageTitle: 'Space Quest II: Vohaulova pomsta — Epizoda II',
    sierraTag: 'EPIZODA II • SIERRA SCI0 EGA REMAKE',
    tagline: 'Sludge Vohaul se mstí! Únik z Orbitální stanice 4, smrtící džungle Labionu a Vohaulův asteroid.',
    roadmap: 'Orbitální stanice 4 → Džungle Labionu → Vohaulův asteroid',
    roomCount: 30,
    maxScore: 300,
    startRoom: 'sq2_station_dock',
    savePrefix: 'sq2_vga_save_slot_',
    parserPlaceholder: 'Příkaz (např. rozhledni se, vezmi mop, potri se, zapiskej, pouzij zvon na stenu, napoveda)...',
  },
  sq3: {
    id: 'sq3',
    episodeNumber: 'EPIZODA III',
    shortTag: 'SQ3',
    routePath: '/sq3',
    icon: '🦆',
    title: 'SPACE QUEST III',
    subtitle: 'PIRÁTI Z PESTULONU',
    pageTitle: 'Space Quest III: Piráti z Pestulonu — Epizoda III',
    sierraTag: 'EPIZODA III • SIERRA VGA HI-RES REMAKE',
    tagline: 'Únik z vesmírného smetiště na lodi Aluminum Mallard, Monolith Burger, Terminátor, sopečná Ortega a záchrana Dvou chlapíků z Andromedy ze spárů ScumSoftu!',
    roadmap: 'Smetištní loď → Monolith Burger, Phleebhut & Ortega → Měsíc Pestulon & ScumSoft',
    roomCount: 26,
    maxScore: 400,
    startRoom: 'sq3_freighter_pod',
    savePrefix: 'sq3_vga_save_slot_',
    parserPlaceholder: 'Příkaz (např. rozhledni se, vezmi drahokam, ovladej jerab, kup jidlo, hraj astro chicken, napoveda)...',
  },
};

export const EPISODE_LIST: EpisodeMeta[] = [EPISODES.sq1, EPISODES.sq2, EPISODES.sq3];

export function getRouteFromLocation(): AppRoute {
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const queryEp = (params.get('ep') ?? params.get('episode') ?? '').toLowerCase();
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();

  if (
    path.endsWith('/sq3') ||
    path.endsWith('/sq3/index.html') ||
    path.endsWith('/space-quest-3') ||
    path.endsWith('/space-quest-3/index.html') ||
    queryEp === 'sq3' ||
    queryEp === '3' ||
    hash === 'sq3'
  ) {
    return 'sq3';
  }
  if (
    path.endsWith('/sq2') ||
    path.endsWith('/sq2/index.html') ||
    path.endsWith('/space-quest-2') ||
    path.endsWith('/space-quest-2/index.html') ||
    queryEp === 'sq2' ||
    queryEp === '2' ||
    hash === 'sq2'
  ) {
    return 'sq2';
  }
  if (
    path.endsWith('/sq1') ||
    path.endsWith('/sq1/index.html') ||
    path.endsWith('/space-quest-1') ||
    path.endsWith('/space-quest-1/index.html') ||
    queryEp === 'sq1' ||
    queryEp === '1' ||
    hash === 'sq1'
  ) {
    return 'sq1';
  }
  return 'hub';
}

export function pushRoute(route: AppRoute): void {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const isSubpath = base.length > 0;
  // When embedded at e.g. /games/space-quest-1/, avoid rewriting URL if it already matches the route.
  if (isSubpath && getRouteFromLocation() === route) return;

  const targetPath =
    route === 'hub'
      ? isSubpath
        ? `${base}/`
        : '/'
      : isSubpath
        ? `${base}${EPISODES[route].routePath}/`
        : EPISODES[route].routePath;

  if (window.location.pathname === targetPath && !window.location.search) return;
  try {
    window.history.pushState({ route }, '', targetPath);
  } catch {
    // Fallback for file:// or restricted history environments
    window.location.hash = route === 'hub' ? '' : route;
  }
}
