import { ITEMS, drawItemIcon } from '../data/items';
import { audio } from '../engine/audio';
import { HoverInfo, SpaceQuestEngine } from '../engine/game';
import { VIEW_H, VIEW_W } from '../engine/pixel';
import { DeathInfo, DialogRequest, GameState, ItemId, RoomDef, Verb } from '../types';

const VERB_LABELS: Record<Exclude<Verb, 'item'>, { icon: string; label: string; key: string; hint: string }> = {
  smart: { icon: '⚡', label: 'Chytrá', key: '1', hint: 'L. klik: chodí / používá / mluví • P. klik: prozkoumá' },
  walk: { icon: '🚶', label: 'Chůze', key: '2', hint: 'Chůze na místo' },
  look: { icon: '👁️', label: 'Prozkoumat', key: '3', hint: 'Prozkoumat objekt' },
  do: { icon: '✋', label: 'Použít', key: '4', hint: 'Sebrat / Otevřít / Použít' },
  talk: { icon: '💬', label: 'Mluvit', key: '5', hint: 'Mluvit s postavou' },
  smell: { icon: '👃', label: 'Čichat', key: '6', hint: 'Přičichnout' },
  taste: { icon: '👅', label: 'Ochutnat', key: '7', hint: 'Ochutnat' },
};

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
};

