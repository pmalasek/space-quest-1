import { RoomDef } from '../types';
import {
  VIEW_H,
  VIEW_W,
  circle,
  ditherRect,
  drawAlertLight,
  drawDeadCrewman,
  drawSarienGuard,
  ellipse,
  line,
  orect,
  rect,
  strokeRect,
} from '../engine/pixel';
import { drawSceneImage } from '../engine/scenes';
import { drawMopProp } from '../engine/props';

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
      drawAlertLight(ctx, 160, 22, time, true);

      if (!state.inventory.includes('mop')) {
        drawMopProp(ctx, 145, 132, false);
      }

      if (state.flags.closetDoorOpen) {
        orect(ctx, 186, 50, 48, 88, '#100810');
        ditherRect(ctx, 192, 56, 36, 82, '#281018', '#180810');
        const glow = Math.sin(time * 7) > 0 ? 'rgba(255,60,60,0.28)' : 'rgba(180,30,30,0.12)';
        rect(ctx, 192, 56, 36, 82, glow);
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
              ? 'Otevřený průchod na horní chodbu (Paluba B) lodi Arcada.'
              : 'Zavřené dveře kumbálu. Vedle nich vpravo je ovládací panel.'
          ),
        onDo: (api) => {
          if (!api.state.flags.closetDoorOpen) {
            api.playSfx('door');
            api.state.flags.closetDoorOpen = true;
            api.addScore('open_closet', 3, 'Otevřel jsi kumbál (+3 body)');
            api.say('Zmáčkl jsi tlačítko vedle dveří a ty se se syčením otevřely na horní chodbu.');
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
        ? 'Projdi otevřenými dveřmi na Horní chodbu (Paluba B). Nezapomeň si vzít mop (+2 body)!'
        : 'Klikni na dveře nebo na ovládací panel vpravo a otevři kumbál.',
  },

  // 2. ARCADA UPPER CORRIDOR (DECK B)
  {
    id: 'arcada_corridor',
    act: 1,
    title: 'Arcada – Horní chodba (Paluba B)',
    subtitle: 'Kumbál • Velitelský můstek • Laboratoř • Výtah',
    music: 'arcada',
    walkBounds: { minX: 18, maxX: 302, minY: 132, maxY: 174, scaleMin: 0.84, scaleMax: 1.08 },
    defaultSpawn: { x: 44, y: 152 },
    onEnter: (api) => {
      if (api.state.arcadaTimer === null) {
        api.state.arcadaTimer = 720; // 12 minutes for full 2-deck Arcada!
        api.playSfx('alarm');
        api.say(
          'LODNÍ POČÍTAČ: „POZOR! ZAZNAMENÁN PRŮNIK SÁRIENŮ. HVĚZDNÝ GENERÁTOR UKRADEN Z LABORATOŘE. AUTODESTRUKCE LODI ARCADA AKTIVOVÁNA!“\n\nProhledej Palubu B (Můstek i Laboratoř Hvězdného generátoru) a pak sjeď výtahem na Dolní palubu C k archivu a únikovým modulům!',
          'Lodní počítač',
          'computer'
        );
      }
      api.state.hazard.sarienActive = false;
      api.state.hazard.sarienX = 335;
    },
    onUpdate: (api, dt, elapsed) => {
      if (elapsed > 22 && !api.state.hazard.sarienActive && !api.state.flags.podLaunched) {
        api.state.hazard.sarienActive = true;
        api.state.hazard.sarienX = 328;
        api.showToast('⚠️ Pozor! Na chodbě hlídkuje sárienský voják! Zmiz do některých dveří!');
      }
      if (api.state.hazard.sarienActive) {
        api.state.hazard.sarienX -= dt * 24;
        if (Math.abs(api.state.hazard.sarienX - api.state.roger.x) < 38) {
          api.playSfx('laser');
          api.die(
            'ZASAŽEN SÁRIENSKÝM BLASTEREM!',
            'Sárienský voják tě zpozoroval na chodbě a bez jediného slova tě proměnil v hromádku teplého popela.',
            'Tip: Když se na chodbě objeví Sárien, rychle zalez do jedněch z dveří nebo sjeď výtahem.'
          );
        }
        if (api.state.hazard.sarienX < -20) {
          api.state.hazard.sarienActive = false;
        }
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'arcada_corridor')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#303848', '#202634');
      }
      drawAlertLight(ctx, 26, 40, time, true);
      drawAlertLight(ctx, 290, 40, time, true);
      if (state.roger.y >= 146) {
        drawDeadCrewman(ctx, 158, 146);
      }
    },
    renderFg: (ctx, state, time) => {
      if (state.roger.y < 146) {
        drawDeadCrewman(ctx, 158, 146);
      }
      if (state.hazard.sarienActive) {
        drawSarienGuard(ctx, state.hazard.sarienX, 152, 1.0, true, time * 5, true);
      }
    },
    hotspots: [
      {
        id: 'dead_crewman',
        name: 'Mrtvý člen posádky (Jerry)',
        aliases: ['mrtvola', 'mrtvolu', 'telo', 'tělo', 'vedec', 'vědec', 'posadka', 'posádka', 'jerry', 'body', 'crewman'],
        rect: { x: 138, y: 134, w: 38, h: 20 },
        walkTo: { x: 158, y: 156 },
        doLabel: (s) => (s.flags.crewmanSearched ? 'Prohledat znovu' : 'Prohledat tělo'),
        talkLabel: 'Promluvit na Jerryho',
        onLook: (api) =>
          api.say(
            api.state.flags.crewmanSearched
              ? 'Chudák vědec Jerry. Už u sebe nic dalšího nemá.'
              : 'Je to vědec Jerry z technického oddělení. Z kapsy mu vykukuje zlatavá bezpečnostní karta.'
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
        id: 'to_lab',
        name: 'Laboratoř Hvězdného generátoru (zelené dveře)',
        aliases: ['laborator', 'laboratoř', 'lab', 'generator', 'generátor'],
        rect: { x: 178, y: 68, w: 48, h: 64 },
        walkTo: { x: 202, y: 138 },
        cursor: 'exit',
        walkLabel: 'Vstoupit do Laboratoře',
        onLook: (api) => api.say('Vstup do přísně střežené Laboratoře Hvězdného generátoru. Zevnitř se ozývá slabé sténání...'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_lab', { x: 52, y: 156 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_lab', { x: 52, y: 156 });
        },
      },
      {
        id: 'to_elevator',
        name: 'Výtah na Dolní palubu C',
        aliases: ['vytah', 'výtah', 'dolni', 'paluba', 'elevator', 'archiv', 'hangar'],
        rect: { x: 260, y: 68, w: 50, h: 64 },
        walkTo: { x: 284, y: 138 },
        cursor: 'exit',
        walkLabel: 'Sjet výtahem na Dolní palubu C',
        onLook: (api) => api.say('Hlavní výtah spojující Horní palubu B s Dolní palubou C (Datový archiv, Airlock a Hangár).'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_lower_corridor', { x: 46, y: 152 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_lower_corridor', { x: 46, y: 152 });
        },
      },
    ],
    hint: (s) => {
      if (!s.flags.crewmanSearched) return 'Prohledej mrtvého vědce Jerryho na podlaze — má u sebe Kartu přístupu!';
      if (!s.flags.scientistTalked) return 'Vstup zelenými dveřmi do Laboratoře Hvězdného generátoru — je tam přeživší vědec s důležitou informací!';
      return 'Sjeď výtahem vpravo dolů na Palubu C (Datový archiv a Přechodový uzávěr).';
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
            'HLÁŠENÍ MŮSTKU:\n„Sárienská válečná loď DELTAUR přepadla Arcadu a ukradla prototyp Hvězdného generátoru z Laboratoře! Navštivte Laboratoř na Palubě B, získejte záznamy z Datového archivu na Palubě C a okamžitě se evakuujte přes Přechodový uzávěr!“',
            'Lodní terminál',
            'computer'
          );
        },
        onDo: (api) => {
          api.playSfx('beep');
          api.state.flags.bridgeChecked = true;
          api.addScore('check_bridge', 5, 'Prozkoumal jsi záznamy můstku (+5 bodů)');
          api.say(
            'Zkusil jsi převzít řízení, ale jako údržbář nemáš kapitánské heslo. Na obrazovce alespoň svítí varování: Sárieni odletěli s Hvězdným generátorem na loď DELTAUR!',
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
        name: 'Zpět na horní chodbu',
        aliases: ['zpet', 'zpět', 'chodba', 'vychod', 'exit', 'dolu'],
        rect: { x: 112, y: 164, w: 96, h: 20 },
        walkTo: { x: 160, y: 172 },
        cursor: 'exit',
        walkLabel: 'Odejít na chodbu',
        onLook: (api) => api.say('Cesta zpět na horní chodbu.'),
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
        : 'Vrať se dole zpět na chodbu a navštiv Laboratoř Hvězdného generátoru!',
  },

  // 4. NEW! STAR GENERATOR LAB (AUTHENTIC SQ1 DYING SCIENTIST & "ASTRAL BODY" CLUE!)
  {
    id: 'arcada_lab',
    act: 1,
    title: 'Arcada – Laboratoř Hvězdného generátoru',
    subtitle: 'Paluba B • Zničené vědecké pracoviště',
    music: 'arcada',
    walkBounds: { minX: 28, maxX: 292, minY: 128, maxY: 174, scaleMin: 0.86, scaleMax: 1.08 },
    defaultSpawn: { x: 52, y: 156 },
    renderBg: (ctx, state, time) => {
      // Detailed SCI0 EGA devastated Star Generator lab
      ditherRect(ctx, 0, 0, VIEW_W, 122, '#222c40', '#161e2e');
      for (let bx = 0; bx < VIEW_W; bx += 48) {
        orect(ctx, bx, 0, 8, 122, '#3a465c');
      }
      // Broken glass lab containment monitors along back wall
      orect(ctx, 56, 28, 56, 36, '#101824');
      rect(ctx, 60, 32, 48, 4, '#FF5555');
      rect(ctx, 60, 40, 32, 2, '#55FFFF');
      line(ctx, 72, 28, 94, 62, '#AAAAAA', 1); // cracked monitor glass!

      orect(ctx, 214, 28, 56, 36, '#101824');
      rect(ctx, 218, 32, 44, 3, '#FFFF55');
      rect(ctx, 218, 40, 38, 2, '#55FF55');

      // Grated steel perspective floor
      ditherRect(ctx, 0, 122, VIEW_W, VIEW_H - 122, '#323a4c', '#222838');
      for (let fy = 122; fy < VIEW_H; fy += 9) {
        rect(ctx, 0, fy, VIEW_W, 1, '#000000');
      }
      for (let fx = -60; fx <= VIEW_W + 60; fx += 38) {
        line(ctx, 160 + (fx - 160) * 0.35, 122, fx, VIEW_H, '#000000', 1);
      }

      // Left door back to Upper Corridor
      orect(ctx, 10, 48, 34, 74, '#44546c');
      orect(ctx, 14, 52, 26, 66, '#283446');

      // Empty smoking Star Generator Pedestal in center!
      orect(ctx, 126, 102, 68, 20, '#4a566e');
      orect(ctx, 134, 92, 52, 11, '#687894');
      // Sparking severed power cables!
      line(ctx, 144, 92, 140, 82, '#181c24', 2);
      line(ctx, 174, 92, 178, 80, '#181c24', 2);
      if (Math.sin(time * 16) > 0.3) {
        circle(ctx, 140, 82, 3, '#55FFFF');
        circle(ctx, 178, 80, 3, '#FFFF55');
      }
      // Rising smoke from stolen generator mount
      for (let i = 0; i < 3; i++) {
        const sy = 84 - ((time * 10 + i * 12) % 30);
        circle(ctx, 160 + Math.sin(time * 2 + i) * 6, sy, 3, 'rgba(130,140,155,0.45)');
      }

      // Dying Chief Scientist leaning near the right console (Z-sorted with Roger!)
      if (state.roger.y >= 142) {
        drawDeadCrewman(ctx, 236, 142);
      }
      drawAlertLight(ctx, 160, 12, time, true);
    },
    renderFg: (ctx, state) => {
      if (state.roger.y < 142) {
        drawDeadCrewman(ctx, 236, 142);
      }
    },
    hotspots: [
      {
        id: 'exit_upper',
        name: 'Dveře zpět na Horní chodbu',
        aliases: ['chodba', 'zpet', 'zpět', 'dvere', 'dveře', 'vlevo', 'exit'],
        rect: { x: 8, y: 46, w: 38, h: 80 },
        walkTo: { x: 32, y: 146 },
        cursor: 'exit',
        walkLabel: 'Odejít na Horní chodbu',
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_corridor', { x: 202, y: 144 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_corridor', { x: 202, y: 144 });
        },
      },
      {
        id: 'empty_pedestal',
        name: 'Prázdný podstavec Hvězdného generátoru',
        aliases: ['podstavec', 'generator', 'generátor', 'kabely', 'pedestal'],
        rect: { x: 124, y: 74, w: 72, h: 50 },
        walkTo: { x: 160, y: 138 },
        onLook: (api) =>
          api.say(
            'Tady ještě před chvílí stál Hvězdný generátor — největší vědecký vynález planety Xenon! Zůstaly po něm jen jiskřící kabely a spálený prach.'
          ),
      },
      {
        id: 'dying_scientist',
        name: 'Zraněný hlavní vědec',
        aliases: ['vedec', 'vědec', 'raneny', 'zraneny', 'umirajici', 'muz', 'scientist'],
        rect: { x: 214, y: 126, w: 46, h: 28 },
        walkTo: { x: 206, y: 152 },
        talkLabel: 'Promluvit se zraněným vědcem',
        doLabel: 'Pomoci vědci',
        onLook: (api) =>
          api.say(
            api.state.flags.scientistTalked
              ? 'Hlavní vědec ti svěřil své poslední tajemství a vydechl naposledy. Čest jeho památce.'
              : 'Hlavní vědec projektu Hvězdný generátor těžce dýchá u zdi a snaží se ti něco říct!'
          ),
        onTalk: (api) => talkToDyingScientist(api),
        onDo: (api) => talkToDyingScientist(api),
      },
    ],
    hint: (s) =>
      !s.flags.scientistTalked
        ? 'Promluv si se zraněným hlavním vědcem vpravo — prozradí ti tajný název datové kazety!'
        : 'Znáš tajný název kazety („ASTRAL BODY“)! Vrať se na chodbu a sjeď výtahem na Dolní palubu C do Datového archivu.',
  },

  // 5. NEW! ARCADA LOWER CORRIDOR (DECK C)
  {
    id: 'arcada_lower_corridor',
    act: 1,
    title: 'Arcada – Dolní chodba (Paluba C)',
    subtitle: 'Výtah • Datový archiv • Přechodový uzávěr (Airlock)',
    music: 'arcada',
    walkBounds: { minX: 18, maxX: 302, minY: 132, maxY: 174, scaleMin: 0.84, scaleMax: 1.08 },
    defaultSpawn: { x: 46, y: 152 },
    onEnter: (api) => {
      api.state.hazard.sarienActive = false;
      api.state.hazard.sarienX = 335;
    },
    onUpdate: (api, dt, elapsed) => {
      if (elapsed > 18 && !api.state.hazard.sarienActive && !api.state.flags.podLaunched) {
        api.state.hazard.sarienActive = true;
        api.state.hazard.sarienX = 328;
        api.showToast('⚠️ Sárienská hlídka na Dolní palubě! Rychle zmiz do Archivu nebo Airlocku!');
      }
      if (api.state.hazard.sarienActive) {
        api.state.hazard.sarienX -= dt * 25;
        if (Math.abs(api.state.hazard.sarienX - api.state.roger.x) < 38) {
          api.playSfx('laser');
          api.die(
            'ZASTŘELEN NA DOLNÍ PALUBĚ!',
            'Sárienský voják tě přistihl na dolní chodbě dřív, než jsi stihl utéct do bezpečí.',
            'Tip: Jakmile se objeví hlídka, vklouzni do Archivu, Airlocku nebo zpět do výtahu!'
          );
        }
        if (api.state.hazard.sarienX < -20) {
          api.state.hazard.sarienActive = false;
        }
      }
    },
    renderBg: (ctx, _state, time) => {
      if (drawSceneImage(ctx, 'arcada_corridor')) {
        // Subtle cool steel-blue lower-deck tint so Deck C feels visually distinct from Deck B!
        rect(ctx, 0, 0, VIEW_W, VIEW_H, 'rgba(15, 35, 75, 0.22)');
      } else {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#243044', '#161e2c');
      }
      drawAlertLight(ctx, 26, 40, time, true);
      drawAlertLight(ctx, 290, 40, time, true);
    },
    renderFg: (ctx, state, time) => {
      if (state.hazard.sarienActive) {
        drawSarienGuard(ctx, state.hazard.sarienX, 152, 1.0, true, time * 5, true);
      }
    },
    hotspots: [
      {
        id: 'elevator_up',
        name: 'Výtah zpět na Horní palubu B',
        aliases: ['vytah', 'výtah', 'nahoru', 'horni', 'paluba', 'elevator'],
        rect: { x: 16, y: 70, w: 38, h: 64 },
        walkTo: { x: 36, y: 138 },
        cursor: 'exit',
        walkLabel: 'Vyjet výtahem na Palubu B',
        onLook: (api) => api.say('Výtah zpět nahoru na Palubu B (Kumbál, Můstek a Laboratoř).'),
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
        id: 'to_archive',
        name: 'Datový archiv (zelené dveře)',
        aliases: ['archiv', 'datovy archiv', 'datový archiv', 'archive', 'kazeta'],
        rect: { x: 176, y: 68, w: 50, h: 64 },
        walkTo: { x: 202, y: 138 },
        cursor: 'exit',
        walkLabel: 'Vstoupit do Datového archivu',
        onLook: (api) => api.say('Vstup do centrálního Datového archivu lodi Arcada.'),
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
        id: 'to_airlock',
        name: 'Přechodový uzávěr (Airlock → Hangár)',
        aliases: ['airlock', 'uzaver', 'uzávěr', 'hangar', 'hangár', 'modul', 'doprava'],
        rect: { x: 258, y: 68, w: 52, h: 64 },
        walkTo: { x: 284, y: 138 },
        cursor: 'exit',
        walkLabel: 'Vstoupit do Přechodového uzávěru',
        onLook: (api) => api.say('Přechodový uzávěr (Airlock) vedoucí do dekompresního hangáru únikových modulů.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_airlock', { x: 48, y: 156 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_airlock', { x: 48, y: 156 });
        },
      },
      {
        id: 'sealed_door',
        name: 'Zablokované dveře skladu',
        aliases: ['sklad', 'modre', 'dvere'],
        rect: { x: 86, y: 68, w: 56, h: 64 },
        walkTo: { x: 114, y: 138 },
        onLook: (api) => api.say('Strojovna je hermeticky zapečetěná kvůli požáru po sárienském zásahu. Tudy cesta nevede.'),
      },
    ],
    hint: (s) => {
      if (!s.flags.cartridgeRetrieved) return 'Vstup zelenými dveřmi do Datového archivu a vyhledej kazetu (název ti prozradil vědec v Laboratoři na Palubě B).';
      return 'Jdi pravými černo-žlutými dveřmi do Přechodového uzávěru (Airlock) k únikovému modulu!';
    },
  },

  // 6. DATA ARCHIVE (AUTHENTIC SQ1 "ASTRAL BODY" TEXT SEARCH TERMINAL!)
  {
    id: 'arcada_archive',
    act: 1,
    title: 'Arcada – Datový archiv',
    subtitle: 'Paluba C • Vyhledávací terminál kazet',
    music: 'arcada',
    walkBounds: { minX: 44, maxX: 276, minY: 126, maxY: 172, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 160, y: 164 },
    renderBg: (ctx, state, time) => {
      ditherRect(ctx, 0, 0, VIEW_W, 122, '#1A2438', '#101828');
      for (let px = 0; px < VIEW_W; px += 32) {
        orect(ctx, px + 2, 0, 28, 12, '#3A465C');
        rect(ctx, px + 4, 3, 24, 2, '#687894');
      }
      orect(ctx, 0, 12, VIEW_W, 5, '#555555');

      for (let col = 0; col < 5; col++) {
        const cx = 24 + col * 56;
        orect(ctx, cx, 20, 48, 98, '#283448');
        ditherRect(ctx, cx + 2, 22, 44, 94, '#182436', '#101828');
        for (let ry = 26; ry < 114; ry += 12) {
          rect(ctx, cx + 1, ry, 2, 2, '#AAAAAA');
          rect(ctx, cx + 45, ry, 2, 2, '#AAAAAA');
        }
        for (let row = 0; row < 8; row++) {
          const lit = (row + col + Math.floor(time * 2)) % 3 === 0;
          const isGolden = col === 2 && row === 3 && !state.flags.cartridgeRetrieved;
          orect(ctx, cx + 6, 26 + row * 11, 36, 7, isGolden ? '#FFFF55' : lit ? '#00AAAA' : '#244054');
          rect(ctx, cx + 8, 28 + row * 11, 14, 2, isGolden ? '#FFFFFF' : lit ? '#55FFFF' : '#385870');
        }
      }

      ditherRect(ctx, 0, 122, VIEW_W, VIEW_H - 122, '#343C4E', '#242C3C');
      for (let fy = 122; fy < VIEW_H; fy += 8) {
        rect(ctx, 0, fy, VIEW_W, 1, '#000000');
        rect(ctx, 0, fy + 1, VIEW_W, 1, '#505C72');
      }
      for (let fx = -60; fx <= VIEW_W + 60; fx += 38) {
        line(ctx, 160 + (fx - 160) * 0.35, 122, fx, VIEW_H, '#000000', 1);
      }

      orect(ctx, 118, 86, 84, 38, '#58667E');
      ditherRect(ctx, 120, 88, 80, 34, '#445068', '#364056');
      orect(ctx, 126, 91, 44, 18, '#08141E');
      rect(ctx, 129, 94, 34, 2, '#55FF55');
      rect(ctx, 129, 98, 22, 2, '#55FFFF');
      rect(ctx, 129, 102, 28, 2, '#FFFF55');
      orect(ctx, 174, 94, 22, 16, '#141820');
      if (state.flags.cartridgeRetrieved) {
        rect(ctx, 178, 98, 14, 8, '#0e141c');
      }
      orect(ctx, 126, 113, 68, 7, '#707E98');
      for (let kx = 130; kx < 190; kx += 6) {
        rect(ctx, kx, 115, 4, 3, '#182030');
      }

      drawAlertLight(ctx, 160, 10, time, true);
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
        doLabel: (s) => (s.flags.cartridgeRetrieved ? 'Zkontrolovat terminál' : 'Vyhledat datovou kazetu'),
        onLook: (api) =>
          api.say(
            api.state.flags.cartridgeRetrieved
              ? 'Podavač kazet je prázdný. Datovou kazetu „ASTRAL BODY“ už máš bezpečně v batohu.'
              : 'Vyhledávací terminál Datového archivu. Po zadání přesného názvu datové kazety ji robotické rameno automaticky vydá.'
          ),
        onDo: (api) => {
          if (api.state.flags.cartridgeRetrieved) {
            api.say('Datovou kazetu „ASTRAL BODY“ už máš v batohu. Víc dat nepotřebuješ.');
            return;
          }
          api.openTextPrompt({
            title: 'DATOVÝ ARCHIV LODI ARCADA',
            prompt: 'Zadej přesný název datové kazety k vyzvednutí:',
            placeholder: 'např. název projektu z Laboratoře...',
            onSubmit: (raw) => {
              const q = raw.trim().toLowerCase();
              if (q.includes('astral')) {
                api.playSfx('beep');
                api.state.flags.cartridgeRetrieved = true;
                api.giveItem('cartridge');
                api.addScore('get_cartridge', 10, 'Získal jsi kazetu „Astral Body“ (+10 bodů)');
                api.say(
                  'PÍP! „ZÁZNAM NALEZEN: ASTRAL BODY – TECHNICKÁ SPECIFIKACE HVĚZDNÉHO GENERÁTORU.“\n\nRobotické rameno přejelo po kolejnicích a vydalo ti zlatou Datovou kazetu!',
                  'Datový archiv',
                  'computer'
                );
              } else if (q.includes('roger') || q.includes('wilco')) {
                api.say('„ZÁZNAM: Roger Wilco – 47 napomenutí za spaní ve službě. Zákaz obsluhy drahých přístrojů.“', 'Datový archiv', 'computer');
              } else if (q.includes('porno') || q.includes('sex')) {
                api.say('„PŘÍSTUP ODEPŘEN! Tyto záznamy jsou vyhrazeny pouze kapitánovi lodi.“', 'Datový archiv', 'computer');
              } else if (q.includes('sierra')) {
                api.say('„ZÁZNAM: Sierra On-Line – legendární tvůrci galaktických adventur z Oakhurstu.“', 'Datový archiv', 'computer');
              } else {
                api.playSfx('beep');
                api.say(
                  `„KAZETA ‚${raw.toUpperCase()}‘ NENALEZENA.“\n(Tip: Přesný název tajné kazety zná zraněný hlavní vědec v Laboratoři na Palubě B!)`,
                  'Datový archiv',
                  'computer'
                );
              }
            },
          });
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
        name: 'Zpět na Dolní chodbu',
        aliases: ['zpet', 'zpět', 'chodba', 'vychod', 'exit'],
        rect: { x: 112, y: 164, w: 96, h: 20 },
        walkTo: { x: 160, y: 172 },
        cursor: 'exit',
        walkLabel: 'Odejít na Dolní chodbu',
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_lower_corridor', { x: 202, y: 144 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_lower_corridor', { x: 202, y: 144 });
        },
      },
    ],
    hint: (s) =>
      !s.flags.cartridgeRetrieved
        ? s.flags.scientistTalked
          ? 'Klikni na vyhledávací terminál a napiš název kazety: ASTRAL BODY!'
          : 'Nejdřív vyjeď výtahem na Palubu B do Laboratoře — zraněný vědec ti řekne přesný název kazety!'
        : 'Máš Datovou kazetu! Vrať se na Dolní chodbu a vstup do Přechodového uzávěru (Airlock) vpravo.',
  },

  // 7. NEW! EVA AIRLOCK (AUTHENTIC SQ1 SPACESUIT & DECOMPRESSION CHAMBER!)
  {
    id: 'arcada_airlock',
    act: 1,
    title: 'Arcada – Přechodový uzávěr (Airlock)',
    subtitle: 'Paluba C • Skříňka se skafandrem & Dekomprese',
    music: 'arcada',
    walkBounds: { minX: 28, maxX: 292, minY: 132, maxY: 174, scaleMin: 0.86, scaleMax: 1.08 },
    defaultSpawn: { x: 48, y: 156 },
    renderBg: (ctx, state, time) => {
      // Industrial airlock chamber with locker + decompression console + heavy outer bulkhead!
      ditherRect(ctx, 0, 0, VIEW_W, 126, '#363e50', '#262d3c');
      for (let bx = 0; bx < VIEW_W; bx += 44) {
        orect(ctx, bx, 0, 7, 126, '#4c566c');
      }
      // Yellow/black airlock hazard trim
      for (let hx = 0; hx < VIEW_W; hx += 16) {
        rect(ctx, hx, 118, 8, 6, '#e8be28');
        rect(ctx, hx + 8, 118, 8, 6, '#14161e');
      }
      ditherRect(ctx, 0, 124, VIEW_W, VIEW_H - 124, '#343c4c', '#242a38');
      for (let fy = 126; fy < VIEW_H; fy += 9) rect(ctx, 0, fy, VIEW_W, 1, '#000000');

      // Left inner door back to Lower Corridor
      orect(ctx, 12, 46, 36, 74, '#505c72');
      orect(ctx, 16, 50, 28, 66, '#343e52');

      // Tall Steel EVA Spacesuit Locker (center-left)
      orect(ctx, 76, 40, 48, 80, '#5a6880');
      if (state.flags.lockerOpen) {
        orect(ctx, 80, 44, 40, 72, '#141a26');
        if (!state.flags.wearingSpacesuit) {
          orect(ctx, 94, 52, 12, 11, '#eef4fc');
          orect(ctx, 96, 55, 8, 5, '#2458a8');
          rect(ctx, 97, 56, 4, 2, '#78d8ff');
          orect(ctx, 91, 64, 18, 25, '#dce4f0');
          rect(ctx, 96, 69, 8, 5, '#c83438');
          orect(ctx, 93, 90, 6, 17, '#b8c4d4');
          orect(ctx, 101, 90, 6, 17, '#b8c4d4');
        }
      } else {
        rect(ctx, 84, 50, 32, 4, '#242c3c');
        rect(ctx, 84, 58, 32, 4, '#242c3c');
        orect(ctx, 112, 78, 5, 10, '#c4d0e0');
      }

      // Airlock Decompression Control Console (center-right)
      orect(ctx, 156, 66, 34, 42, '#283042');
      orect(ctx, 160, 70, 26, 12, '#0e1620');
      rect(ctx, 164, 74, 18, 4, state.flags.airlockDepressurized ? '#55FF55' : '#FF5555');
      orect(ctx, 166, 88, 14, 12, state.flags.airlockDepressurized ? '#38b868' : '#d83838');

      // Heavy Outer Blast Door to Escape Pod Hangar (right)
      orect(ctx, 226, 36, 72, 84, '#465064');
      if (state.flags.airlockDepressurized) {
        orect(ctx, 234, 44, 56, 74, '#0c1018');
        ditherRect(ctx, 238, 48, 48, 66, '#182438', '#0e1624');
      } else {
        orect(ctx, 234, 44, 27, 74, '#5e6a82');
        orect(ctx, 263, 44, 27, 74, '#546078');
        orect(ctx, 248, 72, 28, 14, '#c83438');
      }

      drawAlertLight(ctx, 160, 14, time, true);
    },
    hotspots: [
      {
        id: 'airlock_back',
        name: 'Vnitřní dveře na Dolní chodbu',
        aliases: ['zpet', 'zpět', 'chodba', 'vlevo', 'dvere'],
        rect: { x: 10, y: 44, w: 40, h: 78 },
        walkTo: { x: 34, y: 146 },
        cursor: 'exit',
        walkLabel: 'Vrátit se na Dolní chodbu',
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_lower_corridor', { x: 280, y: 144 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_lower_corridor', { x: 280, y: 144 });
        },
      },
      {
        id: 'locker',
        name: 'Skříňka s EVA skafandrem',
        aliases: ['skrinka', 'skříňka', 'skafandr', 'oblek', 'locker', 'spacesuit'],
        rect: { x: 74, y: 38, w: 52, h: 84 },
        walkTo: { x: 100, y: 144 },
        doLabel: (s) =>
          !s.flags.lockerOpen
            ? 'Otevřít skříňku'
            : !s.flags.wearingSpacesuit
              ? 'Obléknout skafandr'
              : 'Prohlédnout skříňku',
        onLook: (api) => {
          if (!api.state.flags.lockerOpen) {
            api.say('Kovová skříňka s nápisem „EVA SKAFANDR – NUTNÝ PRO VSTUP DO HANGÁRU BEZ ATMOSFÉRY“.');
          } else if (!api.state.flags.wearingSpacesuit) {
            api.say('Uvnitř visí bílý vesmírný skafandr s helmou.');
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
            api.say('Nasoukal ses do skafandru a hermeticky zaklapl helmu. Teď už ti vesmírné vakuum neublíží!');
          } else {
            api.say('Skříňka je prázdná.');
          }
        },
      },
      {
        id: 'depressurize_btn',
        name: 'Tlačítko dekomprese (Airlock)',
        aliases: ['tlacitko', 'tlačítko', 'dekomprese', 'panel', 'airlock', 'button'],
        rect: { x: 154, y: 64, w: 38, h: 46 },
        walkTo: { x: 172, y: 142 },
        doLabel: (s) => (s.flags.airlockDepressurized ? 'Zkontrolovat tlak' : 'Spustit dekompresi a otevřít hangár'),
        onLook: (api) =>
          api.say(
            api.state.flags.airlockDepressurized
              ? 'Komora je bez vzduchu a vnější vrata do hangáru jsou otevřená.'
              : 'Ovládací panel dekomprese. Vyčerpá vzduch z komory a otevře vnější vrata do otevřeného hangáru modulů.'
          ),
        onDo: (api) => {
          if (api.state.flags.airlockDepressurized) {
            api.say('Dekomprese už proběhla, můžeš projít vnějšími vraty vpravo do hangáru!');
            return;
          }
          if (!api.state.flags.wearingSpacesuit) {
            api.playSfx('explosion');
            api.die(
              'VYSÁT DO VESMÍRNÉHO VAKUA!',
              'Stiskl jsi tlačítko dekomprese bez skafandru! Vzduch vyletěl do vesmíru a vzal Rogera Wilca s sebou jako mražený nanuk.',
              'Tip: Nejdřív si otevři skříňku vlevo a oblékni EVA skafandr!'
            );
            return;
          }
          api.playSfx('door');
          api.state.flags.airlockDepressurized = true;
          api.addScore('depressurize_airlock', 5, 'Bezpečně jsi vyrovnal tlak (+5 bodů)');
          api.say('PSSSSSHH! Vzduch unikl z komory, ale tvůj skafandr tě dokonale chrání! Těžká vnější vrata do hangáru se otevřela.');
        },
      },
      {
        id: 'outer_hangar_door',
        name: 'Vnější vrata do Hangáru modulů',
        aliases: ['vrata', 'hangar', 'hangár', 'modul', 'doprava', 'dvere'],
        rect: { x: 224, y: 36, w: 76, h: 86 },
        walkTo: { x: 260, y: 140 },
        cursor: 'exit',
        walkLabel: 'Vstoupit do Hangáru únikových modulů',
        onLook: (api) =>
          api.say(
            api.state.flags.airlockDepressurized
              ? 'Otevřený průchod do hangáru únikových modulů!'
              : 'Masivní vnější přetlaková vrata. Musíš nejdřív spustit dekompresi tlačítkem uprostřed.'
          ),
        onWalk: (api) => {
          if (!api.state.flags.airlockDepressurized) {
            api.say('Vrata jsou přetlakově zablokovaná! Nejdřív si oblékni skafandr a stiskni tlačítko dekomprese.');
            return;
          }
          api.playSfx('door');
          api.goToRoom('arcada_hangar', { x: 56, y: 156 });
        },
        onDo: (api) => {
          if (!api.state.flags.airlockDepressurized) {
            api.say('Vrata jsou zablokovaná! Použij tlačítko dekomprese uprostřed.');
            return;
          }
          api.playSfx('door');
          api.goToRoom('arcada_hangar', { x: 56, y: 156 });
        },
      },
    ],
    hint: (s) => {
      if (!s.flags.wearingSpacesuit) return 'Otevři skříňku vlevo a oblékni si EVA skafandr!';
      if (!s.flags.airlockDepressurized) return 'Ve skafandru stiskni tlačítko dekomprese uprostřed.';
      return 'Projdi otevřenými vraty vpravo do Hangáru únikových modulů!';
    },
  },

  // 8. ESCAPE POD HANGAR
  {
    id: 'arcada_hangar',
    act: 1,
    title: 'Arcada – Hangár únikových modulů',
    subtitle: 'Paluba C • Sektor evakuace (Vakuum)',
    music: 'arcada',
    walkBounds: { minX: 28, maxX: 288, minY: 138, maxY: 174, scaleMin: 0.88, scaleMax: 1.08 },
    defaultSpawn: { x: 56, y: 156 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'arcada_hangar')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#303848', '#202634');
      }

      if (!state.flags.podBayUnlocked) {
        for (let lx = 168; lx < 304; lx += 9) {
          const alpha = 0.25 + Math.sin(time * 8 + lx) * 0.1;
          rect(ctx, lx, 44, 2, 86, `rgba(255, 64, 64, ${alpha})`);
        }
        strokeRect(ctx, 166, 44, 140, 86, '#FF5555');
      } else {
        rect(ctx, 138, 76, 8, 6, '#55FF55');
      }

      drawAlertLight(ctx, 142, 14, time, true);
    },
    hotspots: [
      {
        id: 'airlock_back_hangar',
        name: 'Zpět do Přechodového uzávěru',
        aliases: ['airlock', 'uzaver', 'zpet', 'zpět', 'vlevo'],
        rect: { x: 8, y: 46, w: 46, h: 108 },
        walkTo: { x: 46, y: 152 },
        cursor: 'exit',
        walkLabel: 'Vrátit se do Přechodového uzávěru',
        onLook: (api) => api.say('Vstup zpět do přechodové komory (Airlock).'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_airlock', { x: 256, y: 148 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('arcada_airlock', { x: 256, y: 148 });
        },
      },
      {
        id: 'spare_locker',
        name: 'Servisní skříňka',
        aliases: ['skrinka', 'skříňka', 'locker'],
        rect: { x: 78, y: 56, w: 46, h: 84 },
        walkTo: { x: 100, y: 148 },
        onLook: (api) => api.say('Zavřená nouzová servisní skříňka. Skafandr už máš na sobě z Airlocku.'),
      },
      {
        id: 'security_panel',
        name: 'Bezpečnostní čtečka karet',
        aliases: ['ctecku', 'čtečka', 'panel', 'zamek', 'zámek', 'karta', 'tlacitko'],
        rect: { x: 132, y: 70, w: 22, h: 42 },
        walkTo: { x: 142, y: 146 },
        doLabel: 'Zkontrolovat čtečku',
        onLook: (api) =>
          api.say(
            api.state.flags.podBayUnlocked
              ? 'Bezpečnostní bariéra únikového modulu je vypnutá. Cesta do modulu je volná!'
              : 'Čtečka přístupových karet blokující laserovou mříž před únikovým modulem. Má štěrbinu na bezpečnostní kartu.'
          ),
        onDo: (api) => {
          if (api.state.flags.podBayUnlocked) {
            api.say('Hangár už je odemčený! Rychle nastup do únikového modulu!');
            return;
          }
          api.playSfx('beep');
          api.say('PÍP! „PŘÍSTUP ODEPŘEN. VLOŽTE BEZPEČNOSTNÍ KARTU.“');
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
            api.say('Protáhl jsi Kartu přístupu čtečkou! Červená bezpečnostní bariéra se vypnula — cesta do únikového modulu je volná!');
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
      if (!s.flags.podBayUnlocked) {
        return s.inventory.includes('keycard')
          ? 'Použij Kartu přístupu na bezpečnostní čtečku uprostřed.'
          : 'Potřebuješ Kartu přístupu od mrtvého vědce Jerryho na Horní chodbě (Paluba B)!';
      }
      return 'Nastup do únikového modulu vpravo a zapni napájení + Autopilot (hlavně ne „Nemačkat“!).';
    },
  },
];

