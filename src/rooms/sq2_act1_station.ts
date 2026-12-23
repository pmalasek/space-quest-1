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
import { drawMopProp, drawOilSpillProp, drawPaperclipProp } from '../engine/props';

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
          'Po záchraně planety Xenon tě slavnostně povýšili na Hlavního údržbáře na Orbitální stanici 4... se stejným platem a ještě větší podlahou k vytírání!\n\nINTERKOM: „WILCO! Okamžitě ukliď ten olej v Hangáru 4, zastav se v mé Kanceláři pro nový PIN ke skříňce, vyber si věci v Šatně a hlaš se u Doku 2!“',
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

      if (!state.inventory.includes('sq2_mop')) {
        drawMopProp(ctx, 108, 121, true);
      }

      if (!state.flags.sq2DockCleaned) {
        drawOilSpillProp(ctx, 162, 152, time);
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
        rect: { x: 96, y: 76, w: 24, h: 50 },
        walkTo: { x: 112, y: 136 },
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
        rect: { x: 52, y: 16, w: 194, h: 64 },
        onLook: (api) =>
          api.say('Pod tebou se v hlubokém vesmíru otáčí modrozelený Xenon — planeta, kterou jsi v Epizodě I zachránil před Sárieny!'),
      },
      {
        id: 'hover_sweeper',
        name: 'Vznášecí zametací vozík',
        aliases: ['vozik', 'vozík', 'zametac', 'zametač', 'sweeper', 'stroj'],
        rect: { x: 216, y: 86, w: 56, h: 40 },
        walkTo: { x: 236, y: 136 },
        doLabel: 'Zkontrolovat vozík',
        onLook: (api) => api.say('Tvůj služební zametací vznášedlový vozík. Má vybitou baterii, takže jsi zase odkázán na mop.'),
        onDo: (api) => api.say('Zkusil jsi nastartovat zametač — jen smutně zakašlal a vyhodil obláček prachu.'),
      },
      {
        id: 'outer_airlock',
        name: 'Nouzový výstup do vakua',
        aliases: ['vakuum', 'prechodova', 'komora', 'airlock', 'vystup'],
        rect: { x: 2, y: 46, w: 42, h: 78 },
        walkTo: { x: 36, y: 138 },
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
        rect: { x: 268, y: 46, w: 52, h: 78 },
        walkTo: { x: 286, y: 138 },
        cursor: 'exit',
        walkLabel: 'Jít na chodbu stanice',
        doLabel: 'Jít na chodbu stanice',
        onLook: (api) => api.say('Automatické dveře vedoucí na hlavní chodbu Orbitální stanice 4.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_corridor', { x: 32, y: 152 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_corridor', { x: 32, y: 152 });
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
    subtitle: 'Hangár • Kancelář šéfa • Šatna • Galaktická pošta • Dok 2',
    music: 'station',
    walkBounds: { minX: 18, maxX: 298, minY: 142, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 32, y: 152 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq2_station_corridor')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#283654', '#1a243a');
      }
      const pulseY = 66 + Math.floor((time * 28) % 34);
      rect(ctx, 173, pulseY, 13, 3, 'rgba(180, 250, 255, 0.55)');
      rect(ctx, 175, 121, 9, 4, state.flags.sq2WhistleMailed ? '#55FF55' : '#55FFFF');
      drawAlertLight(ctx, 254, 52, time, true);
    },
    hotspots: [
      {
        id: 'to_hangar',
        name: 'Hangár 4',
        aliases: ['hangar', 'hangár', 'zpet', 'zpět', 'vlevo'],
        rect: { x: 0, y: 60, w: 42, h: 76 },
        walkTo: { x: 26, y: 146 },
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
        id: 'to_office',
        name: 'Kancelář šéfa údržby',
        aliases: ['kancelar', 'kancelář', 'sef', 'šéf', 'office', 'boss'],
        rect: { x: 56, y: 76, w: 36, h: 60 },
        walkTo: { x: 74, y: 146 },
        cursor: 'exit',
        walkLabel: 'Vejít do Kanceláře šéfa',
        onLook: (api) => api.say('Dveře s cedulkou „VRCHNÍ VELITEL ÚDRŽBY – ZAKLEPAT!“. Určitě tam visí nový PIN k tvé skříňce.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_office', { x: 46, y: 152 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_office', { x: 46, y: 152 });
        },
      },
      {
        id: 'to_locker',
        name: 'Šatna údržbářů',
        aliases: ['satna', 'šatna', 'skrinky', 'skříňky', 'locker'],
        rect: { x: 112, y: 76, w: 36, h: 60 },
        walkTo: { x: 130, y: 146 },
        cursor: 'exit',
        walkLabel: 'Vejít do Šatny',
        onLook: (api) => api.say('Vstup do Šatny údržbářů. Máš tam svou věrnou skříňku #42.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_locker', { x: 58, y: 154 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_locker', { x: 58, y: 154 });
        },
      },
      {
        id: 'mail_tube',
        name: 'Galaktická potrubní pošta',
        aliases: ['posta', 'pošta', 'potrubi', 'potrubí', 'trubka', 'mail', 'tube', 'expres'],
        rect: { x: 158, y: 38, w: 46, h: 100 },
        walkTo: { x: 180, y: 148 },
        doLabel: (s) => (s.flags.sq2WhistleMailed ? 'Zkontrolovat poštu' : 'Použít potrubní poštu'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2WhistleMailed
              ? 'Potrubní terminál Galaktického hyper-expresu. Zásilka s Vábničkou už dorazila!'
              : 'Pneumatická trubka Galaktického hyper-expresu! „Doručíme vaši objednávku do 2 sekund po celé galaxii!“'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2WhistleMailed) {
            api.say('Žádná další pošta nepřišla. Jen pár galaktických složenek, které raději ignoruješ.');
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
        rect: { x: 206, y: 54, w: 98, h: 84 },
        walkTo: { x: 256, y: 146 },
        cursor: 'exit',
        walkLabel: 'Vstoupit do Doku 2',
        doLabel: 'Vstoupit do Doku 2',
        onLook: (api) => api.say('Masivní žlutočerně pruhovaná vrata do Doku 2. Právě tam zakotvila podezřelá černá loď bez identifikace...'),
        onWalk: (api) => enterDock2Check(api),
        onDo: (api) => enterDock2Check(api),
      },
    ],
    hint: (s) =>
      !s.flags.sq2LockerPinKnown || !s.flags.sq2PaperclipTaken
        ? 'Nejdřív zajdi do Kanceláře šéfa údržby (fialové dveře) — zjisti nový PIN ke skříňce a seber ocelovou sponku!'
        : !s.flags.sq2LockerLooted
          ? 'Jdi do Šatny údržbářů (zelené dveře), odemkni skříňku #42 kódem 4207 a vyber své věci!'
          : !s.flags.sq2WhistleMailed
            ? 'Pošli Objednávku píšťalky v Galaktické potrubní poště a vyzvedni si Vábničku!'
            : 'Máš všechno ze stanice! Vstup pravými vraty do Přechodové komory Doku 2.',
  },

  // 3. NEW! BOSS'S MAINTENANCE OFFICE (PIN 4207 + PAPERCLIP!)
  {
    id: 'sq2_station_office',
    game: 'sq2',
    act: 1,
    title: 'Stanice 4 – Kancelář šéfa údržby',
    subtitle: 'Nástěnka se vzkazy • Šéfův pracovní stůl',
    music: 'station',
    walkBounds: {
      minX: 24,
      maxX: 292,
      minY: 138,
      maxY: 174,
      scaleMin: 0.85,
      scaleMax: 1.08,
      obstacles: [{ x: 102, y: 120, w: 154, h: 33 }],
    },
    defaultSpawn: { x: 46, y: 154 },
    renderBg: (ctx, state) => {
      if (!drawSceneImage(ctx, 'sq2_station_office')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#222e48', '#141c2c');
      }
      // Shiny Steel Paperclip resting on Boss's Desk!
      if (!state.flags.sq2PaperclipTaken) {
        drawPaperclipProp(ctx, 184, 114);
      }
    },
    hotspots: [
      {
        id: 'to_corridor',
        name: 'Dveře zpět na chodbu',
        aliases: ['dvere', 'dveře', 'chodba', 'zpet', 'zpět', 'vychod', 'východ'],
        rect: { x: 16, y: 56, w: 46, h: 80 },
        walkTo: { x: 40, y: 146 },
        cursor: 'exit',
        walkLabel: 'Zpět na chodbu',
        onLook: (api) => api.say('Východ zpět na hlavní chodbu Stanice 4.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_corridor', { x: 74, y: 148 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_corridor', { x: 74, y: 148 });
        },
      },
      {
        id: 'bulletin_board',
        name: 'Nástěnka se služebními vzkazy',
        aliases: ['nastenka', 'nástěnka', 'vzkaz', 'vzkazy', 'pin', 'kod', 'kód', 'board', 'memo'],
        rect: { x: 80, y: 36, w: 102, h: 56 },
        walkTo: { x: 112, y: 146 },
        doLabel: 'Přečíst vzkazy na nástěnce',
        onLook: (api) => readOfficeBulletin(api),
        onDo: (api) => readOfficeBulletin(api),
      },
      {
        id: 'boss_desk',
        name: 'Šéfův stůl a ocelová sponka',
        aliases: ['stul', 'stůl', 'sponka', 'sponku', 'desk', 'paperclip', 'terminal'],
        rect: { x: 108, y: 82, w: 142, h: 68 },
        walkTo: { x: 178, y: 156 },
        doLabel: (s) => (s.flags.sq2PaperclipTaken ? 'Prohlédnout šéfův stůl' : 'Sebrat Ocelovou sponku'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2PaperclipTaken
              ? 'Šéfův ukřičený pracovní stůl s hromadou hlášení o tvé nízké produktivitě.'
              : 'Na šéfově stole leží kromě hromady stížností na tvou práci i pevná Ocelová sponka na papír! Taková se může hodit na vypáčení lecčeho.'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2PaperclipTaken) {
            api.say('Raději už se v šéfových papírech nehrabej, nebo ti zase strhne prémie.');
            return;
          }
          api.state.flags.sq2PaperclipTaken = true;
          api.giveItem('sq2_paperclip');
          api.addScore('sq2_take_paperclip', 5, 'Sebral jsi Ocelovou sponku (+5 bodů)');
          api.say('Šlohl jsi ze šéfova stolu pevnou Ocelovou sponku na papír! Klasická výbava každého tajného agenta... nebo údržbáře.');
        },
      },
      {
        id: 'coffee_maker',
        name: 'Šéfův kávovar',
        aliases: ['kavovar', 'kávovar', 'kava', 'káva', 'coffee'],
        rect: { x: 256, y: 70, w: 62, h: 68 },
        walkTo: { x: 278, y: 148 },
        doLabel: 'Ochutnat šéfovu kávu',
        onLook: (api) => api.say('Kávovar plný černé husté břečky, která tu bublá minimálně od minulého týdne.'),
        onDo: (api) => api.say('Upil jsi kapku šéfovy kávy! Okamžitě ti vzrostl tep na 240 a vlasy se postavily do pozoru.'),
        onSmell: (api) => api.say('Páchne jako přepálený motorový olej s příchutí dehtu.'),
        onTaste: (api) => api.say('Chutná přesně jako šéfova nálada v pondělí ráno.'),
      },
    ],
    hint: (s) =>
      !s.flags.sq2LockerPinKnown
        ? 'Přečti si vzkazy na hnědé Nástěnce vlevo — je tam napsaný PIN ke tvé skříňce #42!'
        : !s.flags.sq2PaperclipTaken
          ? 'Seber ze šéfova stolu Ocelovou sponku na papír (+5 bodů) — budeš ji potřebovat!'
          : 'Vrať se na chodbu a zajdi do Šatny údržbářů odemknout skříňku #42 kódem 4207!',
  },

  // 4. ORBITAL STATION 4 - JANITOR LOCKER ROOM (KEYPAD 4207!)
  {
    id: 'sq2_station_locker',
    game: 'sq2',
    act: 1,
    title: 'Stanice 4 – Šatna údržbářů',
    subtitle: 'Tvoje skříňka č. 42 na číselný kód',
    music: 'station',
    walkBounds: {
      minX: 30,
      maxX: 288,
      minY: 134,
      maxY: 174,
      scaleMin: 0.86,
      scaleMax: 1.1,
      obstacles: [{ x: 196, y: 122, w: 118, h: 24 }],
    },
    defaultSpawn: { x: 58, y: 154 },
    renderBg: (ctx, state) => {
      if (!drawSceneImage(ctx, 'sq2_station_locker')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#263448', '#1a2434');
      }
      const lx = 160;
      if (state.flags.sq2LockerOpen) {
        orect(ctx, lx + 1, 44, 23, 81, '#141c2c');
        rect(ctx, lx + 2, 70, 21, 1.5, '#4a5a74');
        rect(ctx, lx + 2, 96, 21, 1.5, '#4a5a74');
        if (!state.flags.sq2LockerLooted) {
          rect(ctx, lx + 5, 58, 6, 9, '#f0ecd8');
          rect(ctx, lx + 14, 60, 6, 6, '#e83838');
          rect(ctx, lx + 16, 62, 2, 2, '#ffff55');
          rect(ctx, lx + 7, 84, 10, 7, '#d8d4c4');
        }
      }
    },
    hotspots: [
      {
        id: 'to_corridor',
        name: 'Dveře na chodbu',
        aliases: ['dvere', 'dveře', 'chodba', 'vychod', 'východ', 'zpet', 'zpět'],
        rect: { x: 12, y: 56, w: 44, h: 72 },
        walkTo: { x: 36, y: 138 },
        cursor: 'exit',
        walkLabel: 'Zpět na chodbu',
        onLook: (api) => api.say('Východ zpět na chodbu Stanice 4.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_corridor', { x: 130, y: 148 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_corridor', { x: 130, y: 148 });
        },
      },
      {
        id: 'roger_locker',
        name: 'Rogerova skříňka č. 42',
        aliases: ['skrinka', 'skříňka', '42', 'locker', 'veci', 'věci', 'zamek', 'zámek'],
        rect: { x: 158, y: 40, w: 30, h: 88 },
        walkTo: { x: 172, y: 138 },
        doLabel: (s) =>
          !s.flags.sq2LockerOpen
            ? 'Zadat PIN kód skříňky #42'
            : !s.flags.sq2LockerLooted
              ? 'Vybrat věci ze skříňky'
              : 'Prohlédnout prázdnou skříňku',
        onLook: (api) =>
          api.say(
            !api.state.flags.sq2LockerOpen
              ? 'Tvoje modrá služební skříňka #42. Šéf na ni namontoval 4-místný číselný zámek — nový PIN určitě najdeš v jeho Kanceláři!'
              : !api.state.flags.sq2LockerLooted
                ? 'Uvnitř leží Objednávkový lístek na Píšťalku na příšery, Rubikova krychle a tvůj nechvalně proslulý Atletický suspenzor!'
                : 'Skříňka zeje prázdnotou (a šatna se rázem dýchá mnohem lépe).'
          ),
        onDo: (api) => {
          if (!api.state.flags.sq2LockerOpen) {
            api.openKeypad(
              'Číselný zámek skříňky #42',
              '4207',
              () => {
                api.playSfx('door');
                api.state.flags.sq2LockerOpen = true;
                api.addScore('sq2_open_locker', 5, 'Odemkl jsi skříňku #42 (+5 bodů)');
                api.say(
                  'CVAK! Skříňka #42 se otevřela a vyvalil se z ní oblak podezřele zelené páry.\nUvnitř vidíš:\n• Objednávku Vábničky na Labionskou bestii\n• Rubikovu krychli\n• Atletický suspenzor (nepraný od roku 2315!)\n\nKlikni na skříňku ještě jednou a všechno si vezmi!'
                );
              },
              () => {
                api.playSfx('alarm');
                api.say('ŠPATNÝ KÓD! Zkontroluj nástěnku v Kanceláři šéfa údržby na chodbě (fialové dveře)!');
              }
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
      !s.flags.sq2LockerPinKnown
        ? 'Skříňka #42 je zamčená na PIN kód! Nejdřív si ho přečti na nástěnce v Kanceláři šéfa (fialové dveře na chodbě).'
        : !s.flags.sq2LockerOpen
          ? 'Zadej na klávesnici skříňky #42 šéfův PIN kód: 4207!'
          : !s.flags.sq2LockerLooted
            ? 'Vyber všechny předměty ze své otevřené skříňky #42!'
            : 'Vrať se levými dveřmi na chodbu a pošli Objednávku v Galaktické potrubní poště!',
  },

  // 5. NEW! DOCK 2 AIRLOCK — VOHAUL'S BLACK BOUNTY SHIP AMBUSH!
  {
    id: 'sq2_station_airlock',
    game: 'sq2',
    act: 1,
    title: 'Stanice 4 – Přechodová komora Doku 2',
    subtitle: 'Neidentifikovaná černá loď u rampy',
    music: 'vohaul',
    walkBounds: { minX: 24, maxX: 286, minY: 136, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 46, y: 152 },
    renderBg: (ctx, _state, time) => {
      if (!drawSceneImage(ctx, 'sq2_station_airlock')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#28141c', '#140a10');
      }
      drawAlertLight(ctx, 188, 22, time, true);
      drawVohaulDroid(ctx, 226, 152, time, false);
    },
    hotspots: [
      {
        id: 'to_corridor',
        name: 'Zpět na chodbu stanice',
        aliases: ['zpet', 'zpět', 'chodba', 'vlevo', 'dvere', 'dveře'],
        rect: { x: 10, y: 52, w: 44, h: 74 },
        walkTo: { x: 34, y: 142 },
        cursor: 'exit',
        walkLabel: 'Zpět na chodbu',
        onLook: (api) => api.say('Návrat na hlavní chodbu Orbitální stanice 4.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_corridor', { x: 256, y: 148 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_station_corridor', { x: 256, y: 148 });
        },
      },
      {
        id: 'bounty_ship',
        name: 'Tajemná černá loď a Vohaulův droid',
        aliases: ['lod', 'loď', 'raketoplan', 'droid', 'robot', 'vohaul', 'ship', 'shuttle'],
        rect: { x: 86, y: 34, w: 204, h: 124 },
        walkTo: { x: 164, y: 150 },
        doLabel: 'Přistoupit k lodi a nahlásit se',
        talkLabel: 'Promluvit na droida',
        onLook: (api) =>
          api.say('Hrozivá černopurpurová loď bez registrace Xenonu! Vedle výstupní rampy stojí ozbrojený droid a upřeně tě skenuje.'),
        onTalk: (api) => triggerDock2Abduction(api),
        onDo: (api) => triggerDock2Abduction(api),
      },
    ],
    hint: () => 'Přistup k podezřelé černé lodi nebo oslov strážného droida vpravo — začíná Vohaulova pomsta!',
  },

  // 6. PRISON SHUTTLE EN ROUTE TO LABION (2-STEP ESCAPE: PAPERCLIP + WIRES!)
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
        'Vohaulovi žoldáci tě bez milosti šoupli do vězeňského transportéru směřujícího do krutých dolů na planetě Labion! Naštěstí ti ve spěchu zapomněli prohledat kapsy.\n\nV kokpitu za silovým polem sedí strážný droid V-900. Na levé stěně cely si všímáš přišroubovaného servisního krytu autopilota!',
        'Vypravěč',
        'narrator'
      );
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq2_prison_shuttle')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#281e2e', '#18121e');
      }
      drawVohaulDroid(ctx, 274, 144, time, false);

      // Cover plate drawn over the left-wall wiring cavity UNTIL pried open with paperclip!
      if (!state.flags.sq2PanelPried) {
        orect(ctx, 14, 38, 34, 60, '#505c72', '#1c2230');
        rect(ctx, 17, 41, 2, 2, '#181e2c');
        rect(ctx, 43, 41, 2, 2, '#181e2c');
        rect(ctx, 17, 92, 2, 2, '#181e2c');
        rect(ctx, 43, 92, 2, 2, '#181e2c');
      } else if (Math.sin(time * 12) > 0.35) {
        rect(ctx, 29, 64, 3, 3, '#FFFF55');
        rect(ctx, 35, 70, 2, 2, '#55FFFF');
      }

      if (state.flags.sq2ShuttleCrashed) {
        drawAlertLight(ctx, 160, 20, time, true);
      }
    },
    hotspots: [
      {
        id: 'loose_panel',
        name: 'Servisní kryt kabeláže autopilota',
        aliases: ['kryt', 'panel', 'kabely', 'kabelaz', 'kabeláž', 'draty', 'dráty', 'autopilot', 'wires', 'sroubky'],
        rect: { x: 6, y: 28, w: 52, h: 82 },
        walkTo: { x: 48, y: 142 },
        doLabel: (s) => (s.flags.sq2PanelPried ? 'Zkratovat kabely autopilota!' : 'Zkusit otevřít servisní kryt'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2PanelPried
              ? 'Otevřený servisní panel! Uvnitř jiskří dva tlusté dráty s nápisem „HLAVNÍ AUTOPILOT – NEZKRATOVAT“.'
              : 'Kovový servisní kryt na stěně cely upevněný povolenými západkami. Nehty na něj nestačí — chtělo by to tenký pevný drátek nebo ocelovou sponku!'
          ),
        onDo: (api) => {
          if (!api.state.flags.sq2PanelPried) {
            if (api.hasItem('sq2_paperclip')) {
              pryShuttlePanel(api);
            } else {
              api.say('Kryt drží na západkách a nehty si na něm jen zlámeš! Potřebuješ něco tenkého a kovového.');
            }
            return;
          }
          crashPrisonShuttle(api);
        },
        onUseItem: (api, item) => {
          if (!api.state.flags.sq2PanelPried && item === 'sq2_paperclip') {
            pryShuttlePanel(api);
            return true;
          }
          if (api.state.flags.sq2PanelPried && (item === 'sq2_mop' || item === 'sq2_paperclip')) {
            crashPrisonShuttle(api);
            return true;
          }
          return false;
        },
      },
      {
        id: 'force_bars',
        name: 'Silové mříže cely',
        aliases: ['mrize', 'mříže', 'pole', 'silove pole', 'bars'],
        rect: { x: 76, y: 16, w: 168, h: 112 },
        walkTo: { x: 152, y: 142 },
        doLabel: 'Dotknout se mříží',
        onLook: (api) => api.say('Plazmové silové pole oddělující tvou celu od kokpitu. Zřejmě dost kope.'),
        onDo: (api) => {
          api.playSfx('laser');
          api.die(
            'USMAŽEN SILOVÝM POLEM!',
            'Chytil jsi rozžhavené plazmové mříže holýma rukama. Tvůj účes teď vypadá jako explodující pampeliška a zbytek těla jako topinka.',
            'Tip: Na mříže nesahej — otevři servisní kryt na levé stěně cely Ocelovou sponkou!'
          );
        },
      },
      {
        id: 'shuttle_guard',
        name: 'Strážný droid V-900',
        aliases: ['robot', 'droid', 'strazny', 'strážný', 'pilot', 'guard'],
        rect: { x: 248, y: 88, w: 66, h: 64 },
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
    hint: (s) =>
      !s.flags.sq2PanelPried
        ? 'Použij Ocelovou sponku na papír (ze šéfovy kanceláře) na kovový servisní kryt vlevo!'
        : 'Kryt je dole! Zkratuj jiskřící kabely autopilota a překaz let do dolů!',
  },
];

function readOfficeBulletin(api: import('../types').GameAPI): void {
  api.state.flags.sq2LockerPinKnown = true;
  api.addScore('sq2_read_pin', 5, 'Zjistil jsi PIN ke skříňce #42 (+5 bodů)');
  api.say(
    'Na žlutém lístečku na nástěnce stojí velkým písmem:\n\n„WILCO! Znovu jsi zapomněl heslo ke své skříňce #42! Nový PIN je: 4207. A okamžitě ukliď ten olej v Hangáru 4, než tě pošlu drhnout trysky! — Tvůj Šéf“\n\n(PIN 4207 se ti zapsal do Deníku vpravo!)',
    'Vzkaz na nástěnce',
    'boss'
  );
}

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

function enterDock2Check(api: import('../types').GameAPI): void {
  if (!api.state.flags.sq2PaperclipTaken) {
    api.say(
      'Než půjdeš do Doku 2, raději ještě mrkni do Kanceláře šéfa údržby (fialové dveře) — na stole tam leží pevná Ocelová sponka, která se určitě bude hodit!',
      'Roger Wilco',
      'roger'
    );
    return;
  }
  if (!api.state.flags.sq2LockerLooted) {
    api.say(
      'Počkej! Ještě sis nevybral svoje věci ze skříňky #42 v Šatně údržbářů! Kdo ví, na jak dlouho tě v Doku 2 zdrží.',
      'Roger Wilco',
      'roger'
    );
    return;
  }
  if (!api.state.flags.sq2WhistleMailed) {
    api.say(
      'Počkej! Ještě jsi neposlal Objednávku píšťalky v Galaktické potrubní poště tady na chodbě! Zabere to jen vteřinu!',
      'Roger Wilco',
      'roger'
    );
    return;
  }
  api.playSfx('door');
  api.goToRoom('sq2_station_airlock', { x: 46, y: 152 });
}

function triggerDock2Abduction(api: import('../types').GameAPI): void {
  api.playSfx('alarm');
  api.addScore('sq2_ambush_act1', 5, 'Unesen Sludgem Vohaulem! (+5 bodů)');
  api.say(
    'Přistoupil jsi k černé lodi... a okamžitě tě obklíčili ozbrojení droidi! Na obří obrazovce lodi se objevil šklebící se zelený šílenec v kybernetickém křesle:\n\n„MUAHAHAHA! ROGERE WILCO! Jsem SLUDGE VOHAUL — mozek za útokem Sárienů na Arcadu! Zničil jsi můj Hvězdný generátor, ale teď poznáš mou pomstu! Pošlu tě do otroctví v dolech na Labionu, zatímco ze svého asteroidu zaplavím Xenon miliony geneticky klonovaných POJIŠŤOVACÍCH AGENTŮ!“',
    'Sludge Vohaul',
    'vohaul',
    () => api.goToRoom('sq2_prison_shuttle', { x: 112, y: 154 })
  );
}

function pryShuttlePanel(api: import('../types').GameAPI): void {
  api.playSfx('pickup');
  api.state.flags.sq2PanelPried = true;
  api.addScore('sq2_pry_panel', 5, 'Vypáčil jsi servisní kryt sponkou (+5 bodů)');
  api.say(
    'Narovnal jsi Ocelovou sponku a mistrovsky vyhákl všechny západky servisního krytu! Plech odpadl na podlahu a odhalil svazek jiskřících kabelů autopilota!'
  );
}

function crashPrisonShuttle(api: import('../types').GameAPI): void {
  api.playSfx('explosion');
  api.state.flags.sq2ShuttleCrashed = true;
  api.addScore('sq2_crash_shuttle', 5, 'Sabotoval jsi transportér! (+5 bodů)');
  api.say(
    'Zatlačil jsi na dráty a zkratoval hlavního autopilota!\n\nROBOT V-900: „POPLACH! ZTRÁTA ŘÍZENÍ! NOUZOVÝ SESTUP DO DŽUNGLE LABIONU!“\n\nTransportér se roztočil jako káča, prořízl koruny obřích mimozemských stromů a s ohlušujícím PRÁSK! zaryl přídí do bažinaté půdy Labionu...',
    'Vypravěč',
    'narrator',
    () => api.goToRoom('sq2_labion_crash', { x: 162, y: 158 })
  );
}