export function mountGameShell(root: HTMLElement): void {
  root.innerHTML = `
    <div class="sq-app">
      <!-- Native-style App Title / Header Bar -->
      <header class="sq-appbar">
        <div class="sq-appbar-left">
          <div class="sq-brand">
            <span class="sq-brand-icon">🚀</span>
            <span class="sq-brand-name">SPACE QUEST I</span>
          </div>
          <div class="sq-divider"></div>
          <span class="sq-act-badge" id="sq-act-badge">AKT 1</span>
          <div class="sq-loc-info">
            <span class="sq-room-title" id="sq-room-title">Sárienská hrozba</span>
            <span class="sq-room-sub" id="sq-room-sub">VGA Deluxe Edition</span>
          </div>
        </div>

        <div class="sq-appbar-right">
          <span class="sq-timer hidden" id="sq-timer">☢️ 10:00</span>
          <span class="sq-stat-pill sq-bz" id="sq-bz" title="Buckazoidy">💰 0 BZ</span>
          <span class="sq-stat-pill sq-score" id="sq-score" title="Skóre">⭐ 0 / 202</span>
          <div class="sq-divider"></div>
          <button class="sq-tool-btn" id="btn-hotspots" title="Zvýraznit aktivní objekty ve scéně (nebo podrž Alt)">🔍 Objekty</button>
          <button class="sq-tool-btn" id="btn-hint" title="Kniha nápověd">💡 Nápověda</button>
          <button class="sq-tool-btn" id="btn-saveload" title="Uložit / Načíst hru (F5)">💾 Pozice</button>
          <button class="sq-tool-btn mobile-only" id="btn-mobile-inv" title="Otevřít batoh (Tab)">🎒 Batoh</button>
          <button class="sq-tool-btn icon-only" id="btn-parser-toggle" title="Zobrazit/skrýt textový parser">⌨️</button>
          <button class="sq-tool-btn icon-only" id="btn-crt" title="CRT skenovací linky">📺</button>
          <button class="sq-tool-btn icon-only" id="btn-mute" title="Zvuk a hudba">🔊</button>
        </div>
      </header>

      <!-- Full-Height Application Workspace -->
      <div class="sq-workspace">
        <!-- Center Stage Column -->
        <section class="sq-stage-col">
          <!-- Ergonomic Action Strip -->
          <div class="sq-action-strip">
            <div class="sq-verb-group" id="sq-verbs">
              ${(['smart', 'walk', 'look', 'do', 'talk', 'smell', 'taste'] as Array<Exclude<Verb, 'item'>>)
                .map(
                  (v) => `
                <button class="sq-verb-btn" data-verb="${v}" title="${VERB_LABELS[v].hint} (klávesa ${VERB_LABELS[v].key})">
                  <span class="sq-verb-ico">${VERB_LABELS[v].icon}</span>
                  <span class="sq-verb-txt">${VERB_LABELS[v].label}</span>
                </button>`
                )
                .join('')}
            </div>

            <div class="sq-live-action" id="sq-live-action">
              <span class="sq-live-primary" id="sq-live-primary">⚡ Levý klik: Chůze / Akce</span>
              <span class="sq-live-secondary" id="sq-live-secondary">Pravý klik: Prozkoumat</span>
            </div>
          </div>

          <!-- Maximized Crisp VGA Canvas Area -->
          <div class="sq-viewport-area" id="sq-viewport-area">
            <div class="sq-canvas-frame" id="sq-canvas-frame">
              <canvas id="sq-canvas" width="${VIEW_W}" height="${VIEW_H}"></canvas>
              <div class="sq-crt-overlay" id="sq-crt-overlay"></div>
              <div class="sq-cursor-tip hidden" id="sq-cursor-tip"></div>
              <div class="sq-toast hidden" id="sq-toast"></div>
            </div>

            <!-- Title Screen Overlay -->
            <div class="sq-overlay sq-title-screen" id="sq-title-screen">
              <div class="sq-title-card">
                <div class="sq-sierra-tag">SIERRA VGA DELUXE REMAKE • TYPESCRIPT</div>
                <h1 class="sq-logo">SPACE QUEST I</h1>
                <h2 class="sq-sublogo">SÁRIENSKÁ HROZBA</h2>
                <p class="sq-tagline">
                  Kompletní 3-aktové dobrodružství vesmírného údržbáře Rogera Wilca.<br/>
                  <strong>Arcada → Poušť Kerona &amp; Ulence Flats → Bitevní loď Deltaur</strong>
                </p>
                <div class="sq-title-buttons">
                  <button class="sq-primary-btn" id="btn-new-game">🚀 Spustit novou hru</button>
                  <button class="sq-secondary-btn hidden" id="btn-continue-game">📂 Načíst uloženou hru</button>
                  <button class="sq-secondary-btn" id="btn-controls">❓ Ovládání</button>
                </div>
                <div class="sq-title-footer">
                  Chytrý levý klik • Pravý klik = Prozkoumat • Přetahování z batohu myší • Český i anglický parser
                </div>
              </div>
            </div>

            <!-- Modal Container -->
            <div class="sq-overlay hidden" id="sq-modal-overlay"></div>
          </div>

          <!-- Docked Retro Text Parser Prompt -->
          <form class="sq-parser-bar" id="sq-parser-form" autocomplete="off">
            <span class="sq-parser-badge">PARSER</span>
            <span class="sq-parser-prompt">&gt;</span>
            <input
              type="text"
              id="sq-parser-input"
              class="sq-parser-input"
              placeholder="Napiš příkaz (např. rozhledni se, vezmi mop, otevri dvere, pouzij vodu na orat, napoveda)..."
            />
            <button type="submit" class="sq-parser-submit">Enter ↵</button>
          </form>
        </section>

        <!-- Always-Visible Docked Backpack & Field Notes Sidebar (Desktop >= 960px) -->
        <aside class="sq-sidebar" id="sq-sidebar">
          <!-- Held Item Banner -->
          <div class="sq-held-bar hidden" id="sq-held-bar">
            <canvas id="held-item-canvas" width="24" height="24"></canvas>
            <div class="sq-held-info">
              <span class="sq-held-tag">V RUCE (klikni do scény)</span>
              <strong id="sq-held-name">—</strong>
            </div>
            <button class="sq-held-cancel" id="btn-held-cancel" title="Odložit zpět do batohu (Pravý klik)">✕</button>
          </div>

          <!-- Backpack Grid -->
          <div class="sq-side-section sq-backpack-section">
            <div class="sq-side-header">
              <span>🎒 Batoh</span>
              <span class="sq-side-count" id="sq-inv-count">0 věcí</span>
            </div>
            <div class="sq-side-hint">Klikni nebo přetáhni věc přímo do scény</div>
            <div class="sq-side-grid" id="sq-side-grid"></div>
          </div>

          <!-- Instant Selected/Hovered Item Inspector -->
          <div class="sq-side-section sq-inspector-section" id="sq-inspector-section">
            <div class="sq-inspector-title" id="sq-insp-title">Předmět v batohu</div>
            <div class="sq-inspector-desc" id="sq-insp-desc">
              Až něco sebereš, zobrazí se to tady. Kliknutím věc vezmeš do ruky, nebo ji rovnou přetáhni myší na objekt ve hře.
            </div>
            <div class="sq-inspector-actions hidden" id="sq-insp-actions">
              <button class="sq-mini-btn primary" id="btn-insp-equip">✋ Vzít</button>
              <button class="sq-mini-btn" id="btn-insp-smell" title="Přičichnout">👃</button>
              <button class="sq-mini-btn" id="btn-insp-taste" title="Ochutnat">👅</button>
            </div>
          </div>

          <!-- Mission Log & Quick Tips -->
          <div class="sq-side-section sq-notes-section">
            <div class="sq-side-header">
              <span>📋 Deník &amp; Ovládání</span>
              <span class="sq-deaths-badge" id="sq-deaths-badge">☠️ 0</span>
            </div>
            <div class="sq-code-pill hidden" id="sq-code-pill">🔑 Kód generátoru: <strong>6858</strong></div>
            <div class="sq-quick-keys">
              <span><b>L. klik</b> akce / chůze</span>
              <span><b>P. klik</b> prozkoumat / zrušit</span>
              <span><b>2× klik</b> rychlý průchod</span>
              <span><b>Alt</b> zvýraznit objekty</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  `;

  const canvas = root.querySelector<HTMLCanvasElement>('#sq-canvas')!;
  const canvasFrame = root.querySelector<HTMLDivElement>('#sq-canvas-frame')!;
  const cursorTip = root.querySelector<HTMLDivElement>('#sq-cursor-tip')!;
  const toastEl = root.querySelector<HTMLDivElement>('#sq-toast')!;
  const titleScreen = root.querySelector<HTMLDivElement>('#sq-title-screen')!;
  const modalOverlay = root.querySelector<HTMLDivElement>('#sq-modal-overlay')!;
  const parserForm = root.querySelector<HTMLFormElement>('#sq-parser-form')!;
  const parserInput = root.querySelector<HTMLInputElement>('#sq-parser-input')!;

  const actBadge = root.querySelector<HTMLSpanElement>('#sq-act-badge')!;
  const roomTitle = root.querySelector<HTMLSpanElement>('#sq-room-title')!;
  const roomSub = root.querySelector<HTMLSpanElement>('#sq-room-sub')!;
  const scoreEl = root.querySelector<HTMLSpanElement>('#sq-score')!;
  const bzEl = root.querySelector<HTMLSpanElement>('#sq-bz')!;
  const timerEl = root.querySelector<HTMLSpanElement>('#sq-timer')!;
  const livePrimary = root.querySelector<HTMLSpanElement>('#sq-live-primary')!;
  const liveSecondary = root.querySelector<HTMLSpanElement>('#sq-live-secondary')!;

  const sideGrid = root.querySelector<HTMLDivElement>('#sq-side-grid')!;
  const invCountEl = root.querySelector<HTMLSpanElement>('#sq-inv-count')!;
  const heldBar = root.querySelector<HTMLDivElement>('#sq-held-bar')!;
  const heldCanvas = root.querySelector<HTMLCanvasElement>('#held-item-canvas')!;
  const heldName = root.querySelector<HTMLElement>('#sq-held-name')!;
  const inspTitle = root.querySelector<HTMLDivElement>('#sq-insp-title')!;
  const inspDesc = root.querySelector<HTMLDivElement>('#sq-insp-desc')!;
  const inspActions = root.querySelector<HTMLDivElement>('#sq-insp-actions')!;
  const codePill = root.querySelector<HTMLDivElement>('#sq-code-pill')!;
  const deathsBadge = root.querySelector<HTMLSpanElement>('#sq-deaths-badge')!;

  const crtOverlay = root.querySelector<HTMLDivElement>('#sq-crt-overlay')!;
  const btnContinue = root.querySelector<HTMLButtonElement>('#btn-continue-game')!;
  const btnMute = root.querySelector<HTMLButtonElement>('#btn-mute')!;
  const btnHotspots = root.querySelector<HTMLButtonElement>('#btn-hotspots')!;

  let toastTimeout: number | null = null;
  let currentDialog: DialogRequest | null = null;
  let inspectedItem: ItemId | null = null;
  let draggingItem: ItemId | null = null;
  let lastInventoryKey = '';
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
          : 'Klikni na předmět, abys ho vzal do ruky, nebo ho přetáhni myší přímo do scény.';
      inspActions.classList.add('hidden');
      return;
    }
    const def = ITEMS[id];
    const isEquipped = engine.state.selectedVerb === 'item' && engine.state.selectedItem === id;
    inspTitle.textContent = def.name;
    inspDesc.textContent = customText ?? def.description;
    inspActions.classList.remove('hidden');
    const equipBtn = root.querySelector<HTMLButtonElement>('#btn-insp-equip')!;
    equipBtn.textContent = isEquipped ? '↩️ Odložit' : '✋ Vzít do ruky';
  }

  function renderSidebarBackpack(state: GameState): void {
    invCountEl.textContent = `${state.inventory.length} ${state.inventory.length === 1 ? 'věc' : state.inventory.length >= 2 && state.inventory.length <= 4 ? 'věci' : 'věcí'}`;

    // Held item bar
    if (state.selectedVerb === 'item' && state.selectedItem) {
      heldBar.classList.remove('hidden');
      heldName.textContent = ITEMS[state.selectedItem].name;
      const hctx = heldCanvas.getContext('2d');
      if (hctx) drawItemIcon(hctx, state.selectedItem, 24);
    } else {
      heldBar.classList.add('hidden');
    }

    const invKey = `${state.inventory.join(',')}|${state.selectedVerb}|${state.selectedItem ?? ''}`;
    if (invKey === lastInventoryKey) return;
    lastInventoryKey = invKey;

    if (state.inventory.length === 0) {
      sideGrid.innerHTML = `<div class="sq-empty-bag">Kapsy kombinézy jsou prázdné</div>`;
      updateInspector(null);
      return;
    }

    sideGrid.innerHTML = state.inventory
      .map((id) => {
        const active = state.selectedVerb === 'item' && state.selectedItem === id;
        return `
          <button
            class="sq-bag-tile ${active ? 'active' : ''}"
            data-bag-item="${id}"
            draggable="true"
            title="${escapeHtml(ITEMS[id].name)} — Klikni nebo přetáhni do scény (P. klik: prozkoumat)"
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
        engine.setVerb('item', id);
        updateInspector(id);
      });

      btn.addEventListener('mouseenter', () => {
        if (!engine.state.selectedItem) {
          updateInspector(id);
        }
      });

      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        updateInspector(id);
        engine.api.say(ITEMS[id].description, ITEMS[id].name);
      });

      // Drag and drop directly onto canvas!
      btn.addEventListener('dragstart', (e) => {
        draggingItem = id;
        engine.isDraggingItem = true;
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
    if (!info) {
      cursorTip.classList.add('hidden');
      canvas.style.cursor =
        engine.state.selectedVerb === 'item' ? 'grabbing' : engine.state.selectedVerb === 'look' ? 'help' : 'default';

      if (engine.state.selectedVerb === 'item' && engine.state.selectedItem) {
        livePrimary.textContent = `✋ Držíš: ${ITEMS[engine.state.selectedItem].name}`;
        liveSecondary.textContent = 'Klikni na cíl • P. klik: Odložit';
      } else if (engine.state.selectedVerb === 'smart') {
        livePrimary.textContent = '⚡ Levý klik: Chůze / Akce';
        liveSecondary.textContent = 'Pravý klik: Prozkoumat';
      } else {
        const v = engine.state.selectedVerb as Exclude<Verb, 'item'>;
        livePrimary.textContent = `${VERB_LABELS[v].icon} Režim: ${VERB_LABELS[v].label}`;
        liveSecondary.textContent = 'Pravý klik: Zpět na Chytrý';
      }
      return;
    }

    livePrimary.textContent = info.primary;
    liveSecondary.textContent = info.secondary ?? '';
    canvas.style.cursor = engine.state.selectedVerb === 'item' || draggingItem ? 'copy' : info.isHotspot ? 'pointer' : 'default';

    // Mouse-following crisp tooltip inside the canvas frame
    cursorTip.innerHTML = info.secondary
      ? `<strong>${escapeHtml(info.primary)}</strong><span class="sq-tip-sub">${escapeHtml(info.secondary)}</span>`
      : `<strong>${escapeHtml(info.primary)}</strong>`;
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
        <div class="sq-modal-actions ${hasChoices ? 'sq-choices-col' : ''}" id="sq-dialog-actions">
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
      // Clicking backdrop dismisses simple narrator dialog effortlessly!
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
      if (!engine.restoreCheckpoint()) {
        engine.startNewGame();
      }
    });
    modalOverlay.querySelector('#btn-death-load')?.addEventListener('click', () => openSaveLoadModal());
    modalOverlay.querySelector('#btn-death-new')?.addEventListener('click', () => {
      closeModal(false);
      engine.startNewGame();
    });
  }

  function openInventoryModal(): void {
    if (!engine.state.started) return;
    modalOverlay.onclick = null;
    engine.setPaused(true);
    const inv = engine.state.inventory;

    modalOverlay.innerHTML = `
      <div class="sq-modal sq-inv-modal">
        <div class="sq-modal-header">
          <span class="sq-portrait">🎒</span>
          <span class="sq-modal-title">Batoh Rogera Wilca (${inv.length} věcí • ${engine.state.buckazoids} BZ)</span>
          <button class="sq-close-x" id="btn-inv-close">✕</button>
        </div>
        ${
          inv.length === 0
            ? `<div class="sq-modal-body">Kapsy tvé kombinézy jsou úplně prázdné.</div>`
            : `<div class="sq-inv-grid" id="sq-inv-grid">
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
              <div class="sq-inv-detail" id="sq-inv-detail">Vyber předmět pro detail nebo použití.</div>`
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
      if (detailEl) {
        detailEl.innerHTML = `<strong>${escapeHtml(def.name)}</strong><br/>${escapeHtml(def.description)}`;
      }
      if (actionsEl) {
        actionsEl.innerHTML = `
          <button class="sq-primary-btn" id="btn-inv-equip">✋ Vzít do ruky</button>
          <button class="sq-secondary-btn" id="btn-inv-smell">👃 Přičichnout</button>
          <button class="sq-secondary-btn" id="btn-inv-taste">👅 Ochutnat</button>
          <button class="sq-secondary-btn" id="btn-inv-done">Zavřít</button>
        `;
        actionsEl.querySelector('#btn-inv-equip')?.addEventListener('click', () => {
          engine.setVerb('item', id);
          closeModal(true);
          showToast(`✋ V ruce máš: ${def.name} — klikni na cíl ve scéně.`);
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
      btn.addEventListener('dblclick', () => {
        const id = btn.dataset.item as ItemId;
        engine.setVerb('item', id);
        closeModal(true);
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
            renderSlot(['💎', '💎', '💎'], 'Další malá výhra +25 BZ! Automat začíná podivně jiskřit — raději běž nakupovat loď!');
            return;
          }
          s.flags.slotWon = true;
          s.buckazoids += 255;
          engine.playSfx('slot_win');
          engine.api.addScore('rig_slot', 5, 'Vyhrál jsi jackpot s magnetem! (+5 bodů)');
          engine.api.refreshUI();
          renderSlot(
            ['💎', '💎', '💎'],
            'JACKPOT!! Díky tvému magnetu se všechny tři válce zastavily na diamantech! Automat vysypal 255 Buckazoidů!'
          );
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

  function openSaveLoadModal(): void {
    modalOverlay.onclick = null;
    engine.setPaused(true);
    const slots = engine.listSaveSlots();
    modalOverlay.innerHTML = `
      <div class="sq-modal sq-save-modal">
        <div class="sq-modal-header">
          <span class="sq-portrait">💾</span>
          <span class="sq-modal-title">Uložit / Načíst pozici</span>
          <button class="sq-close-x" id="btn-sl-close">✕</button>
        </div>
        <div class="sq-save-list">
          ${slots
            .map(
              (sl) => `
            <div class="sq-save-row">
              <div class="sq-save-info">
                <strong>Pozice #${sl.slot}</strong>
                <span>${sl.exists ? `${escapeHtml(sl.title ?? '')} • ${sl.score}/202 b. (${sl.savedAt})` : '— prázdná pozice —'}</span>
              </div>
              <div class="sq-save-btns">
                ${engine.state.started ? `<button class="sq-secondary-btn" data-save="${sl.slot}">Uložit</button>` : ''}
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
        openSaveLoadModal();
      });
    });
    modalOverlay.querySelectorAll<HTMLButtonElement>('[data-load]').forEach((b) => {
      b.addEventListener('click', () => {
        titleScreen.classList.add('hidden');
        engine.loadFromSlot(Number(b.dataset.load));
        closeModal(true);
      });
    });
    modalOverlay.querySelector('#btn-sl-close')?.addEventListener('click', () => closeModal(true));
    modalOverlay.querySelector('#btn-sl-done')?.addEventListener('click', () => closeModal(true));
  }

  function openHintModal(): void {
    if (!engine.state.started) return;
    modalOverlay.onclick = null;
    engine.setPaused(true);
    const room = engine.currentRoom;
    const hintText = room.hint(engine.state);
    modalOverlay.innerHTML = `
      <div class="sq-modal">
        <div class="sq-modal-header">
          <span class="sq-portrait">💡</span>
          <span class="sq-modal-title">Kniha nápověd – ${escapeHtml(room.title)}</span>
          <button class="sq-close-x" id="btn-hint-close">✕</button>
        </div>
        <div class="sq-modal-body">
          <p>${escapeHtml(hintText)}</p>
          ${
            engine.state.flags.cartridgeDecoded
              ? `<p class="sq-code-note">🔑 Autodestrukční kód Hvězdného generátoru: <strong>${engine.state.selfDestructCode}</strong>.</p>`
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
          <span class="sq-modal-title">Pohodlné ovládání Space Quest I</span>
          <button class="sq-close-x" id="btn-ctrl-close">✕</button>
        </div>
        <div class="sq-modal-body">
          <ul class="sq-help-list">
            <li><strong>⚡ Chytrý levý klik (výchozí):</strong> Kliknutím na podlahu jdeš, kliknutím na předmět ho sebereš/použiješ, na postavu promluvíš a na dveře projdeš.</li>
            <li><strong>Pravý klik:</strong> Okamžitě <em>Prozkoumá</em> objekt pod kurzorem (nebo odloží předmět, který držíš v ruce).</li>
            <li><strong>🎒 Batoh vždy po ruce:</strong> Klikni na věc v pravém panelu nebo ji <strong>přetáhni myší rovnou na objekt ve scéně</strong>!</li>
            <li><strong>🔍 Zvýraznění objektů:</strong> Podrž klávesu <code>Alt</code> nebo klikni na tlačítko <em>🔍 Objekty</em> v horní liště.</li>
            <li><strong>Dvojklik na východ:</strong> Okamžitý přechod do další místnosti bez čekání na chůzi.</li>
            <li><strong>⌨️ Retro parser:</strong> Dole můžeš psát česky i anglicky (<code>vezmi mop</code>, <code>pouzij vodu na orat</code>, <code>strel hlidku</code>).</li>
          </ul>
        </div>
        <div class="sq-modal-actions">
          <button class="sq-primary-btn" id="btn-ctrl-ok">Zpět</button>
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
    const mins = Math.floor(s.playTimeSeconds / 60);
    const secs = Math.floor(s.playTimeSeconds % 60);
    const rank =
      s.score >= 200
        ? '🏆 Legendární Zlatý Údržbář Galaxie'
        : s.score >= 165
          ? '⭐ Hrdina Planety Xenon'
          : '🧹 Zdatný Vesmírný Metař';

    modalOverlay.innerHTML = `
      <div class="sq-modal sq-victory-modal">
        <div class="sq-victory-trophy">🏆🧹</div>
        <h2 class="sq-victory-title">GRATULUJEME! ZACHRÁNIL JSI XENON!</h2>
        <p class="sq-modal-body">
          Roger Wilco přežil sárienský nájezd na Arcadu, vyprahlou poušť Kerony, hrozivého Orata, podezřelý bazar v Ulence Flats i infiltraci bitevní lodi Deltaur!
        </p>
        <div class="sq-victory-stats">
          <div><span>Konečné skóre:</span><strong>${s.score} / ${s.maxScore} bodů</strong></div>
          <div><span>Hodnost:</span><strong>${rank}</strong></div>
          <div><span>Počet vtipných smrtí:</span><strong>${s.deaths}</strong></div>
          <div><span>Celkový čas:</span><strong>${mins}m ${secs.toString().padStart(2, '0')}s</strong></div>
        </div>
        <div class="sq-modal-actions">
          <button class="sq-primary-btn" id="btn-vic-replay">🚀 Hrát znovu</button>
          <button class="sq-secondary-btn" id="btn-vic-close">Prohlédnout oslavu</button>
        </div>
      </div>
    `;
    modalOverlay.classList.remove('hidden');
    modalOverlay.querySelector('#btn-vic-replay')?.addEventListener('click', () => {
      closeModal(false);
      engine.startNewGame();
    });
    modalOverlay.querySelector('#btn-vic-close')?.addEventListener('click', () => closeModal(true));
  }

  function syncUI(state: GameState, room: RoomDef): void {
    actBadge.textContent = `AKT ${room.act}`;
    roomTitle.textContent = room.title;
    roomSub.textContent = room.subtitle;
    scoreEl.textContent = `⭐ ${state.score} / ${state.maxScore}`;
    bzEl.textContent = `💰 ${state.buckazoids} BZ`;
    deathsBadge.textContent = `☠️ ${state.deaths}`;

    if (state.flags.cartridgeDecoded) {
      codePill.innerHTML = `🔑 Kód generátoru: <strong>${state.selfDestructCode}</strong>`;
      codePill.classList.remove('hidden');
    } else {
      codePill.classList.add('hidden');
    }

    const activeTimer = room.act === 1 ? state.arcadaTimer : room.act === 3 ? state.deltaurTimer : null;
    if (activeTimer !== null && activeTimer > 0 && state.started) {
      const m = Math.floor(activeTimer / 60);
      const sec = Math.floor(activeTimer % 60);
      timerEl.textContent = `☢️ ${m}:${sec.toString().padStart(2, '0')}`;
      timerEl.classList.remove('hidden');
    } else {
      timerEl.classList.add('hidden');
    }

    root.querySelectorAll<HTMLButtonElement>('.sq-verb-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.verb === state.selectedVerb);
    });

    renderSidebarBackpack(state);
    renderHoverInfo(null);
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
    onSlotMachine: () => openSlotMachineModal(),
    onToast: showToast,
    onHoverChange: (info) => {
      if (!info) renderHoverInfo(null);
    },
    onVictory: () => openVictoryModal(),
    openInventory: () => openInventoryModal(),
    openSaveLoad: () => openSaveLoadModal(),
    openHint: () => openHintModal(),
  });

  // Periodic timer text refresh
  window.setInterval(() => {
    if (engine.state.started) {
      const activeTimer =
        engine.currentRoom.act === 1
          ? engine.state.arcadaTimer
          : engine.currentRoom.act === 3
            ? engine.state.deltaurTimer
            : null;
      if (activeTimer !== null && activeTimer > 0) {
        const m = Math.floor(activeTimer / 60);
        const sec = Math.floor(activeTimer % 60);
        timerEl.textContent = `☢️ ${m}:${sec.toString().padStart(2, '0')}`;
        timerEl.classList.remove('hidden');
      } else {
        timerEl.classList.add('hidden');
      }
    }
  }, 500);

  if (engine.hasAnySave()) btnContinue.classList.remove('hidden');

  // Title screen actions
  root.querySelector('#btn-new-game')?.addEventListener('click', () => {
    titleScreen.classList.add('hidden');
    engine.startNewGame();
  });
  btnContinue.addEventListener('click', () => openSaveLoadModal());
  root.querySelector('#btn-controls')?.addEventListener('click', () => openControlsModal());

  // Top & action toolbar controls
  root.querySelectorAll<HTMLButtonElement>('.sq-verb-btn').forEach((btn) => {
    btn.addEventListener('click', () => engine.setVerb(btn.dataset.verb as Verb));
  });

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
  root.querySelector('#btn-crt')?.addEventListener('click', () => {
    crtOverlay.classList.toggle('hidden');
  });
  btnMute.addEventListener('click', () => {
    const muted = audio.toggleMute();
    btnMute.textContent = muted ? '🔇' : '🔊';
  });

  // Sidebar inspector buttons
  root.querySelector('#btn-held-cancel')?.addEventListener('click', () => engine.setVerb('smart'));
  root.querySelector('#btn-insp-equip')?.addEventListener('click', () => {
    if (inspectedItem) {
      engine.setVerb('item', inspectedItem);
      updateInspector(inspectedItem);
    }
  });
  root.querySelector('#btn-insp-smell')?.addEventListener('click', () => {
    if (inspectedItem) updateInspector(inspectedItem, `👃 ${ITEMS[inspectedItem].smell}`);
  });
  root.querySelector('#btn-insp-taste')?.addEventListener('click', () => {
    if (inspectedItem) updateInspector(inspectedItem, `👅 ${ITEMS[inspectedItem].taste}`);
  });

  // Canvas pointer mapping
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
    engine.handlePointerDown(p.x, p.y, e.button);
  });
  canvas.addEventListener('dblclick', (e) => {
    const p = toCanvasCoords(e.clientX, e.clientY);
    engine.handleDoubleClick(p.x, p.y);
  });
  window.addEventListener('mouseup', () => engine.handlePointerUp());
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Drag-and-drop from backpack onto canvas!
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

  // Parser form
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

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Alt') {
      engine.showHotspotsHold = true;
    }

    const typingInInput = document.activeElement === parserInput;

    if (e.key === 'Escape') {
      if (!modalOverlay.classList.contains('hidden')) {
        closeModal(engine.state.started);
      } else if (typingInInput) {
        parserInput.blur();
      } else if (engine.state.selectedVerb !== 'smart') {
        engine.setVerb('smart');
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
      e.preventDefault();
      parserForm.classList.remove('hidden');
      parserInput.focus();
      return;
    }

    const verbKeyMap: Record<string, Verb> = {
      '1': 'smart',
      '2': 'walk',
      '3': 'look',
      '4': 'do',
      '5': 'talk',
      '6': 'smell',
      '7': 'taste',
    };
    if (verbKeyMap[e.key] && engine.state.started) {
      engine.setVerb(verbKeyMap[e.key]);
      return;
    }

    engine.handleKeyDown(e.key);
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === 'Alt') {
      engine.showHotspotsHold = false;
    }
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
