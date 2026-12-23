import { ITEMS } from '../data/items';
import { EPISODES } from '../episodes';
import { ROOM_MAP } from '../rooms';
import {
  ContextAction,
  DeathInfo,
  DialogRequest,
  GameAPI,
  GameFlags,
  GameId,
  GameState,
  Hotspot,
  ItemId,
  Point,
  RoomDef,
  RoomId,
  SfxName,
  TextPromptConfig,
} from '../types';
import { audio } from './audio';
import { executeParserCommand } from './parser';
import { RENDER_SCALE, VIEW_H, VIEW_W, drawRoger, rect, strokeRect } from './pixel';
import { preloadAllScenes } from './scenes';

function getSavePrefix(gameId: GameId): string {
  return EPISODES[gameId].savePrefix;
}

export interface SaveSlotSummary {
  slot: number;
  exists: boolean;
  gameId?: GameId;
  title?: string;
  score?: number;
  maxScore?: number;
  savedAt?: string;
}

export interface HoverInfo {
  title: string;
  subtitle?: string;
  isHotspot: boolean;
  isExit: boolean;
}

export interface ContextMenuRequest {
  title: string;
  actions: ContextAction[];
  clientX: number;
  clientY: number;
  hotspot: Hotspot;
}

export interface UIHooks {
  onStateChange: (state: GameState, room: RoomDef) => void;
  onDialog: (req: DialogRequest | null) => void;
  onDeath: (info: DeathInfo | null) => void;
  onKeypad: (cfg: { title: string; expectedCode: string; onSuccess: () => void; onFail: () => void } | null) => void;
  onTextPrompt: (cfg: TextPromptConfig | null) => void;
  onSlotMachine: () => void;
  onAstroChicken: (onWin: () => void) => void;
  onContextMenu: (req: ContextMenuRequest | null) => void;
  onToast: (text: string) => void;
  onHoverChange: (info: HoverInfo | null) => void;
  onVictory: () => void;
  openInventory: () => void;
  openSaveLoad: () => void;
  openHint: () => void;
}

export function createInitialFlags(): GameFlags {
  return {
    arcadaAlarmActive: false,
    closetDoorOpen: false,
    crewmanSearched: false,
    bridgeChecked: false,
    scientistTalked: false,
    cartridgeRetrieved: false,
    lockerOpen: false,
    wearingSpacesuit: false,
    airlockDepressurized: false,
    podBayUnlocked: false,
    podLaunched: false,

    podSearched: false,
    glassTaken: false,
    drankWater: false,
    boulderDropped: false,
    spiderDead: false,
    magnetTaken: false,
    laserDeflected: false,
    cartridgeDecoded: false,
    elderMet: false,
    oratDead: false,
    oratToothTaken: false,
    skimmerUnlocked: false,
    skimmerCompleted: false,
    skimmerSold: false,
    aleOrdered: false,
    slotRigged: false,
    slotWon: false,
    droidBought: false,
    shipBought: false,

    airlockOpen: false,
    trunkRidden: false,
    laundryDone: false,
    sarienIdTaken: false,
    armoryGearTaken: false,
    corridorGuardDead: false,
    upperGuardDead: false,
    remoteTaken: false,
    shieldDisabled: false,
    generatorArmed: false,
    finalGuardDead: false,
    gameWon: false,

    // Space Quest II
    sq2DockCleaned: false,
    sq2LockerPinKnown: false,
    sq2PaperclipTaken: false,
    sq2LockerOpen: false,
    sq2LockerLooted: false,
    sq2WhistleMailed: false,
    sq2Abducted: false,
    sq2PanelPried: false,
    sq2ShuttleCrashed: false,
    sq2RopeTaken: false,
    sq2BerriesTaken: false,
    sq2BerriesRubbed: false,
    sq2ResinTaken: false,
    sq2FlintTaken: false,
    sq2HunterTrapped: false,
    sq2HunterEscaped: false,
    sq2MacheteTaken: false,
    sq2ReedTaken: false,
    sq2GemTaken: false,
    sq2PlantWilted: false,
    sq2RootChopped: false,
    sq2CaveLit: false,
    sq2CardTaken: false,
    sq2FuseTaken: false,
    sq2ChasmCrossed: false,
    sq2BeastDistracted: false,
    sq2DroidDistracted: false,
    sq2ShuttleLaunched: false,
    sq2FlightCompleted: false,
    sq2MaskTaken: false,
    sq2MaskWorn: false,
    sq2PlungerTaken: false,
    sq2LaserPinKnown: false,
    sq2SteamSealed: false,
    sq2ClonesSabotaged: false,
    sq2ManualTaken: false,
    sq2FuseInstalled: false,
    sq2LasersDisabled: false,
    sq2ShaftCleared: false,
    sq2VohaulShrunk: false,
    sq2JarEscaped: false,
    sq2VohaulDead: false,
    sq2Enlarged: false,
    sq2Escaped: false,

    // Space Quest III
    sq3PodExited: false,
    sq3GemTaken: false,
    sq3WireTaken: false,
    sq3ConveyorStopped: false,
    sq3RatDistracted: false,
    sq3MotivatorGrabbed: false,
    sq3ReactorTaken: false,
    sq3ReactorInstalled: false,
    sq3MotivatorInstalled: false,
    sq3HangarDoorsBlasted: false,
    sq3EscapedFreighter: false,
    sq3MealBought: false,
    sq3DecoderFound: false,
    sq3AstroChickenWon: false,
    sq3MessageDecoded: false,
    sq3GemSold: false,
    sq3ThermoBought: false,
    sq3ThermoWorn: false,
    sq3HatBought: false,
    sq3OratStickBought: false,
    sq3TerminatorMet: false,
    sq3TerminatorDefeated: false,
    sq3BeltTaken: false,
    sq3BeltActive: false,
    sq3TelescopeUsed: false,
    sq3DetonatorTaken: false,
    sq3LadderTaken: false,
    sq3GeneratorDestroyed: false,
    sq3GatePassed: false,
    sq3CoverallWorn: false,
    sq3VaporizerTaken: false,
    sq3ElmoPhotoTaken: false,
    sq3CopyPassMade: false,
    sq3VaultUnlocked: false,
    sq3GuysRescued: false,
    sq3ArenaWon: false,
    sq3SpaceBattleWon: false,
    sq3GameWon: false,
  };
}

