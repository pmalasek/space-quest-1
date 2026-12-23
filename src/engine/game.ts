import { ITEMS } from '../data/items';
import { ROOM_MAP } from '../rooms';
import {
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
  Verb,
} from '../types';
import { audio } from './audio';
import { executeParserCommand } from './parser';
import { VIEW_H, VIEW_W, drawRoger, rect, strokeRect } from './pixel';

const SAVE_PREFIX = 'sq1_vga_save_slot_';

export interface SaveSlotSummary {
  slot: number;
  exists: boolean;
  title?: string;
  score?: number;
  savedAt?: string;
}

export interface HoverInfo {
  primary: string;
  secondary?: string;
  isHotspot: boolean;
  isExit: boolean;
}

export interface UIHooks {
  onStateChange: (state: GameState, room: RoomDef) => void;
  onDialog: (req: DialogRequest | null) => void;
  onDeath: (info: DeathInfo | null) => void;
  onKeypad: (cfg: { title: string; expectedCode: string; onSuccess: () => void; onFail: () => void } | null) => void;
  onSlotMachine: () => void;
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
    cartridgeRetrieved: false,
    lockerOpen: false,
    wearingSpacesuit: false,
    podBayUnlocked: false,
    podLaunched: false,

    podSearched: false,
    glassTaken: false,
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
    laundryDone: false,
    sarienIdTaken: false,
    armoryGearTaken: false,
    corridorGuardDead: false,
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
      x: 156,
      y: 152,
      targetX: 156,
      targetY: 152,
      dir: 'down',
      walking: false,
      walkFrame: 0,
      outfit: 'janitor',
    },
    inventory: [],
    selectedVerb: 'smart',
    selectedItem: null,
    score: 0,
    maxScore: 202,
    awardedPoints: [],
    buckazoids: 0,
    deaths: 0,
    playTimeSeconds: 0,
    selfDestructCode: '6858',
    arcadaTimer: null,
    deltaurTimer: null,
    roomTime: 0,
    flags: createInitialFlags(),
    hazard: {
      sarienX: 330,
      sarienActive: false,
      spiderX: 290,
      spiderY: 120,
      acidDropY: 46,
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
  private mouseDownX: number | null = null;

  // Ergonomic visual feedback state
  private clickMarker: { x: number; y: number; ttl: number } | null = null;
  private hoveredHotspotId: string | null = null;
  public showHotspotsPinned = false;
  public showHotspotsHold = false;
  public isDraggingItem = false;

  public api: GameAPI;

  constructor(canvas: HTMLCanvasElement, hooks: UIHooks) {
    this.canvas = canvas;
    this.canvas.width = VIEW_W;
    this.canvas.height = VIEW_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D canvas context');
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
    this.hooks = hooks;

    this.api = {
      state: this.state,
      say: (text, speaker, portrait, onClose) => {
        this.paused = true;
        this.playSfx('talk');
        this.hooks.onDialog({ text, speaker, portrait, onClose });
      },
      ask: (req) => {
        this.paused = true;
        this.playSfx('talk');
        this.hooks.onDialog(req);
      },
      die: (title, message, quips) => {
        this.paused = true;
        this.pendingAction = null;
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
        this.hooks.onKeypad({ title, expectedCode, onSuccess, onFail });
      },
      openSlotMachine: () => {
        this.paused = true;
        this.hooks.onSlotMachine();
      },
      showToast: (text) => this.hooks.onToast(text),
      refreshUI: () => this.notifyUI(),
      saveCheckpoint: () => this.saveCheckpoint(),
      triggerVictory: () => {
        this.paused = true;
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
    this.enterRoom('arcada_closet', ROOM_MAP.arcada_closet.defaultSpawn, true);
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public setVerb(verb: Verb, item?: ItemId): void {
    // Clicking the already-selected item again un-equips it back to Smart mode!
    if (verb === 'item' && item && this.state.selectedVerb === 'item' && this.state.selectedItem === item) {
      this.state.selectedVerb = 'smart';
      this.state.selectedItem = null;
    } else {
      this.state.selectedVerb = verb;
      this.state.selectedItem = verb === 'item' ? item ?? null : null;
    }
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
      restored.hazard.spiderY = 120;
      restored.hazard.acidDropY = 46;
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
      if (!this.state.selectedVerb) this.state.selectedVerb = 'smart';
      this.state.started = true;
      this.api.state = this.state;
      this.paused = false;
      this.pendingAction = null;
      this.hooks.onDeath(null);
      this.hooks.onDialog(null);
      this.hooks.onKeypad(null);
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

  private getSmartActionPrefix(hs: Hotspot): string {
    if (hs.cursor === 'exit') return '🚪 Jít';
    if (hs.onTalk && !hs.onWalk && (hs.id.includes('npc') || hs.id.includes('elder') || hs.id.includes('barman') || hs.id.includes('bartender') || hs.id.includes('trader') || hs.id.includes('quartermaster') || hs.id.includes('band'))) {
      return '💬 Mluvit';
    }
    if (hs.onDo) return '✋ Použít';
    if (hs.onTalk) return '💬 Mluvit';
    return '👁️ Prozkoumat';
  }

  public describeHover(canvasX: number, canvasY: number, overrideItem?: ItemId): HoverInfo | null {
    if (!this.state.started || this.paused) return null;
    const hs = this.findHotspotAt(canvasX, canvasY);
    if (!hs) {
      if (overrideItem) {
        return { primary: `🎒 Přetáhni „${ITEMS[overrideItem].name}“ na objekt ve scéně`, isHotspot: false, isExit: false };
      }
      if (this.state.selectedVerb === 'item' && this.state.selectedItem) {
        return {
          primary: `✋ Použít ${ITEMS[this.state.selectedItem].name} na...`,
          secondary: 'P. klik: Zrušit',
          isHotspot: false,
          isExit: false,
        };
      }
      return null;
    }

    const activeItem = overrideItem ?? (this.state.selectedVerb === 'item' ? this.state.selectedItem : null);
    if (activeItem) {
      return {
        primary: `✋ Použít ${ITEMS[activeItem].name} → ${hs.name}`,
        secondary: overrideItem ? 'Pusť pro použití' : 'P. klik: Zrušit předmět',
        isHotspot: true,
        isExit: false,
      };
    }

    const verb = this.state.selectedVerb;
    if (verb === 'smart') {
      const prefix = this.getSmartActionPrefix(hs);
      const sec = hs.onLook && prefix !== '👁️ Prozkoumat' ? 'P. klik: Prozkoumat' : undefined;
      return {
        primary: `${prefix}: ${hs.name}`,
        secondary: sec,
        isHotspot: true,
        isExit: hs.cursor === 'exit',
      };
    }

    const verbPrefix: Record<Exclude<Verb, 'smart' | 'item'>, string> = {
      walk: '🚶 Jít k',
      look: '👁️ Prozkoumat',
      do: '✋ Použít',
      talk: '💬 Mluvit',
      smell: '👃 Čichat',
      taste: '👅 Ochutnat',
    };
    const label = verb === 'item' ? '✋ Použít' : verbPrefix[verb];
    return {
      primary: `${label}: ${hs.name}`,
      secondary: 'P. klik: Prozkoumat / Zpět',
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
      this.pendingAction = null;
      this.state.roger.walking = false;
      if (hs.onWalk) hs.onWalk(this.api);
      else if (hs.onDo) hs.onDo(this.api);
    }
  }

  public useItemAt(itemId: ItemId, canvasX: number, canvasY: number): void {
    if (!this.state.started || this.paused) return;
    audio.unlock();
    const hs = this.findHotspotAt(canvasX, canvasY);
    if (!hs) {
      this.hooks.onToast(`Přetáhni „${ITEMS[itemId].name}“ přímo na nějaký objekt ve scéně.`);
      return;
    }
    const prevVerb = this.state.selectedVerb;
    const prevItem = this.state.selectedItem;
    this.state.selectedVerb = 'item';
    this.state.selectedItem = itemId;
    this.interactWithHotspot(hs, () => {
      // Return cleanly to smart mode after drag-drop use!
      if (this.state.selectedItem === itemId) {
        this.state.selectedVerb = prevVerb === 'item' ? 'smart' : prevVerb;
        this.state.selectedItem = prevVerb === 'item' ? null : prevItem;
        this.notifyUI();
      }
    });
  }

  public handlePointerDown(canvasX: number, canvasY: number, button: number): void {
    audio.unlock();
    if (!this.state.started || this.paused) return;

    const room = this.currentRoom;

    // Comfortable Right-Click:
    // 1. If holding an inventory item -> put it away cleanly back to Smart mode!
    // 2. Else if hovering a hotspot -> immediately LOOK at it!
    // 3. Else if on a specific verb -> reset back to Smart mode!
    if (button === 2) {
      if (this.state.selectedVerb === 'item') {
        this.state.selectedVerb = 'smart';
        this.state.selectedItem = null;
        this.playSfx('click');
        this.notifyUI();
        return;
      }
      const hs = this.findHotspotAt(canvasX, canvasY);
      if (hs) {
        this.playSfx('click');
        if (hs.onLook) hs.onLook(this.api);
        else this.api.say(`Prohlížíš si: ${hs.name}.`);
        return;
      }
      if (this.state.selectedVerb !== 'smart') {
        this.state.selectedVerb = 'smart';
        this.playSfx('click');
        this.notifyUI();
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

    const hs = this.findHotspotAt(canvasX, canvasY);
    if (hs) {
      this.interactWithHotspot(hs);
      return;
    }

    // Clicked empty floor -> walk there in Smart or Walk mode!
    if (this.state.selectedVerb === 'smart' || this.state.selectedVerb === 'walk') {
      this.clickMarker = { x: canvasX, y: canvasY, ttl: 0.45 };
      this.walkTo(canvasX, canvasY);
    } else if (this.state.selectedVerb === 'look') {
      this.api.say(`${room.title} — ${room.subtitle}. Nic zvláštního přesně tady nevidíš.`);
    } else if (this.state.selectedVerb === 'smell') {
      this.api.say('Přičichl jsi ke vzduchu. Voní po dobrodružství a troše spálených obvodů.');
    } else if (this.state.selectedVerb === 'taste') {
      this.api.say('Olizovat podlahy cizích lodí a planet nepatří do tvé pracovní náplně!');
    } else if (this.state.selectedVerb === 'item') {
      // Clicking floor while holding an item gently walks there without losing item
      this.clickMarker = { x: canvasX, y: canvasY, ttl: 0.45 };
      this.walkTo(canvasX, canvasY);
    } else {
      this.clickMarker = { x: canvasX, y: canvasY, ttl: 0.45 };
      this.walkTo(canvasX, canvasY);
    }
  }

  public handlePointerUp(): void {
    this.mouseDownX = null;
  }

  public runParser(command: string): void {
    if (!this.state.started || this.paused) return;
    audio.unlock();
    executeParserCommand(command, this.currentRoom, this.api, {
      openInventory: this.hooks.openInventory,
      openSaveLoad: this.hooks.openSaveLoad,
      openHint: this.hooks.openHint,
    });
  }

  private findHotspotAt(x: number, y: number): Hotspot | null {
    const room = this.currentRoom;
    for (let i = room.hotspots.length - 1; i >= 0; i--) {
      const h = room.hotspots[i];
      if (h.visible && !h.visible(this.state)) continue;
      if (h.rect.w <= 0 || h.rect.h <= 0) continue;
      if (x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) {
        return h;
      }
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

  private interactWithHotspot(hs: Hotspot, afterExecute?: () => void): void {
    const verb = this.state.selectedVerb;
    const selectedItem = this.state.selectedItem;

    const execute = () => {
      if (verb === 'smart') {
        if (hs.cursor === 'exit') {
          if (hs.onWalk) hs.onWalk(this.api);
          else if (hs.onDo) hs.onDo(this.api);
        } else if (hs.onDo) {
          hs.onDo(this.api);
        } else if (hs.onTalk) {
          hs.onTalk(this.api);
        } else if (hs.onWalk) {
          hs.onWalk(this.api);
        } else if (hs.onLook) {
          hs.onLook(this.api);
        }
      } else if (verb === 'look') {
        if (hs.onLook) hs.onLook(this.api);
        else this.api.say(`Prohlížíš si: ${hs.name}.`);
      } else if (verb === 'do') {
        if (hs.onDo) hs.onDo(this.api);
        else if (hs.onWalk) hs.onWalk(this.api);
        else this.api.say(`S „${hs.name}“ teď nic neuděláš.`);
      } else if (verb === 'talk') {
        if (hs.onTalk) hs.onTalk(this.api);
        else this.api.say(`Mluvit na „${hs.name}“? Roger si chvíli povídal sám se sebou, ale odpovědi se nedočkal.`);
      } else if (verb === 'smell') {
        if (hs.onSmell) hs.onSmell(this.api);
        else this.api.say(`Přičichl jsi k „${hs.name}“. Nic podezřelého.`);
      } else if (verb === 'taste') {
        if (hs.onTaste) hs.onTaste(this.api);
        else this.api.say(`Opravdu nechceš olizovat „${hs.name}“!`);
      } else if (verb === 'walk') {
        if (hs.onWalk) hs.onWalk(this.api);
        else if (hs.cursor === 'exit' && hs.onDo) hs.onDo(this.api);
        else if (hs.onLook) hs.onLook(this.api);
      } else if (verb === 'item' && selectedItem) {
        let handled: boolean | void = false;
        if (hs.onUseItem) {
          handled = hs.onUseItem(this.api, selectedItem);
        }
        if (handled === false) {
          this.api.say(`Použít „${ITEMS[selectedItem].name}“ na „${hs.name}“ nijak nepomohlo.`);
        }
      }
      if (afterExecute) afterExecute();
    };

    const isRangedItem =
      verb === 'item' &&
      (selectedItem === 'pulseray' || selectedItem === 'grenade' || selectedItem === 'water_capsule');

    const isInstantSmartLook = verb === 'smart' && !hs.onDo && !hs.onWalk && !hs.onTalk;

    if (
      verb === 'look' ||
      verb === 'talk' ||
      isRangedItem ||
      isInstantSmartLook ||
      !hs.walkTo ||
      this.currentRoom.hideRoger
    ) {
      execute();
    } else {
      const dist = Math.hypot(hs.walkTo.x - this.state.roger.x, hs.walkTo.y - this.state.roger.y);
      if (dist < 16) {
        execute();
      } else {
        this.clickMarker = { x: hs.walkTo.x, y: hs.walkTo.y, ttl: 0.45 };
        this.walkTo(hs.walkTo.x, hs.walkTo.y, execute);
      }
    }
  }

  private update(dt: number): void {
    if (this.clickMarker) {
      this.clickMarker.ttl -= dt;
      if (this.clickMarker.ttl <= 0) this.clickMarker = null;
    }

    if (!this.state.started || this.paused) return;

    this.state.playTimeSeconds += dt;
    this.state.roomTime += dt;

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

      const speed = 112;
      if (kx !== 0 || ky !== 0) {
        this.pendingAction = null;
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

  private playStepSound(dt: number): void {
    this.stepSoundCooldown -= dt;
    if (this.stepSoundCooldown <= 0) {
      this.playSfx('step');
      this.stepSoundCooldown = 0.21;
    }
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    const room = this.currentRoom;

    room.renderBg(ctx, this.state, this.totalTime);

    // Subtle click-to-walk target pulse on floor
    if (this.clickMarker && this.state.started) {
      const m = this.clickMarker;
      const alpha = Math.max(0, m.ttl / 0.45);
      const r = 2 + (1 - alpha) * 5;
      ctx.strokeStyle = `rgba(72, 232, 255, ${alpha})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(m.x - r), Math.round(m.y - r * 0.5), Math.round(r * 2), Math.round(r));
    }

    // Roger Wilco with perspective depth scaling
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
    }

    if (room.renderFg) {
      room.renderFg(ctx, this.state, this.totalTime);
    }

    // Subtle highlight for currently hovered hotspot when dragging or holding an item,
    // OR full hotspot highlight overlay when Alt is held or "Objekty" toggle is on!
    if (this.state.started && !room.isMinigame) {
      const showAll = this.showHotspotsPinned || this.showHotspotsHold;
      const highlightHovered = this.isDraggingItem || this.state.selectedVerb === 'item';

      for (const h of room.hotspots) {
        if (h.visible && !h.visible(this.state)) continue;
        if (h.rect.w <= 0 || h.rect.h <= 0) continue;
        const isHov = h.id === this.hoveredHotspotId;
        if (!showAll && !(highlightHovered && isHov)) continue;

        const { x, y, w, h: rh } = h.rect;
        const color = isHov ? '#ffe848' : h.cursor === 'exit' ? '#48ff98' : '#48e8ff';
        const c = 4; // corner bracket length
        rect(ctx, x, y, c, 1, color);
        rect(ctx, x, y, 1, c, color);
        rect(ctx, x + w - c, y, c, 1, color);
        rect(ctx, x + w - 1, y, 1, c, color);
        rect(ctx, x, y + rh - 1, c, 1, color);
        rect(ctx, x, y + rh - c, 1, c, color);
        rect(ctx, x + w - c, y + rh - 1, c, 1, color);
        rect(ctx, x + w - 1, y + rh - c, 1, c, color);

        if (isHov) {
          strokeRect(ctx, x, y, w, rh, 'rgba(255, 232, 72, 0.55)');
        }
      }
    }
  }

  private notifyUI(): void {
    this.hooks.onStateChange(this.state, this.currentRoom);
  }
}
