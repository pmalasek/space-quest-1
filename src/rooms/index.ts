import { RoomDef, RoomId } from '../types';
import { ACT1_ROOMS } from './act1_arcada';
import { ACT2_ROOMS } from './act2_kerona';
import { ACT3_ROOMS } from './act3_deltaur';

export const ALL_ROOMS: RoomDef[] = [...ACT1_ROOMS, ...ACT2_ROOMS, ...ACT3_ROOMS];

export const ROOM_MAP: Record<RoomId, RoomDef> = ALL_ROOMS.reduce((acc, r) => {
  acc[r.id] = r;
  return acc;
}, {} as Record<RoomId, RoomDef>);