export function createInitialState(gameId: GameId = 'sq1'): GameState {
  const startRoom: RoomId = EPISODES[gameId].startRoom;
  const spawnX = gameId === 'sq3' ? 118 : gameId === 'sq2' ? 152 : 158;
  const spawnY = gameId === 'sq3' ? 156 : gameId === 'sq2' ? 156 : 158;
  return {
    gameId,
    started: false,
    roomId: startRoom,
    previousRoomId: null,
    roger: {
      x: spawnX,
      y: spawnY,
      targetX: spawnX,
      targetY: spawnY,
      dir: 'down',
      walking: false,
      walkFrame: 0,
      outfit: 'janitor',
    },
    inventory: [],
    selectedVerb: 'smart',
    selectedItem: null,
    score: 0,
    maxScore: EPISODES[gameId].maxScore,
    awardedPoints: [],
    buckazoids: 0,
    deaths: 0,
    playTimeSeconds: 0,
    selfDestructCode: '6858',
    arcadaTimer: null,
    deltaurTimer: null,
    vohaulTimer: null,
    ortegaTimer: null,
    desertThirst: 0,
    roomTime: 0,
    flags: createInitialFlags(),
    hazard: {
      sarienX: 330,
      sarienActive: false,
      spiderX: 276,
      spiderY: 144,
      acidDropY: 48,
      acidDropY2: 96,
      acidDropY3: 136,
      grellTimer: 0,
      skimmerX: 160,
      skimmerProgress: 0,
      skimmerHp: 3,
      skimmerRocks: [],
      hullOxygen: 100,
      vohaulBotX: 334,
      vohaulBotActive: false,
      shaftVacuumTimer: 0,
      shaftVacuumActive: false,
      sq3GrabberX: 96,
      sq3GrabberClawDown: false,
      sq3TerminatorX: 270,
      sq3TerminatorActive: false,
      sq3PlayerMechHp: 100,
      sq3ElmoMechHp: 100,
      sq3MechCooldown: 0,
      sq3FightersLeft: 4,
      sq3ShipShields: 100,
      sq3FighterX: 160,
      sq3FighterY: 74,
      sq3AstroScore: 0,
      sq3CurrentPlanet: 'space',
    },
  };
}

export class SpaceQuestEngine {
  public state: GameState = createInitialState();
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private hooks: UIHooks;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private totalTime = 0;
  private paused = false;
  private keysPressed = new Set<string>();
  private pendingAction: { x: number; y: number; run: () => void } | null = null;
  private checkpointJson: string | null = null;
  private stepSoundCooldown = 0;
  private edgeExitCooldown = 0;
  private mouseDownX: number | null = null;

  private clickMarker: { x: number; y: number; ttl: number } | null = null;
  private hoveredHotspotId: string | null = null;
  public showHotspotsPinned = false;
  public showHotspotsHold = false;
  public isDraggingItem = false;

  public api: GameAPI;

  constructor(canvas: HTMLCanvasElement, hooks: UIHooks) {
    this.canvas = canvas;
    this.canvas.width = VIEW_W * RENDER_SCALE;
    this.canvas.height = VIEW_H * RENDER_SCALE;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D canvas context');
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
    this.hooks = hooks;

    preloadAllScenes();

    this.api = {
      state: this.state,
      say: (text, speaker, portrait, onClose) => {
        this.paused = true;
        this.hooks.onContextMenu(null);
        this.playSfx('talk');
        this.hooks.onDialog({ text, speaker, portrait, onClose });
      },
      ask: (req) => {
        this.paused = true;
        this.hooks.onContextMenu(null);
        this.playSfx('talk');
        this.hooks.onDialog(req);
      },
      die: (title, message, quips) => {
        this.paused = true;
        this.pendingAction = null;
        this.hooks.onContextMenu(null);
        this.state.deaths += 1;
        this.playSfx('death');
        this.hooks.onDeath({ title, message, quips });
        this.notifyUI();
      },
      giveItem: (id) => {
        if (!this.state.inventory.includes(id)) {
          this.state.inventory.push(id);
          this.playSfx('pickup');
          this.notifyUI();
        }
      },
      removeItem: (id) => {
        this.state.inventory = this.state.inventory.filter((x) => x !== id);
        if (this.state.selectedItem === id) {
          this.state.selectedItem = null;
          this.state.selectedVerb = 'smart';
        }
        this.notifyUI();
      },
      hasItem: (id) => this.state.inventory.includes(id),
      addScore: (awardId, points, toast) => {
        if (this.state.awardedPoints.includes(awardId)) return;
        this.state.awardedPoints.push(awardId);
        this.state.score = Math.min(this.state.maxScore, this.state.score + points);
        this.playSfx('score');
        if (toast) this.hooks.onToast(`⭐ ${toast}`);
        this.notifyUI();
      },
      goToRoom: (roomId, spawn) => this.enterRoom(roomId, spawn),
      playSfx: (sfx) => this.playSfx(sfx),
      openKeypad: (title, expectedCode, onSuccess, onFail) => {
        this.paused = true;
        this.hooks.onContextMenu(null);
        this.hooks.onKeypad({ title, expectedCode, onSuccess, onFail });
      },
      openTextPrompt: (cfg) => {
        this.paused = true;
        this.hooks.onContextMenu(null);
        this.hooks.onTextPrompt(cfg);
      },
      openSlotMachine: () => {
        this.paused = true;
        this.hooks.onContextMenu(null);
        this.hooks.onSlotMachine();
      },
      openAstroChicken: (onWin) => {
        this.paused = true;
        this.hooks.onContextMenu(null);
        this.hooks.onAstroChicken(onWin);
      },
      isKeyDown: (key) => this.keysPressed.has(key.toLowerCase()),
      showToast: (text) => this.hooks.onToast(text),
      refreshUI: () => this.notifyUI(),
      saveCheckpoint: () => this.saveCheckpoint(),
      triggerVictory: () => {
        this.paused = true;
        this.hooks.onContextMenu(null);
        this.hooks.onVictory();
      },
    };
  }

  public get currentRoom(): RoomDef {
    return ROOM_MAP[this.state.roomId];
  }

