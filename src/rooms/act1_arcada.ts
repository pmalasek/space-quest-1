import { RoomDef } from '../types';
import {
  VIEW_H,
  VIEW_W,
  circle,
  ditherRect,
  drawDeadCrewman,
  drawEscapePod,
  drawPerspectiveFloor,
  drawSarienGuard,
  drawStarfield,
  line,
  rect,
  strokeRect,
} from '../engine/pixel';

function drawAlertLight(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const on = Math.sin(time * 8) > 0;
  rect(ctx, x - 5, y - 3, 10, 6, '#303848');
  rect(ctx, x - 3, y - 2, 6, 4, on ? '#ff2828' : '#581818');
  if (on) {
    circle(ctx, x, y, 11, 'rgba(255,40,40,0.18)');
  }
}

export const ACT1_ROOMS: RoomDef[] = [
  // 1. BROOM CLOSET
  {
    id: 'arcada_closet',
    act: 1,
    title: 'Arcada – Kumbál na košťata',
    subtitle: 'Paluba B • Sektor údržby',
    music: 'arcada',
    walkBounds: { minX: 74, maxX: 244, minY: 122, maxY: 168, scaleMin: 0.9, scaleMax: 1.1 },
    defaultSpawn: { x: 156, y: 152 },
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
      // Cozy cramped metallic broom closet
      rect(ctx, 0, 0, VIEW_W, VIEW_H, '#141822');
      // Back wall
      ditherRect(ctx, 56, 22, 208, 96, '#3c465a', '#323b4e');
      // Left & right angled walls
      rect(ctx, 0, 0, 56, VIEW_H, '#252c3b');
      rect(ctx, 264, 0, 56, VIEW_H, '#252c3b');
      // Floor
      drawPerspectiveFloor(ctx, 118, VIEW_H, '#2c3342', '#1d2330', 6);
      // Ceiling trim & flashing red alert light
      rect(ctx, 56, 16, 208, 8, '#283040');
      drawAlertLight(ctx, 160, 20, time);

      // Cleaning shelves on left
      rect(ctx, 68, 46, 52, 66, '#4c5870');
      strokeRect(ctx, 68, 46, 52, 66, '#202634');
      rect(ctx, 70, 64, 48, 3, '#283040');
      rect(ctx, 70, 84, 48, 3, '#283040');
      // Detergent bottles
      rect(ctx, 75, 52, 7, 12, '#38a8e8');
      rect(ctx, 85, 54, 6, 10, '#e8c030');
      rect(ctx, 96, 51, 8, 13, '#58c868');
      // Bucket
      rect(ctx, 80, 96, 16, 14, '#7084a0');
      rect(ctx, 82, 98, 12, 3, '#48a8d8');

      // Roger's trusty mop leaning against wall (if not picked up)
      if (!state.inventory.includes('mop')) {
        line(ctx, 134, 62, 128, 114, '#c89b54', 2);
        rect(ctx, 123, 112, 11, 6, '#dcd8be');
      }

      // Sliding exit door on right back wall
      rect(ctx, 186, 38, 56, 80, '#2a3242');
      strokeRect(ctx, 186, 38, 56, 80, '#181e28');
      if (state.flags.closetDoorOpen) {
        // Open doorway showing red-lit corridor
        rect(ctx, 190, 42, 48, 76, '#1a1018');
        rect(ctx, 198, 50, 32, 68, '#2c1824');
        rect(ctx, 208, 58, 12, 58, '#40202e');
      } else {
        rect(ctx, 190, 42, 23, 76, '#5e6d88');
        rect(ctx, 215, 42, 23, 76, '#52607a');
        rect(ctx, 213, 42, 2, 76, '#182030');
        // Door badge
        rect(ctx, 200, 62, 26, 8, '#c83838');
        rect(ctx, 203, 65, 20, 2, '#ffe880');
      }

      // Door control button
      rect(ctx, 246, 74, 10, 14, '#242c38');
      rect(ctx, 248, 77, 6, 4, state.flags.closetDoorOpen ? '#40e870' : '#ff3838');
      rect(ctx, 248, 83, 6, 3, '#90a0b8');
    },
    hotspots: [
      {
        id: 'mop',
        name: 'Služební mop',
        aliases: ['mop', 'koste', 'koště', 'smetak'],
        rect: { x: 120, y: 58, w: 20, h: 62 },
        walkTo: { x: 132, y: 128 },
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
        name: 'Regál s čističi',
        aliases: ['regal', 'regál', 'police', 'cistice', 'čističe', 'kyblik', 'kýbl'],
        rect: { x: 66, y: 46, w: 54, h: 70 },
        walkTo: { x: 100, y: 128 },
        onLook: (api) => api.say('Zásoba „Galaktického lesku na podlahy“ a kbelík podezřelé pěny. Proti mimozemským nájezdníkům ti to asi nepomůže.'),
        onDo: (api) => api.say('Není čas na leštění podlahy — celá loď bliká červeně!'),
        onSmell: (api) => api.say('Čpavek! Málem ti to propálilo nosní dutiny.'),
      },
      {
        id: 'door_button',
        name: 'Tlačítko dveří',
        aliases: ['tlacitko', 'tlačítko', 'panel', 'spinac', 'spínač', 'button'],
        rect: { x: 243, y: 70, w: 16, h: 22 },
        walkTo: { x: 238, y: 126 },
        onLook: (api) => api.say('Standardní tlačítko pro ovládání automatických dveří kumbálu.'),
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
        rect: { x: 186, y: 38, w: 56, h: 82 },
        walkTo: { x: 214, y: 124 },
        cursor: 'exit',
        onLook: (api) =>
          api.say(
            api.state.flags.closetDoorOpen
              ? 'Otevřený průchod na hlavní chodbu lodi Arcada.'
              : 'Zavřené dveře kumbálu. Vedle nich je ovládací tlačítko.'
          ),
        onDo: (api) => {
          if (!api.state.flags.closetDoorOpen) {
            api.playSfx('door');
            api.state.flags.closetDoorOpen = true;
            api.addScore('open_closet', 3, 'Otevřel jsi kumbál (+3 body)');
            api.say('Zmáčkl jsi tlačítko a dveře se otevřely na hlavní chodbu.');
          } else {
            api.goToRoom('arcada_corridor', { x: 56, y: 146 });
          }
        },
        onWalk: (api) => {
          if (!api.state.flags.closetDoorOpen) {
            api.say('Dveře jsou zavřené! Zkus je nejdřív otevřít rukou nebo tlačítkem.');
          } else {
            api.goToRoom('arcada_corridor', { x: 56, y: 146 });
          }
        },
      },
    ],
    hint: (s) =>
      s.flags.closetDoorOpen
        ? 'Dveře jsou otevřené — klikni na ně ikonou Chůze (nebo napiš „jdi na chodbu“). Nezapomeň si vzít mop pro 2 bonusové body!'
        : 'Zmáčkni tlačítko vedle dveří (nebo použij ikonu Ruka na dveře), abys opustil kumbál.',
  },

  // 2. ARCADA MAIN CORRIDOR
  {
    id: 'arcada_corridor',
    act: 1,
    title: 'Arcada – Hlavní chodba',
    subtitle: 'Paluba B • Spojovací koridor',
    music: 'arcada',
    walkBounds: { minX: 18, maxX: 302, minY: 118, maxY: 168, scaleMin: 0.82, scaleMax: 1.08 },
    defaultSpawn: { x: 64, y: 148 },
    onEnter: (api) => {
      if (api.state.arcadaTimer === null) {
        api.state.arcadaTimer = 600; // 10 minutes countdown!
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
      // Occasional Sarien patrol after 18s in corridor (gives player warning!)
      if (elapsed > 18 && !api.state.hazard.sarienActive && !api.state.flags.podLaunched) {
        api.state.hazard.sarienActive = true;
        api.state.hazard.sarienX = 328;
        api.showToast('⚠️ Pozor! Na chodbě se objevil sárienský voják! Zmiz do některých dveří!');
      }
      if (api.state.hazard.sarienActive) {
        api.state.hazard.sarienX -= dt * 26;
        if (Math.abs(api.state.hazard.sarienX - api.state.roger.x) < 42) {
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
    renderBg: (ctx, state, time) => {
      // Deep space viewport strip at top
      drawStarfield(ctx, 0, 0, VIEW_W, 40, time, 11, 40);
      // Hull walls
      ditherRect(ctx, 0, 36, VIEW_W, 82, '#424e66', '#38435a');
      // Structural ribs
      for (let rx = 20; rx < VIEW_W; rx += 72) {
        rect(ctx, rx, 36, 10, 82, '#2a3244');
        rect(ctx, rx + 2, 36, 2, 82, '#586884');
      }
      // Red stripe along wall
      rect(ctx, 0, 74, VIEW_W, 5, '#a82834');
      // Alert lights
      drawAlertLight(ctx, 90, 44, time);
      drawAlertLight(ctx, 232, 44, time);

      // Floor
      drawPerspectiveFloor(ctx, 118, VIEW_H, '#2e3648', '#1c2230', 7);

      // Door 1: Back to Closet (far left)
      rect(ctx, 26, 58, 34, 60, '#2c3448');
      strokeRect(ctx, 26, 58, 34, 60, '#181e2a');
      rect(ctx, 32, 50, 22, 6, '#485870'); // label

      // Door 2: Bridge (left-center)
      rect(ctx, 98, 52, 46, 66, '#364460');
      strokeRect(ctx, 98, 52, 46, 66, '#182030');
      rect(ctx, 106, 42, 30, 8, '#2868c8');
      rect(ctx, 110, 45, 22, 2, '#98e0ff');

      // Door 3: Data Archive (right-center)
      rect(ctx, 174, 52, 46, 66, '#364460');
      strokeRect(ctx, 174, 52, 46, 66, '#182030');
      rect(ctx, 182, 42, 30, 8, '#30a870');
      rect(ctx, 186, 45, 22, 2, '#b0ffdc');

      // Door 4: Elevator to Escape Pod Hangar (far right)
      rect(ctx, 252, 48, 50, 70, '#505c70');
      strokeRect(ctx, 252, 48, 50, 70, '#18202c');
      rect(ctx, 276, 48, 2, 70, '#18202c');
      rect(ctx, 262, 39, 30, 8, '#d88820');
      rect(ctx, 266, 42, 22, 2, '#fff0a0');

      // Dead crewman on the floor!
      drawDeadCrewman(ctx, 152, 134);
    },
    renderFg: (ctx, state, time) => {
      if (state.hazard.sarienActive) {
        drawSarienGuard(ctx, state.hazard.sarienX, 146, 1.0, true, time * 5, true);
      }
    },
    hotspots: [
      {
        id: 'dead_crewman',
        name: 'Mrtvý člen posádky',
        aliases: ['mrtvola', 'mrtvolu', 'telo', 'tělo', 'vedec', 'vědec', 'posadka', 'posádka', 'body', 'crewman'],
        rect: { x: 132, y: 124, w: 38, h: 18 },
        walkTo: { x: 152, y: 146 },
        onLook: (api) =>
          api.say(
            api.state.flags.crewmanSearched
              ? 'Chudák vědec Jerry. Už u sebe nic dalšího nemá.'
              : 'Je to vědec Jerry z laboratoře Hvězdného generátoru. Vypadá... poněkud připáleně od sárienského blasteru. Z kapsy mu něco vykukuje.'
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
        name: 'Dveře do kumbálu',
        aliases: ['kumbal', 'kumbál', 'closet'],
        rect: { x: 24, y: 54, w: 38, h: 66 },
        walkTo: { x: 43, y: 126 },
        cursor: 'exit',
        onLook: (api) => api.say('Tvůj útulný kumbál na košťata.'),
        onWalk: (api) => api.goToRoom('arcada_closet', { x: 214, y: 132 }),
        onDo: (api) => api.goToRoom('arcada_closet', { x: 214, y: 132 }),
      },
      {
        id: 'to_bridge',
        name: 'Velitelský můstek',
        aliases: ['mustek', 'můstek', 'velitelsky', 'bridge'],
        rect: { x: 96, y: 42, w: 50, h: 78 },
        walkTo: { x: 121, y: 126 },
        cursor: 'exit',
        onLook: (api) => api.say('Vstup na velitelský můstek lodi Arcada (modrý štítek).'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_bridge', { x: 160, y: 160 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_bridge', { x: 160, y: 160 });
        },
      },
      {
        id: 'to_archive',
        name: 'Datový archiv',
        aliases: ['archiv', 'datovy archiv', 'datový archiv', 'archive', 'pocitac'],
        rect: { x: 172, y: 42, w: 50, h: 78 },
        walkTo: { x: 197, y: 126 },
        cursor: 'exit',
        onLook: (api) => api.say('Dveře do Datového archivu (zelený štítek). Tam jsou uloženy technické záznamy Hvězdného generátoru.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_archive', { x: 160, y: 160 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_archive', { x: 160, y: 160 });
        },
      },
      {
        id: 'to_hangar',
        name: 'Výtah do hangáru modulů',
        aliases: ['vytah', 'výtah', 'hangar', 'hangár', 'elevator', 'modul'],
        rect: { x: 250, y: 39, w: 54, h: 82 },
        walkTo: { x: 276, y: 126 },
        cursor: 'exit',
        onLook: (api) => api.say('Výtah vedoucí dolů do hangáru únikových modulů (oranžový štítek).'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_hangar', { x: 48, y: 150 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_hangar', { x: 48, y: 150 });
        },
      },
    ],
    hint: (s) => {
      if (!s.flags.crewmanSearched) return 'Prohledej mrtvého vědce na zemi (ikona Ruka), najdeš u něj Kartu přístupu!';
      if (!s.flags.cartridgeRetrieved) return 'Vstup do Datového archivu (zelené dveře) a získej Datovou kazetu Hvězdného generátoru.';
      return 'Jdi výtahem vpravo (oranžový štítek) dolů do hangáru únikových modulů!';
    },
  },

  // 3. ARCADA BRIDGE
  {
    id: 'arcada_bridge',
    act: 1,
    title: 'Arcada – Velitelský můstek',
    subtitle: 'Paluba A • Řídící centrum',
    music: 'arcada',
    walkBounds: { minX: 44, maxX: 276, minY: 118, maxY: 170, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 160, y: 160 },
    renderBg: (ctx, state, time) => {
      rect(ctx, 0, 0, VIEW_W, VIEW_H, '#182030');
      // Huge panoramic space window!
      drawStarfield(ctx, 26, 12, 268, 66, time, 77, 70);
      // Distant planet Xenon / nebula
      circle(ctx, 224, 42, 16, '#2868a8');
      circle(ctx, 220, 38, 12, '#4898d8');
      circle(ctx, 84, 34, 6, '#d88038');
      // Window frame
      strokeRect(ctx, 25, 11, 270, 68, '#586884');
      rect(ctx, 110, 12, 4, 66, '#3c4860');
      rect(ctx, 206, 12, 4, 66, '#3c4860');

      // Console bank below window
      rect(ctx, 24, 78, 272, 34, '#3a465c');
      strokeRect(ctx, 24, 78, 272, 34, '#1e2636');
      // Blinking monitors
      for (let i = 0; i < 6; i++) {
        const mx = 36 + i * 44;
        rect(ctx, mx, 83, 32, 18, '#101824');
        const blink = Math.sin(time * 5 + i * 2) > 0;
        rect(ctx, mx + 3, 86, 26, 3, i === 2 ? '#ff3838' : '#38d898');
        rect(ctx, mx + 3, 91, blink ? 18 : 10, 2, '#48a8f0');
        rect(ctx, mx + 3, 95, 20, 2, '#e8c030');
      }

      // Bridge floor
      drawPerspectiveFloor(ctx, 112, VIEW_H, '#2c3448', '#1c2434', 6);
      // Captain's chair in center
      rect(ctx, 146, 116, 28, 18, '#682838');
      rect(ctx, 142, 124, 36, 8, '#883848');

      // Alert light
      drawAlertLight(ctx, 160, 8, time);
      // Exit indicator bottom
      rect(ctx, 134, 174, 52, 8, '#283850');
      rect(ctx, 146, 177, 28, 2, '#98e0ff');
    },
    hotspots: [
      {
        id: 'main_console',
        name: 'Velitelský terminál',
        aliases: ['terminal', 'terminál', 'konzole', 'pocitac', 'počítač', 'obrazovka', 'console'],
        rect: { x: 80, y: 78, w: 160, h: 34 },
        walkTo: { x: 160, y: 122 },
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
        rect: { x: 26, y: 12, w: 268, h: 64 },
        walkTo: { x: 160, y: 122 },
        onLook: (api) => api.say('Hluboký vesmír. V dálce mizí temný obrys sárienského křižníku Deltaur. Naše domovská planeta Xenon je teď ve smrtelném nebezpečí!'),
      },
      {
        id: 'captain_chair',
        name: 'Kapitánské křeslo',
        aliases: ['kreslo', 'křeslo', 'zidle', 'židle', 'chair'],
        rect: { x: 142, y: 114, w: 36, h: 20 },
        walkTo: { x: 160, y: 138 },
        onLook: (api) => api.say('Kožené kapitánské křeslo. Vždycky sis do něj chtěl sednout.'),
        onDo: (api) => api.say('Krátce ses posadil a zakřičel „Plnou parou vpřed!“. Nic se nestalo, ale cítíš se o 12 % hrdinštěji.'),
      },
      {
        id: 'exit_corridor',
        name: 'Zpět na chodbu',
        aliases: ['zpet', 'zpět', 'chodba', 'vychod', 'exit', 'dolu'],
        rect: { x: 110, y: 164, w: 100, h: 20 },
        walkTo: { x: 160, y: 170 },
        cursor: 'exit',
        onLook: (api) => api.say('Cesta zpět na hlavní chodbu.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_corridor', { x: 121, y: 132 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_corridor', { x: 121, y: 132 });
        },
      },
    ],
    hint: (s) =>
      !s.flags.bridgeChecked
        ? 'Prozkoumej velitelský terminál uprostřed, dozvíš se klíčové informace (+5 bodů).'
        : 'Vrať se dole zpět na chodbu a navštiv Datový archiv!',
  },

  // 4. DATA ARCHIVE
  {
    id: 'arcada_archive',
    act: 1,
    title: 'Arcada – Datový archiv',
    subtitle: 'Paluba B • Banka datových kazet',
    music: 'arcada',
    walkBounds: { minX: 46, maxX: 274, minY: 120, maxY: 170, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 160, y: 160 },
    renderBg: (ctx, state, time) => {
      rect(ctx, 0, 0, VIEW_W, VIEW_H, '#121a26');
      ditherRect(ctx, 20, 14, 280, 102, '#24344c', '#1e2c42');
      // Towering glowing cartridge racks!
      for (let col = 0; col < 5; col++) {
        const cx = 36 + col * 52;
        rect(ctx, cx, 22, 38, 88, '#162030');
        strokeRect(ctx, cx, 22, 38, 88, '#405878');
        for (let row = 0; row < 8; row++) {
          const lit = (row + col + Math.floor(time * 2)) % 3 === 0;
          rect(ctx, cx + 4, 27 + row * 10, 30, 6, lit ? '#38d8c0' : '#264458');
          if (col === 2 && row === 3 && !state.flags.cartridgeRetrieved) {
            // Golden highlighted Star Generator cartridge!
            rect(ctx, cx + 4, 27 + row * 10, 30, 6, '#f8d030');
          }
        }
      }

      // Central retrieval terminal & slot
      rect(ctx, 128, 88, 64, 30, '#3e4e68');
      strokeRect(ctx, 128, 88, 64, 30, '#182030');
      rect(ctx, 136, 92, 48, 12, '#0e1824');
      rect(ctx, 140, 96, 36, 2, '#48f0a8');
      rect(ctx, 140, 100, 24, 2, '#48a8f0');
      // Cartridge tray
      rect(ctx, 148, 108, 24, 6, '#141820');
      if (!state.flags.cartridgeRetrieved) {
        rect(ctx, 152, 109, 16, 4, '#f8d030');
      }

      drawPerspectiveFloor(ctx, 116, VIEW_H, '#222c3c', '#141c28', 6);
      drawAlertLight(ctx, 160, 10, time);
      // Exit bar
      rect(ctx, 134, 174, 52, 8, '#283850');
      rect(ctx, 146, 177, 28, 2, '#98e0ff');
    },
    hotspots: [
      {
        id: 'archive_terminal',
        name: 'Terminál datového archivu',
        aliases: ['terminal', 'terminál', 'archiv', 'kazeta', 'kazetu', 'cartridge', 'pocitac', 'počítač', 'slot'],
        rect: { x: 124, y: 84, w: 72, h: 36 },
        walkTo: { x: 160, y: 126 },
        onLook: (api) =>
          api.say(
            api.state.flags.cartridgeRetrieved
              ? 'Podavač kazet je prázdný. Datovou kazetu Hvězdného generátoru už máš v kapse.'
              : 'Terminál datového archivu. Ve výdejním slotu svítí zlatě označená kazeta: „HVĚZDNÝ GENERÁTOR – PŘÍSNĚ TAJNÉ“.'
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
        rect: { x: 32, y: 20, w: 256, h: 64 },
        walkTo: { x: 160, y: 124 },
        onLook: (api) => api.say('Tisíce vědeckých záznamů: od výzkumu černých děr až po recept na galaktickou rajskou omáčku.'),
      },
      {
        id: 'exit_corridor',
        name: 'Zpět na chodbu',
        aliases: ['zpet', 'zpět', 'chodba', 'vychod', 'exit'],
        rect: { x: 110, y: 164, w: 100, h: 20 },
        walkTo: { x: 160, y: 170 },
        cursor: 'exit',
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_corridor', { x: 197, y: 132 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_corridor', { x: 197, y: 132 });
        },
      },
    ],
    hint: (s) =>
      !s.flags.cartridgeRetrieved
        ? 'Použij (ikona Ruka) centrální terminál archivu a vyzvedni Datovou kazetu!'
        : 'Máš Datovou kazetu! Vrať se na chodbu a jeď výtahem vpravo do hangáru.',
  },

  // 5. ESCAPE POD HANGAR
  {
    id: 'arcada_hangar',
    act: 1,
    title: 'Arcada – Hangár únikových modulů',
    subtitle: 'Paluba C • Sektor evakuace',
    music: 'arcada',
    walkBounds: { minX: 28, maxX: 286, minY: 122, maxY: 170, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 52, y: 150 },
    renderBg: (ctx, state, time) => {
      // Starfield visible through massive hangar blast doors!
      drawStarfield(ctx, 178, 22, 128, 92, time, 99, 55);
      // Hangar walls
      ditherRect(ctx, 0, 0, 178, 118, '#384256', '#2e384a');
      rect(ctx, 174, 0, 146, 22, '#2c3446');
      rect(ctx, 304, 0, 16, 118, '#2c3446');
      strokeRect(ctx, 177, 21, 128, 94, '#586882');

      // Elevator door on left
      rect(ctx, 14, 48, 38, 70, '#505c70');
      strokeRect(ctx, 14, 48, 38, 70, '#18202c');
      rect(ctx, 32, 48, 2, 70, '#18202c');

      // EVA Spacesuit Locker
      rect(ctx, 68, 44, 42, 74, '#4c5c78');
      strokeRect(ctx, 68, 44, 42, 74, '#1a2230');
      if (state.flags.lockerOpen) {
        rect(ctx, 72, 48, 34, 66, '#1a2434');
        if (!state.flags.wearingSpacesuit) {
          // Spacesuit hanging inside
          rect(ctx, 82, 54, 14, 12, '#f0f4ff');
          rect(ctx, 84, 57, 10, 5, '#3088d8');
          rect(ctx, 79, 67, 20, 26, '#dce4f0');
          rect(ctx, 81, 93, 6, 14, '#c0cad8');
          rect(ctx, 91, 93, 6, 14, '#c0cad8');
        }
      } else {
        rect(ctx, 76, 52, 26, 8, '#c89828');
        rect(ctx, 102, 78, 4, 10, '#c0cad8'); // handle
      }

      // Keycard security panel + Airlock button
      rect(ctx, 126, 62, 34, 34, '#242c3c');
      strokeRect(ctx, 126, 62, 34, 34, '#586882');
      // Card slot
      rect(ctx, 130, 68, 12, 6, state.flags.podBayUnlocked ? '#40f080' : '#ff3838');
      // Airlock bay blast-shield status
      rect(ctx, 146, 68, 10, 10, '#e89020');
      rect(ctx, 130, 80, 26, 10, '#141c28');
      rect(ctx, 133, 83, 20, 4, state.flags.podBayUnlocked ? '#40f080' : '#f0c030');

      // Floor with yellow/black hazard stripes
      drawPerspectiveFloor(ctx, 118, VIEW_H, '#303848', '#202634', 6);
      for (let hx = 176; hx < 306; hx += 16) {
        rect(ctx, hx, 116, 8, 5, '#e8b820');
        rect(ctx, hx + 8, 116, 8, 5, '#181c24');
      }

      // Security glass barrier if not unlocked!
      drawEscapePod(ctx, 240, 116, false, time);
      if (!state.flags.podBayUnlocked) {
        for (let lx = 180; lx < 304; lx += 10) {
          rect(ctx, lx, 24, 2, 92, 'rgba(255, 64, 64, 0.35)');
        }
        strokeRect(ctx, 178, 22, 126, 94, '#ff4040');
      }

      drawAlertLight(ctx, 142, 16, time);
    },
    hotspots: [
      {
        id: 'elevator_back',
        name: 'Výtah zpět na chodbu',
        aliases: ['vytah', 'výtah', 'chodba', 'zpet', 'zpět', 'elevator'],
        rect: { x: 14, y: 48, w: 38, h: 72 },
        walkTo: { x: 36, y: 132 },
        cursor: 'exit',
        onLook: (api) => api.say('Výtah zpět na hlavní chodbu paluby B.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_corridor', { x: 274, y: 132 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_corridor', { x: 274, y: 132 });
        },
      },
      {
        id: 'locker',
        name: 'Skříňka se skafandrem',
        aliases: ['skrinka', 'skříňka', 'skafandr', 'oblek', 'locker', 'spacesuit'],
        rect: { x: 66, y: 44, w: 46, h: 76 },
        walkTo: { x: 90, y: 130 },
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
        rect: { x: 124, y: 60, w: 38, h: 38 },
        walkTo: { x: 142, y: 128 },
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
        rect: { x: 196, y: 84, w: 86, h: 58 },
        walkTo: { x: 222, y: 138 },
        onLook: (api) => api.say('Poslední funkční únikový modul lodi Arcada. Tvoje jediná šance, jak přežít autodestrukci.'),
        onDo: (api) => enterEscapePod(api),
        onWalk: (api) => enterEscapePod(api),
      },
    ],
    hint: (s) => {
      if (!s.flags.wearingSpacesuit) return 'Otevři skříňku vlevo a oblékni si skafandr (2x klikni rukou na skříňku).';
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
    ? '\n\n(Poznámka: Vzpomínáš si na Datový archiv? Bez Datové kazety Hvězdného generátoru to později budeš mít těžké!)'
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
              a.goToRoom('kerona_crash', { x: 112, y: 156 });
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
