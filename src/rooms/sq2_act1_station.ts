import { RoomDef } from '../types';
import {
  VIEW_H,
  VIEW_W,
  ditherRect,
  drawAlertLight,
  drawVohaulDroid,
  ellipse,
  line,
  orect,
  rect,
} from '../engine/pixel';
import { drawSceneImage } from '../engine/scenes';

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
      if (!drawSceneImage(ctx, 'sq2_station_dock')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#24304c', '#182038');
      }
      drawAlertLight(ctx, 24, 48, time, false);

      // Dynamic Golden Mop leaning by the crates
      if (!state.inventory.includes('sq2_mop')) {
        line(ctx, 98, 84, 94, 126, '#000000', 4);
        line(ctx, 98, 84, 94, 126, '#F0C830', 2);
        orect(ctx, 88, 124, 12, 6, '#FFF0A0');
        rect(ctx, 89, 126, 10, 2, '#D89820');
      }

      // Dynamic oil spill on deck floor (cleanable with mop!)
      if (!state.flags.sq2DockCleaned) {
        ellipse(ctx, 162, 152, 22, 7, '#0c1018');
        ellipse(ctx, 158, 150, 10, 3, '#384878');
        ellipse(ctx, 168, 153, 6, 2, '#AA00AA');
      } else if (Math.sin(time * 6) > 0) {
        rect(ctx, 154, 150, 5, 1, '#FFFFFF');
        rect(ctx, 156, 148, 1, 5, '#FFFFFF');
        rect(ctx, 170, 154, 5, 1, '#55FFFF');
        rect(ctx, 172, 152, 1, 5, '#55FFFF');
      }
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
      if (!drawSceneImage(ctx, 'sq2_station_corridor')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#283654', '#1a243a');
      }
      // Animated pneumatic mail tube pulse & status light
      const pulseY = 22 + Math.floor((time * 40) % 68);
      rect(ctx, 172, pulseY, 14, 5, 'rgba(255, 255, 255, 0.72)');
      rect(ctx, 171, 100, 16, 6, state.flags.sq2WhistleMailed ? '#55FF55' : '#FFFF55');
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
      if (!drawSceneImage(ctx, 'sq2_station_locker')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#263448', '#1a2434');
      }
      // Open locker #42 dynamic interior overlay
      const lx = 142;
      if (state.flags.sq2LockerOpen) {
        orect(ctx, lx + 2, 36, 30, 88, '#141c2c');
        rect(ctx, lx + 3, 66, 28, 2, '#4a5a74');
        rect(ctx, lx + 3, 94, 28, 2, '#4a5a74');
        if (!state.flags.sq2LockerLooted) {
          rect(ctx, lx + 7, 54, 8, 10, '#f0ecd8');
          rect(ctx, lx + 19, 56, 7, 7, '#e83838');
          rect(ctx, lx + 21, 58, 3, 3, '#ffff55');
          rect(ctx, lx + 10, 82, 12, 8, '#d8d4c4');
        }
      }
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
      if (!drawSceneImage(ctx, 'sq2_prison_shuttle')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#281e2e', '#18121e');
      }
      // Guard Droid V-900 in cockpit
      drawVohaulDroid(ctx, 258, 148, time, false);

      // Animated glowing prison force-field bars
      const barAlpha = 0.55 + Math.sin(time * 8) * 0.2;
      for (let bx = 186; bx <= 198; bx += 6) {
        rect(ctx, bx, 28, 2, 136, `rgba(255, 85, 255, ${barAlpha})`);
      }

      // Sparking loose wires inside panel
      if (Math.sin(time * 12) > 0.35) {
        rect(ctx, 79, 82, 3, 3, '#FFFF55');
        rect(ctx, 84, 86, 2, 2, '#55FFFF');
      }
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
