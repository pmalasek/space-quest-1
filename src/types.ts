export type GameId = 'sq1' | 'sq2' | 'sq3';

export type Verb = 'smart' | 'walk' | 'look' | 'do' | 'talk' | 'smell' | 'taste' | 'item';

export type Direction = 'left' | 'right' | 'up' | 'down';

export type RogerOutfit = 'janitor' | 'spacesuit' | 'sarien' | 'thermoweave' | 'scumsoft';

export type ActNumber = 1 | 2 | 3;

export type RoomId =
  // === SPACE QUEST I ===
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
  | 'ending_xenon'
  // === SPACE QUEST II: VOHAUL'S REVENGE (30 rooms!) ===
  // Act I - Orbital Station 4 & Abduction (6 rooms)
  | 'sq2_station_dock'
  | 'sq2_station_corridor'
  | 'sq2_station_office'
  | 'sq2_station_locker'
  | 'sq2_station_airlock'
  | 'sq2_prison_shuttle'
  // Act II - Planet Labion & Asteroid Flight (13 rooms)
  | 'sq2_labion_crash'
  | 'sq2_labion_spores'
  | 'sq2_labion_hunter'
  | 'sq2_labion_swamp'
  | 'sq2_labion_underwater'
  | 'sq2_labion_jungle'
  | 'sq2_labion_root'
  | 'sq2_labion_cave'
  | 'sq2_labion_labyrinth'
  | 'sq2_labion_chasm'
  | 'sq2_labion_clearing'
  | 'sq2_labion_pad'
  | 'sq2_space_approach'
  // Act III - Vohaul's Asteroid & Ending (11 rooms)
  | 'sq2_asteroid_hangar'
  | 'sq2_asteroid_corridor'
  | 'sq2_asteroid_restroom'
  | 'sq2_asteroid_vents'
  | 'sq2_asteroid_clones'
  | 'sq2_asteroid_security'
  | 'sq2_asteroid_shaft'
  | 'sq2_vohaul_chamber'
  | 'sq2_vohaul_jar'
  | 'sq2_asteroid_escape'
  | 'sq2_ending_cryo'
  // === SPACE QUEST III: THE PIRATES OF PESTULON (26 rooms!) ===
  // Act I - Garbage Freighter & Aluminum Mallard (8 rooms)
  | 'sq3_freighter_pod'
  | 'sq3_freighter_scrap'
  | 'sq3_freighter_conveyor'
  | 'sq3_freighter_tunnel'
  | 'sq3_freighter_grabber'
  | 'sq3_freighter_reactor'
  | 'sq3_mallard_hangar'
  | 'sq3_mallard_cockpit'
  // Act II - Monolith Burger, Phleebhut & Ortega (10 rooms)
  | 'sq3_monolith_exterior'
  | 'sq3_monolith_interior'
  | 'sq3_phleebhut_landing'
  | 'sq3_phleebhut_desert'
  | 'sq3_phleebhut_wow'
  | 'sq3_phleebhut_mog'
  | 'sq3_ortega_landing'
  | 'sq3_ortega_lava'
  | 'sq3_ortega_telescope'
  | 'sq3_ortega_generator'
  // Act III - Pestulon, ScumSoft & Finale (8 rooms)
  | 'sq3_pestulon_landing'
  | 'sq3_scumsoft_lobby'
  | 'sq3_scumsoft_corridor'
  | 'sq3_scumsoft_office'
  | 'sq3_scumsoft_vault'
  | 'sq3_scumsoft_arena'
  | 'sq3_space_battle'
  | 'sq3_ending_earth';

export type ItemId =
  // Space Quest I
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
  | 'remote_control'
  // Space Quest II (18 items!)
  | 'sq2_mop'
  | 'sq2_paperclip'
  | 'sq2_order_form'
  | 'sq2_whistle'
  | 'sq2_jockstrap'
  | 'sq2_rubiks_cube'
  | 'sq2_rope'
  | 'sq2_berries'
  | 'sq2_resin'
  | 'sq2_flint'
  | 'sq2_machete'
  | 'sq2_reed'
  | 'sq2_glow_gem'
  | 'sq2_vohaul_card'
  | 'sq2_fuse'
  | 'sq2_plunger'
  | 'sq2_oxygen_mask'
  | 'sq2_manual'
  // Space Quest III (18 items!)
  | 'sq3_glowing_gem'
  | 'sq3_metal_wire'
  | 'sq3_reactor'
  | 'sq3_motivator'
  | 'sq3_monolith_meal'
  | 'sq3_decoder_ring'
  | 'sq3_chicken_hat'
  | 'sq3_orat_stick'
  | 'sq3_thermoweave'
  | 'sq3_invis_belt'
  | 'sq3_thermal_detonator'
  | 'sq3_ladder'
  | 'sq3_scumsoft_coverall'
  | 'sq3_keycard'
  | 'sq3_elmo_photo'
  | 'sq3_vaporizer'
  | 'sq3_pole'
  | 'sq3_copy_pass';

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
  portrait?:
    | 'roger'
    | 'narrator'
    | 'elder'
    | 'barman'
    | 'tiny'
    | 'sarien'
    | 'computer'
    | 'trader'
    | 'quartermaster'
    | 'vohaul'
    | 'boss'
    | 'droid'
    | 'salesman'
    | 'siren'
    | 'terminator'
    | 'fester'
    | 'elmo'
    | 'andromeda'
    | 'cashier'
    | 'rat';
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
  obstacles?: Rect[];
}

