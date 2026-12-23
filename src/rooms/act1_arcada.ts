import { RoomDef } from '../types';
import {
  VIEW_H,
  VIEW_W,
  circle,
  ditherRect,
  drawAlertLight,
  drawDeadCrewman,
  drawSarienGuard,
  line,
  orect,
  rect,
  strokeRect,
} from '../engine/pixel';
import { drawSceneImage } from '../engine/scenes';

export const ACT1_ROOMS: RoomDef[] = [
  // 1. BROOM CLOSET
  {
    id: 'arcada_closet',
    act: 1,
    title: 'Arcada – Kumbál na košťata',
    subtitle: 'Paluba B • Sektor údržby',
    music: 'arcada',
    walkBounds: { minX: 68, maxX: 254, minY: 138, maxY: 174, scaleMin: 0.92, scaleMax: 1.12 },
    defaultSpawn: { x: 158, y: 158 },
    onEnter: (api, from) => {
      if (!from) {
        api.state.flags.arcadaAlarmActive = true;
        api.say(
          'Probudil tě pronikavý zvuk lodního poplachu. Jako hrdý údržbář 2. třídy na vědecké lodi Arcada jsi právě zdříml v kumbálu na košťata... a vypadá to, že loď je pod útokem! Zkus prozkoumat kumbál a dostat se na chodbu.',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'arcada_closet')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#2c3444', '#1c2230');
      }
      // Subtle animated pulsing alert glow over the ceiling lamp
      drawAlertLight(ctx, 160, 22, time, true);

      // Dynamic leaning mop (disappears when Roger picks it up!)
      if (!state.inventory.includes('mop')) {
        line(ctx, 152, 74, 144, 134, '#000000', 4);
        line(ctx, 152, 74, 144, 134, '#AA5500', 2);
        orect(ctx, 138, 132, 12, 6, '#FFFFFF');
        rect(ctx, 139, 134, 10, 2, '#AAAAAA');
      }

      // Dynamic OPEN sliding door overlay when unlocked/opened!
      if (state.flags.closetDoorOpen) {
        orect(ctx, 186, 50, 48, 88, '#100810');
        ditherRect(ctx, 192, 56, 36, 82, '#281018', '#180810');
        // Red corridor emergency glow inside open doorway
        const glow = Math.sin(time * 7) > 0 ? 'rgba(255,60,60,0.28)' : 'rgba(180,30,30,0.12)';
        rect(ctx, 192, 56, 36, 82, glow);
        // Green status dot on keypad
        rect(ctx, 246, 88, 6, 4, '#55FF55');
      }
    },
    hotspots: [
      {
        id: 'mop',
        name: 'Služební mop',
        aliases: ['mop', 'koste', 'koště', 'smetak'],
        rect: { x: 132, y: 70, w: 26, h: 72 },
        walkTo: { x: 146, y: 146 },
        doLabel: 'Sebrat mop',
        visible: (s) => !s.inventory.includes('mop'),
        onLook: (api) => api.say('Tvůj milovaný xenónský mop. Vypadá to, že dnes budeš uklízet větší nepořádek než obvykle.'),
        onDo: (api) => {
          api.giveItem('mop');
          api.addScore('take_mop', 2, 'Sebral jsi mop (+2 body)');
          api.say('Popadl jsi svůj služební mop. Správný vesmírný údržbář nikam nechodí bez výbavy!');
        },
        onSmell: (api) => api.say('Voní po citrónovém dezinfektu a zmařených kariérních snech.'),
        onTaste: (api) => api.say('Nechutné. Zůstaneš raději u kosmické stravy z automatu.'),
      },
      {
        id: 'shelves',
        name: 'Regál s čističi a kbelík',
        aliases: ['regal', 'regál', 'police', 'cistice', 'čističe', 'kyblik', 'kýbl', 'kbelik'],
        rect: { x: 68, y: 48, w: 62, h: 98 },
        walkTo: { x: 112, y: 148 },
        doLabel: 'Prohledat regál',
        onLook: (api) => api.say('Zásoba „Galaktického lesku na podlahy“ a kbelík podezřelé pěny. Proti mimozemským nájezdníkům ti to asi nepomůže.'),
        onDo: (api) => api.say('Není čas na leštění podlahy — celá loď bliká červeně!'),
        onSmell: (api) => api.say('Čpavek! Málem ti to propálilo nosní dutiny.'),
      },
      {
        id: 'door_button',
        name: 'Ovládací panel dveří',
        aliases: ['tlacitko', 'tlačítko', 'panel', 'spinac', 'spínač', 'button', 'klavesnice'],
        rect: { x: 240, y: 80, w: 20, h: 28 },
        walkTo: { x: 236, y: 146 },
        doLabel: (s) => (s.flags.closetDoorOpen ? 'Zavřít dveře' : 'Otevřít dveře'),
        onLook: (api) => api.say('Standardní ovládací panel pro automatické dveře kumbálu.'),
        onDo: (api) => {
          api.playSfx('door');
          api.state.flags.closetDoorOpen = !api.state.flags.closetDoorOpen;
          if (api.state.flags.closetDoorOpen) {
            api.addScore('open_closet', 3, 'Otevřel jsi kumbál (+3 body)');
            api.say('Dveře se syčením zajely do zdi. Z chodby se line kouř a zvuk poplašných sirén.');
          } else {
            api.say('Zavřel jsi dveře. Ano, v kumbálu je bezpečněji, ale takhle galaxii nezachráníš.');
          }
        },
      },
      {
        id: 'closet_door',
        name: 'Dveře na chodbu',
        aliases: ['dvere', 'dveře', 'chodba', 'chodbu', 'vychod', 'východ', 'door'],
        rect: { x: 180, y: 46, w: 58, h: 96 },
        walkTo: { x: 208, y: 144 },
        cursor: 'exit',
        doLabel: (s) => (s.flags.closetDoorOpen ? 'Projít na chodbu' : 'Otevřít dveře'),
        walkLabel: (s) => (s.flags.closetDoorOpen ? 'Projít na chodbu' : 'Otevřít a projít'),
        onLook: (api) =>
          api.say(
            api.state.flags.closetDoorOpen
              ? 'Otevřený průchod na hlavní chodbu lodi Arcada.'
              : 'Zavřené dveře kumbálu. Vedle nich vpravo je ovládací panel.'
          ),
        onDo: (api) => {
          if (!api.state.flags.closetDoorOpen) {
            api.playSfx('door');
            api.state.flags.closetDoorOpen = true;
            api.addScore('open_closet', 3, 'Otevřel jsi kumbál (+3 body)');
            api.say('Zmáčkl jsi tlačítko vedle dveří a ty se se syčením otevřely na hlavní chodbu.');
          } else {
            api.goToRoom('arcada_corridor', { x: 40, y: 152 });
          }
        },
        onWalk: (api) => {
          if (!api.state.flags.closetDoorOpen) {
            api.playSfx('door');
            api.state.flags.closetDoorOpen = true;
            api.addScore('open_closet', 3, 'Otevřel jsi kumbál (+3 body)');
          }
          api.goToRoom('arcada_corridor', { x: 40, y: 152 });
        },
      },
    ],
    hint: (s) =>
      s.flags.closetDoorOpen
        ? 'Klikni na otevřené dveře a vyber „Projít na chodbu“. Nezapomeň si vzít mop pro 2 bonusové body!'
        : 'Klikni na dveře (nebo na ovládací panel vpravo) a vyber „Otevřít dveře“.',
  },

  // 2. ARCADA MAIN CORRIDOR
  {
    id: 'arcada_corridor',
    act: 1,
    title: 'Arcada – Hlavní chodba',
    subtitle: 'Paluba B • Spojovací koridor',
    music: 'arcada',
    walkBounds: { minX: 18, maxX: 302, minY: 132, maxY: 174, scaleMin: 0.84, scaleMax: 1.08 },
    defaultSpawn: { x: 44, y: 152 },
    onEnter: (api) => {
      if (api.state.arcadaTimer === null) {
        api.state.arcadaTimer = 600;
        api.playSfx('alarm');
        api.say(
          'LODNÍ POČÍTAČ: „POZOR! ZAZNAMENÁN PRŮNIK SÁRIENŮ. HVĚZDNÝ GENERÁTOR UKRADEN. AUTODESTRUKCE LODI ARCADA AKTIVOVÁNA!“\n\nRychle najdi způsob, jak se dostat k únikovému modulu — ale nezapomeň na můstek a datový archiv!',
          'Lodní počítač',
          'computer'
        );
      }
      api.state.hazard.sarienActive = false;
      api.state.hazard.sarienX = 335;
    },
    onUpdate: (api, dt, elapsed) => {
      if (elapsed > 20 && !api.state.hazard.sarienActive && !api.state.flags.podLaunched) {
        api.state.hazard.sarienActive = true;
        api.state.hazard.sarienX = 328;
        api.showToast('⚠️ Pozor! Na chodbě se objevil sárienský voják! Zmiz do některých dveří!');
      }
      if (api.state.hazard.sarienActive) {
        api.state.hazard.sarienX -= dt * 24;
        if (Math.abs(api.state.hazard.sarienX - api.state.roger.x) < 40) {
          api.playSfx('laser');
          api.die(
            'ZASAŽEN SÁRIENSKÝM BLASTEREM!',
            'Sárienský voják tě zpozoroval na chodbě a bez jediného slova tě proměnil v hromádku teplého popela.',
            'Tip: Když se na chodbě objeví Sárien, rychle zalez do jedněch z dveří (Můstek, Archiv nebo Výtah).'
          );
        }
        if (api.state.hazard.sarienX < -20) {
          api.state.hazard.sarienActive = false;
        }
      }
    },
    renderBg: (ctx, _state, time) => {
      if (!drawSceneImage(ctx, 'arcada_corridor')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#303848', '#202634');
      }
      drawAlertLight(ctx, 26, 40, time, true);
      drawAlertLight(ctx, 290, 40, time, true);
      // Dynamic dead crewman sprite on floor
      drawDeadCrewman(ctx, 158, 146);
    },
    renderFg: (ctx, state, time) => {
      if (state.hazard.sarienActive) {
        drawSarienGuard(ctx, state.hazard.sarienX, 152, 1.0, true, time * 5, true);
      }
    },
    hotspots: [
      {
        id: 'dead_crewman',
        name: 'Mrtvý člen posádky',
        aliases: ['mrtvola', 'mrtvolu', 'telo', 'tělo', 'vedec', 'vědec', 'posadka', 'posádka', 'body', 'crewman'],
        rect: { x: 138, y: 134, w: 38, h: 20 },
        walkTo: { x: 158, y: 156 },
        doLabel: (s) => (s.flags.crewmanSearched ? 'Prohledat znovu' : 'Prohledat tělo'),
        talkLabel: 'Promluvit na tělo',
        onLook: (api) =>
          api.say(
            api.state.flags.crewmanSearched
              ? 'Chudák vědec Jerry. Už u sebe nic dalšího nemá.'
              : 'Je to vědec Jerry z laboratoře Hvězdného generátoru. Z kapsy mu vykukuje zlatavá bezpečnostní karta.'
          ),
        onDo: (api) => {
          if (api.state.flags.crewmanSearched) {
            api.say('Už jsi mu kartu vzal. Nech ho v klidu odpočívat.');
            return;
          }
          api.state.flags.crewmanSearched = true;
          api.giveItem('keycard');
          api.addScore('search_crewman', 10, 'Získal jsi Kartu přístupu (+10 bodů)');
          api.say('S omluvným zamumláním jsi mu vytáhl z kapsy bezpečnostní Kartu přístupu do hangáru únikových modulů.');
        },
        onTalk: (api) => api.say('„Haló, Jerry? Žiješ?“ Žádná odpověď. Jerry už má po směně.'),
        onSmell: (api) => api.say('Páchne jako přepečený steak. Sárieni na palebné síle nešetří.'),
      },
      {
        id: 'to_closet',
        name: 'Kumbál na košťata',
        aliases: ['kumbal', 'kumbál', 'closet'],
        rect: { x: 18, y: 74, w: 32, h: 58 },
        walkTo: { x: 34, y: 138 },
        cursor: 'exit',
        walkLabel: 'Vejít do kumbálu',
        onLook: (api) => api.say('Tvůj útulný kumbál na košťata.'),
        onWalk: (api) => api.goToRoom('arcada_closet', { x: 208, y: 150 }),
        onDo: (api) => api.goToRoom('arcada_closet', { x: 208, y: 150 }),
      },
      {
        id: 'to_bridge',
        name: 'Velitelský můstek (modré dveře)',
        aliases: ['mustek', 'můstek', 'velitelsky', 'bridge'],
        rect: { x: 86, y: 68, w: 56, h: 64 },
        walkTo: { x: 114, y: 138 },
        cursor: 'exit',
        walkLabel: 'Vstoupit na můstek',
        onLook: (api) => api.say('Vstup na velitelský můstek lodi Arcada (modré rámování).'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_bridge', { x: 160, y: 166 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_bridge', { x: 160, y: 166 });
        },
      },
      {
        id: 'to_archive',
        name: 'Datový archiv (zelené dveře)',
        aliases: ['archiv', 'datovy archiv', 'datový archiv', 'archive', 'pocitac'],
        rect: { x: 178, y: 68, w: 48, h: 64 },
        walkTo: { x: 202, y: 138 },
        cursor: 'exit',
        walkLabel: 'Vstoupit do archivu',
        onLook: (api) => api.say('Dveře do Datového archivu (zelené rámování). Tam jsou uloženy technické záznamy Hvězdného generátoru.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_archive', { x: 160, y: 166 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_archive', { x: 160, y: 166 });
        },
      },
      {
        id: 'to_hangar',
        name: 'Výtah do hangáru modulů',
        aliases: ['vytah', 'výtah', 'hangar', 'hangár', 'elevator', 'modul'],
        rect: { x: 260, y: 68, w: 50, h: 64 },
        walkTo: { x: 284, y: 138 },
        cursor: 'exit',
        walkLabel: 'Sjet výtahem do hangáru',
        onLook: (api) => api.say('Výtah vedoucí dolů do hangáru únikových modulů (černo-žluté varovné pruhy).'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_hangar', { x: 54, y: 156 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_hangar', { x: 54, y: 156 });
        },
      },
    ],
    hint: (s) => {
      if (!s.flags.crewmanSearched) return 'Klikni na mrtvého člena posádky na podlaze a vyber „Prohledat tělo“ — najdeš Kartu přístupu!';
      if (!s.flags.cartridgeRetrieved) return 'Vstup zelenými dveřmi do Datového archivu a vyzvedni Datovou kazetu Hvězdného generátoru.';
      return 'Jdi výtahem vpravo (černo-žluté dveře) dolů do hangáru únikových modulů!';
    },
  },

  // 3. ARCADA BRIDGE
  {
    id: 'arcada_bridge',
    act: 1,
    title: 'Arcada – Velitelský můstek',
    subtitle: 'Paluba A • Řídící centrum',
    music: 'arcada',
    walkBounds: { minX: 38, maxX: 282, minY: 130, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 160, y: 166 },
    renderBg: (ctx, _state, time) => {
      if (!drawSceneImage(ctx, 'arcada_bridge')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#1c2438', '#121828');
      }
      drawAlertLight(ctx, 160, 10, time, true);
    },
    hotspots: [
      {
        id: 'main_console',
        name: 'Velitelský terminál',
        aliases: ['terminal', 'terminál', 'konzole', 'pocitac', 'počítač', 'obrazovka', 'console'],
        rect: { x: 46, y: 78, w: 228, h: 40 },
        walkTo: { x: 160, y: 134 },
        doLabel: 'Přečíst hlášení počítače',
        onLook: (api) => {
          api.playSfx('beep');
          api.state.flags.bridgeChecked = true;
          api.addScore('check_bridge', 5, 'Prozkoumal jsi záznamy můstku (+5 bodů)');
          api.say(
            'HLÁŠENÍ MŮSTKU:\n„Sárienská válečná loď DELTAUR přepadla Arcadu a ukradla prototyp Hvězdného generátoru! Všichni vědci byli zneškodněni. Technická kazeta s nouzovým autodestrukčním kódem zůstala v DATOVÉM ARCHIVU. Okamžitě opusťte loď únikovým modulem!“',
            'Lodní terminál',
            'computer'
          );
        },
        onDo: (api) => {
          api.playSfx('beep');
          api.state.flags.bridgeChecked = true;
          api.addScore('check_bridge', 5, 'Prozkoumal jsi záznamy můstku (+5 bodů)');
          api.say(
            'Zkusil jsi převzít řízení, ale jako údržbář nemáš kapitánské heslo. Na obrazovce alespoň svítí varování: Sárieni odletěli s Hvězdným generátorem na loď DELTAUR a v Datovém archivu je stále uložená tajná datová kazeta!',
            'Lodní terminál',
            'computer'
          );
        },
      },
      {
        id: 'space_window',
        name: 'Vyhlídkové okno',
        aliases: ['okno', 'vesmir', 'vesmír', 'hvezdy', 'hvězdy', 'window'],
        rect: { x: 24, y: 10, w: 272, h: 66 },
        walkTo: { x: 160, y: 134 },
        onLook: (api) => api.say('Hluboký vesmír. V dálce mizí temný obrys sárienského křižníku Deltaur. Planeta Xenon je teď ve smrtelném nebezpečí!'),
      },
      {
        id: 'captain_chair',
        name: 'Kapitánské křeslo',
        aliases: ['kreslo', 'křeslo', 'zidle', 'židle', 'chair'],
        rect: { x: 138, y: 112, w: 44, h: 28 },
        walkTo: { x: 160, y: 146 },
        doLabel: 'Sednout si do křesla',
        onLook: (api) => api.say('Kožené kapitánské křeslo. Vždycky sis do něj chtěl sednout.'),
        onDo: (api) => api.say('Krátce ses posadil a zakřičel „Plnou parou vpřed!“. Nic se nestalo, ale cítíš se o 12 % hrdinštěji.'),
      },
      {
        id: 'exit_corridor',
        name: 'Zpět na chodbu',
        aliases: ['zpet', 'zpět', 'chodba', 'vychod', 'exit', 'dolu'],
        rect: { x: 112, y: 164, w: 96, h: 20 },
        walkTo: { x: 160, y: 172 },
        cursor: 'exit',
        walkLabel: 'Odejít na chodbu',
        onLook: (api) => api.say('Cesta zpět na hlavní chodbu.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_corridor', { x: 114, y: 144 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_corridor', { x: 114, y: 144 });
        },
      },
    ],
    hint: (s) =>
      !s.flags.bridgeChecked
        ? 'Klikni na velitelský terminál uprostřed a přečti si hlášení (+5 bodů).'
        : 'Vrať se dole zpět na chodbu a navštiv Datový archiv!',
  },

  // 4. DATA ARCHIVE (Detailed Hand-Crafted SCI0 EGA Pixel Art!)
  {
    id: 'arcada_archive',
    act: 1,
    title: 'Arcada – Datový archiv',
    subtitle: 'Paluba B • Banka datových kazet',
    music: 'arcada',
    walkBounds: { minX: 44, maxX: 276, minY: 126, maxY: 172, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 160, y: 164 },
    renderBg: (ctx, state, time) => {
      // Rich SCI0 black-outlined industrial computer vault
      ditherRect(ctx, 0, 0, VIEW_W, 122, '#1A2438', '#101828');
      // Ceiling conduit pipes & ribs
      for (let px = 0; px < VIEW_W; px += 32) {
        orect(ctx, px + 2, 0, 28, 12, '#3A465C');
        rect(ctx, px + 4, 3, 24, 2, '#687894');
      }
      orect(ctx, 0, 12, VIEW_W, 5, '#555555');

      // Towering black-outlined mainframe cartridge racks!
      for (let col = 0; col < 5; col++) {
        const cx = 24 + col * 56;
        orect(ctx, cx, 20, 48, 98, '#283448');
        ditherRect(ctx, cx + 2, 22, 44, 94, '#182436', '#101828');
        // Side rivets
        for (let ry = 26; ry < 114; ry += 12) {
          rect(ctx, cx + 1, ry, 2, 2, '#AAAAAA');
          rect(ctx, cx + 45, ry, 2, 2, '#AAAAAA');
        }
        // Individual glowing cartridges
        for (let row = 0; row < 8; row++) {
          const lit = (row + col + Math.floor(time * 2)) % 3 === 0;
          const isGolden = col === 2 && row === 3 && !state.flags.cartridgeRetrieved;
          orect(ctx, cx + 6, 26 + row * 11, 36, 7, isGolden ? '#FFFF55' : lit ? '#00AAAA' : '#244054');
          rect(ctx, cx + 8, 28 + row * 11, 14, 2, isGolden ? '#FFFFFF' : lit ? '#55FFFF' : '#385870');
        }
      }

      // Grated steel perspective floor (matching Closet/Corridor!)
      ditherRect(ctx, 0, 122, VIEW_W, VIEW_H - 122, '#343C4E', '#242C3C');
      for (let fy = 122; fy < VIEW_H; fy += 8) {
        rect(ctx, 0, fy, VIEW_W, 1, '#000000');
        rect(ctx, 0, fy + 1, VIEW_W, 1, '#505C72');
      }
      for (let fx = -60; fx <= VIEW_W + 60; fx += 38) {
        line(ctx, 160 + (fx - 160) * 0.35, 122, fx, VIEW_H, '#000000', 1);
      }

      // Central black-outlined Retrieval Terminal & Dispenser Slot
      orect(ctx, 118, 86, 84, 38, '#58667E');
      ditherRect(ctx, 120, 88, 80, 34, '#445068', '#364056');
      orect(ctx, 126, 91, 44, 18, '#08141E');
      rect(ctx, 129, 94, 34, 2, '#55FF55');
      rect(ctx, 129, 98, 22, 2, '#55FFFF');
      rect(ctx, 129, 102, 28, 2, '#FFFF55');
      // Dispenser tray
      orect(ctx, 174, 94, 22, 16, '#141820');
      if (!state.flags.cartridgeRetrieved) {
        orect(ctx, 178, 98, 14, 8, '#FFFF55');
        rect(ctx, 180, 100, 10, 2, '#FFFFFF');
      }
      // Keyboard ledge
      orect(ctx, 126, 113, 68, 7, '#707E98');
      for (let kx = 130; kx < 190; kx += 6) {
        rect(ctx, kx, 115, 4, 3, '#182030');
      }

      drawAlertLight(ctx, 160, 10, time, true);
      // Exit floor threshold
      orect(ctx, 128, 174, 64, 9, '#24344C');
      rect(ctx, 140, 177, 40, 3, '#55FFFF');
    },
    hotspots: [
      {
        id: 'archive_terminal',
        name: 'Terminál datového archivu',
        aliases: ['terminal', 'terminál', 'archiv', 'kazeta', 'kazetu', 'cartridge', 'pocitac', 'počítač', 'slot'],
        rect: { x: 116, y: 84, w: 88, h: 42 },
        walkTo: { x: 160, y: 134 },
        doLabel: (s) => (s.flags.cartridgeRetrieved ? 'Zkontrolovat terminál' : 'Vyzvednout Datovou kazetu'),
        onLook: (api) =>
          api.say(
            api.state.flags.cartridgeRetrieved
              ? 'Podavač kazet je prázdný. Datovou kazetu Hvězdného generátoru už máš v batohu.'
              : 'Terminál datového archivu. Ve výdejním slotu září zlatě označená kazeta: „HVĚZDNÝ GENERÁTOR – PŘÍSNĚ TAJNÉ“.'
          ),
        onDo: (api) => {
          if (api.state.flags.cartridgeRetrieved) {
            api.say('Kazetu už máš bezpečně u sebe. Víc dat teď nepotřebuješ.');
            return;
          }
          api.playSfx('beep');
          api.state.flags.cartridgeRetrieved = true;
          api.giveItem('cartridge');
          api.addScore('get_cartridge', 10, 'Získal jsi Datovou kazetu (+10 bodů)');
          api.say(
            'Robotické rameno s cvaknutím vysunulo Datovou kazetu Hvězdného generátoru! Teď ji jen budeš muset někde přečíst — tady na lodi už není čas.'
          );
        },
      },
      {
        id: 'racks',
        name: 'Regály s datovými kazetami',
        aliases: ['regaly', 'regály', 'banka', 'data'],
        rect: { x: 24, y: 20, w: 272, h: 62 },
        walkTo: { x: 160, y: 132 },
        onLook: (api) => api.say('Tisíce vědeckých záznamů: od výzkumu černých děr až po recept na galaktickou rajskou omáčku.'),
      },
      {
        id: 'exit_corridor',
        name: 'Zpět na chodbu',
        aliases: ['zpet', 'zpět', 'chodba', 'vychod', 'exit'],
        rect: { x: 112, y: 164, w: 96, h: 20 },
        walkTo: { x: 160, y: 172 },
        cursor: 'exit',
        walkLabel: 'Odejít na chodbu',
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_corridor', { x: 202, y: 144 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_corridor', { x: 202, y: 144 });
        },
      },
    ],
    hint: (s) =>
      !s.flags.cartridgeRetrieved
        ? 'Klikni na terminál uprostřed a vyber „Vyzvednout Datovou kazetu“!'
        : 'Máš Datovou kazetu! Vrať se dole na chodbu a jeď výtahem vpravo do hangáru.',
  },

  // 5. ESCAPE POD HANGAR
  {
    id: 'arcada_hangar',
    act: 1,
    title: 'Arcada – Hangár únikových modulů',
    subtitle: 'Paluba C • Sektor evakuace',
    music: 'arcada',
    walkBounds: { minX: 28, maxX: 288, minY: 138, maxY: 174, scaleMin: 0.88, scaleMax: 1.08 },
    defaultSpawn: { x: 56, y: 156 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'arcada_hangar')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#303848', '#202634');
      }

      // Dynamic OPEN spacesuit locker overlay!
      if (state.flags.lockerOpen) {
        orect(ctx, 82, 62, 36, 74, '#141A26');
        if (!state.flags.wearingSpacesuit) {
          // Crisp outlined white spacesuit hanging inside
          orect(ctx, 94, 70, 12, 11, '#FFFFFF');
          orect(ctx, 96, 73, 8, 5, '#0000AA');
          rect(ctx, 97, 74, 4, 2, '#55FFFF');
          orect(ctx, 91, 82, 18, 24, '#EEEEEE');
          rect(ctx, 96, 87, 8, 5, '#AA0000');
          orect(ctx, 93, 107, 6, 16, '#CCCCCC');
          orect(ctx, 101, 107, 6, 16, '#CCCCCC');
        }
      }

      // Security forcefield across the launch bay opening until unlocked!
      if (!state.flags.podBayUnlocked) {
        for (let lx = 168; lx < 304; lx += 9) {
          const alpha = 0.25 + Math.sin(time * 8 + lx) * 0.1;
          rect(ctx, lx, 44, 2, 86, `rgba(255, 64, 64, ${alpha})`);
        }
        strokeRect(ctx, 166, 44, 140, 86, '#FF5555');
      } else {
        // Green unlocked light on reader!
        rect(ctx, 138, 76, 8, 6, '#55FF55');
      }

      drawAlertLight(ctx, 142, 14, time, true);
    },
    hotspots: [
      {
        id: 'elevator_back',
        name: 'Výtah zpět na chodbu',
        aliases: ['vytah', 'výtah', 'chodba', 'zpet', 'zpět', 'elevator'],
        rect: { x: 8, y: 46, w: 46, h: 108 },
        walkTo: { x: 46, y: 152 },
        cursor: 'exit',
        walkLabel: 'Vyjet výtahem na chodbu',
        onLook: (api) => api.say('Výtah zpět na hlavní chodbu paluby B.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_corridor', { x: 280, y: 144 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_corridor', { x: 280, y: 144 });
        },
      },
      {
        id: 'locker',
        name: 'Skříňka se skafandrem',
        aliases: ['skrinka', 'skříňka', 'skafandr', 'oblek', 'locker', 'spacesuit'],
        rect: { x: 78, y: 56, w: 46, h: 84 },
        walkTo: { x: 100, y: 148 },
        doLabel: (s) =>
          !s.flags.lockerOpen
            ? 'Otevřít skříňku'
            : !s.flags.wearingSpacesuit
              ? 'Obléknout skafandr'
              : 'Prohledat skříňku',
        onLook: (api) => {
          if (!api.state.flags.lockerOpen) {
            api.say('Kovová skříňka s nápisem „EVA SKAFANDR – POUZE V NOUZI“. Tohle je rozhodně nouze.');
          } else if (!api.state.flags.wearingSpacesuit) {
            api.say('Uvnitř visí bílý vesmírný skafandr s helmou. Bez něj se v otevřeném hangáru dlouho neudržíš.');
          } else {
            api.say('Skříňka je prázdná. Skafandr už máš na sobě.');
          }
        },
        onDo: (api) => {
          if (!api.state.flags.lockerOpen) {
            api.playSfx('door');
            api.state.flags.lockerOpen = true;
            api.say('Otevřel jsi skříňku. Uvnitř visí zánovní EVA skafandr!');
          } else if (!api.state.flags.wearingSpacesuit) {
            api.state.flags.wearingSpacesuit = true;
            api.state.roger.outfit = 'spacesuit';
            api.giveItem('spacesuit');
            api.addScore('wear_spacesuit', 5, 'Oblékl sis skafandr (+5 bodů)');
            api.say('Nasoukal ses do skafandru a zaklapl helmu. Připadáš si jako skutečný astronaut — jen s výrazně nižším platem.');
          } else {
            api.say('Skříňka je už prázdná.');
          }
        },
      },
      {
        id: 'security_panel',
        name: 'Bezpečnostní čtečka karet',
        aliases: ['ctecku', 'čtečka', 'panel', 'zamek', 'zámek', 'karta', 'tlacitko', 'airlock'],
        rect: { x: 132, y: 70, w: 22, h: 42 },
        walkTo: { x: 142, y: 146 },
        doLabel: (s) =>
          s.flags.podBayUnlocked
            ? 'Zkontrolovat čtečku'
            : s.inventory.includes('keycard')
              ? 'Odemknout Kartou přístupu'
              : 'Použít čtečku',
        onLook: (api) =>
          api.say(
            api.state.flags.podBayUnlocked
              ? 'Bezpečnostní bariéra únikového modulu je vypnutá. Cesta do modulu je volná!'
              : 'Čtečka přístupových karet blokující laserovou mříž před únikovým modulem. Potřebuješ bezpečnostní Kartu přístupu.'
          ),
        onDo: (api) => {
          if (api.state.flags.podBayUnlocked) {
            api.say('Hangár už je odemčený! Rychle nastup do únikového modulu!');
            return;
          }
          if (api.hasItem('keycard')) {
            api.playSfx('beep');
            api.state.flags.podBayUnlocked = true;
            api.addScore('unlock_podbay', 5, 'Odemkl jsi hangár únikového modulu (+5 bodů)');
            api.say('Protáhl jsi Kartu přístupu čtečkou! Červená bezpečnostní bariéra se vypnula a vzduchový uzávěr zasyčel.');
          } else {
            api.playSfx('beep');
            api.say('PÍP! „PŘÍSTUP ODEPŘEN. VYŽADOVÁNA BEZPEČNOSTNÍ KARTA.“ Možná ji má někdo z posádky na chodbě.');
          }
        },
        onUseItem: (api, item) => {
          if (item === 'keycard') {
            if (api.state.flags.podBayUnlocked) {
              api.say('Bariéra už je vypnutá!');
              return true;
            }
            api.playSfx('beep');
            api.state.flags.podBayUnlocked = true;
            api.addScore('unlock_podbay', 5, 'Odemkl jsi hangár únikového modulu (+5 bodů)');
            api.say('Bariéra únikového modulu je odemčená! Teď už jen obléct skafandr (pokud ho ještě nemáš) a nastoupit do modulu.');
            return true;
          }
          return false;
        },
      },
      {
        id: 'escape_pod',
        name: 'Únikový modul',
        aliases: ['modul', 'unikovy modul', 'únikový modul', 'kapsle', 'lod', 'pod', 'escape pod'],
        rect: { x: 168, y: 60, w: 118, h: 68 },
        walkTo: { x: 222, y: 146 },
        doLabel: 'Nastoupit do únikového modulu',
        onLook: (api) => api.say('Poslední funkční únikový modul lodi Arcada. Tvoje jediná šance, jak přežít autodestrukci.'),
        onDo: (api) => enterEscapePod(api),
        onWalk: (api) => enterEscapePod(api),
      },
    ],
    hint: (s) => {
      if (!s.flags.wearingSpacesuit) return 'Otevři skříňku vlevo a oblékni si skafandr.';
      if (!s.flags.podBayUnlocked) {
        return s.inventory.includes('keycard')
          ? 'Použij Kartu přístupu na bezpečnostní čtečku uprostřed.'
          : 'Potřebuješ Kartu přístupu od mrtvého vědce na hlavní chodbě!';
      }
      return 'Nastup do únikového modulu vpravo a stiskni tlačítko AUTOPILOT / START (hlavně ne „Nemačkat“!).';
    },
  },
];

