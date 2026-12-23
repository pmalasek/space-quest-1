export type Verb = 'smart' | 'walk' | 'look' | 'do' | 'talk' | 'smell' | 'taste' | 'item';

export type Direction = 'left' | 'right' | 'up' | 'down';

export type RogerOutfit = 'janitor' | 'spacesuit' | 'sarien';

export type ActNumber = 1 | 2 | 3;

export type RoomId =
  // Act I - Arcada (8 rooms)
  | 'arcada_closet'
  | 'arcada_corridor'
  | 'arcada_bridge'
  | 'arcada_lab'
  | 'arcada_lower_corridor'
  | 'arcada_archive'
  | 'arcada_airlock'
  | 'arcada_hangar'
  // Act II - Kerona & Ulence Flats (11 rooms)
  | 'kerona_crash'
  | 'kerona_dunes'
  | 'kerona_desert'
  | 'kerona_acid_passage'
  | 'kerona_cave'
  | 'kerona_orat'
  | 'kerona_skimmer'
  | 'ulence_street'
  | 'ulence_bar'
  | 'ulence_droids'
  | 'ulence_shop'
  // Act III - Deltaur & Xenon (8 rooms)
  | 'deltaur_hull'
  | 'deltaur_cargo'
  | 'deltaur_laundry'
  | 'deltaur_armory'
  | 'deltaur_upper_deck'
  | 'deltaur_generator'
  | 'deltaur_escape'
  | 'ending_xenon';

export type ItemId =
  | 'mop'
  | 'keycard'
  | 'cartridge'
  | 'spacesuit'
  | 'survival_kit'
  | 'canteen'
  | 'water_capsule'
  | 'knife'
  | 'glass'
  | 'magnet'
  | 'orat_tooth'
  | 'skimmer_key'
  | 'jetpack'
  | 'nav_droid'
  | 'sarien_uniform'
  | 'sarien_id'
  | 'pulseray'
  | 'grenade'
  | 'remote_control';

export interface ItemDef {
  id: ItemId;
  name: string;
  aliases: string[];
  description: string;
  smell: string;
  taste: string;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface DialogChoice {
  label: string;
  action: (ctx: GameAPI) => void;
}

export interface DialogRequest {
  speaker?: string;
  portrait?: 'roger' | 'narrator' | 'elder' | 'barman' | 'tiny' | 'sarien' | 'computer' | 'trader' | 'quartermaster';
  text: string;
  choices?: DialogChoice[];
  onClose?: () => void;
}

export interface DeathInfo {
  title: string;
  message: string;
  quips?: string;
}

export interface ContextAction {
  id: string;
  icon: string;
  label: string;
  walkFirst: boolean;
  run: (api: GameAPI) => void;
}

export interface Hotspot {
  id: string;
  name: string;
  aliases: string[];
  rect: Rect;
  walkTo?: Point;
  cursor?: 'exit' | 'default';
  doLabel?: string | ((state: GameState) => string);
  walkLabel?: string | ((state: GameState) => string);
  talkLabel?: string;
  visible?: (state: GameState) => boolean;
  onLook?: (api: GameAPI) => void;
  onDo?: (api: GameAPI) => void;
  onTalk?: (api: GameAPI) => void;
  onSmell?: (api: GameAPI) => void;
  onTaste?: (api: GameAPI) => void;
  onWalk?: (api: GameAPI) => void;
  onUseItem?: (api: GameAPI, item: ItemId) => boolean | void;
}

export interface WalkBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  scaleMin?: number;
  scaleMax?: number;
}

export interface RoomDef {
  id: RoomId;
  act: ActNumber;
  title: string;
  subtitle: string;
  music: MusicTrack;
  walkBounds: WalkBounds;
  defaultSpawn: Point;
  hideRoger?: boolean;
  isMinigame?: boolean;
  hotspots: Hotspot[];
  onEnter?: (api: GameAPI, fromRoom: RoomId | null) => void;
  onUpdate?: (api: GameAPI, dt: number, elapsed: number) => void;
  renderBg: (ctx: CanvasRenderingContext2D, state: GameState, time: number) => void;
  renderFg?: (ctx: CanvasRenderingContext2D, state: GameState, time: number) => void;
  hint: (state: GameState) => string;
}