export interface RoomDef {
  id: RoomId;
  game?: GameId;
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
  onPointerMove?: (api: GameAPI, x: number, y: number) => void;
  onPointerDown?: (api: GameAPI, x: number, y: number, button: number) => boolean | void;
  onPointerUp?: (api: GameAPI) => void;
  onKeyDown?: (api: GameAPI, key: string) => boolean | void;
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
  | 'station'
  | 'labion'
  | 'vohaul'
  | 'freighter'
  | 'monolith'
  | 'phleebhut'
  | 'ortega'
  | 'pestulon'
  | 'arena'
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

  // === SPACE QUEST II FLAGS ===
  // Act 1 - Station 4 & Abduction
  sq2DockCleaned: boolean;
  sq2LockerPinKnown: boolean;
  sq2PaperclipTaken: boolean;
  sq2LockerOpen: boolean;
  sq2LockerLooted: boolean;
  sq2WhistleMailed: boolean;
  sq2Abducted: boolean;
  sq2PanelPried: boolean;
  sq2ShuttleCrashed: boolean;
  // Act 2 - Planet Labion & Space Flight
  sq2RopeTaken: boolean;
  sq2BerriesTaken: boolean;
  sq2BerriesRubbed: boolean;
  sq2ResinTaken: boolean;
  sq2FlintTaken: boolean;
  sq2HunterTrapped: boolean;
  sq2HunterEscaped: boolean;
  sq2MacheteTaken: boolean;
  sq2ReedTaken: boolean;
  sq2GemTaken: boolean;
  sq2PlantWilted: boolean;
  sq2RootChopped: boolean;
  sq2CaveLit: boolean;
  sq2CardTaken: boolean;
  sq2FuseTaken: boolean;
  sq2ChasmCrossed: boolean;
  sq2BeastDistracted: boolean;
  sq2DroidDistracted: boolean;
  sq2ShuttleLaunched: boolean;
  sq2FlightCompleted: boolean;
  // Act 3 - Vohaul's Asteroid
  sq2MaskTaken: boolean;
  sq2MaskWorn: boolean;
  sq2PlungerTaken: boolean;
  sq2LaserPinKnown: boolean;
  sq2SteamSealed: boolean;
  sq2ClonesSabotaged: boolean;
  sq2ManualTaken: boolean;
  sq2FuseInstalled: boolean;
  sq2LasersDisabled: boolean;
  sq2ShaftCleared: boolean;
  sq2VohaulShrunk: boolean;
  sq2JarEscaped: boolean;
  sq2VohaulDead: boolean;
  sq2Enlarged: boolean;
  sq2Escaped: boolean;

  // === SPACE QUEST III FLAGS ===
  // Act 1 - Garbage Freighter & Aluminum Mallard
  sq3PodExited: boolean;
  sq3GemTaken: boolean;
  sq3WireTaken: boolean;
  sq3ConveyorStopped: boolean;
  sq3RatDistracted: boolean;
  sq3MotivatorGrabbed: boolean;
  sq3ReactorTaken: boolean;
  sq3ReactorInstalled: boolean;
  sq3MotivatorInstalled: boolean;
  sq3HangarDoorsBlasted: boolean;
  sq3EscapedFreighter: boolean;
  // Act 2 - Monolith Burger, Phleebhut & Ortega
  sq3MealBought: boolean;
  sq3DecoderFound: boolean;
  sq3AstroChickenWon: boolean;
  sq3MessageDecoded: boolean;
  sq3GemSold: boolean;
  sq3ThermoBought: boolean;
  sq3ThermoWorn: boolean;
  sq3HatBought: boolean;
  sq3OratStickBought: boolean;
  sq3TerminatorMet: boolean;
  sq3TerminatorDefeated: boolean;
  sq3BeltTaken: boolean;
  sq3BeltActive: boolean;
  sq3TelescopeUsed: boolean;
  sq3DetonatorTaken: boolean;
  sq3LadderTaken: boolean;
  sq3GeneratorDestroyed: boolean;
  // Act 3 - Pestulon, ScumSoft & Finale
  sq3GatePassed: boolean;
  sq3CoverallWorn: boolean;
  sq3VaporizerTaken: boolean;
  sq3ElmoPhotoTaken: boolean;
  sq3CopyPassMade: boolean;
  sq3VaultUnlocked: boolean;
  sq3GuysRescued: boolean;
  sq3ArenaWon: boolean;
  sq3SpaceBattleWon: boolean;
  sq3GameWon: boolean;
}

export interface GameState {
  gameId: GameId;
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
  vohaulTimer: number | null;
  ortegaTimer: number | null;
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
    vohaulBotX: number;
    vohaulBotActive: boolean;
    shaftVacuumTimer: number;
    shaftVacuumActive: boolean;
    // SQ3 dynamic states
    sq3GrabberX: number;
    sq3GrabberClawDown: boolean;
    sq3TerminatorX: number;
    sq3TerminatorActive: boolean;
    sq3PlayerMechHp: number;
    sq3ElmoMechHp: number;
    sq3MechCooldown: number;
    sq3FightersLeft: number;
    sq3ShipShields: number;
    sq3FighterX: number;
    sq3FighterY: number;
    sq3AstroScore: number;
    sq3CurrentPlanet: 'space' | 'monolith' | 'phleebhut' | 'ortega' | 'pestulon';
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
  openAstroChicken: (onWin: () => void) => void;
  isKeyDown: (key: string) => boolean;
  showToast: (text: string) => void;
  refreshUI: () => void;
  saveCheckpoint: () => void;
  triggerVictory: () => void;
}
