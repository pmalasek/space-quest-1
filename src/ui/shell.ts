import { ITEMS, drawItemIcon } from '../data/items';
import { audio } from '../engine/audio';
import { SpaceQuestEngine } from '../engine/game';
import { VIEW_H, VIEW_W } from '../engine/pixel';
import { DeathInfo, DialogRequest, GameState, ItemId, RoomDef, Verb } from '../types';

const VERB_LABELS: Record<Verb, { icon: string; label: string; key: string }> = {
  walk: { icon: '🚶', label: 'Chůze', key: '1' },
  look: { icon: '👁️', label: 'Prozkoumat', key: '2' },
  do: { icon: '✋', label: 'Použít', key: '3' },
  talk: { icon: '💬', label: 'Mluvit', key: '4' },
  smell: { icon: '👃', label: 'Čichat', key: '5' },
  taste: { icon: '👅', label: 'Ochutnat', key: '6' },
  item: { icon: '🎒', label: 'Předmět', key: '' },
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
    <div class="sq-cabinet">
      <!-- Top Sierra SCI Icon Bar -->
      <header class="sq-topbar" id="sq-topbar">
        <div class="sq-verbs" id="sq-verbs">
          ${(['walk', 'look', 'do', 'talk', 'smell', 'taste'] as Verb[])
            .map(
              (v) => `
            <button class="sq-btn sq-verb-btn" data-verb="${v}" title="${VERB_LABELS[v].label} (${VERB_LABELS[v].key})">
              <span class="sq-btn-icon">${VERB_LABELS[v].icon}</span>
              <span class="sq-btn-label">${VERB_LABELS[v].label}</span>
            </button>`
            )
            .join('')}
          <button class="sq-btn sq-item-slot" id="btn-active-item" title="Vybraný předmět / Inventář (Tab)">
            <canvas id="active-item-canvas" width="24" height="24"></canvas>
            <span class="sq-btn-label" id="active-item-label">Inventář</span>
          </button>
        </div>

        <div class="sq-sys-actions">
          <button class="sq-btn sq-sys-btn" id="btn-parser-toggle" title="Zobrazit/skrýt textový parser">⌨️ Parser</button>
          <button class="sq-btn sq-sys-btn" id="btn-hint" title="Nápověda k aktuální lokaci">💡 Nápověda</button>
          <button class="sq-btn sq-sys-btn" id="btn-saveload" title="Uložit / Načíst hru (F5)">💾 Uložit</button>
          <button class="sq-btn sq-sys-btn" id="btn-crt" title="CRT skenovací linky">📺 CRT</button>
          <button class="sq-btn sq-sys-btn" id="btn-mute" title="Zvuk a hudba">🔊 Zvuk</button>
        </div>
      </header>

      <!-- Status Bar -->
      <div class="sq-status-bar">
        <div class="sq-room-meta">
          <span class="sq-act-badge" id="sq-act-badge">AKT 1</span>
          <span class="sq-room-title" id="sq-room-title">Space Quest I: Sárienská hrozba</span>
        </div>
        <div class="sq-stats">
          <span class="sq-timer hidden" id="sq-timer">⏱ 10:00</span>
          <span class="sq-bz" id="sq-bz" title="Buckazoidy">💰 0 BZ</span>
          <span class="sq-score" id="sq-score">⭐ Skóre: 0 / 202</span>
        </div>
      </div>

      <!-- Main VGA Viewport -->
      <main class="sq-viewport-wrap" id="sq-viewport-wrap">
        <canvas id="sq-canvas" width="${VIEW_W}" height="${VIEW_H}"></canvas>
        <div class="sq-crt-overlay" id="sq-crt-overlay"></div>
        <div class="sq-hover-pill hidden" id="sq-hover-pill"></div>
        <div class="sq-toast hidden" id="sq-toast"></div>

        <!-- Title Screen Overlay -->
        <div class="sq-overlay sq-title-screen" id="sq-title-screen">
          <div class="sq-title-card">
            <div class="sq-sierra-tag">FAN REMAKE V TYPESCRIPTU • VGA 320×184 + PARSER</div>
            <h1 class="sq-logo">SPACE QUEST I</h1>
            <h2 class="sq-sublogo">SÁRIENSKÁ HROZBA</h2>
            <p class="sq-tagline">
              Dobrodružství Rogera Wilca — hrdinného vesmírného údržbáře.<br/>
              Celá kampaň ve 3 aktech: <strong>Arcada → Kerona & Ulence Flats → Deltaur</strong>.
            </p>
            <div class="sq-title-buttons">
              <button class="sq-primary-btn" id="btn-new-game">🚀 Nová hra</button>
              <button class="sq-secondary-btn hidden" id="btn-continue-game">📂 Pokračovat</button>
              <button class="sq-secondary-btn" id="btn-controls">❓ Ovládání</button>
            </div>
            <div class="sq-title-footer">
              Myš (pravé tlačítko přepíná akce) • Šipky/WASD • Klasický český/anglický textový parser
            </div>
          </div>
        </div>

        <!-- Dynamic Modal Container -->
        <div class="sq-overlay hidden" id="sq-modal-overlay"></div>
      </main>

      <!-- Hybrid Classic Sierra Parser Prompt -->
      <form class="sq-parser-bar" id="sq-parser-form" autocomplete="off">
        <span class="sq-parser-prompt">&gt;</span>
        <input
          type="text"
          id="sq-parser-input"
          class="sq-parser-input"
          placeholder="Zadej příkaz (např. rozhledni se, vezmi mop, otevri dvere, pouzij kartu na panel, napoveda)..."
        />
        <button type="submit" class="sq-parser-submit">Provést</button>
      </form>
    </div>
  `;

  const canvas = root.querySelector<HTMLCanvasElement>('#sq-canvas')!;
  const hoverPill = root.querySelector<HTMLDivElement>('#sq-hover-pill')!;
  const toastEl = root.querySelector<HTMLDivElement>('#sq-toast')!;
  const titleScreen = root.querySelector<HTMLDivElement>('#sq-title-screen')!;
  const modalOverlay = root.querySelector<HTMLDivElement>('#sq-modal-overlay')!;
  const parserForm = root.querySelector<HTMLFormElement>('#sq-parser-form')!;
  const parserInput = root.querySelector<HTMLInputElement>('#sq-parser-input')!;
  const actBadge = root.querySelector<HTMLSpanElement>('#sq-act-badge')!;
  const roomTitle = root.querySelector<HTMLSpanElement>('#sq-room-title')!;
  const scoreEl = root.querySelector<HTMLSpanElement>('#sq-score')!;
  const bzEl = root.querySelector<HTMLSpanElement>('#sq-bz')!;
  const timerEl = root.querySelector<HTMLSpanElement>('#sq-timer')!;
  const activeItemCanvas = root.querySelector<HTMLCanvasElement>('#active-item-canvas')!;
  const activeItemLabel = root.querySelector<HTMLSpanElement>('#active-item-label')!;
  const crtOverlay = root.querySelector<HTMLDivElement>('#sq-crt-overlay')!;
  const btnContinue = root.querySelector<HTMLButtonElement>('#btn-continue-game')!;
  const btnMute = root.querySelector<HTMLButtonElement>('#btn-mute')!;

  let toastTimeout: number | null = null;
  let currentDialog: DialogRequest | null = null;
  const cmdHistory: string[] = [];
  let cmdHistoryIdx = -1;

  function showToast(text: string): void {
    toastEl.textContent = text;
    toastEl.classList.remove('hidden');
    if (toastTimeout !== null) window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
      toastEl.classList.add('hidden');
    }, 3400);
  }

  function closeModal(resume = true): void {
    modalOverlay.classList.add('hidden');
    modalOverlay.innerHTML = '';
    currentDialog = null;
    if (resume) engine.setPaused(false);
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
      const okBtn = modalOverlay.querySelector<HTMLButtonElement>('#sq-dialog-ok')!;
      okBtn.focus();
      okBtn.addEventListener('click', () => {
        const cb = req.onClose;
        closeModal(true);
        if (cb) cb();
      });
    }
  }

  function renderDeathModal(info: DeathInfo): void {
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
    engine.setPaused(true);
    const inv = engine.state.inventory;

    modalOverlay.innerHTML = `
      <div class="sq-modal sq-inv-modal">
        <div class="sq-modal-header">
          <span class="sq-portrait">🎒</span>
          <span class="sq-modal-title">Inventář Rogera Wilca (${inv.length} věcí • ${engine.state.buckazoids} BZ)</span>
          <button class="sq-close-x" id="btn-inv-close">✕</button>
        </div>
        ${
          inv.length === 0
            ? `<div class="sq-modal-body">Kapsy tvé kombinézy jsou úplně prázdné (až na pár drobků kosmických sušenek).</div>`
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
          <button class="sq-primary-btn" id="btn-inv-equip">✋ Vzít do ruky (Použít)</button>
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
        showToast(`✋ V ruce máš: ${ITEMS[id].name}`);
      });
    });

    if (inv.length > 0) {
      selectPreview(engine.state.selectedItem ?? inv[0]);
    }

    modalOverlay.querySelector('#btn-inv-close')?.addEventListener('click', () => closeModal(true));
    modalOverlay.querySelector('#btn-inv-done')?.addEventListener('click', () => closeModal(true));
  }

  function openKeypadModal(cfg: { title: string; expectedCode: string; onSuccess: () => void; onFail: () => void }): void {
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
            'JACKPOT!! Díky tvému magnetu se všechny tři válce zastavily na diamantech! Automat vysypal 255 Buckazoidů! Teď si můžeš u Tinyho koupit loď i navigačního droida!'
          );
        } else {
          const roll = Math.random();
          if (roll < 0.35) {
            closeModal(false);
            engine.playSfx('laser');
            engine.api.die(
              'USMAŽEN HRACÍM AUTOMATEM!',
              'Padly tři lebky ☠️☠️☠️! Slots-O-Death dostál svému jménu a poslal do tebe 50 000 voltů.',
              'Tip: Na férové hraní je tenhle automat podvodný! Použij na něj Silný magnet z pouště!'
            );
          } else if (roll < 0.7) {
            renderSlot(['🍒', '🍋', '☠️'], 'Nic jsi nevyhrál! Tenhle automat je zmanipulovaný... kdyby tak šlo jeho kovové válce přitáhnout magnetem.');
          } else {
            s.buckazoids += 10;
            engine.playSfx('slot_win');
            engine.api.refreshUI();
            renderSlot(['🍒', '🍒', '🍒'], 'Malá výhra +10 BZ! Ale na vesmírnou loď tímhle tempem nenašetříš.');
          }
        }
      });
    };

    renderSlot(
      ['⭐', '💎', '🚀'],
      s.flags.slotRigged
        ? 'Magnet pevně drží na boku automatu. Zatáhni za páku a sleduj kouzlo!'
        : 'Vlož 5 Buckazoidů a zkus štěstí... na vlastní nebezpečí!'
    );
  }

  function openSaveLoadModal(): void {
    engine.setPaused(true);
    const slots = engine.listSaveSlots();
    modalOverlay.innerHTML = `
      <div class="sq-modal sq-save-modal">
        <div class="sq-modal-header">
          <span class="sq-portrait">💾</span>
          <span class="sq-modal-title">Uložit / Načíst hru</span>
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
    engine.setPaused(true);
    const room = engine.currentRoom;
    const hintText = room.hint(engine.state);
    modalOverlay.innerHTML = `
      <div class="sq-modal">
        <div class="sq-modal-header">
          <span class="sq-portrait">💡</span>
          <span class="sq-modal-title">Sierra Kniha nápověd – ${escapeHtml(room.title)}</span>
          <button class="sq-close-x" id="btn-hint-close">✕</button>
        </div>
        <div class="sq-modal-body">
          <p>${escapeHtml(hintText)}</p>
          ${
            engine.state.flags.cartridgeDecoded
              ? `<p class="sq-code-note">🔑 Poznámka v deníku: Autodestrukční kód Hvězdného generátoru je <strong>${engine.state.selfDestructCode}</strong>.</p>`
              : ''
          }
          <hr class="sq-hr"/>
          <p class="sq-small-help">
            <strong>Ovládání:</strong> Levé tlačítko = akce • Pravé tlačítko = přepnutí ikony • Klávesy 1–6 = akce • Tab = inventář • Šipky/WASD = pohyb • Textový parser dole rozumí českým i anglickým příkazům!
          </p>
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
    modalOverlay.innerHTML = `
      <div class="sq-modal">
        <div class="sq-modal-header">
          <span class="sq-portrait">🎮</span>
          <span class="sq-modal-title">Jak hrát Space Quest I (Hybrid VGA + Parser)</span>
          <button class="sq-close-x" id="btn-ctrl-close">✕</button>
        </div>
        <div class="sq-modal-body">
          <ul class="sq-help-list">
            <li><strong>Point &amp; Click (1991 VGA):</strong> Vyber nahoře ikonu (🚶 Chůze, 👁️ Prozkoumat, ✋ Použít, 💬 Mluvit, 👃 Čichat, 👅 Ochutnat) a klikni do scény.</li>
            <li><strong>Pravé tlačítko myši:</strong> Rychle přepíná mezi ikonami akcí — přesně jako v originální Sieře!</li>
            <li><strong>Inventář (Tab):</strong> Vyber předmět a klikni s ním na objekt ve scéně (např. Karta na čtečku, Magnet na automat).</li>
            <li><strong>Textový parser (1986 AGI):</strong> Dole můžeš psát příkazy česky i anglicky (<code>rozhledni se</code>, <code>vezmi mop</code>, <code>pouzij vodu na orat</code>, <code>strel hlidku</code>).</li>
            <li><strong>Bez frustrace:</strong> Hra automaticky ukládá záchytný bod před každou nebezpečnou situací, takže po vtipné smrti můžeš hned kliknout <em>Zkusit znovu</em>!</li>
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
    scoreEl.textContent = `⭐ Skóre: ${state.score} / ${state.maxScore}`;
    bzEl.textContent = `💰 ${state.buckazoids} BZ`;

    // Active timer display
    const activeTimer = room.act === 1 ? state.arcadaTimer : room.act === 3 ? state.deltaurTimer : null;
    if (activeTimer !== null && activeTimer > 0 && state.started) {
      const m = Math.floor(activeTimer / 60);
      const sec = Math.floor(activeTimer % 60);
      timerEl.textContent = `☢️ ${m}:${sec.toString().padStart(2, '0')}`;
      timerEl.classList.remove('hidden');
    } else {
      timerEl.classList.add('hidden');
    }

    // Active verb buttons
    root.querySelectorAll<HTMLButtonElement>('.sq-verb-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.verb === state.selectedVerb);
    });

    const itemBtn = root.querySelector<HTMLButtonElement>('#btn-active-item')!;
    itemBtn.classList.toggle('active', state.selectedVerb === 'item');
    const ictx = activeItemCanvas.getContext('2d');
    if (ictx) {
      ictx.clearRect(0, 0, 24, 24);
      if (state.selectedItem) {
        drawItemIcon(ictx, state.selectedItem, 24);
        activeItemLabel.textContent = ITEMS[state.selectedItem].name.slice(0, 12);
      } else {
        activeItemLabel.textContent = `Batoh (${state.inventory.length})`;
      }
    }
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
    onHoverChange: (label) => {
      if (label) {
        hoverPill.textContent = label;
        hoverPill.classList.remove('hidden');
      } else {
        hoverPill.classList.add('hidden');
      }
    },
    onVictory: () => openVictoryModal(),
    openInventory: () => openInventoryModal(),
    openSaveLoad: () => openSaveLoadModal(),
    openHint: () => openHintModal(),
  });

  // Periodic timer text refresh (1Hz)
  window.setInterval(() => {
    if (engine.state.started) {
      syncUI(engine.state, engine.currentRoom);
    }
  }, 500);

  // Check if any save exists to show Continue button
  if (engine.hasAnySave()) {
    btnContinue.classList.remove('hidden');
  }

  // Title screen buttons
  root.querySelector('#btn-new-game')?.addEventListener('click', () => {
    titleScreen.classList.add('hidden');
    engine.startNewGame();
  });
  btnContinue.addEventListener('click', () => openSaveLoadModal());
  root.querySelector('#btn-controls')?.addEventListener('click', () => openControlsModal());

  // Top bar buttons
  root.querySelectorAll<HTMLButtonElement>('.sq-verb-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.setVerb(btn.dataset.verb as Verb);
    });
  });

  root.querySelector('#btn-active-item')?.addEventListener('click', () => openInventoryModal());
  root.querySelector('#btn-hint')?.addEventListener('click', () => openHintModal());
  root.querySelector('#btn-saveload')?.addEventListener('click', () => openSaveLoadModal());
  root.querySelector('#btn-parser-toggle')?.addEventListener('click', () => {
    parserForm.classList.toggle('hidden');
    if (!parserForm.classList.contains('hidden')) parserInput.focus();
  });
  root.querySelector('#btn-crt')?.addEventListener('click', () => {
    crtOverlay.classList.toggle('hidden');
  });
  btnMute.addEventListener('click', () => {
    const muted = audio.toggleMute();
    btnMute.textContent = muted ? '🔇 Ztlumeno' : '🔊 Zvuk';
  });

  // Canvas pointer mapping (responsive scaling -> 320x184 coordinates!)
  const toCanvasCoords = (e: MouseEvent) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * VIEW_W,
      y: ((e.clientY - r.top) / r.height) * VIEW_H,
    };
  };

  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvasCoords(e);
    engine.handlePointerMove(p.x, p.y);
  });
  canvas.addEventListener('mouseleave', () => hoverPill.classList.add('hidden'));
  canvas.addEventListener('mousedown', (e) => {
    const p = toCanvasCoords(e);
    engine.handlePointerDown(p.x, p.y, e.button);
  });
  window.addEventListener('mouseup', () => engine.handlePointerUp());
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Parser form submission & history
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

  // Global keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    const typingInInput = document.activeElement === parserInput;

    if (e.key === 'Escape') {
      if (!modalOverlay.classList.contains('hidden')) {
        closeModal(engine.state.started);
      } else if (typingInInput) {
        parserInput.blur();
      }
      return;
    }

    // Space / Enter closes simple dialog box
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
      openInventoryModal();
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
      '1': 'walk',
      '2': 'look',
      '3': 'do',
      '4': 'talk',
      '5': 'smell',
      '6': 'taste',
    };
    if (verbKeyMap[e.key] && engine.state.started) {
      engine.setVerb(verbKeyMap[e.key]);
      return;
    }

    engine.handleKeyDown(e.key);
  });

  window.addEventListener('keyup', (e) => {
    engine.handleKeyUp(e.key);
  });

  // Start rendering loop (shows animated background behind title screen too!)
  engine.startLoop();
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