export type MusicTrack =
  | 'title'
  | 'arcada'
  | 'kerona'
  | 'cantina'
  | 'skimmer'
  | 'deltaur'
  | 'escape'
  | 'victory'
  | 'none';

export type SfxName =
  | 'click'
  | 'pickup'
  | 'score'
  | 'door'
  | 'laser'
  | 'explosion'
  | 'acid'
  | 'slot_spin'
  | 'slot_win'
  | 'death'
  | 'talk'
  | 'beep'
  | 'jetpack'
  | 'alarm'
  | 'step';

export interface GameFlags {
  // Act 1 - Arcada
  arcadaAlarmActive: boolean;
  closetDoorOpen: boolean;
  crewmanSearched: boolean;
  bridgeChecked: boolean;
  scientistTalked: boolean;
  cartridgeRetrieved: boolean;
  lockerOpen: boolean;
  wearingSpacesuit: boolean;
  airlockDepressurized: boolean;
  podBayUnlocked: boolean;
  podLaunched: boolean;

  // Act 2 - Kerona & Ulence Flats
  podSearched: boolean;
  glassTaken: boolean;
  drankWater: boolean;
  boulderDropped: boolean;
  spiderDead: boolean;
  magnetTaken: boolean;
  laserDeflected: boolean;
  cartridgeDecoded: boolean;
  elderMet: boolean;
  oratDead: boolean;
  oratToothTaken: boolean;
  skimmerUnlocked: boolean;
  skimmerCompleted: boolean;
  skimmerSold: boolean;
  aleOrdered: boolean;
  slotRigged: boolean;
  slotWon: boolean;
  droidBought: boolean;
  shipBought: boolean;

  // Act 3 - Deltaur
  airlockOpen: boolean;
  trunkRidden: boolean;
  laundryDone: boolean;
  sarienIdTaken: boolean;
  armoryGearTaken: boolean;
  corridorGuardDead: boolean;
  upperGuardDead: boolean;
  remoteTaken: boolean;
  shieldDisabled: boolean;
  generatorArmed: boolean;
  finalGuardDead: boolean;
  gameWon: boolean;
}

export interface GameState {
  started: boolean;
  roomId: RoomId;
  previousRoomId: RoomId | null;
  roger: {
    x: number;
    y: number;
    targetX: number;
    targetY: number;
    dir: Direction;
    walking: boolean;
    walkFrame: number;
    outfit: RogerOutfit;
  };
  inventory: ItemId[];
  selectedVerb: Verb;
  selectedItem: ItemId | null;
  score: number;
  maxScore: number;
  awardedPoints: string[];
  buckazoids: number;
  deaths: number;
  playTimeSeconds: number;
  selfDestructCode: string;
  arcadaTimer: number | null;
  deltaurTimer: number | null;
  desertThirst: number; // 0..100 thirst meter on Kerona surface!
  roomTime: number;
  flags: GameFlags;
  hazard: {
    sarienX: number;
    sarienActive: boolean;
    spiderX: number;
    spiderY: number;
    acidDropY: number;
    acidDropY2: number;
    acidDropY3: number;
    grellTimer: number;
    skimmerX: number;
    skimmerProgress: number;
    skimmerHp: number;
    skimmerRocks: Array<{ x: number; y: number; r: number }>;
    hullOxygen: number;
  };
}

export interface TextPromptConfig {
  title: string;
  prompt: string;
  placeholder: string;
  onSubmit: (value: string) => void;
}

export interface GameAPI {
  state: GameState;
  say: (text: string, speaker?: string, portrait?: DialogRequest['portrait'], onClose?: () => void) => void;
  ask: (req: DialogRequest) => void;
  die: (title: string, message: string, quips?: string) => void;
  giveItem: (id: ItemId) => void;
  removeItem: (id: ItemId) => void;
  hasItem: (id: ItemId) => boolean;
  addScore: (awardId: string, points: number, toast?: string) => void;
  goToRoom: (roomId: RoomId, spawn?: Point) => void;
  playSfx: (sfx: SfxName) => void;
  openKeypad: (title: string, expectedCode: string, onSuccess: () => void, onFail: () => void) => void;
  openTextPrompt: (cfg: TextPromptConfig) => void;
  openSlotMachine: () => void;
  showToast: (text: string) => void;
  refreshUI: () => void;
  saveCheckpoint: () => void;
  triggerVictory: () => void;
}
