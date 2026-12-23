import { ITEMS } from '../data/items';
import { ROOM_MAP } from '../rooms';
import {
  ContextAction,
  DeathInfo,
  DialogRequest,
  GameAPI,
  GameFlags,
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

const SAVE_PREFIX = 'sq1_vga_save_slot_';

export interface SaveSlotSummary {
  slot: number;
  exists: boolean;
  title?: string;
  score?: number;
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
  };
}

export function createInitialState(): GameState {
  return {
    started: false,
    roomId: 'arcada_closet',
    previousRoomId: null,
    roger: {
      x: 158,
      y: 158,
      targetX: 158,
      targetY: 158,
      dir: 'down',
      walking: false,
      walkFrame: 0,
      outfit: 'janitor',
    },
    inventory: [],
    selectedVerb: 'smart',
    selectedItem: null,
    score: 0,
    maxScore: 242,
    awardedPoints: [],
    buckazoids: 0,
    deaths: 0,
    playTimeSeconds: 0,
    selfDestructCode: '6858',
    arcadaTimer: null,
    deltaurTimer: null,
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

  public startNewGame(): void {
    audio.unlock();
    this.state = createInitialState();
    this.state.started = true;
    this.api.state = this.state;
    this.paused = false;
    this.pendingAction = null;
    this.hooks.onDeath(null);
    this.hooks.onDialog(null);
    this.hooks.onKeypad(null);
    this.hooks.onContextMenu(null);
    this.enterRoom('arcada_closet', ROOM_MAP.arcada_closet.defaultSpawn, true);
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
      restored.hazard.spiderX = 292;
      restored.hazard.spiderY = 126;
      restored.hazard.acidDropY = 48;
      if (restored.roomId === 'kerona_skimmer') {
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
    const payload = {
      state: this.state,
      title: this.currentRoom.title,
      score: this.state.score,
      savedAt: new Date().toLocaleString('cs-CZ'),
    };
    localStorage.setItem(`${SAVE_PREFIX}${slot}`, JSON.stringify(payload));
    this.playSfx('beep');
    this.hooks.onToast(`💾 Hra uložena do pozice #${slot}`);
  }

  public loadFromSlot(slot: number): boolean {
    const raw = localStorage.getItem(`${SAVE_PREFIX}${slot}`);
    if (!raw) return false;
    try {
      const parsed = JSON.parse(raw) as { state: GameState };
      this.state = parsed.state;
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
      audio.playMusic(this.currentRoom.music);
      this.saveCheckpoint();
      this.notifyUI();
      this.hooks.onToast(`📂 Pozice #${slot} načtena!`);
      return true;
    } catch {
      return false;
    }
  }

  public listSaveSlots(): SaveSlotSummary[] {
    const slots: SaveSlotSummary[] = [];
    for (let i = 1; i <= 4; i++) {
      const raw = localStorage.getItem(`${SAVE_PREFIX}${i}`);
      if (!raw) {
        slots.push({ slot: i, exists: false });
      } else {
        try {
          const parsed = JSON.parse(raw);
          slots.push({
            slot: i,
            exists: true,
            title: parsed.title,
            score: parsed.score,
            savedAt: parsed.savedAt,
          });
        } catch {
          slots.push({ slot: i, exists: false });
        }
      }
    }
    return slots;
  }

  public hasAnySave(): boolean {
    return this.listSaveSlots().some((s) => s.exists);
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

    const track = room.id === 'deltaur_generator' && this.state.flags.generatorArmed ? 'escape' : room.music;
    audio.playMusic(track);

    this.saveCheckpoint();
    if (room.onEnter) {
      room.onEnter(this.api, prev);
    }
    this.notifyUI();
  }

  public handleKeyDown(key: string): void {
    this.keysPressed.add(key.toLowerCase());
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

  public describeHover(canvasX: number, canvasY: number, overrideItem?: ItemId): HoverInfo | null {
    if (!this.state.started || this.paused) return null;
    const activeItem = overrideItem ?? this.state.selectedItem;
    const hs = this.findHotspotAt(canvasX, canvasY, activeItem === 'canteen');

    if (!hs) {
      if (activeItem) {
        return {
          title:
            activeItem === 'canteen'
              ? '💧 Klikni na Rogera (nebo „Napít se“ v batohu)'
              : `✋ Použít „${ITEMS[activeItem].name}“ na...`,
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
    const hs = this.findHotspotAt(canvasX, canvasY, itemId === 'canteen');
    if (!hs) {
      this.hooks.onToast(
        itemId === 'canteen'
          ? 'Přetáhni čutoru přímo na Rogera, nebo klikni na „💧 Napít se“ v batohu.'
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

  private runUseItemOnHotspot(hs: Hotspot, itemId: ItemId): void {
    const isRanged =
      itemId === 'pulseray' ||
      itemId === 'grenade' ||
      itemId === 'water_capsule' ||
      itemId === 'remote_control';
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

    const hs = this.findHotspotAt(canvasX, canvasY, this.state.selectedItem === 'canteen');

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
        if (item === 'water_capsule') {
          this.api.say(
            'Zadržel ses na poslední chvíli! Kapsle dehydratované vody okamžitě expanduje v 500 litrů — kdybys ji spolkl, praskl bys jako balón!'
          );
          return true;
        }
        if (item === 'mop') {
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
    const b = this.currentRoom.walkBounds;
    return {
      x: Math.max(b.minX, Math.min(b.maxX, x)),
      y: Math.max(b.minY, Math.min(b.maxY, y)),
    };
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

  private render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(RENDER_SCALE, RENDER_SCALE);
    ctx.imageSmoothingEnabled = false;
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
    }

    if (room.renderFg) {
      room.renderFg(ctx, this.state, this.totalTime);
    }

    // Subtle atmospheric lighting pass so sprites harmonize seamlessly with room ambiance!
    if (this.state.started && !room.isMinigame) {
      if (room.id === 'arcada_closet' || room.id === 'arcada_corridor' || room.id === 'deltaur_escape') {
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