function enterEscapePod(api: import('../types').GameAPI): void {
  if (!api.state.flags.podBayUnlocked) {
    api.playSfx('laser');
    api.die(
      'USMAŽEN BEZPEČNOSTNÍ MŘÍŽÍ!',
      'Narazil jsi přímo do aktivní laserové bariéry. Zůstaly po tobě jen čoudící boty.',
      'Tip: Nejdřív vypni bariéru Kartou přístupu na čtečce.'
    );
    return;
  }
  if (!api.state.flags.wearingSpacesuit) {
    api.playSfx('explosion');
    api.die(
      'VYSÁT DO VESMÍRNÉHO VAKUA!',
      'Když se otevřel poklop únikového modulu, poklesl tlak v hangáru. Bez skafandru ses stal nejnovějším zmrzlým satelitem planety Xenon.',
      'Tip: Před nástupem do modulu si otevři skříňku a oblékni EVA skafandr!'
    );
    return;
  }

  api.saveCheckpoint();
  const missingCartridgeNote = !api.hasItem('cartridge')
    ? '\n\n(Poznámka: Vzpomínáš si na Datový archiv? Bez Datové kazety Hvězdného generátoru přijdeš o bonusové body!)'
    : '';

  api.ask({
    speaker: 'Kokpit únikového modulu',
    portrait: 'computer',
    text: `Sedíš v únikovém modulu a poklop se hermeticky uzavřel. Před tebou blikají tři tlačítka na palubní desce:${missingCartridgeNote}`,
    choices: [
      {
        label: '🚀 Stisknout „START & AUTOPILOT“',
        action: (a) => {
          a.playSfx('explosion');
          a.state.flags.podLaunched = true;
          a.state.arcadaTimer = null;
          a.addScore('launch_pod', 10, 'Únik z Arcady! (+10 bodů)');
          a.say(
            'Zážeh! Únikový modul vystřelil z hangáru právě ve chvíli, kdy se za tebou loď Arcada proměnila v obří ohnivou kouli!\n\nAutopilot zaměřil nejbližší obyvatelnou planetu: vyprahlou pouštní planetu KERONA. Připoutej se — přistání nebude úplně hladké...',
            'Akt I dokončen!',
            'narrator',
            () => {
              a.state.roger.outfit = 'janitor';
              a.goToRoom('kerona_crash', { x: 146, y: 162 });
            }
          );
        },
      },
      {
        label: '☠️ Stisknout velké červené „NEMAČKAT!“',
        action: (a) => {
          a.playSfx('explosion');
          a.die(
            'VŽDYŤ TAM BYLO NAPSÁNO NEMAČKAT!',
            'Tvůj prst neodolal lákavému velkému červenému tlačítku. Aktivoval jsi samo-destrukci samotného únikového modulu. Typický Roger Wilco.',
            'Klasický vtip z originálního Space Quest I! Příště zkus raději START.'
          );
        },
      },
      {
        label: '🚪 Vylézt zpět do hangáru',
        action: (a) => {
          a.say('Vylezl jsi zpět do hangáru. Možná sis ještě něco zapomněl vzít?');
        },
      },
    ],
  });
}