function talkToDyingScientist(api: import('../types').GameAPI): void {
  if (api.state.flags.scientistTalked) {
    api.say('Vědec už ti řekl vše, co mohl: vyhledej v Datovém archivu na Dolní palubě kazetu „ASTRAL BODY“.');
    return;
  }
  api.state.flags.scientistTalked = true;
  api.addScore('talk_scientist', 5, 'Získal jsi kód kazety „Astral Body“ (+5 bodů)');
  api.say(
    'Zraněný hlavní vědec tě chytil za rukáv a sípavě zašeptal:\n\n„Rogere... Sárieni ukradli náš Hvězdný generátor! Nemají ponětí, jak nestabilní je... pokud ho nezničíš, zničí planetu Xenon! Sjeď výtahem na Dolní palubu C do Datového archivu a zadej do terminálu název kazety: **ASTRAL BODY**... Pospěš si!“\n\nS těmi slovy hlava vědce klesla. Zapsal sis název „ASTRAL BODY“ do Deníku.',
    'Hlavní vědec',
    'narrator'
  );
}

function enterEscapePod(api: import('../types').GameAPI): void {
  if (!api.state.flags.podBayUnlocked) {
    api.playSfx('laser');
    api.die(
      'USMAŽEN BEZPEČNOSTNÍ MŘÍŽÍ!',
      'Narazil jsi přímo do aktivní laserové bariéry. Zůstaly po tobě jen čoudící boty.',
      'Tip: Nejdřív vypni bariéru použitím Karty přístupu na čtečku.'
    );
    return;
  }

  api.saveCheckpoint();
  const missingCartridgeNote = !api.hasItem('cartridge')
    ? '\n\n(Pozor: Ještě nemáš datovou kazetu ASTRAL BODY z Datového archivu na Dolní palubě!)'
    : '';

  api.ask({
    speaker: 'Kokpit únikového modulu',
    portrait: 'computer',
    text: `Sedíš v únikovém modulu a poklop se hermeticky uzavřel. Před tebou blikají tlačítka palubní desky:${missingCartridgeNote}`,
    choices: [
      {
        label: '🚀 Stisknout „POWER & AUTOPILOT“',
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
            'Klasický vtip z originálního Space Quest I! Příště zkus raději POWER & AUTOPILOT.'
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