  public startLoop(): void {
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - this.lastTimestamp) / 1000);
      this.lastTimestamp = now;
      this.totalTime += dt;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public setActiveEpisode(gameId: GameId): void {
    this.state = createInitialState(gameId);
    this.state.started = false;
    this.api.state = this.state;
    this.paused = true;
    this.pendingAction = null;
    this.checkpointJson = null;
    this.hooks.onDeath(null);
    this.hooks.onDialog(null);
    this.hooks.onKeypad(null);
    this.hooks.onContextMenu(null);
    audio.playMusic('none');
    this.notifyUI();
  }

  public startNewGame(gameId: GameId = this.state.gameId): void {
    audio.unlock();
    this.state = createInitialState(gameId);
    this.state.started = true;
    this.api.state = this.state;
    this.paused = false;
    this.pendingAction = null;
    this.hooks.onDeath(null);
    this.hooks.onDialog(null);
    this.hooks.onKeypad(null);
    this.hooks.onContextMenu(null);
    const startRoom: RoomId = EPISODES[gameId].startRoom;
    this.enterRoom(startRoom, ROOM_MAP[startRoom].defaultSpawn, true);
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public selectItem(item: ItemId | null): void {
    if (item && this.state.selectedItem === item) {
      this.state.selectedItem = null;
      this.state.selectedVerb = 'smart';
    } else if (item) {
      this.state.selectedItem = item;
      this.state.selectedVerb = 'item';
    } else {
      this.state.selectedItem = null;
      this.state.selectedVerb = 'smart';
    }
    this.hooks.onContextMenu(null);
    this.playSfx('click');
    this.notifyUI();
  }

  public toggleHotspotsPinned(): boolean {
    this.showHotspotsPinned = !this.showHotspotsPinned;
    this.playSfx('click');
    return this.showHotspotsPinned;
  }

  public playSfx(sfx: SfxName): void {
    audio.playSfx(sfx);
  }

  public saveCheckpoint(): void {
    this.checkpointJson = JSON.stringify(this.state);
  }

  public restoreCheckpoint(): boolean {
    if (!this.checkpointJson) return false;
    try {
      const deaths = this.state.deaths;
      const restored = JSON.parse(this.checkpointJson) as GameState;
      restored.deaths = deaths;
      restored.roger.walking = false;
      restored.roger.targetX = restored.roger.x;
      restored.roger.targetY = restored.roger.y;
      restored.roomTime = 0;
      restored.hazard.sarienActive = false;
      restored.hazard.sarienX = 335;
      restored.hazard.vohaulBotActive = false;
      restored.hazard.vohaulBotX = 334;
      restored.hazard.spiderX = 292;
      restored.hazard.spiderY = 126;
      restored.hazard.acidDropY = 48;
      if (restored.roomId === 'kerona_skimmer' || restored.roomId === 'sq2_space_approach') {
        restored.hazard.skimmerX = 160;
        restored.hazard.skimmerProgress = 0;
        restored.hazard.skimmerHp = 3;
        restored.hazard.skimmerRocks = [
          { x: 90, y: -20, r: 12 },
          { x: 220, y: -90, r: 14 },
          { x: 150, y: -155, r: 11 },
        ];
      }
      this.state = restored;
      this.api.state = this.state;
      this.paused = false;
      this.pendingAction = null;
      this.hooks.onDeath(null);
      this.hooks.onDialog(null);
      this.hooks.onContextMenu(null);
      audio.playMusic(this.currentRoom.music);
      this.notifyUI();
      return true;
    } catch {
      return false;
    }
  }

  public saveToSlot(slot: number): void {
    const gameId = this.state.gameId;
    const prefix = getSavePrefix(gameId);
    const payload = {
      state: this.state,
      gameId,
      title: this.currentRoom.title,
      score: this.state.score,
      maxScore: this.state.maxScore,
      savedAt: new Date().toLocaleString('cs-CZ'),
    };
    localStorage.setItem(`${prefix}${slot}`, JSON.stringify(payload));
    this.playSfx('beep');
    this.hooks.onToast(`💾 ${EPISODES[gameId].episodeNumber}: uloženo do pozice #${slot}`);
  }

  public loadFromSlot(slot: number, gameId: GameId = this.state.gameId): boolean {
    const prefix = getSavePrefix(gameId);
    const raw = localStorage.getItem(`${prefix}${slot}`);
    if (!raw) return false;
    try {
      const parsed = JSON.parse(raw) as { state: Partial<GameState> };
      const base = createInitialState(gameId);
      this.state = {
        ...base,
        ...parsed.state,
        gameId,
        flags: { ...base.flags, ...(parsed.state.flags ?? {}) },
        hazard: { ...base.hazard, ...(parsed.state.hazard ?? {}) },
      };
      this.state.selectedVerb = 'smart';
      this.state.selectedItem = null;
      this.state.started = true;
      this.api.state = this.state;
      this.paused = false;
      this.pendingAction = null;
      this.hooks.onDeath(null);
      this.hooks.onDialog(null);
      this.hooks.onKeypad(null);
      this.hooks.onContextMenu(null);
      audio.unlock();
      const track =
        (this.currentRoom.id === 'deltaur_generator' && this.state.flags.generatorArmed) ||
        (this.state.gameId === 'sq2' && this.state.flags.sq2VohaulDead && this.currentRoom.id !== 'sq2_ending_cryo')
          ? 'escape'
          : this.currentRoom.music;
      audio.playMusic(track);
      this.saveCheckpoint();
      this.notifyUI();
      this.hooks.onToast(`📂 ${EPISODES[gameId].episodeNumber}: pozice #${slot} načtena!`);
      return true;
    } catch {
      return false;
    }
  }

  public listSaveSlots(gameId: GameId = this.state.gameId): SaveSlotSummary[] {
    const prefix = getSavePrefix(gameId);
    const defaultMax = EPISODES[gameId].maxScore;
    const slots: SaveSlotSummary[] = [];
    for (let i = 1; i <= 4; i++) {
      const raw = localStorage.getItem(`${prefix}${i}`);
      if (!raw) {
        slots.push({ slot: i, exists: false, gameId });
      } else {
        try {
          const parsed = JSON.parse(raw);
          slots.push({
            slot: i,
            exists: true,
            gameId,
            title: parsed.title,
            score: parsed.score,
            maxScore: parsed.maxScore ?? defaultMax,
            savedAt: parsed.savedAt,
          });
        } catch {
          slots.push({ slot: i, exists: false, gameId });
        }
      }
    }
    return slots;
  }

  public hasAnySave(gameId: GameId = this.state.gameId): boolean {
    return this.listSaveSlots(gameId).some((s) => s.exists);
  }

  public enterRoom(roomId: RoomId, spawn?: Point, isInitial = false): void {
    const prev = isInitial ? null : this.state.roomId;
    this.state.previousRoomId = prev;
    this.state.roomId = roomId;
    this.state.roomTime = 0;
    this.pendingAction = null;
    this.hoveredHotspotId = null;
    this.clickMarker = null;
    this.edgeExitCooldown = 0.45;
    this.hooks.onContextMenu(null);

    const room = ROOM_MAP[roomId];
    const pt = spawn ?? room.defaultSpawn;
    this.state.roger.x = pt.x;
    this.state.roger.y = pt.y;
    this.state.roger.targetX = pt.x;
    this.state.roger.targetY = pt.y;
    this.state.roger.walking = false;

    const track =
      (room.id === 'deltaur_generator' && this.state.flags.generatorArmed) ||
      (this.state.gameId === 'sq2' && this.state.flags.sq2VohaulDead && room.id !== 'sq2_ending_cryo')
        ? 'escape'
        : room.music;
    audio.playMusic(track);

    this.saveCheckpoint();
    if (room.onEnter) {
      room.onEnter(this.api, prev);
    }
    this.notifyUI();
  }

  public handleKeyDown(key: string): void {
    const k = key.toLowerCase();
    this.keysPressed.add(k);
    if (this.state.started && !this.paused && this.currentRoom.onKeyDown) {
      this.currentRoom.onKeyDown(this.api, k);
    }
  }

  public handleKeyUp(key: string): void {
    this.keysPressed.delete(key.toLowerCase());
  }

  // Build ONLY the concrete, logical actions for a clicked hotspot!
  public buildContextActions(hs: Hotspot): ContextAction[] {
    const actions: ContextAction[] = [];
    const s = this.state;
    const resolveLabel = (l: string | ((st: GameState) => string) | undefined, fallback: string) =>
      typeof l === 'function' ? l(s) : l ?? fallback;

    // 1. Exit / Walk action
    if (hs.cursor === 'exit' && (hs.onWalk || hs.onDo)) {
      const label = resolveLabel(hs.walkLabel, `Jít: ${hs.name}`);
      actions.push({
        id: 'walk',
        icon: '🚪',
        label,
        walkFirst: true,
        run: (api) => {
          if (hs.onWalk) hs.onWalk(api);
          else if (hs.onDo) hs.onDo(api);
        },
      });
    } else if (hs.onWalk && !hs.onDo) {
      actions.push({
        id: 'walk',
        icon: '🚶',
        label: resolveLabel(hs.walkLabel, 'Jít tam'),
        walkFirst: true,
        run: (api) => hs.onWalk!(api),
      });
    }

    // 2. Primary interaction (Take / Open / Search / Use)
    if (hs.onDo && hs.cursor !== 'exit') {
      const label = resolveLabel(hs.doLabel, 'Použít / Sebrat');
      actions.push({
        id: 'do',
        icon: '✋',
        label,
        walkFirst: true,
        run: (api) => hs.onDo!(api),
      });
    }

    // 3. Talk action (only if distinct from onDo or explicitly labeled)
    if (hs.onTalk) {
      const tLabel = hs.talkLabel ?? 'Promluvit';
      const alreadyHasSame = actions.some((a) => a.label === tLabel);
      if (!alreadyHasSame) {
        actions.push({
          id: 'talk',
          icon: '💬',
          label: tLabel,
          walkFirst: false,
          run: (api) => hs.onTalk!(api),
        });
      }
    }

    // 4. Look / Examine
    if (hs.onLook) {
      actions.push({
        id: 'look',
        icon: '👁️',
        label: 'Prozkoumat',
        walkFirst: false,
        run: (api) => hs.onLook!(api),
      });
    }

    // 5. Classic Sierra humor actions (only where custom-written!)
    if (hs.onSmell) {
      actions.push({
        id: 'smell',
        icon: '👃',
        label: 'Přičichnout',
        walkFirst: false,
        run: (api) => hs.onSmell!(api),
      });
    }
    if (hs.onTaste) {
      actions.push({
        id: 'taste',
        icon: '👅',
        label: 'Ochutnat',
        walkFirst: false,
        run: (api) => hs.onTaste!(api),
      });
    }

    return actions;
  }

  public executeHotspotAction(hs: Hotspot, action: ContextAction): void {
    this.hooks.onContextMenu(null);
    if (!action.walkFirst || !hs.walkTo || this.currentRoom.hideRoger) {
      action.run(this.api);
      return;
    }
    const dist = Math.hypot(hs.walkTo.x - this.state.roger.x, hs.walkTo.y - this.state.roger.y);
    if (dist < 18) {
      action.run(this.api);
    } else {
      this.clickMarker = { x: hs.walkTo.x, y: hs.walkTo.y, ttl: 0.45 };
      this.walkTo(hs.walkTo.x, hs.walkTo.y, () => action.run(this.api));
    }
  }

  private isSelfUseItem(item: ItemId | null | undefined): boolean {
    return item === 'canteen' || item === 'sq2_berries' || item === 'sq2_oxygen_mask' || item === 'sq2_whistle';
  }

  public describeHover(canvasX: number, canvasY: number, overrideItem?: ItemId): HoverInfo | null {
    if (!this.state.started || this.paused) return null;
    const activeItem = overrideItem ?? this.state.selectedItem;
    const hs = this.findHotspotAt(canvasX, canvasY, this.isSelfUseItem(activeItem));

    if (!hs) {
      if (activeItem) {
        const title =
          activeItem === 'canteen'
            ? '💧 Klikni na Rogera (nebo „Napít se“ v batohu)'
            : activeItem === 'sq2_berries'
              ? '🫐 Klikni na Rogera (nebo „Potřít se“ v batohu)'
              : `✋ Použít „${ITEMS[activeItem].name}“ na...`;
        return {
          title,
          subtitle: overrideItem ? 'Přetáhni na cíl' : 'P. klik: odložit',
          isHotspot: false,
          isExit: false,
        };
      }
      return null;
    }

    if (activeItem) {
      return {
        title: `✋ ${ITEMS[activeItem].name} → ${hs.name}`,
        subtitle: overrideItem ? 'Pusť pro použití' : 'Klik: použít • P. klik: odložit',
        isHotspot: true,
        isExit: false,
      };
    }

    const actions = this.buildContextActions(hs);
    const subtitle =
      actions.length === 1
        ? `Klik: ${actions[0].label}`
        : hs.cursor === 'exit'
          ? 'Klik: menu • 2× klik: projít • P. klik: prozkoumat'
          : 'Klik: akce • P. klik: prozkoumat';

    return {
      title: hs.name,
      subtitle,
      isHotspot: true,
      isExit: hs.cursor === 'exit',
    };
  }

  public handlePointerMove(canvasX: number, canvasY: number, dragItem?: ItemId): void {
    if (!this.state.started || this.paused) {
      this.hoveredHotspotId = null;
      this.hooks.onHoverChange(null);
      return;
    }
    if (this.currentRoom.onPointerMove) {
      this.currentRoom.onPointerMove(this.api, canvasX, canvasY);
    }
    const hs = this.findHotspotAt(canvasX, canvasY);
    this.hoveredHotspotId = hs ? hs.id : null;
    this.hooks.onHoverChange(this.describeHover(canvasX, canvasY, dragItem));
  }

  public handleDoubleClick(canvasX: number, canvasY: number): void {
    if (!this.state.started || this.paused || this.currentRoom.isMinigame) return;
    const hs = this.findHotspotAt(canvasX, canvasY);
    if (hs && hs.cursor === 'exit') {
      this.hooks.onContextMenu(null);
      this.pendingAction = null;
      this.state.roger.walking = false;
      if (hs.onWalk) hs.onWalk(this.api);
      else if (hs.onDo) hs.onDo(this.api);
    }
  }

  public useItemAt(itemId: ItemId, canvasX: number, canvasY: number): void {
    if (!this.state.started || this.paused) return;
    audio.unlock();
    this.hooks.onContextMenu(null);
    const hs = this.findHotspotAt(canvasX, canvasY, this.isSelfUseItem(itemId));
    if (!hs) {
      this.hooks.onToast(
        itemId === 'canteen'
          ? 'Přetáhni čutoru přímo na Rogera, nebo klikni na „💧 Napít se“ v batohu.'
          : itemId === 'sq2_berries'
            ? 'Přetáhni bobule přímo na Rogera, nebo klikni na „🫐 Potřít se“ v batohu.'
            : `Přetáhni „${ITEMS[itemId].name}“ přímo na nějaký objekt ve scéně.`
      );
      return;
    }
    this.runUseItemOnHotspot(hs, itemId);
  }

  public useItemOnHotspot(hs: Hotspot, itemId: ItemId): void {
    this.hooks.onContextMenu(null);
    this.runUseItemOnHotspot(hs, itemId);
  }

  public drinkFromCanteen(): void {
    if (!this.api.hasItem('canteen')) {
      this.api.say('Nemáš u sebe žádnou pitnou vodu!');
      return;
    }
    this.state.flags.drankWater = true;
    this.state.desertThirst = 0;
    if (this.state.selectedItem === 'canteen') {
      this.state.selectedItem = null;
      this.state.selectedVerb = 'smart';
    }
    this.playSfx('pickup');
    this.api.addScore('drink_water', 5, 'Zahnal jsi žízeň v poušti (+5 bodů)');
    this.notifyUI();
    this.api.say('Zhluboka ses napil osvěžující vody z Polní čutory! Hned se ti v poušti dvou sluncí dýchá mnohem lépe.');
  }

  public rubBerriesOnRoger(): void {
    if (!this.api.hasItem('sq2_berries')) {
      this.api.say('Nemáš u sebe žádné modré bobule!');
      return;
    }
    this.state.flags.sq2BerriesRubbed = true;
    this.api.removeItem('sq2_berries');
    this.playSfx('acid');
    this.api.addScore('sq2_rub_berries', 5, 'Potřel ses smradlavými bobulemi (+5 bodů)');
    this.notifyUI();
    this.api.say(
      'Rozmačkal jsi modré bobule a důkladně se jejich šťávou potřel od hlavy až k patě! Teď smrdíš tak příšerně, že se k tobě žádná bažinná příšera ani nepřiblíží!'
    );
  }

  public blowWhistle(): void {
    if (!this.api.hasItem('sq2_whistle')) {
      this.api.say('Nemáš u sebe žádnou píšťalku!');
      return;
    }
    if (this.state.roomId === 'sq2_labion_clearing' && !this.state.flags.sq2BeastDistracted) {
      this.playSfx('beep');
      this.state.flags.sq2BeastDistracted = true;
      this.api.addScore('sq2_distract_beast', 10, 'Odlákal jsi Teror-bestii vábničkou (+10 bodů)');
      this.notifyUI();
      this.api.say(
        'Z plných plic jsi zapískal na Vábničku na Teror-bestii! *FÍÍÍ-VŮŮŮŮ!*\n\nZuřivá bestie se okamžitě zamilovala do kvetoucí kapradiny v pozadí a odhopkala za ní! Cesta na východ k přistávací rampě je volná!'
      );
      return;
    }
    this.playSfx('beep');
    this.api.say('*FÍÍÍ-VŮŮŮŮ!* Zapískal jsi na Vábničku na Teror-bestii. Tady zrovna žádná zamilovaná bestie není.');
  }

  private runUseItemOnHotspot(hs: Hotspot, itemId: ItemId): void {
    const isRanged =
      itemId === 'pulseray' ||
      itemId === 'grenade' ||
      itemId === 'water_capsule' ||
      itemId === 'remote_control' ||
      itemId === 'sq2_jockstrap' ||
      itemId === 'sq2_whistle' ||
      itemId === 'sq2_rubiks_cube' ||
      itemId === 'sq2_berries';
    const perform = () => {
      let handled: boolean | void = false;
      if (hs.onUseItem) {
        handled = hs.onUseItem(this.api, itemId);
      }
      if (handled === false) {
        this.api.say(`Použít „${ITEMS[itemId].name}“ na „${hs.name}“ nijak nepomohlo.`);
      }
      // Cleanly put held item back after using it!
      if (this.state.selectedItem === itemId) {
        this.state.selectedItem = null;
        this.state.selectedVerb = 'smart';
        this.notifyUI();
      }
    };

    if (isRanged || !hs.walkTo || this.currentRoom.hideRoger) {
      perform();
    } else {
      const dist = Math.hypot(hs.walkTo.x - this.state.roger.x, hs.walkTo.y - this.state.roger.y);
      if (dist < 18) {
        perform();
      } else {
        this.clickMarker = { x: hs.walkTo.x, y: hs.walkTo.y, ttl: 0.45 };
        this.walkTo(hs.walkTo.x, hs.walkTo.y, perform);
      }
    }
  }

  public handlePointerDown(
    canvasX: number,
    canvasY: number,
    button: number,
    clientX: number,
    clientY: number
  ): void {
    audio.unlock();
    if (!this.state.started || this.paused) return;

    const room = this.currentRoom;

    // Right-Click:
    // 1) If holding an item -> put it back cleanly!
    // 2) Else if over a hotspot -> instant Look!
    if (button === 2) {
      this.hooks.onContextMenu(null);
      if (this.state.selectedItem) {
        this.selectItem(null);
        return;
      }
      const hs = this.findHotspotAt(canvasX, canvasY);
      if (hs) {
        this.playSfx('click');
        if (hs.onLook) hs.onLook(this.api);
        else this.api.say(`Prohlížíš si: ${hs.name}.`);
      }
      return;
    }

    // Custom direct-control minigame pointer handler (Grabber Crane, Mech Arena, Space Battle)
    if (room.onPointerDown && room.onPointerDown(this.api, canvasX, canvasY, button) === true) {
      return;
    }

    // Skimmer mini-game controls
    if (room.isMinigame) {
      const hs = this.findHotspotAt(canvasX, canvasY);
      if (hs && hs.onDo) {
        hs.onDo(this.api);
        return;
      }
      this.mouseDownX = canvasX;
      return;
    }

    const hs = this.findHotspotAt(canvasX, canvasY, this.isSelfUseItem(this.state.selectedItem));

    // Clicked empty floor -> close context menu and walk Roger there!
    if (!hs) {
      this.hooks.onContextMenu(null);
      this.clickMarker = { x: canvasX, y: canvasY, ttl: 0.45 };
      this.walkTo(canvasX, canvasY);
      return;
    }

    // If holding an item from the backpack -> use it immediately on this hotspot!
    if (this.state.selectedItem) {
      this.runUseItemOnHotspot(hs, this.state.selectedItem);
      return;
    }

    // Build concrete logical actions for this hotspot!
    const actions = this.buildContextActions(hs);
    if (actions.length === 0) return;

    // Only auto-run 1-action hotspots if it's a pure exit/ending/minigame or backpack is empty
    const canShowItemPicker =
      this.state.inventory.length > 0 &&
      hs.cursor !== 'exit' &&
      hs.id !== 'celebrate_click' &&
      hs.id !== 'skip_skimmer';

    if (actions.length === 1 && !canShowItemPicker) {
      this.executeHotspotAction(hs, actions[0]);
      return;
    }

    // Open sleek Context Action Menu right beside the clicked object!
    this.playSfx('click');
    this.hooks.onContextMenu({
      title: hs.name,
      actions,
      clientX,
      clientY,
      hotspot: hs,
    });
  }

  public handlePointerUp(): void {
    this.mouseDownX = null;
    if (this.state.started && this.currentRoom.onPointerUp) {
      this.currentRoom.onPointerUp(this.api);
    }
  }

  public runParser(command: string): void {
    if (!this.state.started || this.paused) return;
    audio.unlock();
    this.hooks.onContextMenu(null);
    executeParserCommand(command, this.currentRoom, this.api, {
      openInventory: this.hooks.openInventory,
      openSaveLoad: this.hooks.openSaveLoad,
      openHint: this.hooks.openHint,
    });
  }

  private getRogerHotspot(): Hotspot {
    const rx = this.state.roger.x;
    const ry = this.state.roger.y;
    return {
      id: '__roger__',
      name: 'Roger Wilco',
      aliases: ['roger', 'ja', 'já', 'sebe', 'hrdina'],
      rect: { x: rx - 13, y: ry - 38, w: 26, h: 40 },
      onLook: (api) =>
        api.say(
          'To jsi ty — Roger Wilco, galaktický údržbář 2. třídy, občasný spáč v kumbálech a nečekaný zachránce planety Xenon!'
        ),
      onUseItem: (_api, item) => {
        if (item === 'canteen') {
          this.drinkFromCanteen();
          return true;
        }
        if (item === 'sq2_berries') {
          this.rubBerriesOnRoger();
          return true;
        }
        if (item === 'sq2_whistle') {
          this.blowWhistle();
          return true;
        }
        if (item === 'sq2_oxygen_mask') {
          this.state.flags.sq2MaskWorn = true;
          this.playSfx('pickup');
          this.api.say('Nasadil sis Kyslíkovou masku! Dýcháš čistý kyslík a žádný toxický kouř na tebe nemůže.');
          return true;
        }
        if (item === 'sq2_manual') {
          this.api.say('V manuálu stojí: „Pro návrat do normální velikosti zadejte na terminálu heslo: ENLARGE.“');
          return true;
        }
        if (item === 'water_capsule') {
          this.api.say(
            'Zadržel ses na poslední chvíli! Kapsle dehydratované vody okamžitě expanduje v 500 litrů — kdybys ji spolkl, praskl bys jako balón!'
          );
          return true;
        }
        if (item === 'mop' || item === 'sq2_mop') {
          this.api.say('Oprášil jsi si ramena svým věrným mopem. Styl především!');
          return true;
        }
        return false;
      },
    };
  }

  private isPointOnRoger(x: number, y: number): boolean {
    if (this.currentRoom.hideRoger) return false;
    const rx = this.state.roger.x;
    const ry = this.state.roger.y;
    return x >= rx - 13 && x <= rx + 13 && y >= ry - 38 && y <= ry + 2;
  }

  private findHotspotAt(x: number, y: number, preferRoger = false): Hotspot | null {
    if (preferRoger && this.isPointOnRoger(x, y)) {
      return this.getRogerHotspot();
    }
    const room = this.currentRoom;
    for (let i = room.hotspots.length - 1; i >= 0; i--) {
      const h = room.hotspots[i];
      if (h.visible && !h.visible(this.state)) continue;
      if (h.rect.w <= 0 || h.rect.h <= 0) continue;
      if (x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) {
        return h;
      }
    }
    if (this.isPointOnRoger(x, y)) {
      return this.getRogerHotspot();
    }
    return null;
  }

  private clampToWalkBounds(x: number, y: number): Point {
    // Keep shrunken Roger inside the painted glass dome jar until he tips it over!
    if (this.state.roomId === 'sq2_vohaul_jar' && !this.state.flags.sq2JarEscaped) {
      return {
        x: Math.max(30, Math.min(78, x)),
        y: Math.max(120, Math.min(129, y)),
      };
    }
    // Keep Roger suspended in Hunter's net until he cuts free with flint!
    if (this.state.roomId === 'sq2_labion_hunter' && this.state.flags.sq2HunterTrapped && !this.state.flags.sq2HunterEscaped) {
      return { x: 138, y: 86 };
    }
    const b = this.currentRoom.walkBounds;
    let cx = Math.max(b.minX, Math.min(b.maxX, x));
    let cy = Math.max(b.minY, Math.min(b.maxY, y));
    // Active laser grid splits Asteroid Security room cleanly into West & East sides!
    if (this.state.roomId === 'sq2_asteroid_security' && !this.state.flags.sq2LasersDisabled) {
      if (this.state.roger.x < 128) cx = Math.min(114, cx);
      else cx = Math.max(144, cx);
    }
    if (b.obstacles) {
      for (const ob of b.obstacles) {
        if (cx > ob.x && cx < ob.x + ob.w && cy > ob.y && cy < ob.y + ob.h) {
          const toBottom = ob.y + ob.h - cy;
          const toLeft = cx - ob.x;
          const toRight = ob.x + ob.w - cx;
          if (toBottom <= toLeft && toBottom <= toRight) {
            cy = Math.min(b.maxY, ob.y + ob.h);
          } else if (toLeft < toRight) {
            cx = Math.max(b.minX, ob.x);
          } else {
            cx = Math.min(b.maxX, ob.x + ob.w);
          }
        }
      }
    }
    return { x: cx, y: cy };
  }

  private walkTo(x: number, y: number, onArrive?: () => void): void {
    const clamped = this.clampToWalkBounds(x, y);
    this.state.roger.targetX = clamped.x;
    this.state.roger.targetY = clamped.y;
    this.state.roger.walking = true;
    this.pendingAction = onArrive ? { x: clamped.x, y: clamped.y, run: onArrive } : null;
  }

  private update(dt: number): void {
    if (this.clickMarker) {
      this.clickMarker.ttl -= dt;
      if (this.clickMarker.ttl <= 0) this.clickMarker = null;
    }

    if (!this.state.started || this.paused) return;

    this.state.playTimeSeconds += dt;
    this.state.roomTime += dt;
    if (this.edgeExitCooldown > 0) this.edgeExitCooldown = Math.max(0, this.edgeExitCooldown - dt);

    if (this.state.arcadaTimer !== null && this.currentRoom.act === 1) {
      this.state.arcadaTimer -= dt;
      if (this.state.arcadaTimer <= 0) {
        this.state.arcadaTimer = 0;
        this.playSfx('explosion');
        this.api.die(
          'ARCADA VYBUCHLA!',
          'Čas na evakuaci vypršel a loď Arcada se rozletěla na bilion zářících kousků — včetně tebe.',
          'Tip: Příště si pospěš s Kartou přístupu, Kazetou a únikovým modulem!'
        );
        return;
      }
    }

    if (this.state.deltaurTimer !== null && this.currentRoom.act === 3 && !this.state.flags.gameWon) {
      this.state.deltaurTimer -= dt;
      if (this.state.deltaurTimer <= 0) {
        this.state.deltaurTimer = 0;
        this.playSfx('explosion');
        this.api.die(
          'DELTAUR EXPLODOVAL!',
          'Hvězdný generátor dosáhl kritického bodu dřív, než jsi stihl nastoupit do únikové kapsle. Hrdinská, leč poněkud křupavá smrt!',
          'Tip: Po spuštění autodestrukce utíkej vpravo, zastřel velitele a skoč do kapsle!'
        );
        return;
      }
    }

    if (this.state.vohaulTimer !== null && this.state.gameId === 'sq2' && !this.state.flags.gameWon) {
      this.state.vohaulTimer -= dt;
      if (this.state.vohaulTimer <= 0) {
        this.state.vohaulTimer = 0;
        this.playSfx('explosion');
        this.api.die(
          'VOHAULŮV ASTEROID EXPLODOVAL!',
          'Nestihl jsi včas utéct k únikovým kapslím a celý Vohaulův asteroid se proměnil v kosmický prach!',
          'Tip: Po zvětšení heslem ENLARGE utíkej na západ přes Skleněnou šachtu a Hlavní chodbu do Sektoru únikových kapslí!'
        );
        return;
      }
    }

    if (this.state.ortegaTimer !== null && this.state.gameId === 'sq3' && !this.state.flags.sq3GameWon) {
      this.state.ortegaTimer -= dt;
      if (this.state.ortegaTimer <= 0) {
        this.state.ortegaTimer = 0;
        this.playSfx('explosion');
        this.api.die(
          'SOPEČNÁ ERUPCE NA ORTEZE!',
          'Nestihl jsi nastoupit do Aluminum Mallardu a celý kráter zalila rozžhavená láva!',
          'Tip: Po zničení generátoru utíkej okamžitě doleva přes Lávový kaňon k lodi!'
        );
        return;
      }
    }

    const room = this.currentRoom;

    if (room.isMinigame) {
      let moveX = 0;
      if (this.keysPressed.has('arrowleft') || this.keysPressed.has('a')) moveX -= 1;
      if (this.keysPressed.has('arrowright') || this.keysPressed.has('d')) moveX += 1;
      if (this.mouseDownX !== null) {
        if (this.mouseDownX < this.state.hazard.skimmerX - 6) moveX = -1;
        else if (this.mouseDownX > this.state.hazard.skimmerX + 6) moveX = 1;
      }
      this.state.hazard.skimmerX = Math.max(26, Math.min(VIEW_W - 26, this.state.hazard.skimmerX + moveX * 155 * dt));
    } else if (!room.hideRoger) {
      let kx = 0;
      let ky = 0;
      if (this.keysPressed.has('arrowleft') || this.keysPressed.has('a')) kx -= 1;
      if (this.keysPressed.has('arrowright') || this.keysPressed.has('d')) kx += 1;
      if (this.keysPressed.has('arrowup') || this.keysPressed.has('w')) ky -= 1;
      if (this.keysPressed.has('arrowdown') || this.keysPressed.has('s')) ky += 1;

      const isThirsty =
        !this.state.flags.drankWater &&
        this.state.desertThirst >= 75 &&
        (room.id === 'kerona_dunes' || room.id === 'kerona_desert');
      const speed = isThirsty ? 76 : 115;
      if (kx !== 0 || ky !== 0) {
        this.pendingAction = null;
        this.hooks.onContextMenu(null);
        const len = Math.hypot(kx, ky);
        const next = this.clampToWalkBounds(
          this.state.roger.x + (kx / len) * speed * dt,
          this.state.roger.y + (ky / len) * speed * dt
        );
        this.state.roger.x = next.x;
        this.state.roger.y = next.y;
        this.state.roger.targetX = next.x;
        this.state.roger.targetY = next.y;
        this.state.roger.walking = true;
        this.state.roger.walkFrame += dt * 8.5;
        if (Math.abs(kx) >= Math.abs(ky)) {
          this.state.roger.dir = kx < 0 ? 'left' : 'right';
        } else {
          this.state.roger.dir = ky < 0 ? 'up' : 'down';
        }
        this.playStepSound(dt);

        // Classic Sierra keyboard screen-edge & open-doorway auto-transitions!
        if (this.edgeExitCooldown <= 0 && this.tryKeyboardExitTransition(kx, ky)) {
          return;
        }
      } else if (this.state.roger.walking) {
        const dx = this.state.roger.targetX - this.state.roger.x;
        const dy = this.state.roger.targetY - this.state.roger.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= speed * dt + 1) {
          this.state.roger.x = this.state.roger.targetX;
          this.state.roger.y = this.state.roger.targetY;
          this.state.roger.walking = false;
          this.state.roger.walkFrame = 0;
          if (this.pendingAction) {
            const fn = this.pendingAction.run;
            this.pendingAction = null;
            fn();
          }
        } else {
          this.state.roger.x += (dx / dist) * speed * dt;
          this.state.roger.y += (dy / dist) * speed * dt;
          this.state.roger.walkFrame += dt * 8.5;
          if (Math.abs(dx) >= Math.abs(dy)) {
            this.state.roger.dir = dx < 0 ? 'left' : 'right';
          } else {
            this.state.roger.dir = dy < 0 ? 'up' : 'down';
          }
          this.playStepSound(dt);
        }
      }
    }

    if (room.onUpdate) {
      room.onUpdate(this.api, dt, this.state.roomTime);
    }
  }

  private tryKeyboardExitTransition(kx: number, ky: number): boolean {
    const room = this.currentRoom;
    const b = room.walkBounds;
    const rx = this.state.roger.x;
    const ry = this.state.roger.y;

    const exits = room.hotspots.filter(
      (h) => h.cursor === 'exit' && (!h.visible || h.visible(this.state)) && h.rect.w > 0 && h.rect.h > 0
    );

    const trigger = (h: Hotspot): boolean => {
      this.edgeExitCooldown = 0.5;
      this.state.roger.walking = false;
      if (h.onWalk) h.onWalk(this.api);
      else if (h.onDo) h.onDo(this.api);
      return true;
    };

    // 1. Left screen edge exit (walking LEFT into minX)
    if (kx < 0 && rx <= b.minX + 3) {
      const leftExit = exits.find((h) => h.rect.x <= 26);
      if (leftExit) return trigger(leftExit);
    }

    // 2. Right screen edge exit (walking RIGHT into maxX)
    if (kx > 0 && rx >= b.maxX - 3) {
      const rightExit = exits.find((h) => h.rect.x + h.rect.w >= VIEW_W - 26);
      if (rightExit) return trigger(rightExit);
    }

    // 3. Bottom screen edge exit (walking DOWN into maxY within exit X span)
    if (ky > 0 && ry >= b.maxY - 2) {
      const bottomExit = exits.find(
        (h) => h.rect.y + h.rect.h >= VIEW_H - 12 && rx >= h.rect.x - 4 && rx <= h.rect.x + h.rect.w + 4
      );
      if (bottomExit) return trigger(bottomExit);
    }

    // 4. Back-wall doors & arches (walking UP into minY directly in front of a doorway)
    if (ky < 0 && ry <= b.minY + 3) {
      const backDoor = exits.find(
        (h) => h.rect.y + h.rect.h < VIEW_H - 12 && rx >= h.rect.x + 2 && rx <= h.rect.x + h.rect.w - 2
      );
      if (backDoor) {
        // Don't auto-open the locked broom closet door just by bumping it — require opening it first!
        if (backDoor.id === 'closet_door' && !this.state.flags.closetDoorOpen) {
          this.edgeExitCooldown = 0.8;
          this.api.say('Dveře jsou zavřené! Nejdřív je otevři tlačítkem nebo kliknutím.');
          return true;
        }
        return trigger(backDoor);
      }
    }

    return false;
  }

  private playStepSound(dt: number): void {
    this.stepSoundCooldown -= dt;
    if (this.stepSoundCooldown <= 0) {
      this.playSfx('step');
      this.stepSoundCooldown = 0.21;
    }
  }

  private drawTitleSpaceScene(ctx: CanvasRenderingContext2D, t: number): void {
    // Deep space backdrop with 2-layer parallax drifting stars & planet Xenon!
    rect(ctx, 0, 0, VIEW_W, VIEW_H, '#060916');
    for (let i = 0; i < 85; i++) {
      const h1 = Math.sin(i * 127.1) * 43758.5453;
      const h2 = Math.sin(i * 269.5) * 43758.5453;
      const baseX = (h1 - Math.floor(h1)) * VIEW_W;
      const y = (h2 - Math.floor(h2)) * VIEW_H;
      const speed = i % 3 === 0 ? 14 : i % 3 === 1 ? 7 : 3;
      const x = ((baseX - t * speed) % VIEW_W + VIEW_W) % VIEW_W;
      ctx.fillStyle = i % 5 === 0 ? '#88e0ff' : i % 7 === 0 ? '#ffe898' : '#dce6ff';
      ctx.fillRect(Math.round(x), Math.round(y), i % 3 === 0 ? 1.5 : 1, i % 3 === 0 ? 1.5 : 1);
    }
    // Glowing blue planet Xenon bottom-right
    ctx.fillStyle = 'rgba(40, 120, 210, 0.22)';
    ctx.beginPath();
    ctx.arc(276, 152, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b508a';
    ctx.beginPath();
    ctx.arc(276, 152, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3888d4';
    ctx.beginPath();
    ctx.arc(270, 146, 28, 0, Math.PI * 2);
    ctx.fill();
    // Floating Arcada starship silhouette cruising gently in upper left!
    const shipY = 44 + Math.sin(t * 1.4) * 3;
    rect(ctx, 28, shipY + 4, 48, 8, '#6a7c96');
    rect(ctx, 36, shipY, 28, 5, '#9cb0cc');
    rect(ctx, 20, shipY + 6, 10, 4, '#48c8ff'); // ion engine glow
    rect(ctx, 64, shipY + 6, 10, 2, '#ff4848'); // red running beacon
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(RENDER_SCALE, RENDER_SCALE);
    ctx.imageSmoothingEnabled = false;

    if (!this.state.started) {
      this.drawTitleSpaceScene(ctx, this.totalTime);
      ctx.restore();
      return;
    }

    const room = this.currentRoom;

    room.renderBg(ctx, this.state, this.totalTime);

    if (this.clickMarker && this.state.started) {
      const m = this.clickMarker;
      const alpha = Math.max(0, m.ttl / 0.45);
      const r = 2 + (1 - alpha) * 5;
      ctx.strokeStyle = `rgba(85, 255, 255, ${alpha})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(m.x - r), Math.round(m.y - r * 0.5), Math.round(r * 2), Math.round(r));
    }

    if (!room.hideRoger && this.state.started) {
      const b = room.walkBounds;
      const sMin = b.scaleMin ?? 0.85;
      const sMax = b.scaleMax ?? 1.08;
      const t = b.maxY > b.minY ? (this.state.roger.y - b.minY) / (b.maxY - b.minY) : 0.5;
      const scale = sMin + t * (sMax - sMin);
      const hasJet = this.state.roomId === 'deltaur_hull' && this.state.inventory.includes('jetpack');
      drawRoger(
        ctx,
        this.state.roger.x,
        this.state.roger.y,
        scale,
        this.state.roger.dir,
        this.state.roger.walking ? this.state.roger.walkFrame : 0,
        this.state.roger.outfit,
        hasJet
      );

      // Visual sweat drops & heat shimmer when Roger is getting dehydrated in the Kerona desert!
      if (
        !this.state.flags.drankWater &&
        this.state.desertThirst >= 40 &&
        (room.id === 'kerona_dunes' || room.id === 'kerona_desert')
      ) {
        const rx = this.state.roger.x;
        const ry = this.state.roger.y - 31 * scale;
        const dropPhase = (this.totalTime * 16) % 10;
        ctx.fillStyle = '#78e8ff';
        ctx.fillRect(Math.round(rx + 6 * scale), Math.round(ry + dropPhase * 0.7), 1.5, 2);
        if (this.state.desertThirst >= 70) {
          const dropPhase2 = ((this.totalTime * 16) + 5) % 10;
          ctx.fillRect(Math.round(rx - 7 * scale), Math.round(ry + dropPhase2 * 0.7), 1.5, 2);
        }
      }
      // Visual blue stink-aura particles when Roger rubbed Labion berries on himself!
      if (this.state.flags.sq2BerriesRubbed && room.id === 'sq2_labion_swamp') {
        const rx = this.state.roger.x;
        const ry = this.state.roger.y - 26 * scale;
        const p1 = (this.totalTime * 14) % 12;
        ctx.fillStyle = '#55AAFF';
        ctx.fillRect(Math.round(rx - 8), Math.round(ry - p1), 2, 2);
        ctx.fillRect(Math.round(rx + 7), Math.round(ry - ((p1 + 6) % 12)), 2, 2);
      }
    }

    if (room.renderFg) {
      room.renderFg(ctx, this.state, this.totalTime);
    }

    // Subtle atmospheric lighting pass so sprites harmonize seamlessly with room ambiance!
    if (this.state.started && !room.isMinigame) {
      if (
        room.id === 'arcada_closet' ||
        room.id === 'arcada_corridor' ||
        room.id === 'deltaur_escape' ||
        (this.state.gameId === 'sq2' && this.state.vohaulTimer !== null && room.id !== 'sq2_ending_cryo')
      ) {
        const pulse = 0.04 + Math.max(0, Math.sin(this.totalTime * 7)) * 0.05;
        rect(ctx, 0, 0, VIEW_W, VIEW_H, `rgba(255, 40, 40, ${pulse})`);
      } else if (room.act === 2 && (room.id === 'kerona_crash' || room.id === 'kerona_dunes' || room.id === 'kerona_desert' || room.id === 'ulence_street' || room.id === 'ulence_shop')) {
        const thirstAlpha =
          !this.state.flags.drankWater && (room.id === 'kerona_dunes' || room.id === 'kerona_desert')
            ? Math.max(0, (this.state.desertThirst - 50) / 50) * 0.16
            : 0;
        rect(ctx, 0, 0, VIEW_W, VIEW_H, `rgba(255, 110, 30, ${0.05 + thirstAlpha})`);
      } else if (room.id === 'ulence_bar') {
        rect(ctx, 0, 0, VIEW_W, VIEW_H, 'rgba(130, 50, 180, 0.05)');
      } else if (room.id === 'sq2_labion_swamp' || room.id === 'sq2_labion_underwater') {
        rect(ctx, 0, 0, VIEW_W, VIEW_H, room.id === 'sq2_labion_underwater' ? 'rgba(20, 180, 170, 0.1)' : 'rgba(20, 140, 100, 0.06)');
      }
    }

    // Highlight active objects when Alt held, 🔍 Objekty toggled, or dragging/holding an item
    if (this.state.started && !room.isMinigame) {
      const showAll = this.showHotspotsPinned || this.showHotspotsHold;
      const highlightHovered = this.isDraggingItem || this.state.selectedItem !== null;

      for (const h of room.hotspots) {
        if (h.visible && !h.visible(this.state)) continue;
        if (h.rect.w <= 0 || h.rect.h <= 0) continue;
        const isHov = h.id === this.hoveredHotspotId;
        if (!showAll && !(highlightHovered && isHov)) continue;

        const { x, y, w, h: rh } = h.rect;
        const color = isHov ? '#FFFF55' : h.cursor === 'exit' ? '#55FF55' : '#55FFFF';
        const c = 4;
        rect(ctx, x, y, c, 1, color);
        rect(ctx, x, y, 1, c, color);
        rect(ctx, x + w - c, y, c, 1, color);
        rect(ctx, x + w - 1, y, 1, c, color);
        rect(ctx, x, y + rh - 1, c, 1, color);
        rect(ctx, x, y + rh - c, 1, c, color);
        rect(ctx, x + w - c, y + rh - 1, c, 1, color);
        rect(ctx, x + w - 1, y + rh - c, 1, c, color);

        if (isHov) {
          strokeRect(ctx, x, y, w, rh, 'rgba(255, 255, 85, 0.65)');
        }
      }
    }

    ctx.restore();
  }

  private notifyUI(): void {
    this.hooks.onStateChange(this.state, this.currentRoom);
  }
}
