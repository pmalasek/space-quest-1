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
import { VIEW_H, VIEW_W, drawRoger } from './pixel';

const SAVE_PREFIX = 'sq1_vga_save_slot_';

export interface SaveSlotSummary {
  slot: number;
  exists: boolean;
  title?: string;
  score?: number;
  savedAt?: string;
}

export interface UIHooks {
  onStateChange: (state: GameState, room: RoomDef) => void;
  onDialog: (req: DialogRequest | null) => void;
  onDeath: (info: DeathInfo | null) => void;
  onKeypad: (cfg: { title: string; expectedCode: string; onSuccess: () => void; onFail: () => void } | null) => void;
  onSlotMachine: () => void;
  onToast: (text: string) => void;
  onHoverChange: (label: string) => void;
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
    selectedVerb: 'walk',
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
          this.state.selectedVerb = 'walk';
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
    this.state.selectedVerb = verb;
    this.state.selectedItem = verb === 'item' ? item ?? null : null;
    this.playSfx('click');
    this.notifyUI();
  }

  public cycleVerb(): void {
    const order: Verb[] = ['walk', 'look', 'do', 'talk', 'smell', 'taste'];
    const idx = order.indexOf(this.state.selectedVerb);
    const next = order[(idx + 1) % order.length];
    this.setVerb(next);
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

  public handlePointerMove(canvasX: number, canvasY: number): void {
    if (!this.state.started || this.paused) {
      this.hooks.onHoverChange('');
      return;
    }
    const hs = this.findHotspotAt(canvasX, canvasY);
    this.hooks.onHoverChange(hs ? hs.name : '');
  }

  public handlePointerDown(canvasX: number, canvasY: number, button: number): void {
    audio.unlock();
    if (!this.state.started || this.paused) return;
    if (button === 2) {
      this.cycleVerb();
      return;
    }

    const room = this.currentRoom;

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

    // Clicked empty floor -> walk there if verb is walk (or look gives generic desc)
    if (this.state.selectedVerb === 'walk') {
      this.walkTo(canvasX, canvasY);
    } else if (this.state.selectedVerb === 'look') {
      this.api.say(`${room.title} — ${room.subtitle}. Nic zvláštního přesně tady nevidíš.`);
    } else if (this.state.selectedVerb === 'smell') {
      this.api.say('Přičichl jsi ke vzduchu. Voní po dobrodružství a troše spálených obvodů.');
    } else if (this.state.selectedVerb === 'taste') {
      this.api.say('Olizovat podlahy cizích lodí a planet nepatří do tvé pracovní náplně!');
    } else {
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
    // Check in reverse so foreground hotspots win
    for (let i = room.hotspots.length - 1; i >= 0; i--) {
      const h = room.hotspots[i];
      if (h.visible && !h.visible(this.state)) continue;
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

  private interactWithHotspot(hs: Hotspot): void {
    const verb = this.state.selectedVerb;
    const execute = () => {
      if (verb === 'look') {
        if (hs.onLook) hs.onLook(this.api);
        else this.api.say(`Prohlížíš si: ${hs.name}.`);
        return;
      }
      if (verb === 'do') {
        if (hs.onDo) hs.onDo(this.api);
        else if (hs.onWalk) hs.onWalk(this.api);
        else this.api.say(`S „${hs.name}“ teď nic neuděláš.`);
        return;
      }
      if (verb === 'talk') {
        if (hs.onTalk) hs.onTalk(this.api);
        else this.api.say(`Mluvit na „${hs.name}“? Roger si chvíli povídal sám se sebou, ale odpovědi se nedočkal.`);
        return;
      }
      if (verb === 'smell') {
        if (hs.onSmell) hs.onSmell(this.api);
        else this.api.say(`Přičichl jsi k „${hs.name}“. Nic podezřelého.`);
        return;
      }
      if (verb === 'taste') {
        if (hs.onTaste) hs.onTaste(this.api);
        else this.api.say(`Opravdu nechceš olizovat „${hs.name}“!`);
        return;
      }
      if (verb === 'walk') {
        if (hs.onWalk) hs.onWalk(this.api);
        else if (hs.cursor === 'exit' && hs.onDo) hs.onDo(this.api);
        else if (hs.onLook) hs.onLook(this.api);
        return;
      }
      if (verb === 'item' && this.state.selectedItem) {
        const item = this.state.selectedItem;
        if (hs.onUseItem) {
          const handled = hs.onUseItem(this.api, item);
          if (handled !== false) return;
        }
        this.api.say(`Použít „${ITEMS[item].name}“ na „${hs.name}“ nijak nepomohlo.`);
      }
    };

    // Immediate look/talk/smell or ranged weapons (pulseray/grenade/water_capsule) don't force Roger into danger!
    const isRangedItem =
      verb === 'item' &&
      (this.state.selectedItem === 'pulseray' ||
        this.state.selectedItem === 'grenade' ||
        this.state.selectedItem === 'water_capsule');

    if (verb === 'look' || verb === 'talk' || isRangedItem || !hs.walkTo || this.currentRoom.hideRoger) {
      execute();
    } else {
      const dist = Math.hypot(hs.walkTo.x - this.state.roger.x, hs.walkTo.y - this.state.roger.y);
      if (dist < 14) {
        execute();
      } else {
        this.walkTo(hs.walkTo.x, hs.walkTo.y, execute);
      }
    }
  }

  private update(dt: number): void {
    if (!this.state.started || this.paused) return;

    this.state.playTimeSeconds += dt;
    this.state.roomTime += dt;

    // Timers (Arcada & Deltaur self-destruct!)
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

    // Skimmer steering
    if (room.isMinigame) {
      let moveX = 0;
      if (this.keysPressed.has('arrowleft') || this.keysPressed.has('a')) moveX -= 1;
      if (this.keysPressed.has('arrowright') || this.keysPressed.has('d')) moveX += 1;
      if (this.mouseDownX !== null) {
        if (this.mouseDownX < this.state.hazard.skimmerX - 6) moveX = -1;
        else if (this.mouseDownX > this.state.hazard.skimmerX + 6) moveX = 1;
      }
      this.state.hazard.skimmerX = Math.max(26, Math.min(VIEW_W - 26, this.state.hazard.skimmerX + moveX * 145 * dt));
    } else if (!room.hideRoger) {
      // Keyboard direct walking overrides click path
      let kx = 0;
      let ky = 0;
      if (this.keysPressed.has('arrowleft') || this.keysPressed.has('a')) kx -= 1;
      if (this.keysPressed.has('arrowright') || this.keysPressed.has('d')) kx += 1;
      if (this.keysPressed.has('arrowup') || this.keysPressed.has('w')) ky -= 1;
      if (this.keysPressed.has('arrowdown') || this.keysPressed.has('s')) ky += 1;

      const speed = 78;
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
        this.state.roger.walkFrame += dt * 7;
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
          this.state.roger.walkFrame += dt * 7;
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
      this.stepSoundCooldown = 0.24;
    }
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    const room = this.currentRoom;

    // Background scene
    room.renderBg(ctx, this.state, this.totalTime);

    // Roger Wilco with perspective depth scaling!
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

    // Foreground dynamic entities (enemies, etc.)
    if (room.renderFg) {
      room.renderFg(ctx, this.state, this.totalTime);
    }
  }

  private notifyUI(): void {
    this.hooks.onStateChange(this.state, this.currentRoom);
  }
}
