import { RoomDef } from '../types';
import {
  VIEW_H,
  VIEW_W,
  circle,
  ditherRect,
  drawAlertLight,
  drawVohaulDroid,
  ellipse,
  line,
  orect,
  poly,
  rect,
  strokeRect,
} from '../engine/pixel';

function drawSpaceStarfield(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, time: number): void {
  rect(ctx, x, y, w, h, '#040814');
  for (let i = 0; i < 42; i++) {
    const sx = x + ((i * 53 + 17) % w);
    const sy = y + ((i * 29 + 7) % h);
    const twinkle = Math.sin(time * 2.5 + i) > 0.7 ? '#FFFFFF' : i % 3 === 0 ? '#55FFFF' : '#AAAAAA';
    rect(ctx, sx, sy, 1, 1, twinkle);
  }
}

export const SQ2_ACT1_ROOMS: RoomDef[] = [
  // 1. ORBITAL STATION 4 - DOCKING BAY 4
  {
    id: 'sq2_station_dock',
    game: 'sq2',
    act: 1,
    title: 'Stanice 4 – Hangár 4',
    subtitle: 'Orbitální stanice 4 nad planetou Xenon',
    music: 'station',
    walkBounds: { minX: 28, maxX: 292, minY: 132, maxY: 174, scaleMin: 0.86, scaleMax: 1.08 },
    defaultSpawn: { x: 152, y: 156 },
    onEnter: (api, from) => {
      if (!from) {
        api.say(
          'Po záchraně planety Xenon tě slavnostně povýšili na Hlavního údržbáře na Orbitální stanici 4... se stejným platem a ještě větší podlahou k vytírání!\n\nINTERKOM: „WILCO! Okamžitě si ukliď ten olej v Hangáru 4, vyzvedni si věci v Šatně a hlaš se u Doku 2!“',
          'Šéf údržby (Interkom)',
          'boss'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      // Upper bulkhead & metallic walls (classic SCI0 blue-gray palette)
      ditherRect(ctx, 0, 0, VIEW_W, 122, '#24304c', '#182038');
      for (let x = 0; x < VIEW_W; x += 32) {
        line(ctx, x, 0, x, 122, '#101424', 1);
        line(ctx, x + 1, 0, x + 1, 122, '#3a4c74', 1);
      }

      // Huge panoramic viewport overlooking planet Xenon
      orect(ctx, 42, 16, 178, 66, '#081020');
      drawSpaceStarfield(ctx, 44, 18, 174, 62, time);
      // Planet Xenon curving at bottom-right of window
      circle(ctx, 182, 68, 28, '#0055AA');
      circle(ctx, 180, 66, 25, '#0088CC');
      ellipse(ctx, 176, 56, 12, 4, '#55FF55');
      ellipse(ctx, 194, 66, 9, 5, '#00AA55');
      ellipse(ctx, 170, 68, 14, 3, 'rgba(255,255,255,0.45)');
      // Window struts
      rect(ctx, 102, 16, 4, 66, '#384868');
      rect(ctx, 160, 16, 4, 66, '#384868');
      strokeRect(ctx, 42, 16, 178, 66, '#55FFFF');

      // Deck floor with perspective grid
      ditherRect(ctx, 0, 122, VIEW_W, VIEW_H - 122, '#3c485e', '#2c3448');
      line(ctx, 0, 122, VIEW_W, 122, '#000000', 2);
      for (let i = -3; i <= 9; i++) {
        line(ctx, 160 + i * 28, 122, 160 + i * 52, VIEW_H, '#1c2434', 1);
      }
      for (let y = 136; y < VIEW_H; y += 16) {
        line(ctx, 0, y, VIEW_W, y, '#242e40', 1);
      }

      // Hazard stripes near outer airlock (left)
      for (let sx = 12; sx < 68; sx += 10) {
        rect(ctx, sx, 118, 5, 5, '#FFFF55');
        rect(ctx, sx + 5, 118, 5, 5, '#101018');
      }

      // Outer Space Airlock (left wall - hilarious death if opened!)
      orect(ctx, 14, 54, 24, 64, '#582028');
      rect(ctx, 17, 60, 18, 52, '#38141c');
      rect(ctx, 21, 76, 10, 8, '#AA0000');
      drawAlertLight(ctx, 26, 48, time, false);

      // Cargo crates
      orect(ctx, 56, 94, 32, 28, '#AA5500');
      rect(ctx, 59, 98, 26, 4, '#D88028');
      line(ctx, 56, 108, 88, 108, '#582800', 1);

      // Golden Mop leaning by the crates
      if (!state.inventory.includes('sq2_mop')) {
        line(ctx, 98, 84, 94, 126, '#000000', 4);
        line(ctx, 98, 84, 94, 126, '#F0C830', 2);
        orect(ctx, 88, 124, 12, 6, '#FFF0A0');
        rect(ctx, 89, 126, 10, 2, '#D89820');
      }

      // Oil spill on deck floor (cleanable with mop!)
      if (!state.flags.sq2DockCleaned) {
        ellipse(ctx, 162, 152, 22, 7, '#0c1018');
        ellipse(ctx, 158, 150, 10, 3, '#384878');
        ellipse(ctx, 168, 153, 6, 2, '#AA00AA');
      } else {
        // Sparkling clean floor!
        const sp = Math.sin(time * 6) > 0;
        if (sp) {
          rect(ctx, 154, 150, 5, 1, '#FFFFFF');
          rect(ctx, 156, 148, 1, 5, '#FFFFFF');
          rect(ctx, 170, 154, 5, 1, '#55FFFF');
          rect(ctx, 172, 152, 1, 5, '#55FFFF');
        }
      }

      // Hover-sweeper parked near right-center
      orect(ctx, 200, 102, 34, 20, '#3080C8');
      rect(ctx, 204, 105, 18, 7, '#55FFFF');
      rect(ctx, 202, 118, 30, 3, '#FFFF55');
      ellipse(ctx, 217, 126, 16, 3, 'rgba(85,255,255,0.28)');

      // Corridor bulkhead door on the right
      orect(ctx, 250, 52, 48, 70, '#384868');
      ditherRect(ctx, 256, 58, 36, 64, '#182438', '#101828');
      line(ctx, 274, 58, 274, 122, '#55FFFF', 1);
      rect(ctx, 244, 84, 5, 8, '#55FF55');
    },
    hotspots: [
      {
        id: 'golden_mop',
        name: 'Zlatý služební mop',
        aliases: ['mop', 'zlaty mop', 'zlatý mop', 'koste', 'koště'],
        rect: { x: 86, y: 80, w: 22, h: 52 },
        walkTo: { x: 100, y: 136 },
        doLabel: 'Sebrat Zlatý mop',
        visible: (s) => !s.inventory.includes('sq2_mop'),
        onLook: (api) =>
          api.say('Tvůj slavnostní Zlatý mop za záchranu planety Xenon! Leskne se i pod zářivkami Hangáru 4.'),
        onDo: (api) => {
          api.giveItem('sq2_mop');
          api.addScore('sq2_take_mop', 5, 'Sebral jsi Zlatý mop (+5 bodů)');
          api.say('Popadl jsi svůj věrný Zlatý mop. Bez něj ani ránu!');
        },
        onSmell: (api) => api.say('Voní po slávě a levném saponátu.'),
      },
      {
        id: 'oil_spill',
        name: 'Mastná olejová skvrna',
        aliases: ['olej', 'skvrna', 'kaluz', 'kaluž', 'bordel', 'spill', 'oil'],
        rect: { x: 138, y: 142, w: 48, h: 20 },
        walkTo: { x: 162, y: 158 },
        visible: (s) => !s.flags.sq2DockCleaned,
        doLabel: 'Uklidit skvrnu',
        onLook: (api) => api.say('Rozlitý antigravitační olej uprostřed hangáru. Přesně ten, kvůli kterému šéf vřískal do interkomu.'),
        onDo: (api) => {
          if (api.hasItem('sq2_mop')) {
            api.state.flags.sq2DockCleaned = true;
            api.playSfx('pickup');
            api.addScore('sq2_clean_dock', 5, 'Vzorně jsi uklidil Hangár 4 (+5 bodů)');
            api.say('Pár mistrovských tahů Zlatým mopem a podlaha se blýská jako zrcadlo! Hlavní údržbář v akci!');
          } else {
            api.say('Holýma rukama to uklízet nebudeš — vezmi si u beden svůj Zlatý mop!');
          }
        },
        onUseItem: (api, item) => {
          if (item === 'sq2_mop') {
            api.state.flags.sq2DockCleaned = true;
            api.playSfx('pickup');
            api.addScore('sq2_clean_dock', 5, 'Vzorně jsi uklidil Hangár 4 (+5 bodů)');
            api.say('Mistrovská práce Zlatým mopem! Olej je pryč a hangár září čistotou.');
            return true;
          }
          return false;
        },
        onTaste: (api) => api.say('Olíznout antigravitační olej? Roger má rád svůj žaludek na zemi, ne u stropu.'),
      },
      {
        id: 'xenon_window',
        name: 'Vyhlídkové okno na Xenon',
        aliases: ['okno', 'vyhled', 'výhled', 'xenon', 'vesmir', 'vesmír', 'window'],
        rect: { x: 42, y: 16, w: 178, h: 66 },
        onLook: (api) =>
          api.say('Pod tebou se v hlubokém vesmíru otáčí modrozelený Xenon — planeta, kterou jsi v minulém díle zachránil před Sárieny!'),
      },
      {
        id: 'hover_sweeper',
        name: 'Vznášecí zametací vozík',
        aliases: ['vozik', 'vozík', 'zametac', 'zametač', 'sweeper', 'stroj'],
        rect: { x: 198, y: 98, w: 38, h: 28 },
        walkTo: { x: 214, y: 136 },
        doLabel: 'Zkontrolovat vozík',
        onLook: (api) => api.say('Tvůj služební zametací vznášedlový vozík. Bohužel má vybitou baterii, takže jsi zase odkázán na mop.'),
        onDo: (api) => api.say('Zkusil jsi nastartovat zametač — jen smutně zakašlal a vyhodil obláček prachu.'),
      },
      {
        id: 'outer_airlock',
        name: 'Nouzový výstup do vakua',
        aliases: ['vakuum', 'prechodova', 'komora', 'airlock', 'vystup'],
        rect: { x: 12, y: 50, w: 28, h: 70 },
        walkTo: { x: 34, y: 136 },
        doLabel: 'Otevřít výstup do vesmíru',
        onLook: (api) => api.say('Červená přechodová komora přímo do vesmírného vakua. Velký nápis varuje: „BEZ SKAFANDRU NEOTVÍRAT!“'),
        onDo: (api) => {
          api.playSfx('door');
          api.die(
            'VYCUCNUT DO VOLNÉHO VESMÍRU!',
            'Přes jasné varování jsi otevřel výstup do vakua bez skafandru. Během vteřiny jsi se proměnil v nejčistší zmrzlou sochu na oběžné dráze Xenonu!',
            'Tip: Do chodby stanice vedou modré dveře na pravé straně hangáru.'
          );
        },
      },
      {
        id: 'to_corridor',
        name: 'Dveře na chodbu stanice',
        aliases: ['dvere', 'dveře', 'chodba', 'chodbu', 'vychod', 'východ', 'corridor', 'door'],
        rect: { x: 246, y: 50, w: 56, h: 76 },
        walkTo: { x: 274, y: 136 },
        cursor: 'exit',
        walkLabel: 'Jít na chodbu stanice',
        doLabel: 'Jít na chodbu stanice',
        onLook: (api) => api.say('Automatické dveře vedoucí na hlavní chodbu Orbitální stanice 4.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_corridor', { x: 46, y: 152 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_corridor', { x: 46, y: 152 });
        },
      },
    ],
    hint: (s) =>
      !s.inventory.includes('sq2_mop')
        ? 'Seber Zlatý mop u beden vlevo, ukliď olejovou skvrnu a projdi pravými dveřmi na Chodbu stanice.'
        : !s.flags.sq2DockCleaned
          ? 'Ukliď olejovou skvrnu na podlaze Zlatým mopem (+5 bodů), pak projdi pravými dveřmi na chodbu.'
          : 'Hangár je čistý! Projdi pravými dveřmi na Hlavní chodbu stanice 4.',
  },

  // 2. ORBITAL STATION 4 - CORRIDOR & GALACTIC MAIL TUBE
  {
    id: 'sq2_station_corridor',
    game: 'sq2',
    act: 1,
    title: 'Stanice 4 – Chodba a Pošta',
    subtitle: 'Hangár • Šatna údržbářů • Galaktická pošta • Dok 2',
    music: 'station',
    walkBounds: { minX: 22, maxX: 298, minY: 132, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 46, y: 152 },
    renderBg: (ctx, state, time) => {
      // Sci-fi corridor walls
      ditherRect(ctx, 0, 0, VIEW_W, 124, '#283654', '#1a243a');
      rect(ctx, 0, 22, VIEW_W, 6, '#3a4c78');
      rect(ctx, 0, 114, VIEW_W, 10, '#141a2a');
      // Perspective floor
      ditherRect(ctx, 0, 124, VIEW_W, VIEW_H - 124, '#404c64', '#2e384c');
      for (let i = -3; i <= 9; i++) {
        line(ctx, 160 + i * 28, 124, 160 + i * 52, VIEW_H, '#1c2434', 1);
      }

      // Left door -> Hangar 4
      orect(ctx, 20, 56, 40, 66, '#344868');
      ditherRect(ctx, 25, 62, 30, 60, '#182438', '#101828');
      rect(ctx, 32, 46, 16, 6, '#55FFFF');

      // Middle-left door -> Locker Room (Šatna)
      orect(ctx, 88, 56, 44, 66, '#405878');
      ditherRect(ctx, 94, 62, 32, 60, '#203048', '#141e30');
      rect(ctx, 98, 46, 24, 6, '#55FF55');

      // Pneumatic Galactic Express Mail Tube!
      orect(ctx, 162, 18, 34, 98, '#384660');
      rect(ctx, 170, 18, 18, 94, '#183850');
      // Glowing glass cylinder with moving light pulse
      const pulseY = 22 + Math.floor((time * 40) % 68);
      rect(ctx, 172, 22, 14, 72, '#287898');
      rect(ctx, 174, 22, 4, 72, '#55FFFF');
      rect(ctx, 172, pulseY, 14, 6, '#FFFFFF');
      orect(ctx, 166, 94, 26, 18, '#202838');
      rect(ctx, 170, 99, 18, 8, state.flags.sq2WhistleMailed ? '#55FF55' : '#FFFF55');

      // Right heavy airlock -> Dock 2 (Vohaul's Ambush!)
      orect(ctx, 232, 48, 64, 74, '#483440');
      ditherRect(ctx, 238, 54, 52, 68, '#28141c', '#180c12');
      for (let hx = 232; hx < 292; hx += 10) {
        rect(ctx, hx, 44, 5, 4, '#FFFF55');
        rect(ctx, hx + 5, 44, 5, 4, '#101018');
      }
      drawAlertLight(ctx, 264, 34, time, true);
    },
    hotspots: [
      {
        id: 'to_hangar',
        name: 'Hangár 4',
        aliases: ['hangar', 'hangár', 'zpet', 'zpět', 'vlevo'],
        rect: { x: 18, y: 54, w: 44, h: 72 },
        walkTo: { x: 40, y: 136 },
        cursor: 'exit',
        walkLabel: 'Zpět do Hangáru 4',
        onLook: (api) => api.say('Dveře zpět do Hangáru 4.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_dock', { x: 266, y: 146 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_dock', { x: 266, y: 146 });
        },
      },
      {
        id: 'to_locker',
        name: 'Šatna údržbářů',
        aliases: ['satna', 'šatna', 'skrinky', 'skříňky', 'locker'],
        rect: { x: 86, y: 54, w: 48, h: 72 },
        walkTo: { x: 110, y: 136 },
        cursor: 'exit',
        walkLabel: 'Vejít do Šatny',
        onLook: (api) => api.say('Vstup do Šatny údržbářů. Máš tam svou věrnou skříňku #42.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_locker', { x: 64, y: 154 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_locker', { x: 64, y: 154 });
        },
      },
      {
        id: 'mail_tube',
        name: 'Galaktická potrubní pošta',
        aliases: ['posta', 'pošta', 'potrubi', 'potrubí', 'trubka', 'mail', 'tube', 'expres'],
        rect: { x: 158, y: 20, w: 42, h: 100 },
        walkTo: { x: 178, y: 138 },
        doLabel: (s) => (s.flags.sq2WhistleMailed ? 'Zkontrolovat poštu' : 'Použít potrubní poštu'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2WhistleMailed
              ? 'Potrubní terminál Galaktického hyper-expresu. Zásilka s Vábničkou už dorazila!'
              : 'Pneumatická trubka Galaktického hyper-expresu! „Doručíme vaši objednávku do 2 sekund po celé galaxii!“'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2WhistleMailed) {
            api.say('Žádná další pošta nepřišla. Jen pár galaktických účtů za elektřinu, které raději ignoruješ.');
            return;
          }
          if (api.hasItem('sq2_order_form')) {
            mailWhistleOrder(api);
          } else {
            api.say('Nemáš nic k odeslání. Možná máš nějaký objednávkový kupón ve své skříňce v Šatně?');
          }
        },
        onUseItem: (api, item) => {
          if (item === 'sq2_order_form') {
            mailWhistleOrder(api);
            return true;
          }
          return false;
        },
      },
      {
        id: 'dock2_airlock',
        name: 'Přechodová komora – Dok 2',
        aliases: ['dok', 'dok 2', 'komora', 'airlock', 'vpravo', 'dvere', 'dveře'],
        rect: { x: 230, y: 46, w: 68, h: 80 },
        walkTo: { x: 262, y: 138 },
        cursor: 'exit',
        walkLabel: 'Vstoupit do Doku 2',
        doLabel: 'Vstoupit do Doku 2',
        onLook: (api) => api.say('Masivní vrata do Doku 2. Právě tam zakotvila podezřelá černá loď bez identifikace...'),
        onWalk: (api) => triggerDock2Ambush(api),
        onDo: (api) => triggerDock2Ambush(api),
      },
    ],
    hint: (s) =>
      !s.flags.sq2LockerLooted
        ? 'Nejdřív zajdi prostředními dveřmi do Šatny údržbářů a vyber si věci ze své skříňky #42!'
        : !s.flags.sq2WhistleMailed
          ? 'Pošli Objednávku píšťalky v Galaktické potrubní poště (svítící modrá trubka) a vyzvedni si Vábničku!'
          : 'Máš všechno ze stanice! Vstup pravými dveřmi do Doku 2 (pozor, čeká tě překvapení!).',
  },

  // 3. ORBITAL STATION 4 - JANITOR LOCKER ROOM
  {
    id: 'sq2_station_locker',
    game: 'sq2',
    act: 1,
    title: 'Stanice 4 – Šatna údržbářů',
    subtitle: 'Tvoje legendární skříňka č. 42',
    music: 'station',
    walkBounds: { minX: 34, maxX: 284, minY: 134, maxY: 174, scaleMin: 0.88, scaleMax: 1.1 },
    defaultSpawn: { x: 64, y: 154 },
    renderBg: (ctx, state) => {
      // Locker room walls & tiled floor
      ditherRect(ctx, 0, 0, VIEW_W, 126, '#263448', '#1a2434');
      ditherRect(ctx, 0, 126, VIEW_W, VIEW_H - 126, '#48566a', '#364254');
      for (let x = 0; x < VIEW_W; x += 20) {
        line(ctx, x, 126, x, VIEW_H, '#242e3c', 1);
      }
      for (let y = 138; y < VIEW_H; y += 14) {
        line(ctx, 0, y, VIEW_W, y, '#242e3c', 1);
      }

      // Exit door on left
      orect(ctx, 20, 56, 36, 70, '#384c6c');
      ditherRect(ctx, 25, 62, 26, 64, '#182438', '#101828');

      // Row of steel lockers along the back wall
      for (let i = 0; i < 4; i++) {
        const lx = 104 + i * 38;
        const isRoger = i === 1;
        orect(ctx, lx, 34, 34, 90, isRoger ? '#3870a8' : '#4a5a74');
        // Vents
        for (let v = 0; v < 4; v++) {
          rect(ctx, lx + 6, 42 + v * 4, 22, 2, '#182030');
        }
        // Handle
        rect(ctx, lx + 26, 78, 4, 10, '#c8d4e0');
        if (isRoger) {
          // Badge "#42"
          rect(ctx, lx + 11, 62, 12, 7, '#FFFF55');
          rect(ctx, lx + 13, 64, 8, 3, '#101420');
          if (state.flags.sq2LockerOpen) {
            orect(ctx, lx + 2, 36, 30, 86, '#141c2c');
            // Shelves inside locker
            rect(ctx, lx + 3, 66, 28, 2, '#4a5a74');
            rect(ctx, lx + 3, 94, 28, 2, '#4a5a74');
            if (!state.flags.sq2LockerLooted) {
              // Order form, Rubik's cube, jockstrap visible!
              rect(ctx, lx + 7, 54, 8, 10, '#f0ecd8');
              rect(ctx, lx + 19, 56, 7, 7, '#e83838');
              rect(ctx, lx + 21, 58, 3, 3, '#ffff55');
              rect(ctx, lx + 10, 82, 12, 8, '#d8d4c4');
            }
          }
        }
      }

      // Xenon Hero Poster on right wall
      orect(ctx, 264, 42, 40, 52, '#203868');
      circle(ctx, 284, 62, 12, '#55FFFF');
      rect(ctx, 270, 78, 28, 6, '#FFFF55');

      // Wooden bench in foreground-center
      orect(ctx, 118, 134, 96, 10, '#AA5500');
      rect(ctx, 126, 144, 6, 10, '#582800');
      rect(ctx, 200, 144, 6, 10, '#582800');
    },
    hotspots: [
      {
        id: 'to_corridor',
        name: 'Dveře na chodbu',
        aliases: ['dvere', 'dveře', 'chodba', 'vychod', 'východ', 'zpet', 'zpět'],
        rect: { x: 18, y: 54, w: 40, h: 74 },
        walkTo: { x: 46, y: 142 },
        cursor: 'exit',
        walkLabel: 'Zpět na chodbu',
        onLook: (api) => api.say('Východ zpět na chodbu Stanice 4.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_corridor', { x: 110, y: 146 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_corridor', { x: 110, y: 146 });
        },
      },
      {
        id: 'roger_locker',
        name: 'Rogerova skříňka č. 42',
        aliases: ['skrinka', 'skříňka', '42', 'locker', 'veci', 'věci'],
        rect: { x: 140, y: 32, w: 38, h: 94 },
        walkTo: { x: 158, y: 136 },
        doLabel: (s) =>
          !s.flags.sq2LockerOpen
            ? 'Otevřít skříňku #42'
            : !s.flags.sq2LockerLooted
              ? 'Vybrat věci ze skříňky'
              : 'Prohlédnout prázdnou skříňku',
        onLook: (api) =>
          api.say(
            !api.state.flags.sq2LockerOpen
              ? 'Tvoje modrá služební skříňka s číslem 42. Kdo ví, jaké poklady jsi v ní zapomněl.'
              : !api.state.flags.sq2LockerLooted
                ? 'Uvnitř leží Objednávkový lístek na Píšťalku na příšery, Rubikova krychle a tvůj nechvalně proslulý Atletický suspenzor!'
                : 'Skříňka zeje prázdnotou (a šatna se rázem dýchá mnohem lépe).'
          ),
        onDo: (api) => {
          if (!api.state.flags.sq2LockerOpen) {
            api.playSfx('door');
            api.state.flags.sq2LockerOpen = true;
            api.addScore('sq2_open_locker', 5, 'Otevřel jsi skříňku č. 42 (+5 bodů)');
            api.say(
              'Otevřel jsi dvířka skříňky! Vyvalil se na tebe oblak podezřele zelené páry.\nUvnitř vidíš:\n• Objednávku Vábničky na Labionskou bestii\n• Rubikovu krychli\n• Atletický suspenzor (nepraný od roku 2315!)\n\nKlikni na skříňku ještě jednou a všechno si vezmi!'
            );
            return;
          }
          if (!api.state.flags.sq2LockerLooted) {
            api.state.flags.sq2LockerLooted = true;
            api.giveItem('sq2_order_form');
            api.giveItem('sq2_rubiks_cube');
            api.giveItem('sq2_jockstrap');
            api.addScore('sq2_loot_locker', 5, 'Vybavil ses ze skříňky (+5 bodů)');
            api.say(
              'Sebral jsi Objednávku píšťalky, Rubikovu krychli a Atletický suspenzor! Nezapomeň poslat objednávku potrubní poštou na chodbě!'
            );
            return;
          }
          api.say('Už jsi ze skříňky pobral všechno užitečné i biologicky nebezpečné.');
        },
        onSmell: (api) => api.say('Tři roky staré sportovní ponožky a ozón. Skutečný klenot údržbářské hygieny.'),
      },
      {
        id: 'xenon_poster',
        name: 'Plakát „Hrdina Xenonu“',
        aliases: ['plakat', 'plakát', 'poster', 'obrazek'],
        rect: { x: 262, y: 40, w: 44, h: 56 },
        onLook: (api) =>
          api.say('Oslavný plakát z ceremonie na Xenonu: „ROGER WILCO – HRDINA, KTERÝ VYMETL SÁRIENY!“ Škoda, že ti za to přidali jen 3 Buckazoidy k důchodu.'),
      },
    ],
    hint: (s) =>
      !s.flags.sq2LockerOpen
        ? 'Otevři svou modrou skříňku #42 uprostřed zadní stěny.'
        : !s.flags.sq2LockerLooted
          ? 'Vyber všechny předměty ze své otevřené skříňky #42!'
          : 'Vrať se levými dveřmi na chodbu a pošli Objednávku v Galaktické potrubní poště!',
  },

  // 4. PRISON SHUTTLE EN ROUTE TO LABION
  {
    id: 'sq2_prison_shuttle',
    game: 'sq2',
    act: 1,
    title: 'Vězeňský transportér – Let na Labion',
    subtitle: 'Cela pro nebezpečné údržbáře',
    music: 'vohaul',
    walkBounds: { minX: 52, maxX: 176, minY: 138, maxY: 170, scaleMin: 0.92, scaleMax: 1.06 },
    defaultSpawn: { x: 112, y: 154 },
    onEnter: (api) => {
      api.state.flags.sq2Abducted = true;
      api.say(
        'Vohaulovi žoldáci tě bez milosti šoupli do vězeňského transportéru směřujícího do krutých dolů na planetě Labion! Naštěstí ti ve spěchu zapomněli sebrat věci z kapes.\n\nV kokpitu za silovým polem dříme strážný robot V-900. Zkus si prohlédnout celu a najít způsob, jak jim překazit let!',
        'Vypravěč',
        'narrator'
      );
    },
    renderBg: (ctx, state, time) => {
      // Dark industrial prison shuttle interior
      ditherRect(ctx, 0, 0, VIEW_W, 128, '#281e2e', '#18121e');
      ditherRect(ctx, 0, 128, VIEW_W, VIEW_H - 128, '#3a3444', '#24202c');
      // Hull ribs
      for (let x = 24; x < VIEW_W; x += 48) {
        rect(ctx, x, 0, 8, 128, '#14101c');
        rect(ctx, x + 2, 0, 2, 128, '#4a3e5a');
      }

      // Cockpit window on right showing green jungle planet Labion approaching!
      orect(ctx, 212, 24, 90, 56, '#08101c');
      drawSpaceStarfield(ctx, 214, 26, 86, 52, time);
      circle(ctx, 268, 54, 18, '#008844');
      ellipse(ctx, 264, 50, 9, 4, '#55FF55');
      ellipse(ctx, 274, 58, 7, 3, '#AA00AA');

      // Cockpit controls & napping Vohaul droid
      orect(ctx, 216, 92, 84, 34, '#343c4e');
      rect(ctx, 224, 98, 22, 10, '#55FF55');
      rect(ctx, 254, 98, 14, 10, Math.sin(time * 8) > 0 ? '#FF5555' : '#AA0000');
      drawVohaulDroid(ctx, 258, 148, time, false);

      // Glowing prison bars separating Roger from cockpit
      for (let bx = 186; bx <= 198; bx += 6) {
        rect(ctx, bx, 16, 2, 152, 'rgba(255, 85, 255, 0.75)');
      }

      // Loose wiring maintenance panel inside Roger's cell!
      orect(ctx, 64, 72, 34, 28, '#40485c');
      rect(ctx, 68, 76, 26, 20, '#18202c');
      line(ctx, 70, 82, 90, 86, '#FF5555', 2);
      line(ctx, 70, 90, 90, 80, '#55FFFF', 2);
      if (Math.sin(time * 12) > 0.4) {
        rect(ctx, 79, 82, 3, 3, '#FFFF55');
      }

      // Shake effect if crashing!
      if (state.flags.sq2ShuttleCrashed) {
        drawAlertLight(ctx, 160, 20, time, true);
      }
    },
    hotspots: [
      {
        id: 'loose_panel',
        name: 'Uvolněný kryt kabeláže autopilota',
        aliases: ['kryt', 'panel', 'kabely', 'kabelaz', 'kabeláž', 'draty', 'dráty', 'autopilot', 'wires'],
        rect: { x: 60, y: 68, w: 42, h: 36 },
        walkTo: { x: 82, y: 142 },
        doLabel: 'Zkratovat kabely autopilota',
        onLook: (api) =>
          api.say('Chabě přišroubovaný servisní panel přímo v tvé cele! Za ním jiskří dva tlusté kabely s nápisem „HLAVNÍ AUTOPILOT – NESAHAT“.'),
        onDo: (api) => {
          api.playSfx('explosion');
          api.state.flags.sq2ShuttleCrashed = true;
          api.addScore('sq2_crash_shuttle', 5, 'Sabotoval jsi transportér! (+5 bodů)');
          api.say(
            'Zatlačil jsi na dráty a zkratoval autopilota!\n\nROBOT V-900: „POPLACH! ZTRÁTA ŘÍZENÍ! NOUZOVÝ SESTUP DO DŽUNGLE LABIONU!“\n\nTransportér se roztočil jako káča, prořízl koruny obřích mimozemských stromů a s ohlušujícím PRÁSK! zaryl přídí do bažinaté půdy Labionu...',
            'Vypravěč',
            'narrator',
            () => {
              api.goToRoom('sq2_labion_crash', { x: 162, y: 158 });
            }
          );
        },
        onUseItem: (api, item) => {
          if (item === 'sq2_mop') {
            api.playSfx('explosion');
            api.state.flags.sq2ShuttleCrashed = true;
            api.addScore('sq2_crash_shuttle', 5, 'Sabotoval jsi transportér! (+5 bodů)');
            api.say(
              'Šťouchl jsi zlatou rukojetí mopu do jiskřících drátů! Zkrat okamžitě vyřadil autopilota a transportér se řítí přímo do džungle planety Labion!',
              'Vypravěč',
              'narrator',
              () => api.goToRoom('sq2_labion_crash', { x: 162, y: 158 })
            );
            return true;
          }
          return false;
        },
      },
      {
        id: 'force_bars',
        name: 'Silové mříže cely',
        aliases: ['mrize', 'mříže', 'pole', 'silove pole', 'bars'],
        rect: { x: 180, y: 20, w: 26, h: 146 },
        walkTo: { x: 170, y: 150 },
        doLabel: 'Dotknout se mříží',
        onLook: (api) => api.say('Plazmové silové pole oddělující tvou celu od kokpitu. Zřejmě dost kope.'),
        onDo: (api) => {
          api.playSfx('laser');
          api.die(
            'USMAŽEN SILOVÝM POLEM!',
            'Chytil jsi rozžhavené plazmové mříže holýma rukama. Tvůj účes teď vypadá jako explodující pampeliška a zbytek těla jako topinka.',
            'Tip: Na mříže nesahej — prohlédni si jiskřící servisní panel na stěně vlevo!'
          );
        },
      },
      {
        id: 'shuttle_guard',
        name: 'Strážný droid V-900',
        aliases: ['robot', 'droid', 'strazny', 'strážný', 'pilot', 'guard'],
        rect: { x: 236, y: 108, w: 46, h: 48 },
        talkLabel: 'Zavolat na droida',
        onLook: (api) => api.say('Vohaulův strážný droid V-900 hlídá řízení transportéru. Nejeví zájem si povídat.'),
        onTalk: (api) =>
          api.say(
            '„TIŠE, VĚZNI WILCO! SLUDGE VOHAUL NAŘÍDIL DORUČIT TĚ DO DOLŮ NA LABIONU V JEDNOM KUSE. PŘIBLIŽNĚ.“',
            'Droid V-900',
            'droid'
          ),
      },
    ],
    hint: () =>
      'Prozkoumej a zkratuj uvolněný servisní panel s jiskřícími kabely na levé stěně cely!',
  },
];

function mailWhistleOrder(api: import('../types').GameAPI): void {
  api.playSfx('beep');
  api.removeItem('sq2_order_form');
  api.state.flags.sq2WhistleMailed = true;
  api.giveItem('sq2_whistle');
  api.addScore('sq2_mail_whistle', 10, 'Získal jsi Vábničku na Teror-bestii (+10 bodů)');
  api.say(
    'Vhodil jsi objednávkový lístek do pneumatické trubky. *PŠŠŠT!*\n\nZa neuvěřitelné 1,4 sekundy trubka zasyčela zpátky a vyhodila malou krabičku: „GALAKTICKÝ HYPER-EXPRES: Vaše originální Vábnička na Labionskou teror-bestii!“',
    'Galaktická pošta',
    'computer'
  );
}

function triggerDock2Ambush(api: import('../types').GameAPI): void {
  if (!api.state.flags.sq2LockerLooted) {
    api.say(
      'Než půjdeš do Doku 2, raději si zajdi do Šatny údržbářů (prostřední dveře) a vyzvedni si věci ze své skříňky #42! Kdo ví, na jak dlouho budeš pryč.',
      'Roger Wilco',
      'roger'
    );
    return;
  }
  if (!api.state.flags.sq2WhistleMailed) {
    api.say(
      'Počkej! Ještě jsi neposlal tu Objednávku píšťalky v Galaktické potrubní poště tady na chodbě! Zabere to jen vteřinu a mohla by se sakra hodit!',
      'Roger Wilco',
      'roger'
    );
    return;
  }
  api.playSfx('alarm');
  api.addScore('sq2_ambush_act1', 5, 'Unesen Sludgem Vohaulem! (+5 bodů)');
  api.say(
    'Vstoupil jsi do Doku 2... a okamžitě tě obklíčili ozbrojení droidi! Na obří obrazovce se objevil šklebící se zelený šílenec v kybernetickém křesle:\n\n„MUAHAHAHA! ROGERE WILCO! Jsem SLUDGE VOHAUL — mozek za útokem Sárienů na Arcadu! Zničil jsi můj Hvězdný generátor, ale teď poznáš mou pomstu! Pošlu tě do otroctví v dolech na Labionu, zatímco ze svého asteroidu zaplavím Xenon miliony geneticky klonovaných POJIŠŤOVACÍCH AGENTŮ!“',
    'Sludge Vohaul',
    'vohaul',
    () => {
      api.goToRoom('sq2_prison_shuttle', { x: 112, y: 154 });
    }
  );
}
