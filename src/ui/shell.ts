import { ITEMS, drawItemIcon } from '../data/items';
import { audio } from '../engine/audio';
import { ContextMenuRequest, HoverInfo, SpaceQuestEngine } from '../engine/game';
import { VIEW_H, VIEW_W } from '../engine/pixel';
import { AppRoute, EPISODES, EPISODE_LIST, getRouteFromLocation, pushRoute } from '../episodes';
import { DeathInfo, DialogRequest, GameId, GameState, ItemId, RoomDef, TextPromptConfig } from '../types';

const PORTRAIT_ICONS: Record<string, string> = {
  roger: '🧑‍🚀',
  narrator: '📜',
  elder: '👽',
  barman: '🐙',
  tiny: '🤵',
  sarien: '🪖',
  computer: '🖥️',
  trader: '🕶️',
  quartermaster: '🤖',
  vohaul: '🧪',
  boss: '📢',
  droid: '🤖',
  salesman: '💼',
  siren: '👾',
  terminator: '🕶️',
  fester: '👽',
  elmo: '😈',
  andromeda: '👨‍💻',
  cashier: '🍔',
  rat: '🐀',
};

export function mountGameShell(root: HTMLElement): void {
  root.innerHTML = `
    <div class="sq-app" id="sq-app" data-episode="hub">
      <!-- Sleek SCI0 Desktop App Header Bar (No cluttered 7-verb toolbar!) -->
      <header class="sq-appbar">
        <div class="sq-appbar-left">
          <button class="sq-hub-btn" id="btn-episode-hub" title="Zpět na rozcestník epizod (/)">← Epizody</button>
          <div class="sq-divider"></div>
          <button class="sq-brand sq-brand-btn" id="btn-episode-title" title="Titulní obrazovka aktuální epizody">
            <span class="sq-brand-icon" id="sq-brand-icon">🚀</span>
            <span class="sq-brand-name" id="sq-brand-name">SPACE QUEST</span>
          </button>
          <div class="sq-divider"></div>
          <span class="sq-act-badge" id="sq-act-badge">AKT 1</span>
          <div class="sq-loc-info">
            <span class="sq-room-title" id="sq-room-title">Rozcestník epizod</span>
            <span class="sq-room-sub" id="sq-room-sub">SCI0 EGA Edition</span>
          </div>
        </div>

        <div class="sq-appbar-right">
          <span class="sq-timer hidden" id="sq-timer">☢️ 10:00</span>
          <span class="sq-thirst hidden" id="sq-thirst" title="Žízeň v poušti Kerony — napij se z Polní čutory!">
            <span id="sq-thirst-label">💧 Žízeň</span>
            <span class="sq-thirst-bar"><span class="sq-thirst-fill" id="sq-thirst-fill"></span></span>
          </span>
          <span class="sq-stat-pill sq-bz" id="sq-bz" title="Buckazoidy">💰 0 BZ</span>
          <span class="sq-stat-pill sq-score" id="sq-score" title="Skóre">⭐ 0 / 242</span>
          <div class="sq-divider"></div>
          <button class="sq-tool-btn" id="btn-hotspots" title="Zvýraznit aktivní objekty ve scéně (Alt / Tab)">🔍 Objekty</button>
          <button class="sq-tool-btn" id="btn-hint" title="Kniha nápověd">💡 Nápověda</button>
          <button class="sq-tool-btn" id="btn-saveload" title="Uložit / Načíst pozici (F5)">💾 Pozice</button>
          <button class="sq-tool-btn mobile-only" id="btn-mobile-inv" title="Otevřít batoh">🎒 Batoh</button>
          <button class="sq-tool-btn icon-only" id="btn-parser-toggle" title="Zobrazit/skrýt textový parser">⌨️</button>
          <button class="sq-tool-btn icon-only" id="btn-crt" title="CRT skenovací linky">📺</button>
          <button class="sq-tool-btn icon-only" id="btn-mute" title="Zvuk a hudba">🔊</button>
        </div>
      </header>

      <!-- Full-Height Application Workspace -->
      <div class="sq-workspace">
        <!-- Main Stage Column (Maximized SQ3 EGA Viewport!) -->
        <section class="sq-stage-col">
          <div class="sq-viewport-area" id="sq-viewport-area">
            <div class="sq-canvas-frame" id="sq-canvas-frame">
              <canvas id="sq-canvas" width="${VIEW_W}" height="${VIEW_H}"></canvas>
              <div class="sq-crt-overlay" id="sq-crt-overlay"></div>
              <div class="sq-cursor-tip hidden" id="sq-cursor-tip"></div>
              <div class="sq-context-menu hidden" id="sq-context-menu"></div>
              <div class="sq-toast hidden" id="sq-toast"></div>
            </div>

            <!-- Dynamic Episode Hub & Dedicated Episode Title Screen Overlay -->
            <div class="sq-overlay sq-title-screen" id="sq-title-screen"></div>

            <!-- Modal Container -->
            <div class="sq-overlay hidden" id="sq-modal-overlay"></div>
          </div>

          <!-- Docked Retro SQ3 Parser Prompt -->
          <form class="sq-parser-bar" id="sq-parser-form" autocomplete="off">
            <span class="sq-parser-badge">SQ3 PARSER</span>
            <span class="sq-parser-prompt">&gt;</span>
            <input
              type="text"
              id="sq-parser-input"
              class="sq-parser-input"
              placeholder="Volitelný příkaz (např. rozhledni se, vezmi mop, otevri dvere, pouzij vodu na orat, napoveda)..."
            />
            <button type="submit" class="sq-parser-submit">Enter ↵</button>
          </form>
        </section>

        <!-- Always-Visible Docked Backpack & Notes Sidebar (Desktop >= 960px) -->
        <aside class="sq-sidebar" id="sq-sidebar">
          <div class="sq-held-bar hidden" id="sq-held-bar">
            <canvas id="held-item-canvas" width="24" height="24"></canvas>
            <div class="sq-held-info">
              <span class="sq-held-tag">POUŽÍT NA OBJEKT VE SCÉNĚ</span>
              <strong id="sq-held-name">—</strong>
            </div>
            <button class="sq-held-cancel" id="btn-held-cancel" title="Odložit zpět do batohu (Pravý klik)">✕</button>
          </div>

          <div class="sq-side-section sq-backpack-section">
            <div class="sq-side-header">
              <span>🎒 Batoh</span>
              <span class="sq-side-count" id="sq-inv-count">0 věcí</span>
            </div>
            <div class="sq-side-hint">Klikni nebo přetáhni věc na objekt ve hře</div>
            <div class="sq-side-grid" id="sq-side-grid"></div>
          </div>

          <div class="sq-side-section sq-inspector-section" id="sq-inspector-section">
            <div class="sq-inspector-title" id="sq-insp-title">Batoh</div>
            <div class="sq-inspector-desc" id="sq-insp-desc">
              Až něco sebereš, zobrazí se to tady. Kliknutím věc vezmeš do ruky, nebo ji přetáhni myší přímo do scény.
            </div>
            <div class="sq-inspector-actions hidden" id="sq-insp-actions">
              <button class="sq-mini-btn primary" id="btn-insp-equip">✋ Použít</button>
              <button class="sq-mini-btn hidden" id="btn-insp-drink" title="Napít se z čutory">💧 Napít se</button>
              <button class="sq-mini-btn hidden" id="btn-insp-rub" title="Potřít se bobulemi proti bažinné příšeře">🫐 Potřít se</button>
              <button class="sq-mini-btn" id="btn-insp-smell" title="Přičichnout">👃</button>
              <button class="sq-mini-btn" id="btn-insp-taste" title="Ochutnat">👅</button>
            </div>
          </div>

          <div class="sq-side-section sq-notes-section">
            <div class="sq-side-header">
              <span>📋 Deník &amp; Ovládání</span>
              <span class="sq-deaths-badge" id="sq-deaths-badge">☠️ 0</span>
            </div>
            <div class="sq-code-pill hidden" id="sq-cartridge-pill">📼 Kazeta v archivu: <strong>ASTRAL BODY</strong></div>
            <div class="sq-code-pill hidden" id="sq-code-pill">🔑 Kód generátoru: <strong>6858</strong></div>
            <div class="sq-code-pill hidden" id="sq-pin42-pill">🔢 PIN skříňky #42: <strong>4207</strong></div>
            <div class="sq-code-pill hidden" id="sq-laserpin-pill">🔐 PIN laserů: <strong>7391</strong></div>
            <div class="sq-code-pill hidden" id="sq-enlarge-pill">📖 Heslo Zvětšovače: <strong>ENLARGE</strong></div>
            <div class="sq-quick-keys">
              <span><b>Klik na zem</b> chůze</span>
              <span><b>Klik na objekt</b> menu akcí</span>
              <span><b>Pravý klik</b> prozkoumat</span>
              <span><b>2× klik dveře</b> hned projít</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  `;

  const appRoot = root.querySelector<HTMLDivElement>('#sq-app')!;
  const canvas = root.querySelector<HTMLCanvasElement>('#sq-canvas')!;
  const canvasFrame = root.querySelector<HTMLDivElement>('#sq-canvas-frame')!;
  const cursorTip = root.querySelector<HTMLDivElement>('#sq-cursor-tip')!;
  const contextMenuEl = root.querySelector<HTMLDivElement>('#sq-context-menu')!;
  const toastEl = root.querySelector<HTMLDivElement>('#sq-toast')!;
  const titleScreen = root.querySelector<HTMLDivElement>('#sq-title-screen')!;
  const modalOverlay = root.querySelector<HTMLDivElement>('#sq-modal-overlay')!;
  const parserForm = root.querySelector<HTMLFormElement>('#sq-parser-form')!;
  const parserInput = root.querySelector<HTMLInputElement>('#sq-parser-input')!;

  const brandIcon = root.querySelector<HTMLSpanElement>('#sq-brand-icon')!;
  const brandName = root.querySelector<HTMLSpanElement>('#sq-brand-name')!;
  const actBadge = root.querySelector<HTMLSpanElement>('#sq-act-badge')!;
  const roomTitle = root.querySelector<HTMLSpanElement>('#sq-room-title')!;
  const roomSub = root.querySelector<HTMLSpanElement>('#sq-room-sub')!;
  const scoreEl = root.querySelector<HTMLSpanElement>('#sq-score')!;
  const bzEl = root.querySelector<HTMLSpanElement>('#sq-bz')!;
  const timerEl = root.querySelector<HTMLSpanElement>('#sq-timer')!;
  const thirstEl = root.querySelector<HTMLSpanElement>('#sq-thirst')!;
  const thirstLabel = root.querySelector<HTMLSpanElement>('#sq-thirst-label')!;
  const thirstFill = root.querySelector<HTMLSpanElement>('#sq-thirst-fill')!;

  const sideGrid = root.querySelector<HTMLDivElement>('#sq-side-grid')!;
  const invCountEl = root.querySelector<HTMLSpanElement>('#sq-inv-count')!;
  const heldBar = root.querySelector<HTMLDivElement>('#sq-held-bar')!;
  const heldCanvas = root.querySelector<HTMLCanvasElement>('#held-item-canvas')!;
  const heldName = root.querySelector<HTMLElement>('#sq-held-name')!;
  const inspTitle = root.querySelector<HTMLDivElement>('#sq-insp-title')!;
  const inspDesc = root.querySelector<HTMLDivElement>('#sq-insp-desc')!;
  const inspActions = root.querySelector<HTMLDivElement>('#sq-insp-actions')!;
  const codePill = root.querySelector<HTMLDivElement>('#sq-code-pill')!;
  const cartridgePill = root.querySelector<HTMLDivElement>('#sq-cartridge-pill')!;
  const pin42Pill = root.querySelector<HTMLDivElement>('#sq-pin42-pill')!;
  const laserPinPill = root.querySelector<HTMLDivElement>('#sq-laserpin-pill')!;
  const enlargePill = root.querySelector<HTMLDivElement>('#sq-enlarge-pill')!;
  const drinkBtn = root.querySelector<HTMLButtonElement>('#btn-insp-drink')!;
  const rubBtn = root.querySelector<HTMLButtonElement>('#btn-insp-rub')!;
  const deathsBadge = root.querySelector<HTMLSpanElement>('#sq-deaths-badge')!;

  const crtOverlay = root.querySelector<HTMLDivElement>('#sq-crt-overlay')!;
  const btnMute = root.querySelector<HTMLButtonElement>('#btn-mute')!;
  const btnHotspots = root.querySelector<HTMLButtonElement>('#btn-hotspots')!;
  const btnHub = root.querySelector<HTMLButtonElement>('#btn-episode-hub')!;

  let activeRoute: AppRoute = 'hub';

  let toastTimeout: number | null = null;
  let currentDialog: DialogRequest | null = null;
  let inspectedItem: ItemId | null = null;
  let draggingItem: ItemId | null = null;
  let lastInventoryKey = '';
  let contextMenuOpen = false;
  const cmdHistory: string[] = [];
  let cmdHistoryIdx = -1;

  function showToast(text: string): void {
    toastEl.textContent = text;
    toastEl.classList.remove('hidden');
    if (toastTimeout !== null) window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
      toastEl.classList.add('hidden');
    }, 3200);
  }

  function closeContextMenu(): void {
    contextMenuOpen = false;
    contextMenuEl.classList.add('hidden');
    contextMenuEl.innerHTML = '';
  }

  function positionContextMenu(clientX: number, clientY: number): void {
    const fr = canvasFrame.getBoundingClientRect();
    const mw = contextMenuEl.offsetWidth || 200;
    const mh = contextMenuEl.offsetHeight || 130;
    let left = clientX - fr.left + 8;
    let top = clientY - fr.top + 8;
    if (left + mw > fr.width - 8) left = Math.max(8, clientX - fr.left - mw - 8);
    if (top + mh > fr.height - 8) top = Math.max(8, fr.height - mh - 8);
    contextMenuEl.style.left = `${left}px`;
    contextMenuEl.style.top = `${top}px`;
  }

  function renderContextMenu(req: ContextMenuRequest | null): void {
    if (!req) {
      closeContextMenu();
      return;
    }
    contextMenuOpen = true;
    cursorTip.classList.add('hidden');

    const inv = engine.state.inventory;
    const allowUseItem =
      inv.length > 0 &&
      req.hotspot.cursor !== 'exit' &&
      req.hotspot.id !== 'celebrate_click' &&
      req.hotspot.id !== 'skip_skimmer';

    const showMainActions = () => {
      contextMenuEl.innerHTML = `
        <div class="sq-ctx-header">${escapeHtml(req.title)}</div>
        <div class="sq-ctx-list">
          ${req.actions
            .map(
              (a, idx) => `
            <button class="sq-ctx-btn" data-ctx-idx="${idx}">
              <span class="sq-ctx-ico">${a.icon}</span>
              <span>${escapeHtml(a.label)}</span>
            </button>`
            )
            .join('')}
          ${
            allowUseItem
              ? `<div class="sq-ctx-sep"></div>
                 <button class="sq-ctx-btn sq-ctx-use-sub" id="btn-ctx-pick-item">
                   <span class="sq-ctx-ico">🎒</span>
                   <span class="sq-ctx-grow">Použít předmět...</span>
                   <span class="sq-ctx-arrow">▸</span>
                 </button>`
              : ''
          }
        </div>
      `;
      contextMenuEl.classList.remove('hidden');
      positionContextMenu(req.clientX, req.clientY);

      contextMenuEl.querySelectorAll<HTMLButtonElement>('[data-ctx-idx]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = Number(btn.dataset.ctxIdx);
          const action = req.actions[idx];
          closeContextMenu();
          engine.executeHotspotAction(req.hotspot, action);
        });
      });

      contextMenuEl.querySelector('#btn-ctx-pick-item')?.addEventListener('click', (e) => {
        e.stopPropagation();
        engine.playSfx('click');
        showItemPicker();
      });
    };

    const showItemPicker = () => {
      contextMenuEl.innerHTML = `
        <div class="sq-ctx-header sq-ctx-header-row">
          <button class="sq-ctx-back" id="btn-ctx-back" title="Zpět">←</button>
          <span>Použít na: ${escapeHtml(req.title)}</span>
        </div>
        <div class="sq-ctx-list sq-ctx-items-scroll">
          ${inv
            .map(
              (id) => `
            <button class="sq-ctx-btn" data-ctx-item="${id}">
              <canvas class="sq-ctx-item-ico" data-ctx-ico="${id}" width="18" height="18"></canvas>
              <span>${escapeHtml(ITEMS[id].name)}</span>
            </button>`
            )
            .join('')}
        </div>
      `;
      contextMenuEl.querySelectorAll<HTMLCanvasElement>('canvas[data-ctx-ico]').forEach((c) => {
        const id = c.dataset.ctxIco as ItemId;
        const ctx = c.getContext('2d');
        if (ctx) drawItemIcon(ctx, id, 18);
      });
      positionContextMenu(req.clientX, req.clientY);

      contextMenuEl.querySelector('#btn-ctx-back')?.addEventListener('click', (e) => {
        e.stopPropagation();
        engine.playSfx('click');
        showMainActions();
      });

      contextMenuEl.querySelectorAll<HTMLButtonElement>('[data-ctx-item]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const itemId = btn.dataset.ctxItem as ItemId;
          closeContextMenu();
          engine.useItemOnHotspot(req.hotspot, itemId);
        });
      });
    };

    showMainActions();
  }

  function closeModal(resume = true): void {
    modalOverlay.classList.add('hidden');
    modalOverlay.innerHTML = '';
    currentDialog = null;
    if (resume) engine.setPaused(false);
  }

  function updateInspector(id: ItemId | null, customText?: string): void {
    inspectedItem = id;
    if (!id || !engine.state.inventory.includes(id)) {
      inspTitle.textContent = 'Batoh';
      inspDesc.textContent =
        engine.state.inventory.length === 0
          ? 'Zatím máš prázdné kapsy. Sebrané předměty se objeví tady.'
          : 'Klikni na věc pro použití ve scéně, nebo ji rovnou přetáhni myší na objekt.';
      inspActions.classList.add('hidden');
      return;
    }
    const def = ITEMS[id];
    const isEquipped = engine.state.selectedItem === id;
    inspTitle.textContent = def.name;
    inspDesc.textContent = customText ?? def.description;
    inspActions.classList.remove('hidden');
    const equipBtn = root.querySelector<HTMLButtonElement>('#btn-insp-equip')!;
    equipBtn.textContent = isEquipped ? '↩️ Odložit' : '✋ Vzít do ruky';
    drinkBtn.classList.toggle('hidden', id !== 'canteen');
    rubBtn.classList.toggle('hidden', id !== 'sq2_berries');
  }

  function renderSidebarBackpack(state: GameState): void {
    invCountEl.textContent = `${state.inventory.length} ${state.inventory.length === 1 ? 'věc' : state.inventory.length >= 2 && state.inventory.length <= 4 ? 'věci' : 'věcí'}`;

    if (state.selectedItem) {
      heldBar.classList.remove('hidden');
      heldName.textContent = ITEMS[state.selectedItem].name;
      const hctx = heldCanvas.getContext('2d');
      if (hctx) drawItemIcon(hctx, state.selectedItem, 24);
    } else {
      heldBar.classList.add('hidden');
    }

    const invKey = `${state.inventory.join(',')}|${state.selectedItem ?? ''}`;
    if (invKey === lastInventoryKey) return;
    lastInventoryKey = invKey;

    if (state.inventory.length === 0) {
      sideGrid.innerHTML = `<div class="sq-empty-bag">Kapsy kombinézy jsou prázdné</div>`;
      updateInspector(null);
      return;
    }

    sideGrid.innerHTML = state.inventory
      .map((id) => {
        const active = state.selectedItem === id;
        return `
          <button
            class="sq-bag-tile ${active ? 'active' : ''}"
            data-bag-item="${id}"
            draggable="true"
            title="${escapeHtml(ITEMS[id].name)} — Klikni nebo přetáhni na objekt ve hře"
          >
            <canvas class="sq-bag-icon" data-bag-icon="${id}" width="32" height="32"></canvas>
            <span class="sq-bag-name">${escapeHtml(ITEMS[id].name)}</span>
          </button>
        `;
      })
      .join('');

    sideGrid.querySelectorAll<HTMLCanvasElement>('canvas[data-bag-icon]').forEach((c) => {
      const id = c.dataset.bagIcon as ItemId;
      const ctx = c.getContext('2d');
      if (ctx) drawItemIcon(ctx, id, 32);
    });

    sideGrid.querySelectorAll<HTMLButtonElement>('[data-bag-item]').forEach((btn) => {
      const id = btn.dataset.bagItem as ItemId;

      btn.addEventListener('click', () => {
        engine.selectItem(id);
        updateInspector(id);
      });

      btn.addEventListener('dblclick', () => {
        if (id === 'canteen') {
          engine.drinkFromCanteen();
        } else if (id === 'sq2_berries') {
          engine.rubBerriesOnRoger();
        } else if (id === 'sq2_whistle') {
          engine.blowWhistle();
        }
      });

      btn.addEventListener('mouseenter', () => {
        if (!engine.state.selectedItem) updateInspector(id);
      });

      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        updateInspector(id);
        engine.api.say(ITEMS[id].description, ITEMS[id].name);
      });

      btn.addEventListener('dragstart', (e) => {
        draggingItem = id;
        engine.isDraggingItem = true;
        closeContextMenu();
        updateInspector(id);
        e.dataTransfer?.setData('text/plain', id);
        if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
        canvasFrame.classList.add('drag-target');
      });

      btn.addEventListener('dragend', () => {
        draggingItem = null;
        engine.isDraggingItem = false;
        canvasFrame.classList.remove('drag-target');
        cursorTip.classList.add('hidden');
      });
    });

    if (state.selectedItem) {
      updateInspector(state.selectedItem);
    } else if (inspectedItem && state.inventory.includes(inspectedItem)) {
      updateInspector(inspectedItem);
    } else {
      updateInspector(state.inventory[state.inventory.length - 1]);
    }
  }

  function renderHoverInfo(info: HoverInfo | null, clientX?: number, clientY?: number): void {
    if (contextMenuOpen || !info) {
      cursorTip.classList.add('hidden');
      canvas.style.cursor = engine.state.selectedItem ? 'grabbing' : 'default';
      return;
    }

    canvas.style.cursor = engine.state.selectedItem || draggingItem ? 'copy' : info.isHotspot ? 'pointer' : 'default';

    cursorTip.innerHTML = info.subtitle
      ? `<strong>${escapeHtml(info.title)}</strong><span class="sq-tip-sub">${escapeHtml(info.subtitle)}</span>`
      : `<strong>${escapeHtml(info.title)}</strong>`;
    cursorTip.classList.remove('hidden');

    if (clientX !== undefined && clientY !== undefined) {
      const fr = canvasFrame.getBoundingClientRect();
      const relX = clientX - fr.left;
      const relY = clientY - fr.top;
      const tipW = cursorTip.offsetWidth || 160;
      const tipH = cursorTip.offsetHeight || 28;
      let left = relX + 14;
      let top = relY - tipH - 10;
      if (left + tipW > fr.width - 8) left = Math.max(8, relX - tipW - 14);
      if (top < 8) top = Math.min(fr.height - tipH - 8, relY + 18);
      cursorTip.style.left = `${left}px`;
      cursorTip.style.top = `${top}px`;
    }
  }

  function renderDialogModal(req: DialogRequest): void {
    currentDialog = req;
    const icon = PORTRAIT_ICONS[req.portrait ?? 'narrator'] ?? '📜';
    const speaker = req.speaker ?? 'Vypravěč';
    const hasChoices = req.choices && req.choices.length > 0;

    modalOverlay.innerHTML = `
      <div class="sq-modal sq-dialog-modal">
        <div class="sq-modal-header">
          <span class="sq-portrait">${icon}</span>
          <span class="sq-modal-title">${escapeHtml(speaker)}</span>
        </div>
        <div class="sq-modal-body sq-pre">${escapeHtml(req.text)}</div>
        <div class="sq-modal-actions ${hasChoices ? 'sq-choices-col' : ''}">
          ${
            hasChoices
              ? req.choices!
                  .map(
                    (c, idx) =>
                      `<button class="sq-choice-btn" data-choice="${idx}">${escapeHtml(c.label)}</button>`
                  )
                  .join('')
              : `<button class="sq-primary-btn" id="sq-dialog-ok">OK (Mezerník)</button>`
          }
        </div>
      </div>
    `;
    modalOverlay.classList.remove('hidden');

    if (hasChoices) {
      modalOverlay.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.choice);
          const choice = req.choices![idx];
          closeModal(true);
          choice.action(engine.api);
        });
      });
    } else {
      const dismiss = () => {
        const cb = req.onClose;
        closeModal(true);
        if (cb) cb();
      };
      const okBtn = modalOverlay.querySelector<HTMLButtonElement>('#sq-dialog-ok')!;
      okBtn.focus();
      okBtn.addEventListener('click', dismiss);
      modalOverlay.onclick = (e) => {
        if (e.target === modalOverlay) {
          modalOverlay.onclick = null;
          dismiss();
        }
      };
    }
  }

  function renderDeathModal(info: DeathInfo): void {
    modalOverlay.onclick = null;
    modalOverlay.innerHTML = `
      <div class="sq-modal sq-death-modal">
        <div class="sq-death-skull">☠️</div>
        <h2 class="sq-death-title">${escapeHtml(info.title)}</h2>
        <p class="sq-modal-body">${escapeHtml(info.message)}</p>
        ${info.quips ? `<div class="sq-death-tip">💡 ${escapeHtml(info.quips)}</div>` : ''}
        <div class="sq-modal-actions">
          <button class="sq-primary-btn" id="btn-retry-checkpoint">🔄 Zkusit znovu (před smrtí)</button>
          <button class="sq-secondary-btn" id="btn-death-load">📂 Načíst pozici</button>
          <button class="sq-secondary-btn" id="btn-death-new">🆕 Nová hra</button>
        </div>
      </div>
    `;
    modalOverlay.classList.remove('hidden');

    modalOverlay.querySelector('#btn-retry-checkpoint')?.addEventListener('click', () => {
      if (!engine.restoreCheckpoint()) engine.startNewGame(engine.state.gameId);
    });
    modalOverlay.querySelector('#btn-death-load')?.addEventListener('click', () => openSaveLoadModal());
    modalOverlay.querySelector('#btn-death-new')?.addEventListener('click', () => {
      closeModal(false);
      engine.startNewGame(engine.state.gameId);
    });
  }

  function openInventoryModal(): void {
    if (!engine.state.started) return;
    modalOverlay.onclick = null;
    closeContextMenu();
    engine.setPaused(true);
    const inv = engine.state.inventory;

    modalOverlay.innerHTML = `
      <div class="sq-modal sq-inv-modal">
        <div class="sq-modal-header">
          <span class="sq-portrait">🎒</span>
          <span class="sq-modal-title">Batoh (${inv.length} věcí • ${engine.state.buckazoids} BZ)</span>
          <button class="sq-close-x" id="btn-inv-close">✕</button>
        </div>
        ${
          inv.length === 0
            ? `<div class="sq-modal-body">Kapsy tvé kombinézy jsou úplně prázdné.</div>`
            : `<div class="sq-inv-grid">
                ${inv
                  .map(
                    (id) => `
                  <button class="sq-inv-card ${engine.state.selectedItem === id ? 'selected' : ''}" data-item="${id}">
                    <canvas class="sq-inv-icon" data-icon="${id}" width="32" height="32"></canvas>
                    <span class="sq-inv-name">${escapeHtml(ITEMS[id].name)}</span>
                  </button>`
                  )
                  .join('')}
              </div>
              <div class="sq-inv-detail" id="sq-inv-detail">Vyber předmět.</div>`
        }
        <div class="sq-modal-actions" id="sq-inv-actions">
          <button class="sq-secondary-btn" id="btn-inv-done">Zavřít</button>
        </div>
      </div>
    `;
    modalOverlay.classList.remove('hidden');

    modalOverlay.querySelectorAll<HTMLCanvasElement>('canvas[data-icon]').forEach((c) => {
      const id = c.dataset.icon as ItemId;
      const ctx = c.getContext('2d');
      if (ctx) drawItemIcon(ctx, id, 32);
    });

    const detailEl = modalOverlay.querySelector<HTMLDivElement>('#sq-inv-detail');
    const actionsEl = modalOverlay.querySelector<HTMLDivElement>('#sq-inv-actions');

    const selectPreview = (id: ItemId) => {
      const def = ITEMS[id];
      if (detailEl) detailEl.innerHTML = `<strong>${escapeHtml(def.name)}</strong><br/>${escapeHtml(def.description)}`;
      if (actionsEl) {
        const hasSpecial = id === 'canteen' || id === 'sq2_berries';
        actionsEl.innerHTML = `
          ${id === 'canteen' ? `<button class="sq-primary-btn" id="btn-inv-drink">💧 Napít se</button>` : ''}
          ${id === 'sq2_berries' ? `<button class="sq-primary-btn" id="btn-inv-rub">🫐 Potřít se</button>` : ''}
          <button class="${hasSpecial ? 'sq-secondary-btn' : 'sq-primary-btn'}" id="btn-inv-equip">✋ Vzít do ruky</button>
          <button class="sq-secondary-btn" id="btn-inv-smell">👃</button>
          <button class="sq-secondary-btn" id="btn-inv-taste">👅</button>
          <button class="sq-secondary-btn" id="btn-inv-done">Zavřít</button>
        `;
        actionsEl.querySelector('#btn-inv-drink')?.addEventListener('click', () => {
          closeModal(true);
          engine.drinkFromCanteen();
        });
        actionsEl.querySelector('#btn-inv-rub')?.addEventListener('click', () => {
          closeModal(true);
          engine.rubBerriesOnRoger();
        });
        actionsEl.querySelector('#btn-inv-equip')?.addEventListener('click', () => {
          engine.selectItem(id);
          closeModal(true);
          showToast(`✋ Klikni na objekt, na který chceš použít: ${def.name}`);
        });
        actionsEl.querySelector('#btn-inv-smell')?.addEventListener('click', () => {
          if (detailEl) detailEl.innerHTML = `<strong>👃 ${escapeHtml(def.name)}:</strong><br/>${escapeHtml(def.smell)}`;
        });
        actionsEl.querySelector('#btn-inv-taste')?.addEventListener('click', () => {
          if (detailEl) detailEl.innerHTML = `<strong>👅 ${escapeHtml(def.name)}:</strong><br/>${escapeHtml(def.taste)}`;
        });
        actionsEl.querySelector('#btn-inv-done')?.addEventListener('click', () => closeModal(true));
      }
    };

    modalOverlay.querySelectorAll<HTMLButtonElement>('[data-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        modalOverlay.querySelectorAll('.sq-inv-card').forEach((c) => c.classList.remove('selected'));
        btn.classList.add('selected');
        selectPreview(btn.dataset.item as ItemId);
      });
    });

    if (inv.length > 0) selectPreview(engine.state.selectedItem ?? inv[0]);
    modalOverlay.querySelector('#btn-inv-close')?.addEventListener('click', () => closeModal(true));
    modalOverlay.querySelector('#btn-inv-done')?.addEventListener('click', () => closeModal(true));
  }

  function openKeypadModal(cfg: { title: string; expectedCode: string; onSuccess: () => void; onFail: () => void }): void {
    modalOverlay.onclick = null;
    let entered = '';
    modalOverlay.innerHTML = `
      <div class="sq-modal sq-keypad-modal">
        <div class="sq-modal-header">
          <span class="sq-portrait">🔢</span>
          <span class="sq-modal-title">${escapeHtml(cfg.title)}</span>
          <button class="sq-close-x" id="btn-kp-close">✕</button>
        </div>
        <div class="sq-keypad-screen" id="sq-kp-screen">----</div>
        <div class="sq-keypad-grid">
          ${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK']
            .map((k) => `<button class="sq-kp-btn" data-key="${k}">${k}</button>`)
            .join('')}
        </div>
      </div>
    `;
    modalOverlay.classList.remove('hidden');

    const screen = modalOverlay.querySelector<HTMLDivElement>('#sq-kp-screen')!;
    const refresh = () => {
      screen.textContent = entered.padEnd(4, '-');
    };

    modalOverlay.querySelectorAll<HTMLButtonElement>('[data-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.key!;
        engine.playSfx('click');
        if (k === 'C') {
          entered = '';
          refresh();
        } else if (k === 'OK') {
          closeModal(true);
          if (entered === cfg.expectedCode) cfg.onSuccess();
          else cfg.onFail();
        } else if (entered.length < 4) {
          entered += k;
          refresh();
        }
      });
    });
    modalOverlay.querySelector('#btn-kp-close')?.addEventListener('click', () => closeModal(true));
  }

  function openTextPromptModal(cfg: TextPromptConfig): void {
    modalOverlay.onclick = null;
    modalOverlay.innerHTML = `
      <div class="sq-modal sq-prompt-modal">
        <div class="sq-modal-header">
          <span class="sq-portrait">🖥️</span>
          <span class="sq-modal-title">${escapeHtml(cfg.title)}</span>
          <button class="sq-close-x" id="btn-tp-close">✕</button>
        </div>
        <form id="sq-tp-form">
          <div class="sq-modal-body">
            <p>${escapeHtml(cfg.prompt)}</p>
            <input type="text" id="sq-tp-input" class="sq-tp-input" placeholder="${escapeHtml(cfg.placeholder)}" autocomplete="off" />
          </div>
          <div class="sq-modal-actions">
            <button type="submit" class="sq-primary-btn">Vyhledat</button>
            <button type="button" class="sq-secondary-btn" id="btn-tp-cancel">Zrušit</button>
          </div>
        </form>
      </div>
    `;
    modalOverlay.classList.remove('hidden');
    const inp = modalOverlay.querySelector<HTMLInputElement>('#sq-tp-input')!;
    inp.focus();
    modalOverlay.querySelector('#sq-tp-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = inp.value.trim();
      closeModal(true);
      if (val) cfg.onSubmit(val);
    });
    modalOverlay.querySelector('#btn-tp-close')?.addEventListener('click', () => closeModal(true));
    modalOverlay.querySelector('#btn-tp-cancel')?.addEventListener('click', () => closeModal(true));
  }

  function openSlotMachineModal(): void {
    modalOverlay.onclick = null;
    const s = engine.state;
    const renderSlot = (reels: [string, string, string], msg: string) => {
      modalOverlay.innerHTML = `
        <div class="sq-modal sq-slot-modal">
          <div class="sq-modal-header">
            <span class="sq-portrait">🎰</span>
            <span class="sq-modal-title">SLOTS-O-DEATH • ${s.buckazoids} BZ</span>
            <button class="sq-close-x" id="btn-slot-close">✕</button>
          </div>
          <div class="sq-slot-status">
            ${s.flags.slotRigged ? '🧲 MAGNET PŘIPEVNĚN (Jackpot zaručen!)' : '⚠️ NEBEZPEČÍ: Tři lebky ☠️☠️☠️ tě usmaží!'}
          </div>
          <div class="sq-reels">
            <div class="sq-reel">${reels[0]}</div>
            <div class="sq-reel">${reels[1]}</div>
            <div class="sq-reel">${reels[2]}</div>
          </div>
          <div class="sq-modal-body">${escapeHtml(msg)}</div>
          <div class="sq-modal-actions">
            <button class="sq-primary-btn" id="btn-slot-spin">🎰 Zatáhni za páku (5 BZ)</button>
            <button class="sq-secondary-btn" id="btn-slot-done">Odejít</button>
          </div>
        </div>
      `;
      modalOverlay.classList.remove('hidden');

      modalOverlay.querySelector('#btn-slot-close')?.addEventListener('click', () => closeModal(true));
      modalOverlay.querySelector('#btn-slot-done')?.addEventListener('click', () => closeModal(true));
      modalOverlay.querySelector('#btn-slot-spin')?.addEventListener('click', () => {
        if (s.buckazoids < 5) {
          renderSlot(['💸', '💸', '💸'], 'Nemáš ani 5 Buckazoidů na sázku! Nejdřív prodej vznášedlo překupníkovi na ulici.');
          return;
        }
        s.buckazoids -= 5;
        engine.playSfx('slot_spin');
        engine.api.refreshUI();

        if (s.flags.slotRigged) {
          if (s.flags.slotWon) {
            s.buckazoids += 25;
            engine.playSfx('slot_win');
            engine.api.refreshUI();
            renderSlot(['💎', '💎', '💎'], 'Další malá výhra +25 BZ! Raději běž nakupovat loď!');
            return;
          }
          s.flags.slotWon = true;
          s.buckazoids += 255;
          engine.playSfx('slot_win');
          engine.api.addScore('rig_slot', 5, 'Vyhrál jsi jackpot s magnetem! (+5 bodů)');
          engine.api.refreshUI();
          renderSlot(['💎', '💎', '💎'], 'JACKPOT!! Automat vysypal 255 Buckazoidů! Teď si můžeš u Tinyho koupit loď i droida!');
        } else {
          const roll = Math.random();
          if (roll < 0.35) {
            closeModal(false);
            engine.playSfx('laser');
            engine.api.die(
              'USMAŽEN HRACÍM AUTOMATEM!',
              'Padly tři lebky ☠️☠️☠️! Slots-O-Death dostál svému jménu a poslal do tebe 50 000 voltů.',
              'Tip: Přetáhni Silný magnet z batohu přímo na automat v baru!'
            );
          } else if (roll < 0.7) {
            renderSlot(['🍒', '🍋', '☠️'], 'Nic jsi nevyhrál! Tenhle automat je zmanipulovaný... kdyby tak šlo jeho válce ovlivnit magnetem.');
          } else {
            s.buckazoids += 10;
            engine.playSfx('slot_win');
            engine.api.refreshUI();
            renderSlot(['🍒', '🍒', '🍒'], 'Malá výhra +10 BZ! Ale na loď tímhle tempem nenašetříš.');
          }
        }
      });
    };

    renderSlot(
      ['⭐', '💎', '🚀'],
      s.flags.slotRigged
        ? 'Magnet pevně drží na boku automatu. Zatáhni za páku!'
        : 'Vlož 5 Buckazoidů a zkus štěstí... na vlastní nebezpečí!'
    );
  }

  function openAstroChickenModal(onWin: () => void): void {
    modalOverlay.onclick = null;
    closeContextMenu();
    engine.setPaused(true);

    modalOverlay.innerHTML = `
      <div class="sq-modal" style="max-width:520px;background:linear-gradient(180deg,#1b2a58 0%,#0f162a 100%);border:2px solid #f8d838;">
        <div class="sq-modal-header" style="border-bottom:1px solid rgba(248,216,56,0.35);">
          <span class="sq-portrait">🐔</span>
          <span class="sq-modal-title" style="color:#ffe458;">ASTRO CHICKEN — ARKÁDOVÝ AUTOMAT</span>
          <button class="sq-close-x" id="btn-ac-close">✕</button>
        </div>
        <div style="padding:10px 12px 6px;text-align:center;">
          <canvas id="ac-canvas" width="360" height="210" style="width:100%;max-width:480px;height:auto;border:3px solid #304878;border-radius:6px;background:#081020;image-rendering:pixelated;display:block;margin:0 auto;"></canvas>
          <div id="ac-status" style="margin-top:8px;font-size:12px;color:#b8e8ff;min-height:18px;">
            Ovládání: <strong>←/→</strong> pohyb • <strong>↑ / Mezerník</strong> mávat křídly • <strong>↓</strong> shodit vejce. Přistaň měkce na zelené ploše!
          </div>
        </div>
        <div class="sq-modal-actions" style="justify-content:center;gap:8px;flex-wrap:wrap;padding-top:4px;">
          <button class="sq-secondary-btn" id="btn-ac-left">◄ Vlevo</button>
          <button class="sq-primary-btn" id="btn-ac-flap" style="background:#d89020;">🪶 Mávat (↑)</button>
          <button class="sq-secondary-btn" id="btn-ac-right">Vpravo ►</button>
          <button class="sq-secondary-btn" id="btn-ac-egg">🥚 Vejce (↓)</button>
          <button class="sq-secondary-btn hidden" id="btn-ac-retry">🔄 Zkusit znovu (zdarma)</button>
          <button class="sq-primary-btn hidden" id="btn-ac-claim" style="background:#28a058;">📡 Zobrazit tajnou zprávu!</button>
        </div>
      </div>
    `;
    modalOverlay.classList.remove('hidden');

    const acCanvas = modalOverlay.querySelector<HTMLCanvasElement>('#ac-canvas')!;
    const acCtx = acCanvas.getContext('2d')!;
    const statusEl = modalOverlay.querySelector<HTMLDivElement>('#ac-status')!;
    const retryBtn = modalOverlay.querySelector<HTMLButtonElement>('#btn-ac-retry')!;
    const claimBtn = modalOverlay.querySelector<HTMLButtonElement>('#btn-ac-claim')!;

    const keys = { left: false, right: false, flap: false };
    let rafId: number | null = null;
    let lastTs = performance.now();

    const padX = 148;
    const padW = 72;
    const groundY = 186;

    const sim = {
      x: 72,
      y: 34,
      vx: 14,
      vy: 0,
      fuel: 100,
      wind: 8,
      wingPhase: 0,
      state: 'playing' as 'playing' | 'won' | 'crashed',
      msg: '',
      eggs: [] as Array<{ x: number; y: number; vy: number }>,
      targetX: 256,
      targetDir: 1,
      bonus: 0,
      feathers: [] as Array<{ x: number; y: number; vx: number; vy: number; life: number }>,
    };

    const resetSim = () => {
      sim.x = 64 + Math.random() * 60;
      sim.y = 32;
      sim.vx = 10;
      sim.vy = 0;
      sim.fuel = 100;
      sim.wind = (Math.random() > 0.5 ? 1 : -1) * (5 + Math.random() * 5);
      sim.state = 'playing';
      sim.eggs = [];
      sim.feathers = [];
      retryBtn.classList.add('hidden');
      claimBtn.classList.add('hidden');
      statusEl.innerHTML = 'Ovládání: <strong>←/→</strong> pohyb • <strong>↑ / Mezerník</strong> mávat křídly • <strong>↓</strong> vejce. Přistaň měkce na zelené ploše!';
    };

    const dropEgg = () => {
      if (sim.state !== 'playing') return;
      sim.eggs.push({ x: sim.x, y: sim.y + 8, vy: 85 });
      audio.playSfx('click');
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') { e.preventDefault(); keys.left = true; }
      if (k === 'arrowright' || k === 'd') { e.preventDefault(); keys.right = true; }
      if (k === 'arrowup' || k === 'w' || k === ' ') { e.preventDefault(); keys.flap = true; }
      if (k === 'arrowdown' || k === 's' || k === 'e') { e.preventDefault(); dropEgg(); }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') keys.left = false;
      if (k === 'arrowright' || k === 'd') keys.right = false;
      if (k === 'arrowup' || k === 'w' || k === ' ') keys.flap = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const bindHold = (sel: string, prop: 'left' | 'right' | 'flap') => {
      const el = modalOverlay.querySelector<HTMLButtonElement>(sel);
      if (!el) return;
      el.addEventListener('mousedown', () => { keys[prop] = true; });
      el.addEventListener('mouseup', () => { keys[prop] = false; });
      el.addEventListener('mouseleave', () => { keys[prop] = false; });
      el.addEventListener('touchstart', (e) => { e.preventDefault(); keys[prop] = true; });
      el.addEventListener('touchend', () => { keys[prop] = false; });
    };
    bindHold('#btn-ac-left', 'left');
    bindHold('#btn-ac-right', 'right');
    bindHold('#btn-ac-flap', 'flap');
    modalOverlay.querySelector('#btn-ac-egg')?.addEventListener('click', dropEgg);
    retryBtn.addEventListener('click', resetSim);

    const cleanup = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };

    modalOverlay.querySelector('#btn-ac-close')?.addEventListener('click', () => {
      cleanup();
      closeModal(true);
    });
    claimBtn.addEventListener('click', () => {
      cleanup();
      closeModal(true);
      onWin();
    });

    const step = (now: number) => {
      const dt = Math.min(0.04, (now - lastTs) / 1000);
      lastTs = now;

      if (sim.state === 'playing') {
        // Wind & steering
        if (keys.left) sim.vx -= 140 * dt;
        if (keys.right) sim.vx += 140 * dt;
        sim.vx += sim.wind * 0.55 * dt;
        sim.vx *= Math.pow(0.28, dt);
        sim.vx = Math.max(-95, Math.min(95, sim.vx));

        // Gravity & wing flap thrust
        sim.vy += 68 * dt;
        if (keys.flap && sim.fuel > 0) {
          sim.vy -= 175 * dt;
          sim.fuel = Math.max(0, sim.fuel - 16 * dt);
          sim.wingPhase += dt * 28;
        } else {
          sim.wingPhase += dt * 4;
        }
        sim.vy = Math.max(-80, Math.min(130, sim.vy));

        sim.x += sim.vx * dt;
        sim.y += sim.vy * dt;

        // Wrap / clamp horizontal screen edges
        if (sim.x < 16) { sim.x = 16; sim.vx = Math.abs(sim.vx) * 0.4; }
        if (sim.x > 344) { sim.x = 344; sim.vx = -Math.abs(sim.vx) * 0.4; }
        if (sim.y < 18) { sim.y = 18; sim.vy = 10; }

        // Moving ground target (hungry space fox!)
        sim.targetX += sim.targetDir * 44 * dt;
        if (sim.targetX > 326) sim.targetDir = -1;
        if (sim.targetX < 236) sim.targetDir = 1;

        // Eggs physics
        for (let i = sim.eggs.length - 1; i >= 0; i--) {
          const eg = sim.eggs[i];
          eg.y += eg.vy * dt;
          if (Math.abs(eg.x - sim.targetX) < 14 && Math.abs(eg.y - (groundY - 6)) < 12) {
            sim.bonus += 50;
            audio.playSfx('pickup');
            sim.eggs.splice(i, 1);
          } else if (eg.y >= groundY) {
            sim.eggs.splice(i, 1);
          }
        }

        // Check landing!
        if (sim.y >= groundY - 10) {
          const onPad = sim.x >= padX + 4 && sim.x <= padX + padW - 4;
          const soft = sim.vy <= 66;
          if (onPad && soft) {
            sim.y = groundY - 10;
            sim.state = 'won';
            audio.playSfx('slot_win');
            statusEl.innerHTML = `<strong style="color:#66ff99;">🎉 PERFEKTNÍ PŘISTÁNÍ! Na obrazovce naskočila zašifrovaná zpráva!</strong>`;
            claimBtn.classList.remove('hidden');
          } else {
            sim.y = groundY - 8;
            sim.state = 'crashed';
            audio.playSfx('explosion');
            for (let k = 0; k < 14; k++) {
              sim.feathers.push({
                x: sim.x,
                y: sim.y,
                vx: (Math.random() - 0.5) * 140,
                vy: -40 - Math.random() * 90,
                life: 1,
              });
            }
            statusEl.innerHTML = `<strong style="color:#ff7878;">🍗 ${
              onPad ? 'PRÁSK! Příliš rychlý dopad — zpomal křídly (↑) těsně nad plochou!' : 'MIMO PLOCHU! Namiř kuře na zelenou přistávací trampolínu!'
            }</strong>`;
            retryBtn.classList.remove('hidden');
          }
        }
      }

      // Update burst feathers
      for (const f of sim.feathers) {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.vy += 120 * dt;
        f.life = Math.max(0, f.life - dt * 1.1);
      }

      // === RENDER RETRO CRT ASTRO CHICKEN ===
      acCtx.fillStyle = '#081028';
      acCtx.fillRect(0, 0, 360, 210);

      // Stars
      for (let i = 0; i < 36; i++) {
        const sx = (i * 97 + 19) % 356;
        const sy = (i * 53 + 11) % 150;
        acCtx.fillStyle = i % 3 === 0 ? '#ffffff' : '#6888c8';
        acCtx.fillRect(sx, sy, 2, 2);
      }

      // Alien hills & rocky terrain
      acCtx.fillStyle = '#4a2858';
      acCtx.beginPath();
      acCtx.moveTo(0, groundY);
      acCtx.lineTo(48, 152);
      acCtx.lineTo(118, groundY);
      acCtx.lineTo(245, groundY);
      acCtx.lineTo(304, 148);
      acCtx.lineTo(360, groundY);
      acCtx.fill();

      acCtx.fillStyle = '#7c3c28';
      acCtx.fillRect(0, groundY, 360, 24);
      acCtx.fillStyle = '#a85434';
      acCtx.fillRect(0, groundY, 360, 4);

      // Glowing green landing pad!
      acCtx.fillStyle = '#183828';
      acCtx.fillRect(padX, groundY - 3, padW, 7);
      acCtx.fillStyle = '#48ff88';
      acCtx.fillRect(padX + 2, groundY - 2, padW - 4, 4);
      acCtx.fillStyle = '#ffe850';
      acCtx.fillRect(padX, groundY - 5, 5, 6);
      acCtx.fillRect(padX + padW - 5, groundY - 5, 5, 6);

      // Moving bonus target (little red space fox)
      acCtx.fillStyle = '#e84828';
      acCtx.fillRect(Math.round(sim.targetX - 7), groundY - 9, 14, 9);
      acCtx.fillStyle = '#ffffff';
      acCtx.fillRect(Math.round(sim.targetX - 4), groundY - 7, 3, 2);
      acCtx.fillRect(Math.round(sim.targetX + 2), groundY - 7, 3, 2);

      // Falling eggs
      for (const eg of sim.eggs) {
        acCtx.fillStyle = '#fff8dc';
        acCtx.beginPath();
        acCtx.ellipse(eg.x, eg.y, 3.5, 4.5, 0, 0, Math.PI * 2);
        acCtx.fill();
      }

      // Draw ASTRO CHICKEN sprite!
      if (sim.state !== 'crashed') {
        const cx = Math.round(sim.x);
        const cy = Math.round(sim.y);
        const flapY = Math.sin(sim.wingPhase) * 5;
        // Jetpack flame when flapping
        if (keys.flap && sim.fuel > 0 && sim.state === 'playing') {
          acCtx.fillStyle = '#ff7820';
          acCtx.fillRect(cx - 4, cy + 7, 8, 6 + Math.random() * 4);
          acCtx.fillStyle = '#ffff78';
          acCtx.fillRect(cx - 2, cy + 7, 4, 4);
        }
        // Wings
        acCtx.fillStyle = '#f8f0d0';
        acCtx.fillRect(cx - 13, cy - 2 + flapY, 7, 4);
        acCtx.fillRect(cx + 6, cy - 2 + flapY, 7, 4);
        // Body
        acCtx.fillStyle = '#ffffff';
        acCtx.fillRect(cx - 7, cy - 5, 14, 11);
        // Space helmet dome!
        acCtx.strokeStyle = '#68e8ff';
        acCtx.lineWidth = 1.5;
        acCtx.strokeRect(cx - 6, cy - 12, 12, 9);
        // Red comb & orange beak
        acCtx.fillStyle = '#ff3038';
        acCtx.fillRect(cx - 2, cy - 14, 5, 3);
        acCtx.fillStyle = '#ff9820';
        acCtx.fillRect(cx + 5, cy - 9, 4, 3);
        // Eye
        acCtx.fillStyle = '#101018';
        acCtx.fillRect(cx + 2, cy - 10, 2, 2);
        // Legs
        acCtx.fillStyle = '#ff9820';
        acCtx.fillRect(cx - 4, cy + 6, 2, 4);
        acCtx.fillRect(cx + 2, cy + 6, 2, 4);
      } else {
        // Burst feathers
        for (const f of sim.feathers) {
          acCtx.fillStyle = `rgba(255,255,240,${f.life})`;
          acCtx.fillRect(Math.round(f.x), Math.round(f.y), 4, 2);
        }
      }

      // Top CRT HUD bar
      acCtx.fillStyle = 'rgba(10,18,36,0.85)';
      acCtx.fillRect(0, 0, 360, 18);
      acCtx.font = 'bold 9px monospace';
      acCtx.fillStyle = '#ffe858';
      acCtx.fillText(`PALIVO: ${Math.round(sim.fuel)}%`, 8, 12);
      const speedSafe = sim.vy <= 66;
      acCtx.fillStyle = speedSafe ? '#55ff88' : '#ff5858';
      acCtx.fillText(`RYCHLOST: ${Math.max(0, Math.round(sim.vy))} ${speedSafe ? 'OK' : 'MOC!'}`, 104, 12);
      acCtx.fillStyle = '#68e8ff';
      acCtx.fillText(`VÍTR: ${sim.wind > 0 ? '►' : '◄'} ${Math.abs(Math.round(sim.wind))}`, 226, 12);
      acCtx.fillStyle = '#ffffff';
      acCtx.fillText(`+${sim.bonus}`, 320, 12);

      // Secret encrypted flash overlay on win!
      if (sim.state === 'won') {
        acCtx.fillStyle = 'rgba(8, 32, 18, 0.86)';
        acCtx.fillRect(36, 48, 288, 76);
        acCtx.strokeStyle = '#55ff88';
        acCtx.lineWidth = 2;
        acCtx.strokeRect(36, 48, 288, 76);
        acCtx.fillStyle = '#55ff88';
        acCtx.font = 'bold 10px monospace';
        acCtx.fillText('*** TAJNÝ PŘENOS DETEKOVÁN ***', 86, 70);
        acCtx.fillStyle = '#ffe858';
        acCtx.font = 'bold 9px monospace';
        acCtx.fillText('RPKQE! KUNG FTGBPK X BCKGVK UEYOUQHV!', 54, 92);
        acCtx.fillStyle = '#a8ffd0';
        acCtx.fillText('(Použij Tajný dekodérový prsten!)', 84, 112);
      }

      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
  }

  function openSaveLoadModal(targetGameId?: GameId): void {
    const gameId = targetGameId ?? engine.state.gameId;
    const ep = EPISODES[gameId];
    modalOverlay.onclick = null;
    closeContextMenu();
    engine.setPaused(true);
    const slots = engine.listSaveSlots(gameId);
    const canSaveHere = engine.state.started && engine.state.gameId === gameId;
    modalOverlay.innerHTML = `
      <div class="sq-modal sq-save-modal">
        <div class="sq-modal-header">
          <span class="sq-portrait">💾</span>
          <span class="sq-modal-title">Uložit / Načíst — ${escapeHtml(ep.episodeNumber)}: ${escapeHtml(ep.title)}</span>
          <button class="sq-close-x" id="btn-sl-close">✕</button>
        </div>
        <div class="sq-save-list">
          ${slots
            .map(
              (sl) => `
            <div class="sq-save-row">
              <div class="sq-save-info">
                <strong>Pozice #${sl.slot} <span class="sq-save-game-tag">${escapeHtml(ep.shortTag)}</span></strong>
                <span>${sl.exists ? `${escapeHtml(sl.title ?? '')} • ${sl.score}/${sl.maxScore ?? ep.maxScore} b. (${sl.savedAt})` : '— prázdná pozice —'}</span>
              </div>
              <div class="sq-save-btns">
                ${canSaveHere ? `<button class="sq-secondary-btn" data-save="${sl.slot}">Uložit</button>` : ''}
                ${sl.exists ? `<button class="sq-primary-btn" data-load="${sl.slot}">Načíst</button>` : ''}
              </div>
            </div>`
            )
            .join('')}
        </div>
        <div class="sq-modal-actions">
          <button class="sq-secondary-btn" id="btn-sl-done">Zavřít</button>
        </div>
      </div>
    `;
    modalOverlay.classList.remove('hidden');

    modalOverlay.querySelectorAll<HTMLButtonElement>('[data-save]').forEach((b) => {
      b.addEventListener('click', () => {
        engine.saveToSlot(Number(b.dataset.save));
        openSaveLoadModal(gameId);
      });
    });
    modalOverlay.querySelectorAll<HTMLButtonElement>('[data-load]').forEach((b) => {
      b.addEventListener('click', () => {
        activeRoute = gameId;
        pushRoute(gameId);
        applyEpisodeChrome(gameId);
        titleScreen.classList.add('hidden');
        engine.loadFromSlot(Number(b.dataset.load), gameId);
        closeModal(true);
      });
    });
    modalOverlay.querySelector('#btn-sl-close')?.addEventListener('click', () => closeModal(engine.state.started));
    modalOverlay.querySelector('#btn-sl-done')?.addEventListener('click', () => closeModal(engine.state.started));
  }

  function openHintModal(): void {
    if (!engine.state.started) return;
    modalOverlay.onclick = null;
    closeContextMenu();
    engine.setPaused(true);
    const room = engine.currentRoom;
    modalOverlay.innerHTML = `
      <div class="sq-modal">
        <div class="sq-modal-header">
          <span class="sq-portrait">💡</span>
          <span class="sq-modal-title">Kniha nápověd – ${escapeHtml(room.title)}</span>
          <button class="sq-close-x" id="btn-hint-close">✕</button>
        </div>
        <div class="sq-modal-body">
          <p>${escapeHtml(room.hint(engine.state))}</p>
          ${
            engine.state.gameId === 'sq1' && engine.state.flags.cartridgeDecoded
              ? `<p class="sq-code-note">🔑 Autodestrukční kód Hvězdného generátoru: <strong>${engine.state.selfDestructCode}</strong>.</p>`
              : ''
          }
          ${
            engine.state.gameId === 'sq2' && engine.state.flags.sq2LockerPinKnown && !engine.state.flags.sq2LockerOpen
              ? `<p class="sq-code-note">🔢 PIN skříňky #42: <strong>4207</strong>.</p>`
              : ''
          }
          ${
            engine.state.gameId === 'sq2' && engine.state.flags.sq2LaserPinKnown && !engine.state.flags.sq2LasersDisabled
              ? `<p class="sq-code-note">🔐 PIN laserové mříže: <strong>7391</strong>.</p>`
              : ''
          }
          ${
            engine.state.gameId === 'sq2' && engine.state.flags.sq2ManualTaken
              ? `<p class="sq-code-note">📖 Heslo Zvětšovacího paprsku: <strong>ENLARGE</strong>.</p>`
              : ''
          }
        </div>
        <div class="sq-modal-actions">
          <button class="sq-primary-btn" id="btn-hint-ok">Rozumím!</button>
        </div>
      </div>
    `;
    modalOverlay.classList.remove('hidden');
    modalOverlay.querySelector('#btn-hint-close')?.addEventListener('click', () => closeModal(true));
    modalOverlay.querySelector('#btn-hint-ok')?.addEventListener('click', () => closeModal(true));
  }

  function openControlsModal(): void {
    modalOverlay.onclick = null;
    modalOverlay.innerHTML = `
      <div class="sq-modal">
        <div class="sq-modal-header">
          <span class="sq-portrait">🎮</span>
          <span class="sq-modal-title">Jednoduché a logické ovládání</span>
          <button class="sq-close-x" id="btn-ctrl-close">✕</button>
        </div>
        <div class="sq-modal-body">
          <ul class="sq-help-list">
            <li><strong>Klik na podlahu:</strong> Roger tam dojde (případně šipky / WASD).</li>
            <li><strong>Klik na jakýkoliv objekt / postavu / dveře:</strong> Přímo u objektu se otevře čisté kontextové menu s konkrétními akcemi (např. <em>Sebrat mop</em>, <em>Otevřít dveře</em>, <em>Prohledat tělo</em>, <em>Prozkoumat</em>). Žádné přepínání režimů nahoře!</li>
            <li><strong>Pravý klik na objekt:</strong> Okamžitě ho <em>Prozkoumá</em> (nebo odloží předmět z ruky).</li>
            <li><strong>🎒 Batoh vždy na očích:</strong> Klikni na věc v pravém panelu nebo ji <strong>přetáhni myší rovnou na cíl ve scéně</strong>.</li>
            <li><strong>Dvojklik na východ:</strong> Okamžitý přechod do další lokace.</li>
            <li><strong>🔍 Objekty (Alt / Tab):</strong> Zvýrazní všechny klikatelné věci ve scéně.</li>
          </ul>
        </div>
        <div class="sq-modal-actions">
          <button class="sq-primary-btn" id="btn-ctrl-ok">Rozumím</button>
        </div>
      </div>
    `;
    modalOverlay.classList.remove('hidden');
    modalOverlay.querySelector('#btn-ctrl-close')?.addEventListener('click', () => closeModal(false));
    modalOverlay.querySelector('#btn-ctrl-ok')?.addEventListener('click', () => closeModal(false));
  }

  function openVictoryModal(): void {
    modalOverlay.onclick = null;
    const s = engine.state;
    const isSq2 = s.gameId === 'sq2';
    const isSq3 = s.gameId === 'sq3';
    const mins = Math.floor(s.playTimeSeconds / 60);
    const secs = Math.floor(s.playTimeSeconds % 60);
    const rank = isSq3
      ? s.score >= 360
        ? '🏆 Legendární Zachránce Andromedy & Pilot Mallardu'
        : s.score >= 280
          ? '⭐ Šampion Arény Nukem Dukem'
          : '🦆 Statečný Vesmírný Dobrodruh'
      : isSq2
        ? s.score >= 280
          ? '🏆 Legendární Přemožitel Vohaula'
          : s.score >= 220
            ? '⭐ Galaktický Mistr Plunžru'
            : '🧹 Přeživší Džungle Labionu'
        : s.score >= 220
          ? '🏆 Legendární Zlatý Údržbář Galaxie'
          : s.score >= 175
            ? '⭐ Hrdina Planety Xenon'
            : '🧹 Zdatný Vesmírný Metař';

    modalOverlay.innerHTML = `
      <div class="sq-modal sq-victory-modal">
        <div class="sq-victory-trophy">${isSq3 ? '🏆🦆' : isSq2 ? '🏆🛸' : '🏆🧹'}</div>
        <h2 class="sq-victory-title">${
          isSq3
            ? 'SCUMSOFT PORAŽEN! DVA CHLAPÍCI Z ANDROMEDY JSOU DOMA!'
            : isSq2
              ? 'VOHAUL PORAŽEN! XENON JE OPĚT V BEZPEČÍ!'
              : 'GRATULUJEME! ZACHRÁNIL JSI XENON!'
        }</h2>
        <p class="sq-modal-body">${
          isSq3
            ? 'Roger Wilco unikl ze smetištní lodi v legendární Aluminum Mallard, rozluštil tajnou zprávu v Astro Chicken, vyzrál na Terminátora Arnoida, přežil lávovou Ortegu, porazil CEO Elma Puga v aréně mechů a dopravil Marka a Scotta bezpečně domů do Sierry!'
            : isSq2
              ? 'Roger Wilco unikl z Orbitální stanice 4, přežil smrtící džungli Labionu, zastavil armádu pojišťovacích agentů, vyzrál na Sludga Vohaula i z pěti centimetrů a ulehl do kryospánku... Dobrou noc, Rogere! (Pokračování ve Space Quest III!)'
              : 'Roger Wilco přežil sárienský nájezd na Arcadu, vyprahlou poušť Kerony, hrozivého Orata, podezřelý bazar v Ulence Flats i infiltraci bitevní lodi Deltaur!'
        }</p>
        <div class="sq-victory-stats">
          <div><span>Konečné skóre:</span><strong>${s.score} / ${s.maxScore} bodů</strong></div>
          <div><span>Hodnost:</span><strong>${rank}</strong></div>
          <div><span>Počet vtipných smrtí:</span><strong>${s.deaths}</strong></div>
          <div><span>Celkový čas:</span><strong>${mins}m ${secs.toString().padStart(2, '0')}s</strong></div>
        </div>
        <div class="sq-modal-actions">
          ${
            isSq3
              ? `<button class="sq-primary-btn" id="btn-vic-replay">🦆 Hrát Epizodu III znovu</button>
                 <button class="sq-secondary-btn" id="btn-vic-switch">🚀 Otevřít Epizodu I (/sq1)</button>`
              : isSq2
                ? `<button class="sq-primary-btn" id="btn-vic-switch">🦆 Pokračovat na Epizodu III (/sq3)</button>
                   <button class="sq-secondary-btn" id="btn-vic-replay">🛸 Hrát Epizodu II znovu</button>`
                : `<button class="sq-primary-btn" id="btn-vic-switch">🛸 Pokračovat na Epizodu II (/sq2)</button>
                   <button class="sq-secondary-btn" id="btn-vic-replay">🚀 Hrát Epizodu I znovu</button>`
          }
          <button class="sq-secondary-btn" id="btn-vic-hub">📂 Rozcestník epizod</button>
          <button class="sq-secondary-btn" id="btn-vic-close">Zavřít</button>
        </div>
      </div>
    `;
    modalOverlay.classList.remove('hidden');
    modalOverlay.querySelector('#btn-vic-replay')?.addEventListener('click', () => {
      closeModal(false);
      engine.startNewGame(s.gameId);
    });
    modalOverlay.querySelector('#btn-vic-switch')?.addEventListener('click', () => {
      closeModal(false);
      openRoute(isSq3 ? 'sq1' : isSq2 ? 'sq3' : 'sq2', true);
    });
    modalOverlay.querySelector('#btn-vic-hub')?.addEventListener('click', () => {
      closeModal(false);
      openRoute('hub', true);
    });
    modalOverlay.querySelector('#btn-vic-close')?.addEventListener('click', () => closeModal(true));
  }

  function syncThirstHUD(): void {
    const s = engine.state;
    const inHotDesert = s.roomId === 'kerona_dunes' || s.roomId === 'kerona_desert';
    if (s.started && inHotDesert && !s.flags.drankWater && s.desertThirst > 1) {
      const pct = Math.min(100, Math.round(s.desertThirst));
      thirstEl.classList.remove('hidden');
      thirstEl.classList.toggle('warn', pct >= 45 && pct < 75);
      thirstEl.classList.toggle('danger', pct >= 75);
      thirstLabel.textContent = pct >= 75 ? `🚨 Žízeň ${pct}%` : pct >= 45 ? `🥵 Žízeň ${pct}%` : `💧 Žízeň ${pct}%`;
      thirstFill.style.width = `${pct}%`;
    } else {
      thirstEl.classList.add('hidden');
    }
  }

  function getActiveCountdown(state: GameState, room: RoomDef): number | null {
    if (state.gameId === 'sq3') {
      return state.ortegaTimer;
    }
    if (state.gameId === 'sq2') {
      return state.vohaulTimer;
    }
    return room.act === 1 ? state.arcadaTimer : room.act === 3 ? state.deltaurTimer : null;
  }

  function applyEpisodeChrome(route: AppRoute): void {
    appRoot.dataset.episode = route;
    btnHub.classList.toggle('hidden', route === 'hub');
    if (route === 'hub') {
      document.title = 'Space Quest — Rozcestník epizod (I–III)';
      brandIcon.textContent = '🌌';
      brandName.textContent = 'SPACE QUEST';
      actBadge.textContent = 'TRILOGIE';
      roomTitle.textContent = 'Výběr samostatné epizody';
      roomSub.textContent = 'Epizoda I (/sq1) • Epizoda II (/sq2) • Epizoda III (/sq3)';
      return;
    }
    const ep = EPISODES[route];
    document.title = ep.pageTitle;
    brandIcon.textContent = ep.icon;
    brandName.textContent = ep.title;
    parserInput.placeholder = ep.parserPlaceholder;
  }

  function renderHubOverlay(): void {
    titleScreen.innerHTML = `
      <div class="sq-title-card sq-anthology-card">
        <div class="sq-sierra-tag">SIERRA SCI0 EGA • ROZCESTNÍK SAMOSTATNÝCH EPIZOD</div>
        <h1 class="sq-logo">SPACE QUEST</h1>
        <h2 class="sq-sublogo">VYBER EPIZODU</h2>

        <div class="sq-game-grid">
          ${EPISODE_LIST.map((ep) => {
            const saves = engine.listSaveSlots(ep.id).filter((s) => s.exists);
            const saveStatus =
              saves.length > 0
                ? `💾 ${saves.length} ${saves.length === 1 ? 'uložená pozice' : 'uložené pozice'}`
                : '✨ Samostatné ukládací pozice';
            return `
              <div class="sq-game-card sq-card-${ep.id}">
                <div class="sq-game-card-top">
                  <span class="sq-game-badge ${ep.id === 'sq2' ? 'sq-badge-new' : ''}">${ep.episodeNumber} • ${ep.roomCount} LOKACÍ • ${ep.maxScore} B.</span>
                  <span class="sq-route-pill">${ep.routePath}</span>
                </div>
                <h3>${ep.icon} ${escapeHtml(ep.title)}</h3>
                <div class="sq-game-sub">${escapeHtml(ep.subtitle)}</div>
                <p>${escapeHtml(ep.roadmap)}</p>
                <div class="sq-save-status">${saveStatus}</div>
                <button class="sq-primary-btn sq-game-launch ${ep.id === 'sq2' ? 'sq-btn-sq2' : ''}" data-open-ep="${ep.id}">
                  ${ep.icon} Otevřít ${ep.episodeNumber}
                </button>
              </div>
            `;
          }).join('')}
        </div>

        <div class="sq-title-buttons">
          <button class="sq-secondary-btn" id="btn-controls">❓ Ovládání</button>
        </div>
        <div class="sq-title-footer">
          Každá epizoda má vlastní titulní obrazovku, vlastní sadu 4 ukládacích pozic a přímou adresu (/sq1, /sq2 a /sq3)
        </div>
      </div>
    `;
    titleScreen.classList.remove('hidden');

    titleScreen.querySelectorAll<HTMLButtonElement>('[data-open-ep]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const epId = btn.dataset.openEp as GameId;
        openRoute(epId, true);
      });
    });
    titleScreen.querySelector('#btn-controls')?.addEventListener('click', () => openControlsModal());
  }

  function renderEpisodeTitleOverlay(gameId: GameId): void {
    const ep = EPISODES[gameId];
    const hasSaves = engine.hasAnySave(gameId);
    const canResumeCurrent = engine.state.started && engine.state.gameId === gameId;
    titleScreen.innerHTML = `
      <div class="sq-title-card sq-ep-title-card sq-ep-theme-${gameId}">
        <div class="sq-ep-top-row">
          <button class="sq-ep-back-link" id="btn-back-to-hub">← Rozcestník epizod</button>
          <span class="sq-route-pill">${ep.routePath}</span>
        </div>
        <div class="sq-sierra-tag">${escapeHtml(ep.sierraTag)}</div>
        <h1 class="sq-logo">${escapeHtml(ep.title)}</h1>
        <h2 class="sq-sublogo">${escapeHtml(ep.subtitle)}</h2>
        <p class="sq-tagline">
          ${escapeHtml(ep.tagline)}<br/>
          <strong>${escapeHtml(ep.roadmap)}</strong>
        </p>
        <div class="sq-title-buttons">
          ${
            canResumeCurrent
              ? `<button class="sq-primary-btn ${gameId === 'sq2' ? 'sq-btn-sq2' : ''}" id="btn-resume-ep">▶ Pokračovat ve hře</button>`
              : ''
          }
          <button class="${canResumeCurrent ? 'sq-secondary-btn' : `sq-primary-btn ${gameId === 'sq2' ? 'sq-btn-sq2' : ''}`}" id="btn-start-ep">
            ${ep.icon} Spustit novou hru
          </button>
          ${hasSaves ? `<button class="sq-secondary-btn" id="btn-continue-ep">📂 Načíst pozici (${ep.shortTag})</button>` : ''}
          <button class="sq-secondary-btn" id="btn-controls">❓ Ovládání</button>
        </div>
        <div class="sq-title-footer">
          ${ep.roomCount} lokací • Max. skóre ${ep.maxScore} bodů • Samostatné pozice #1–#4 pro ${ep.episodeNumber}
        </div>
      </div>
    `;
    titleScreen.classList.remove('hidden');

    titleScreen.querySelector('#btn-back-to-hub')?.addEventListener('click', () => openRoute('hub', true));
    titleScreen.querySelector('#btn-resume-ep')?.addEventListener('click', () => {
      titleScreen.classList.add('hidden');
      engine.setPaused(false);
    });
    titleScreen.querySelector('#btn-start-ep')?.addEventListener('click', () => {
      titleScreen.classList.add('hidden');
      engine.startNewGame(gameId);
    });
    titleScreen.querySelector('#btn-continue-ep')?.addEventListener('click', () => openSaveLoadModal(gameId));
    titleScreen.querySelector('#btn-controls')?.addEventListener('click', () => openControlsModal());
  }

  function openRoute(route: AppRoute, updateHistory: boolean): void {
    activeRoute = route;
    closeContextMenu();
    closeModal(false);
    if (updateHistory) pushRoute(route);
    applyEpisodeChrome(route);

    if (route === 'hub') {
      engine.setPaused(true);
      audio.playMusic('none');
      renderHubOverlay();
      return;
    }

    if (engine.state.gameId !== route || !engine.state.started) {
      engine.setActiveEpisode(route);
    } else {
      engine.setPaused(true);
    }
    renderEpisodeTitleOverlay(route);
  }

  function syncUI(state: GameState, room: RoomDef): void {
    const isSq2 = state.gameId === 'sq2';
    const ep = EPISODES[state.gameId];
    if (activeRoute !== 'hub') {
      appRoot.dataset.episode = state.gameId;
      brandIcon.textContent = ep.icon;
      brandName.textContent = ep.title;
      actBadge.textContent = `AKT ${room.act}`;
      roomTitle.textContent = room.title;
      roomSub.textContent = room.subtitle;
    }
    scoreEl.textContent = `⭐ ${state.score} / ${state.maxScore}`;
    bzEl.textContent = `💰 ${state.buckazoids} BZ`;
    bzEl.classList.toggle('hidden', isSq2);
    deathsBadge.textContent = `☠️ ${state.deaths}`;

    if (!isSq2 && state.flags.scientistTalked && !state.flags.cartridgeRetrieved) {
      cartridgePill.classList.remove('hidden');
    } else {
      cartridgePill.classList.add('hidden');
    }

    if (!isSq2 && state.flags.cartridgeDecoded) {
      codePill.innerHTML = `🔑 Kód generátoru: <strong>${state.selfDestructCode}</strong>`;
      codePill.classList.remove('hidden');
    } else {
      codePill.classList.add('hidden');
    }

    pin42Pill.classList.toggle('hidden', !(isSq2 && state.flags.sq2LockerPinKnown && !state.flags.sq2LockerOpen));
    laserPinPill.classList.toggle('hidden', !(isSq2 && state.flags.sq2LaserPinKnown && !state.flags.sq2LasersDisabled));
    enlargePill.classList.toggle('hidden', !(isSq2 && state.flags.sq2ManualTaken));

    const activeTimer = getActiveCountdown(state, room);
    if (activeTimer !== null && activeTimer > 0 && state.started) {
      const m = Math.floor(activeTimer / 60);
      const sec = Math.floor(activeTimer % 60);
      timerEl.textContent = `☢️ ${m}:${sec.toString().padStart(2, '0')}`;
      timerEl.classList.remove('hidden');
    } else {
      timerEl.classList.add('hidden');
    }

    renderSidebarBackpack(state);
    renderHoverInfo(null);
    syncThirstHUD();
  }

  const engine = new SpaceQuestEngine(canvas, {
    onStateChange: syncUI,
    onDialog: (req) => {
      if (req) renderDialogModal(req);
      else closeModal(true);
    },
    onDeath: (info) => {
      if (info) renderDeathModal(info);
      else closeModal(true);
    },
    onKeypad: (cfg) => {
      if (cfg) openKeypadModal(cfg);
      else closeModal(true);
    },
    onTextPrompt: (cfg) => {
      if (cfg) openTextPromptModal(cfg);
      else closeModal(true);
    },
    onSlotMachine: () => openSlotMachineModal(),
    onAstroChicken: (onWin) => openAstroChickenModal(onWin),
    onContextMenu: renderContextMenu,
    onToast: showToast,
    onHoverChange: (info) => {
      if (!info) renderHoverInfo(null);
    },
    onVictory: () => openVictoryModal(),
    openInventory: () => openInventoryModal(),
    openSaveLoad: () => openSaveLoadModal(),
    openHint: () => openHintModal(),
  });

  window.setInterval(() => {
    if (engine.state.started) {
      const activeTimer = getActiveCountdown(engine.state, engine.currentRoom);
      if (activeTimer !== null && activeTimer > 0) {
        const m = Math.floor(activeTimer / 60);
        const sec = Math.floor(activeTimer % 60);
        timerEl.textContent = `☢️ ${m}:${sec.toString().padStart(2, '0')}`;
        timerEl.classList.remove('hidden');
      } else {
        timerEl.classList.add('hidden');
      }
      syncThirstHUD();
    }
  }, 500);

  btnHub.addEventListener('click', () => {
    openRoute('hub', true);
  });

  root.querySelector('#btn-episode-title')?.addEventListener('click', () => {
    if (activeRoute === 'hub') {
      openRoute('hub', false);
      return;
    }
    if (!titleScreen.classList.contains('hidden') && engine.state.started) {
      titleScreen.classList.add('hidden');
      engine.setPaused(false);
    } else {
      closeContextMenu();
      closeModal(false);
      engine.setPaused(true);
      renderEpisodeTitleOverlay(engine.state.gameId);
    }
  });

  window.addEventListener('popstate', () => {
    openRoute(getRouteFromLocation(), false);
  });

  // Boot directly into /, /sq1, or /sq2 based on current URL!
  openRoute(getRouteFromLocation(), false);

  btnHotspots.addEventListener('click', () => {
    const pinned = engine.toggleHotspotsPinned();
    btnHotspots.classList.toggle('active', pinned);
  });
  root.querySelector('#btn-hint')?.addEventListener('click', () => openHintModal());
  root.querySelector('#btn-saveload')?.addEventListener('click', () => openSaveLoadModal());
  root.querySelector('#btn-mobile-inv')?.addEventListener('click', () => openInventoryModal());
  root.querySelector('#btn-parser-toggle')?.addEventListener('click', () => {
    parserForm.classList.toggle('hidden');
    if (!parserForm.classList.contains('hidden')) parserInput.focus();
  });
  root.querySelector('#btn-crt')?.addEventListener('click', () => crtOverlay.classList.toggle('hidden'));
  btnMute.addEventListener('click', () => {
    const muted = audio.toggleMute();
    btnMute.textContent = muted ? '🔇' : '🔊';
  });

  root.querySelector('#btn-held-cancel')?.addEventListener('click', () => engine.selectItem(null));
  root.querySelector('#btn-insp-equip')?.addEventListener('click', () => {
    if (inspectedItem) {
      engine.selectItem(inspectedItem);
      updateInspector(inspectedItem);
    }
  });
  drinkBtn.addEventListener('click', () => engine.drinkFromCanteen());
  rubBtn.addEventListener('click', () => engine.rubBerriesOnRoger());
  root.querySelector('#btn-insp-smell')?.addEventListener('click', () => {
    if (inspectedItem) updateInspector(inspectedItem, `👃 ${ITEMS[inspectedItem].smell}`);
  });
  root.querySelector('#btn-insp-taste')?.addEventListener('click', () => {
    if (inspectedItem) updateInspector(inspectedItem, `👅 ${ITEMS[inspectedItem].taste}`);
  });

  const toCanvasCoords = (clientX: number, clientY: number) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((clientX - r.left) / r.width) * VIEW_W,
      y: ((clientY - r.top) / r.height) * VIEW_H,
    };
  };

  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvasCoords(e.clientX, e.clientY);
    engine.handlePointerMove(p.x, p.y);
    const info = engine.describeHover(p.x, p.y);
    renderHoverInfo(info, e.clientX, e.clientY);
  });
  canvas.addEventListener('mouseleave', () => renderHoverInfo(null));
  canvas.addEventListener('mousedown', (e) => {
    const p = toCanvasCoords(e.clientX, e.clientY);
    engine.handlePointerDown(p.x, p.y, e.button, e.clientX, e.clientY);
  });
  canvas.addEventListener('dblclick', (e) => {
    const p = toCanvasCoords(e.clientX, e.clientY);
    engine.handleDoubleClick(p.x, p.y);
  });
  window.addEventListener('mouseup', () => engine.handlePointerUp());
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Close context menu if clicking outside canvasFrame
  document.addEventListener('mousedown', (e) => {
    if (contextMenuOpen && !contextMenuEl.contains(e.target as Node) && e.target !== canvas) {
      closeContextMenu();
    }
  });

  canvas.addEventListener('dragover', (e) => {
    if (!draggingItem) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    const p = toCanvasCoords(e.clientX, e.clientY);
    engine.handlePointerMove(p.x, p.y, draggingItem);
    const info = engine.describeHover(p.x, p.y, draggingItem);
    renderHoverInfo(info, e.clientX, e.clientY);
  });

  canvas.addEventListener('drop', (e) => {
    e.preventDefault();
    const itemId = (draggingItem || e.dataTransfer?.getData('text/plain')) as ItemId;
    draggingItem = null;
    engine.isDraggingItem = false;
    canvasFrame.classList.remove('drag-target');
    cursorTip.classList.add('hidden');
    if (itemId && ITEMS[itemId]) {
      const p = toCanvasCoords(e.clientX, e.clientY);
      engine.useItemAt(itemId, p.x, p.y);
    }
  });

  parserForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const cmd = parserInput.value.trim();
    if (!cmd) return;
    cmdHistory.unshift(cmd);
    cmdHistoryIdx = -1;
    parserInput.value = '';
    parserInput.blur();
    engine.runParser(cmd);
  });

  parserInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
      e.preventDefault();
      cmdHistoryIdx = Math.min(cmdHistory.length - 1, cmdHistoryIdx + 1);
      parserInput.value = cmdHistory[cmdHistoryIdx];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      cmdHistoryIdx = Math.max(-1, cmdHistoryIdx - 1);
      parserInput.value = cmdHistoryIdx >= 0 ? cmdHistory[cmdHistoryIdx] : '';
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Alt') engine.showHotspotsHold = true;

    const activeEl = document.activeElement;
    const typingInInput = activeEl === parserInput || (activeEl instanceof HTMLInputElement);

    if (e.key === 'Escape') {
      if (contextMenuOpen) {
        closeContextMenu();
      } else if (!modalOverlay.classList.contains('hidden')) {
        closeModal(engine.state.started);
      } else if (typingInInput) {
        parserInput.blur();
      } else if (engine.state.selectedItem) {
        engine.selectItem(null);
      }
      return;
    }

    if (currentDialog && (!currentDialog.choices || currentDialog.choices.length === 0)) {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        const cb = currentDialog.onClose;
        closeModal(true);
        if (cb) cb();
        return;
      }
    }

    if (typingInInput) return;

    if (e.key === 'Tab') {
      e.preventDefault();
      if (window.innerWidth < 960) {
        openInventoryModal();
      } else {
        const pinned = engine.toggleHotspotsPinned();
        btnHotspots.classList.toggle('active', pinned);
      }
      return;
    }
    if (e.key === 'F5') {
      e.preventDefault();
      openSaveLoadModal();
      return;
    }
    if (e.key === 'Enter' && engine.state.started && modalOverlay.classList.contains('hidden')) {
      if (engine.currentRoom.isMinigame) {
        e.preventDefault();
        engine.handleKeyDown(e.key);
        return;
      }
      e.preventDefault();
      parserForm.classList.remove('hidden');
      parserInput.focus();
      return;
    }

    if (
      engine.state.started &&
      modalOverlay.classList.contains('hidden') &&
      engine.currentRoom.isMinigame &&
      (e.key === ' ' || e.key.startsWith('Arrow'))
    ) {
      e.preventDefault();
    }

    engine.handleKeyDown(e.key);
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === 'Alt') engine.showHotspotsHold = false;
    engine.handleKeyUp(e.key);
  });

  window.addEventListener('blur', () => {
    engine.showHotspotsHold = false;
  });

  engine.startLoop();
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
