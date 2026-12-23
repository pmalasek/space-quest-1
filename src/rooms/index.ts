import { RoomDef, RoomId } from '../types';
import { ACT1_ROOMS } from './act1_arcada';
import { ACT2_ROOMS } from './act2_kerona';
import { ACT3_ROOMS } from './act3_deltaur';
import { SQ2_ACT1_ROOMS } from './sq2_act1_station';
import { SQ2_ACT2_ROOMS } from './sq2_act2_labion';
import { SQ2_ACT3_ROOMS } from './sq2_act3_vohaul';
import { SQ3_ACT1_ROOMS } from './sq3_act1_freighter';
import { SQ3_ACT2_ROOMS } from './sq3_act2_galaxy';
import { SQ3_ACT3_ROOMS } from './sq3_act3_pestulon';

export const ALL_ROOMS: RoomDef[] = [
  ...ACT1_ROOMS,
  ...ACT2_ROOMS,
  ...ACT3_ROOMS,
  ...SQ2_ACT1_ROOMS,
  ...SQ2_ACT2_ROOMS,
  ...SQ2_ACT3_ROOMS,
  ...SQ3_ACT1_ROOMS,
  ...SQ3_ACT2_ROOMS,
  ...SQ3_ACT3_ROOMS,
];

export const ROOM_MAP: Record<RoomId, RoomDef> = ALL_ROOMS.reduce((acc, r) => {
  acc[r.id] = r;
  return acc;
}, {} as Record<RoomId, RoomDef>);
