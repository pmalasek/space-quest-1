import { RoomDef } from '../types';
import {
  VIEW_H,
  VIEW_W,
  circle,
  drawAlertLight,
  ellipse,
  line,
  orect,
  poly,
  rect,
} from '../engine/pixel';
import { drawSceneImage } from '../engine/scenes';
import {
  drawAluminumMallard,
  drawGiantRatSprite,
  drawGrabberClaw,
  drawMetalFloor,
  vgaGradRect,
  vgaLightShaft,
  vgaRadialGlow,
  vgaStars,
} from '../engine/sq3_art';

const grabberSim = {
  vx: 0,
  clawY: 36,
  phase: 'idle' as 'idle' | 'lowering' | 'magnetizing' | 'hoisting',
  magnetTimer: 0,
  caught: 'none' as 'none' | 'motivator' | 'junk',
  holdDir: 0 as -1 | 0 | 1,
};

function resetGrabberSim(): void {
  grabberSim.vx = 0;
  grabberSim.clawY = 36;
  grabberSim.phase = 'idle';
  grabberSim.magnetTimer = 0;
  grabberSim.caught = 'none';
  grabberSim.holdDir = 0;
}

export const SQ3_ACT1_ROOMS: RoomDef[] = [
  // 1. GARBAGE FREIGHTER - ESCAPE POD BAY
  {
    id: 'sq3_freighter_pod',
    game: 'sq3',
    act: 1,
    title: 'Smetištní loď – Únikový modul',
    subtitle: 'Nákladový prostor automatického sběrače odpadu',
    music: 'freighter',
    walkBounds: { minX: 24, maxX: 294, minY: 128, maxY: 174, scaleMin: 0.84, scaleMax: 1.08 },
    defaultSpawn: { x: 124, y: 152 },
    onEnter: (api, from) => {
      if (!from) {
        api.state.flags.sq3PodExited = true;
        api.say(
          'Tvá kryospánková kapsle z Epizody II tiše plula hlubokým vesmírem... dokud ji automatický vesmírný smetištní frachťák nenasál jako běžný kosmický odpad!\n\nKryokapsle se otevřela uprostřed hor zrezivělého šrotu. Musíš najít nějakou letuschopnou loď a vypadnout odtud dřív, než tě semele drtič!',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, _state, time) => {
      if (!drawSceneImage(ctx, 'sq3_freighter_pod')) {
        // Rich VGA industrial garbage bay background
        vgaGradRect(ctx, 0, 0, VIEW_W, 130, [
          [0, '#0f141e'],
          [0.5, '#1d2534'],
          [1, '#2b2420'],
        ]);
        // Overhead industrial girders & amber light shafts
        for (let x = 20; x < VIEW_W; x += 64) {
          rect(ctx, x, 0, 8, 128, '#161b24');
          rect(ctx, x + 2, 0, 2, 128, '#2d3748');
        }
        vgaLightShaft(ctx, 90, 0, 110, 145, 24, 95, 'rgba(255, 195, 95, 0.11)');
        vgaLightShaft(ctx, 240, 0, 230, 140, 20, 80, 'rgba(95, 210, 255, 0.08)');

        drawMetalFloor(ctx, 124, '#363238', '#1b1d26');

        // Towering scrap piles in background
        poly(ctx, [[0, 128], [28, 70], [72, 86], [116, 60], [164, 96], [208, 74], [250, 128]], '#2a2730');
        poly(ctx, [[12, 128], [46, 86], [92, 98], [136, 78], [186, 128]], '#3e3638');
        // Broken droid head & twisted pipes in scrap
        circle(ctx, 168, 108, 9, '#586878');
        rect(ctx, 164, 105, 8, 3, '#ff4848');
        line(ctx, 134, 80, 152, 118, '#885838', 3);

        // Roger's battered escape pod from SQ2 on left
        ellipse(ctx, 64, 142, 44, 10, 'rgba(0,0,0,0.55)');
        poly(ctx, [[22, 136], [42, 94], [88, 94], [104, 136]], '#b8c4d4');
        poly(ctx, [[30, 132], [46, 100], [84, 100], [96, 132]], '#dce6f2');
        orect(ctx, 48, 104, 28, 22, '#1c3048');
        rect(ctx, 51, 107, 22, 14, '#3878a8');
        // Scorch marks
        ellipse(ctx, 36, 124, 8, 4, '#2a2224');

        // Heavy bulkhead hatch on right
        orect(ctx, 266, 68, 44, 64, '#3c4658');
        orect(ctx, 272, 74, 32, 54, '#18202c');
        rect(ctx, 276, 78, 24, 46, '#263244');
        rect(ctx, 266, 62, 44, 6, '#d89828');
        drawAlertLight(ctx, 288, 56, time, false);
      }
    },
    hotspots: [
      {
        id: 'escape_pod',
        name: 'Tvá úniková kapsle z SQ2',
        aliases: ['kapsle', 'modul', 'pod', 'lod', 'loď', 'kryo'],
        rect: { x: 6, y: 74, w: 98, h: 56 },
        walkTo: { x: 108, y: 140 },
        doLabel: 'Prohledat kapsli',
        onLook: (api) =>
          api.say('Tvoje stará dobrá kryokapsle z Vohaulova asteroidu. Palivo je na nule, motor je roztavený a sedačka smrdí jako tři měsíce bez sprchy.'),
        onDo: (api) => {
          api.say('V kapsli už nic použitelného nezbylo — jen prázdný manuál „Jak přežít vesmírnou skládku“ (stránky 1 až 200 chybí).');
        },
      },
      {
        id: 'droid_scrap',
        name: 'Hromada trosek a hlava droida',
        aliases: ['hromada', 'trosky', 'srot', 'šrot', 'hlava', 'droid', 'odpad'],
        rect: { x: 104, y: 58, w: 132, h: 64 },
        walkTo: { x: 168, y: 134 },
        onLook: (api) =>
          api.say('Rozbité díly z celé galaxie: zohýbané antény, prázdné sudy po vesmírné kole a hlava nešťastného protokolárního droida.'),
        onDo: (api) =>
          api.say('Zkusil jsi zapnout hlavu droida, ale jen zasyčela: „Tři tisíce let služby... a skončím tady!“'),
      },
      {
        id: 'to_scrapyard',
        name: 'Průchod na Hlavní skládku →',
        aliases: ['vychod', 'východ', 'dvere', 'dveře', 'pruchod', 'průchod', 'skladka', 'skládka', 'vpravo'],
        rect: { x: 256, y: 54, w: 62, h: 74 },
        walkTo: { x: 282, y: 138 },
        cursor: 'exit',
        walkLabel: 'Jít na Hlavní skládku',
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_freighter_scrap', { x: 38, y: 152 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_freighter_scrap', { x: 38, y: 152 });
        },
      },
    ],
    hint: () => 'Vylezl jsi z únikového modulu! Projdi průchodem vpravo na Hlavní skládku a prohledej šrot.',
  },

  // 2. GARBAGE FREIGHTER - MAIN SCRAPYARD
  {
    id: 'sq3_freighter_scrap',
    game: 'sq3',
    act: 1,
    title: 'Smetištní loď – Hlavní skládka',
    subtitle: 'Hory vesmírného šrotu a technických průlezů',
    music: 'freighter',
    walkBounds: { minX: 22, maxX: 298, minY: 130, maxY: 174, scaleMin: 0.84, scaleMax: 1.08 },
    defaultSpawn: { x: 44, y: 152 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_freighter_scrap')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 128, [
          [0, '#101422'],
          [0.6, '#23283c'],
          [1, '#322826'],
        ]);
        drawMetalFloor(ctx, 124, '#38343c', '#1a1c26');

        // Huge colorful retro sci-fi junk mounds
        poly(ctx, [[0, 126], [35, 58], [88, 72], [122, 46], [176, 86], [238, 52], [300, 88], [320, 126]], '#2c2936');
        poly(ctx, [[20, 126], [68, 74], [118, 92], [160, 126]], '#4a3a38');
        poly(ctx, [[178, 126], [228, 76], [278, 94], [312, 126]], '#384252');

        // Vintage starfighter wing sticking out of scrap
        poly(ctx, [[110, 56], [148, 34], [156, 44], [122, 74]], '#7a8a9e');
        rect(ctx, 128, 48, 18, 4, '#d83838');

        // Dark circular ventilation tunnel opening in center-back
        circle(ctx, 162, 102, 20, '#10141c');
        circle(ctx, 162, 102, 17, '#1c2636');
        circle(ctx, 162, 102, 13, '#0a0e14');
        rect(ctx, 146, 98, 32, 2, '#3a4a60');
        rect(ctx, 146, 106, 32, 2, '#3a4a60');

        // Service door right to Conveyor & Grabber
        orect(ctx, 274, 72, 40, 56, '#485264');
        orect(ctx, 280, 78, 28, 46, '#1e2836');
        rect(ctx, 280, 72, 28, 5, '#e8b828');
      }

      // Glowing purple Orrium gem shimmer at lower-left crystal (x=22, y=118)
      if (!state.flags.sq3GemTaken) {
        const pulse = 0.5 + Math.sin(time * 5.5) * 0.45;
        vgaRadialGlow(ctx, 23, 118, 1, 13, `rgba(225, 110, 255, ${pulse * 0.55})`);
        if (Math.sin(time * 7) > 0.3) {
          rect(ctx, 21, 113, 5, 1, '#ffffff');
          rect(ctx, 23, 111, 1, 5, '#ffffff');
        }
      } else {
        // Cover taken crystal with dark scrap rubble
        ellipse(ctx, 23, 121, 10, 9, '#1b1d28');
        ellipse(ctx, 21, 123, 7, 5, '#2b2d3c');
      }

      // Bent steel wire gleaming on right-center scrap edge
      if (!state.flags.sq3WireTaken) {
        line(ctx, 214, 127, 232, 115, '#10141c', 4);
        line(ctx, 214, 127, 232, 115, '#d8e8f8', 2);
        line(ctx, 232, 115, 237, 121, '#ffffff', 2);
      }
    },
    hotspots: [
      {
        id: 'orrium_gem',
        name: 'Zářící fialový drahokam (Orrium)',
        aliases: ['drahokam', 'orrium', 'krystal', 'kamen', 'kámen', 'gem', 'sperk'],
        rect: { x: 8, y: 104, w: 30, h: 28 },
        walkTo: { x: 40, y: 140 },
        visible: (s) => !s.flags.sq3GemTaken,
        doLabel: 'Sebrat drahokam Orrium',
        onLook: (api) =>
          api.say('Uprostřed šrotu se fialově třpytí vzácný kus čistého Orria! Tohle má v galaxii obrovskou cenu!'),
        onDo: (api) => {
          api.state.flags.sq3GemTaken = true;
          api.giveItem('sq3_glowing_gem');
          api.addScore('sq3_take_gem', 10, 'Našel jsi vzácný drahokam Orrium (+10 bodů)');
          api.say('Vylovil jsi ze šrotu zářící kus Orria! Určitě ho někde skvěle zpeněžíš.');
        },
      },
      {
        id: 'steel_wire',
        name: 'Ocelový drát s hákem',
        aliases: ['drat', 'drát', 'hak', 'hák', 'wire', 'tyc'],
        rect: { x: 206, y: 108, w: 38, h: 26 },
        walkTo: { x: 222, y: 140 },
        visible: (s) => !s.flags.sq3WireTaken,
        doLabel: 'Sebrat ocelový drát',
        onLook: (api) => api.say('Pevný kus ohnutého ocelového drátu s izolovanou rukojetí. Hodí se každému vesmírnému kutilovi.'),
        onDo: (api) => {
          api.state.flags.sq3WireTaken = true;
          api.giveItem('sq3_metal_wire');
          api.addScore('sq3_take_wire', 5, 'Sebral jsi ocelový drát (+5 bodů)');
          api.say('Schoval sis ocelový drát do kapsy. Vypadá jako ideální nástroj na páčení i vytahování pojistek.');
        },
      },
      {
        id: 'to_tunnel',
        name: 'Větrací tunel (do zadní sekce) ↑',
        aliases: ['tunel', 'potrubi', 'potrubí', 'vetrani', 'větrání', 'otvor', 'dira', 'díra'],
        rect: { x: 118, y: 24, w: 90, h: 86 },
        walkTo: { x: 162, y: 136 },
        cursor: 'exit',
        walkLabel: 'Vlézt do větracího tunelu',
        onLook: (api) => api.say('Obří větrací turbína v zadní stěně vede do potrubí za strojovnou. Ozývá se odtud podezřelé pištění.'),
        onWalk: (api) => api.goToRoom('sq3_freighter_tunnel', { x: 46, y: 152 }),
        onDo: (api) => api.goToRoom('sq3_freighter_tunnel', { x: 46, y: 152 }),
      },
      {
        id: 'to_pod',
        name: '← Zpět k Únikovému modulu',
        aliases: ['zpet', 'zpět', 'vlevo', 'modul', 'kapsle'],
        rect: { x: 0, y: 78, w: 22, h: 96 },
        walkTo: { x: 24, y: 154 },
        cursor: 'exit',
        walkLabel: 'Jít k Únikovému modulu',
        onWalk: (api) => api.goToRoom('sq3_freighter_pod', { x: 266, y: 150 }),
      },
      {
        id: 'to_conveyor',
        name: 'Pásový dopravník & Jeřáb →',
        aliases: ['dopravnik', 'dopravník', 'pas', 'pás', 'jerab', 'jeřáb', 'vpravo', 'dvere'],
        rect: { x: 272, y: 66, w: 48, h: 68 },
        walkTo: { x: 288, y: 142 },
        cursor: 'exit',
        walkLabel: 'Jít k Pásovému dopravníku',
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_freighter_conveyor', { x: 40, y: 152 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_freighter_conveyor', { x: 40, y: 152 });
        },
      },
    ],
    hint: (s) => {
      if (!s.flags.sq3GemTaken) return 'Prohledej levou hromadu šrotu — září tam vzácný fialový drahokam Orrium!';
      if (!s.flags.sq3WireTaken) return 'Vpravo ve šrotu leží užitečný ocelový drát — nezapomeň ho sebrat.';
      if (!s.flags.sq3MotivatorGrabbed) return 'Projdi dveřmi vpravo k Pásovému dopravníku a dostaň se do kabiny magnetického jeřábu!';
      return 'Vlez do větracího tunelu uprostřed, dostaneš se k reaktoru a do hangáru lodi Aluminum Mallard.';
    },
  },

  // 3. GARBAGE FREIGHTER - CONVEYOR & SHREDDER
  {
    id: 'sq3_freighter_conveyor',
    game: 'sq3',
    act: 1,
    title: 'Smetištní loď – Pásový dopravník',
    subtitle: 'Drtič kosmického odpadu a žebřík k jeřábu',
    music: 'freighter',
    walkBounds: { minX: 22, maxX: 280, minY: 134, maxY: 174, scaleMin: 0.86, scaleMax: 1.06 },
    defaultSpawn: { x: 44, y: 154 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_freighter_conveyor')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 130, [
          [0, '#14121c'],
          [0.6, '#28202c'],
          [1, '#3c2420'],
        ]);
        drawMetalFloor(ctx, 128, '#3a343c', '#1a1c24');

        // Overhead conveyor belt & rolling scrap
        orect(ctx, 40, 88, 224, 18, '#384050');
        const beltOff = state.flags.sq3ConveyorStopped ? 0 : Math.floor((time * 42) % 16);
        for (let bx = 44 + beltOff; bx < 258; bx += 16) {
          rect(ctx, bx, 90, 4, 14, '#5a6678');
        }
        // Scrap piece moving on belt
        if (!state.flags.sq3ConveyorStopped) {
          const sx = 50 + ((time * 42) % 190);
          orect(ctx, sx, 76, 16, 12, '#786858');
        }

        // Fiery hydraulic shredder on right
        orect(ctx, 256, 52, 58, 76, '#483438');
        vgaRadialGlow(ctx, 282, 92, 6, 36, 'rgba(255, 95, 25, 0.55)');
        rect(ctx, 264, 72, 42, 38, '#a82810');
        rect(ctx, 270, 78, 30, 26, '#ff7820');
        // Spinning shredder teeth
        const toothShift = state.flags.sq3ConveyorStopped ? 0 : Math.floor((time * 12) % 6);
        for (let ty = 78 + toothShift; ty < 102; ty += 6) {
          rect(ctx, 264, ty, 38, 3, '#20242c');
        }
        // Hazard stripes
        for (let hx = 256; hx < 310; hx += 8) {
          rect(ctx, hx, 54, 4, 6, '#f0c828');
          rect(ctx, hx + 4, 54, 4, 6, '#141418');
        }

        // Emergency stop console on left
        orect(ctx, 52, 96, 28, 34, '#445064');
        rect(ctx, 56, 100, 20, 12, '#182434');
        circle(ctx, 66, 118, 5, state.flags.sq3ConveyorStopped ? '#40e878' : '#ff3030');

        // Iron ladder up to Grabber Crane cockpit
        rect(ctx, 164, 18, 4, 110, '#a8b4c4');
        rect(ctx, 192, 18, 4, 110, '#a8b4c4');
        for (let ly = 26; ly < 124; ly += 12) {
          rect(ctx, 166, ly, 28, 3, '#c8d4e4');
        }
        drawAlertLight(ctx, 180, 14, time, !state.flags.sq3ConveyorStopped);
      }

      // Live animated status overlay on conveyor & console
      circle(ctx, 57, 100, 3, state.flags.sq3ConveyorStopped ? '#40ff88' : (Math.sin(time * 8) > 0 ? '#ff3838' : '#881818'));
      if (!state.flags.sq3ConveyorStopped) {
        const sx = 86 + ((time * 48) % 162);
        orect(ctx, sx, 94, 10, 7, '#6a5c50');
        vgaRadialGlow(ctx, 266, 94, 4, 20, `rgba(255, 140, 30, ${0.35 + Math.sin(time * 10) * 0.2})`);
      }
    },
    hotspots: [
      {
        id: 'stop_console',
        name: 'Nouzový vypínač dopravníku',
        aliases: ['vypinac', 'vypínač', 'tlacitko', 'tlačítko', 'konzole', 'panel', 'stop'],
        rect: { x: 4, y: 76, w: 72, h: 58 },
        walkTo: { x: 56, y: 144 },
        doLabel: (s) => (s.flags.sq3ConveyorStopped ? 'Dopravník je zastaven' : 'Zmáčknout nouzové STOP'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq3ConveyorStopped
              ? 'Dopravník stojí a kontrolka svítí zeleně. Cesta po žebříku nahoru ke kabině jeřábu je bezpečná!'
              : 'Velké červené tlačítko NOUZOVÉ ZASTAVENÍ. Dokud pás běží, drtič hází kolem jiskry a blokuje žebřík k jeřábu!'
          ),
        onDo: (api) => {
          if (api.state.flags.sq3ConveyorStopped) {
            api.say('Pás už stojí. Teď vylez po žebříku nahoru do kabiny magnetického jeřábu!');
            return;
          }
          api.state.flags.sq3ConveyorStopped = true;
          api.playSfx('beep');
          api.addScore('sq3_stop_conveyor', 10, 'Zastavil jsi drtič odpadu (+10 bodů)');
          api.say('KŘACH! Hydraulický pás i rozžhavený drtič se s hlasitým zasyčením zastavily! Teď můžeš bezpečně vylézt po žebříku k jeřábu.');
        },
      },
      {
        id: 'shredder',
        name: 'Rozžhavený drtič odpadu',
        aliases: ['drtic', 'drtič', 'pec', 'shredder', 'stroj'],
        rect: { x: 230, y: 38, w: 88, h: 94 },
        walkTo: { x: 254, y: 144 },
        onLook: (api) => api.say('Obrovské ozubené válce drtí celé vesmírné vraky na prach. Není divu, že je tu takové vedro.'),
        onDo: (api) => {
          if (!api.state.flags.sq3ConveyorStopped) {
            api.die(
              'NADRŤ ROZDRCEN!',
              'Roger strčil ruku příliš blízko k běžícímu drtiči. O dvě sekundy později z něj byla úhledná kostka recyklovaného údržbáře.',
              'Tip: Nejdřív zastav dopravník červeným tlačítkem vlevo!'
            );
          } else {
            api.say('Drtič je naštěstí vypnutý. Dovnitř lézt rozhodně nehodláš.');
          }
        },
      },
      {
        id: 'ladder_grabber',
        name: 'Žebřík do kabiny jeřábu (Grabber) ↑',
        aliases: ['zebrik', 'žebřík', 'jerab', 'jeřáb', 'kabina', 'grabber', 'nahoru'],
        rect: { x: 134, y: 4, w: 34, h: 96 },
        walkTo: { x: 152, y: 138 },
        cursor: 'exit',
        walkLabel: 'Vylézt do kabiny jeřábu',
        onWalk: (api) => {
          if (!api.state.flags.sq3ConveyorStopped) {
            api.say('Přes jedoucí dopravník a létající šrot se na žebřík nedostaneš! Nejdřív stiskni nouzové STOP vlevo.');
            return;
          }
          api.goToRoom('sq3_freighter_grabber', { x: 160, y: 160 });
        },
        onDo: (api) => {
          if (!api.state.flags.sq3ConveyorStopped) {
            api.say('Nejdřív zastav pásový dopravník nouzovým vypínačem vlevo!');
            return;
          }
          api.goToRoom('sq3_freighter_grabber', { x: 160, y: 160 });
        },
      },
      {
        id: 'to_scrap',
        name: '← Zpět na Hlavní skládku',
        aliases: ['zpet', 'zpět', 'vlevo', 'skladka', 'skládka'],
        rect: { x: 0, y: 78, w: 26, h: 96 },
        walkTo: { x: 24, y: 150 },
        cursor: 'exit',
        walkLabel: 'Jít na Hlavní skládku',
        onWalk: (api) => api.goToRoom('sq3_freighter_scrap', { x: 274, y: 150 }),
      },
    ],
    hint: (s) =>
      !s.flags.sq3ConveyorStopped
        ? 'Zmáčkni červené nouzové STOP na konzoli vlevo, aby se zastavil pásový dopravník!'
        : 'Vylez po žebříku uprostřed nahoru do kabiny magnetického jeřábu (Grabber).',
  },

  // 4. GARBAGE FREIGHTER - VENTILATION TUNNEL (GIANT SPACE RAT)
  {
    id: 'sq3_freighter_tunnel',
    game: 'sq3',
    act: 1,
    title: 'Smetištní loď – Větrací tunel',
    subtitle: 'Temné potrubí hlídané obří vesmírnou krysou',
    music: 'freighter',
    walkBounds: { minX: 24, maxX: 294, minY: 134, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 46, y: 152 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_freighter_tunnel')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, VIEW_H, [
          [0, '#0a101a'],
          [0.5, '#1a2638'],
          [1, '#0e141e'],
        ]);
        // Ribbed tunnel arches
        for (let rx = 20; rx < VIEW_W; rx += 38) {
          rect(ctx, rx, 10, 8, 122, '#243248');
          rect(ctx, rx + 2, 10, 2, 122, '#425a7a');
        }
        // Glowing cyan ventilation grates
        orect(ctx, 72, 34, 48, 22, '#143044');
        vgaRadialGlow(ctx, 96, 45, 4, 34, 'rgba(65, 220, 255, 0.28)');
        orect(ctx, 200, 34, 48, 22, '#143044');
        vgaRadialGlow(ctx, 224, 45, 4, 34, 'rgba(65, 220, 255, 0.28)');

        drawMetalFloor(ctx, 128, '#283446', '#141a24');

        // Shiny rat nest alcove on right
        ellipse(ctx, 244, 126, 26, 10, '#3a3028');
        circle(ctx, 252, 124, 3, '#f0d040');
        circle(ctx, 238, 126, 2, '#55ffff');

        // Exit grate to Reactor Room on right
        orect(ctx, 282, 78, 34, 54, '#364458');
        rect(ctx, 288, 84, 22, 42, '#14202c');
      }

      if (!state.flags.sq3RatDistracted) {
        drawGiantRatSprite(ctx, 232, 148, time);
      }
    },
    hotspots: [
      {
        id: 'giant_rat',
        name: 'Obří vesmírná krysa',
        aliases: ['krysa', 'mys', 'myš', 'rat', 'zvire', 'zvíře', 'bestie'],
        rect: { x: 204, y: 128, w: 54, h: 36 },
        walkTo: { x: 176, y: 150 },
        visible: (s) => !s.flags.sq3RatDistracted,
        doLabel: 'Zahnat / Přelstít krysu',
        talkLabel: 'Promluvit na krysu',
        onLook: (api) =>
          api.say('Přerostlá vesmírná krysa hlídá průchod do strojovny! Syčí a cení zuby na každého, kdo se přiblíží. Ale zdá se, že je strašně lekavá na kovový hluk...'),
        onTalk: (api) =>
          api.say('„PÍÍÍSK! KŠŠŠ!“ Krysa zjevně nemluví xenónsky, ale tvoje špičky bot jí vypadají jako svačina.', 'Obří krysa', 'rat'),
        onDo: (api) => {
          if (api.hasItem('sq3_metal_wire')) {
            api.state.flags.sq3RatDistracted = true;
            api.playSfx('beep');
            api.addScore('sq3_scare_rat', 10, 'Zahnal jsi obří vesmírnou krysu (+10 bodů)');
            api.say('Zatřískal jsi ocelovým drátem o kovovou mříž! Ozzvěna v potrubí krysu vyděsila k smrti — s pištěním prchla do postranní šachty!');
          } else {
            api.say('Holýma rukama na tu zubatou obludu nechoď! Chce to něco kovového, čím uděláš pořádný rámus (třeba ocelový drát ze skládky).');
          }
        },
        onUseItem: (api, item) => {
          if (item === 'sq3_metal_wire') {
            api.state.flags.sq3RatDistracted = true;
            api.playSfx('beep');
            api.addScore('sq3_scare_rat', 10, 'Zahnal jsi obří vesmírnou krysu (+10 bodů)');
            api.say('BŘINK! BŘINK! Rámus ocelového drátu o potrubí zahnal obří krysu pryč! Průchod do strojovny je volný!');
            return true;
          }
          return false;
        },
      },
      {
        id: 'rat_alcove',
        name: 'Krysí skrýš s ukradenými cetkami',
        aliases: ['skrys', 'skrýš', 'vyklenek', 'výklenek', 'cetky', 'poklad'],
        rect: { x: 196, y: 64, w: 62, h: 58 },
        walkTo: { x: 224, y: 142 },
        onLook: (api) =>
          api.say('Útulná krysí polička plná ukradených ozubených koleček, žárovek a lesklého šrotu. Obří krysa má zjevně vkus na retro interiéry.'),
      },
      {
        id: 'to_reactor',
        name: 'Průlez do Strojovny a reaktoru →',
        aliases: ['strojovna', 'reaktor', 'vychod', 'východ', 'vpravo', 'prulez', 'průlez'],
        rect: { x: 268, y: 68, w: 52, h: 66 },
        walkTo: { x: 286, y: 148 },
        cursor: 'exit',
        walkLabel: 'Jít do Strojovny',
        onWalk: (api) => {
          if (!api.state.flags.sq3RatDistracted) {
            api.say('Obří krysa ti zablokovala cestu a chňapla po tvé nohavici! Nejdřív ji musíš zahnat (zkus použít ocelový drát).');
            return;
          }
          api.goToRoom('sq3_freighter_reactor', { x: 42, y: 152 });
        },
        onDo: (api) => {
          if (!api.state.flags.sq3RatDistracted) {
            api.say('Přes obří krysu neprojdeš! Zahnaň ji ocelovým drátem ze skládky.');
            return;
          }
          api.goToRoom('sq3_freighter_reactor', { x: 42, y: 152 });
        },
      },
      {
        id: 'to_scrap_back',
        name: '← Zpět na Hlavní skládku',
        aliases: ['zpet', 'zpět', 'vlevo', 'skladka'],
        rect: { x: 0, y: 78, w: 26, h: 96 },
        walkTo: { x: 24, y: 150 },
        cursor: 'exit',
        walkLabel: 'Zpět na Hlavní skládku',
        onWalk: (api) => api.goToRoom('sq3_freighter_scrap', { x: 162, y: 140 }),
      },
    ],
    hint: (s) =>
      !s.flags.sq3RatDistracted
        ? 'Použij ocelový drát ze skládky na obří krysu — kovový rámus v potrubí ji zažene!'
        : 'Tunel je volný! Pokračuj doprava do Strojovny pro přenosný jaderný reaktor.',
  },

  // 5. GARBAGE FREIGHTER - MAGNETIC GRABBER CRANE CAB (SMOOTH ARCADE PHYSICS!)
  {
    id: 'sq3_freighter_grabber',
    game: 'sq3',
    act: 1,
    title: 'Kabina magnetického jeřábu (Grabber)',
    subtitle: 'Ovládej kolejový dráp pákami, šipkami ←/→ a joystickem / Mezerníkem',
    music: 'freighter',
    walkBounds: { minX: 110, maxX: 210, minY: 146, maxY: 170, scaleMin: 0.9, scaleMax: 1.0 },
    defaultSpawn: { x: 160, y: 160 },
    hideRoger: true,
    isMinigame: true,
    onEnter: (api) => {
      resetGrabberSim();
      if (!api.state.flags.sq3MotivatorGrabbed) {
        api.showToast('🏗️ Pohyb: šipky ←/→ (nebo drž páky vlevo) • Spustit dráp: Mezerník nebo červený joystick!');
      }
    },
    onKeyDown: (api, key) => {
      if ((key === ' ' || key === 'enter') && grabberSim.phase === 'idle') {
        if (api.state.flags.sq3MotivatorGrabbed) {
          api.showToast('Warpový motivátor už máš! Klikni na ZPĚT vpravo nahoře.');
          return true;
        }
        grabberSim.phase = 'lowering';
        grabberSim.caught = 'none';
        grabberSim.vx = 0;
        api.playSfx('door');
        return true;
      }
      return false;
    },
    onPointerDown: (api, x, y, button) => {
      if (button !== 0) return false;
      // Top-right exit button or far-right keypad
      if ((x >= 266 && y <= 24) || (x >= 268 && y >= 146)) {
        resetGrabberSim();
        api.goToRoom('sq3_freighter_conveyor', { x: 152, y: 144 });
        return true;
      }
      // Red joystick on right console -> drop magnetic claw!
      if (x >= 208 && x <= 268 && y >= 132) {
        if (grabberSim.phase === 'idle') {
          if (api.state.flags.sq3MotivatorGrabbed) {
            api.showToast('Warpový motivátor už máš! Slez dolů tlačítkem ZPĚT.');
            return true;
          }
          grabberSim.phase = 'lowering';
          grabberSim.caught = 'none';
          grabberSim.vx = 0;
          api.playSfx('door');
        }
        return true;
      }
      // Left painted levers/buttons -> hold to glide left or right!
      if (x >= 10 && x <= 122 && y >= 136) {
        grabberSim.holdDir = x < 68 ? -1 : 1;
        return true;
      }
      // Clicking directly in the window viewport glides toward cursor or drops if already over claw!
      if (y > 24 && y < 130) {
        const dx = x - api.state.hazard.sq3GrabberX;
        if (Math.abs(dx) < 18 && grabberSim.phase === 'idle' && !api.state.flags.sq3MotivatorGrabbed) {
          grabberSim.phase = 'lowering';
          grabberSim.caught = 'none';
          api.playSfx('door');
        } else {
          grabberSim.holdDir = dx < 0 ? -1 : 1;
        }
        return true;
      }
      return false;
    },
    onPointerUp: () => {
      grabberSim.holdDir = 0;
    },
    onUpdate: (api, dt) => {
      const targetX = 228;
      if (grabberSim.phase === 'idle') {
        let dir = grabberSim.holdDir;
        if (api.isKeyDown('arrowleft') || api.isKeyDown('a')) dir = -1;
        if (api.isKeyDown('arrowright') || api.isKeyDown('d')) dir = 1;
        if (dir !== 0) {
          grabberSim.vx = Math.max(-105, Math.min(105, grabberSim.vx + dir * 280 * dt));
        } else {
          grabberSim.vx *= Math.pow(0.02, dt);
          if (Math.abs(grabberSim.vx) < 2) grabberSim.vx = 0;
        }
        api.state.hazard.sq3GrabberX = Math.max(46, Math.min(274, api.state.hazard.sq3GrabberX + grabberSim.vx * dt));
      } else if (grabberSim.phase === 'lowering') {
        grabberSim.clawY += 78 * dt;
        if (grabberSim.clawY >= 80) {
          grabberSim.clawY = 80;
          grabberSim.phase = 'magnetizing';
          grabberSim.magnetTimer = 0.45;
          api.playSfx('beep');
        }
      } else if (grabberSim.phase === 'magnetizing') {
        grabberSim.magnetTimer -= dt;
        if (grabberSim.magnetTimer <= 0) {
          const hit = Math.abs(api.state.hazard.sq3GrabberX - targetX) <= 22 && !api.state.flags.sq3MotivatorGrabbed;
          grabberSim.caught = hit ? 'motivator' : 'junk';
          grabberSim.phase = 'hoisting';
          api.playSfx(hit ? 'pickup' : 'click');
        }
      } else if (grabberSim.phase === 'hoisting') {
        grabberSim.clawY -= 66 * dt;
        if (grabberSim.clawY <= 36) {
          grabberSim.clawY = 36;
          const got = grabberSim.caught;
          grabberSim.phase = 'idle';
          grabberSim.caught = 'none';
          if (got === 'motivator') {
            api.state.flags.sq3MotivatorGrabbed = true;
            api.giveItem('sq3_motivator');
            api.addScore('sq3_grab_motivator', 20, 'Vytáhl jsi Warpový motivátor (+20 bodů)');
            api.say(
              'KLAP!! Magnetický dráp přesně uchopil zářící oranžový Warpový motivátor a vytáhl ho až ke tvé kabině! Mistrovská práce jeřábníka!',
              'Počítač jeřábu',
              'computer'
            );
          } else {
            const junkQuips = [
              'Dráp vytáhl jen zrezivělou botu! Zamiř podle zeleného radaru přímo nad oranžový reaktor (vpravo).',
              'Mimo! Magnet chytil jen plechovku od vesmírných fazolí. Srovnej kříž na radaru na oranžový bod!',
              'Vedle! Vytáhl jsi rozbitou ruku protokolárního droida. Zkus posunout dráp blíž k oranžovému cíli!',
            ];
            api.showToast(junkQuips[Math.floor(Math.random() * junkQuips.length)]);
          }
        }
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_freighter_grabber')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 128, [
          [0, '#0c101a'],
          [0.5, '#1d2434'],
          [1, '#322624'],
        ]);
        orect(ctx, 0, 126, VIEW_W, 58, '#283244');
      }

      const cx = state.hazard.sq3GrabberX;
      const clawY = grabberSim.clawY;
      const targetX = 228;
      const aligned = Math.abs(cx - targetX) <= 22;

      // Glowing electromagnetic tractor beam while lowering/magnetizing!
      if (grabberSim.phase === 'magnetizing') {
        vgaLightShaft(ctx, cx, clawY + 12, cx, clawY + 42, 8, 34, 'rgba(80, 240, 255, 0.38)');
        vgaRadialGlow(ctx, cx, clawY + 24, 3, 22, 'rgba(110, 255, 255, 0.6)');
      }

      // If hoisting caught object, draw it held right inside the pincers!
      if (grabberSim.phase === 'hoisting' && grabberSim.caught === 'motivator') {
        vgaRadialGlow(ctx, cx, clawY + 22, 2, 18, 'rgba(255, 165, 45, 0.7)');
        orect(ctx, cx - 10, clawY + 16, 20, 12, '#5c6a7e', '#0d101c');
        rect(ctx, cx - 7, clawY + 18, 14, 8, '#ff8820');
        rect(ctx, cx - 4, clawY + 20, 8, 4, '#ffe870');
      } else if (grabberSim.phase === 'hoisting' && grabberSim.caught === 'junk') {
        orect(ctx, cx - 6, clawY + 18, 12, 8, '#685848', '#0d101c');
      }

      // Live animated heavy magnetic gantry crane claw!
      drawGrabberClaw(ctx, cx, clawY, time);

      // Subtle glowing pulse on target Warp Motivator while still in the wreck
      if (!state.flags.sq3MotivatorGrabbed && !(grabberSim.phase === 'hoisting' && grabberSim.caught === 'motivator')) {
        const glow = 0.55 + Math.sin(time * 5) * 0.35;
        vgaRadialGlow(ctx, targetX, 92, 4, 24, `rgba(255, 175, 50, ${glow * 0.38})`);
      }

      // === LIVE ANIMATED GREEN CRT RADAR INSIDE THE PAINTED CENTER MONITOR (x:131..189, y:141..167) ===
      ctx.save();
      ctx.beginPath();
      ctx.rect(131, 141, 58, 26);
      ctx.clip();
      // Sweeping radar line
      const sweepX = 131 + ((time * 42) % 58);
      rect(ctx, sweepX, 141, 2, 26, 'rgba(90, 255, 150, 0.28)');
      // Target motivator blip on radar
      const rxTarget = 135 + ((targetX - 46) / (274 - 46)) * 50;
      if (!state.flags.sq3MotivatorGrabbed) {
        const pulse = 0.6 + Math.sin(time * 8) * 0.4;
        circle(ctx, rxTarget, 158, 3, `rgba(255, 175, 45, ${pulse})`);
        rect(ctx, rxTarget - 1, 157, 2, 2, '#fff098');
      }
      // Live crane claw crosshair on radar
      const rxClaw = 135 + ((cx - 46) / (274 - 46)) * 50;
      const ryClaw = 145 + ((clawY - 36) / 44) * 14;
      line(ctx, rxClaw, 141, rxClaw, 167, aligned ? '#66ff99' : '#55e8ff', 1);
      circle(ctx, rxClaw, ryClaw, 2, aligned ? '#66ff99' : '#ffffff');
      // Crisp status caption inside radar top
      ctx.textAlign = 'center';
      ctx.font = 'bold 5.5px monospace';
      ctx.fillStyle = state.flags.sq3MotivatorGrabbed ? '#66ff99' : aligned ? '#66ff99' : '#ffe066';
      ctx.fillText(
        state.flags.sq3MotivatorGrabbed ? 'HOTOVO!' : aligned ? '★ ZAMĚŘENO! ★' : 'SROVNEJ CÍL',
        160,
        148
      );
      ctx.restore();

      // Subtle glowing interactive hints directly on the painted levers & joystick (no boxy overlays!)
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 5.5px monospace';
      // Left painted levers hint
      vgaRadialGlow(ctx, 76, 159, 4, 18, grabberSim.holdDir !== 0 ? 'rgba(90,220,255,0.35)' : 'rgba(90,220,255,0.12)');
      ctx.fillStyle = '#c8f0ff';
      ctx.fillText('◄  PÁKY  ►', 76, 176);
      // Right painted red joystick hint
      vgaRadialGlow(ctx, 241, 153, 3, 18, aligned ? 'rgba(85,255,140,0.45)' : 'rgba(255,80,70,0.22)');
      ctx.fillStyle = aligned ? '#66ff99' : '#ffd8a8';
      ctx.fillText('CHYTIT [SPACE]', 241, 176);
      // Clean top-right exit pill
      orect(ctx, 268, 5, 46, 15, 'rgba(18, 28, 42, 0.88)', '#587898');
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 6px monospace';
      ctx.fillText('✕ SLÉZT', 291, 13);
      ctx.restore();
    },
    hotspots: [
      {
        id: 'grabber_exit_btn',
        name: 'Slézt zpět k dopravníku',
        aliases: ['zpet', 'zpět', 'odejit', 'odejít', 'dolu', 'dolů', 'exit', 'slezt'],
        rect: { x: 266, y: 3, w: 50, h: 19 },
        cursor: 'exit',
        walkLabel: 'Slézt zpět k dopravníku',
        onWalk: (api) => {
          resetGrabberSim();
          api.goToRoom('sq3_freighter_conveyor', { x: 152, y: 144 });
        },
        onDo: (api) => {
          resetGrabberSim();
          api.goToRoom('sq3_freighter_conveyor', { x: 152, y: 144 });
        },
      },
    ],
    hint: (s) =>
      !s.flags.sq3MotivatorGrabbed
        ? 'Drž šipky ←/→ (nebo myší na levých pákách) a srovnej kříž na zeleném radaru přímo nad oranžový bod. Jakmile svítí ZAMĚŘENO, zmáčkni MEZERNÍK nebo klikni na červený joystick!'
        : 'Warpový motivátor máš v batohu! Klikni vpravo nahoře na ✕ SLÉZT, vrať se na Hlavní skládku a vlez do větracího tunelu.',
  },

  // 6. GARBAGE FREIGHTER - REACTOR ROOM
  {
    id: 'sq3_freighter_reactor',
    game: 'sq3',
    act: 1,
    title: 'Smetištní loď – Strojovna a reaktor',
    subtitle: 'Fúzní jádro a průchod do hangáru',
    music: 'freighter',
    walkBounds: { minX: 24, maxX: 294, minY: 132, maxY: 174, scaleMin: 0.86, scaleMax: 1.08 },
    defaultSpawn: { x: 44, y: 152 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_freighter_reactor')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 130, [
          [0, '#0c1820'],
          [0.5, '#142a38'],
          [1, '#1c2430'],
        ]);
        drawMetalFloor(ctx, 126, '#2e3c4c', '#141c26');

        // Giant glowing cyan-green fusion core pillars
        for (const px of [78, 152]) {
          orect(ctx, px - 14, 14, 28, 112, '#243444');
          const glow = 0.65 + Math.sin(time * 4 + px) * 0.35;
          vgaRadialGlow(ctx, px, 68, 4, 38, `rgba(55, 245, 165, ${glow * 0.45})`);
          rect(ctx, px - 7, 22, 14, 96, '#20b878');
          rect(ctx, px - 3, 22, 6, 96, '#a0ffd8');
        }

        // Portable nuclear reactor socket on right
        orect(ctx, 212, 84, 34, 42, '#3a485a');
        if (!state.flags.sq3ReactorTaken) {
          vgaRadialGlow(ctx, 229, 104, 4, 24, 'rgba(60, 255, 140, 0.5)');
          orect(ctx, 220, 90, 18, 28, '#284050');
          rect(ctx, 224, 94, 10, 20, '#40f898');
          rect(ctx, 227, 96, 4, 16, '#d8fff0');
        }

        // Hangar blast door on far right
        orect(ctx, 276, 66, 40, 64, '#445064');
        rect(ctx, 282, 72, 28, 52, '#182230');
        drawAlertLight(ctx, 296, 58, time, false);
      }
      // Subtle glow on the portable reactor power-socket bank (center-right)
      if (!state.flags.sq3ReactorTaken) {
        const pulse = 0.5 + Math.sin(time * 5) * 0.35;
        vgaRadialGlow(ctx, 202, 92, 4, 22, `rgba(65, 255, 195, ${pulse * 0.45})`);
      } else {
        orect(ctx, 196, 82, 12, 22, '#141a24');
      }
    },
    hotspots: [
      {
        id: 'portable_reactor',
        name: 'Přenosný jaderný reaktor',
        aliases: ['reaktor', 'jadro', 'jádro', 'reactor', 'baterie', 'modul'],
        rect: { x: 174, y: 68, w: 58, h: 52 },
        walkTo: { x: 202, y: 134 },
        visible: (s) => !s.flags.sq3ReactorTaken,
        doLabel: 'Vyjmout přenosný reaktor',
        onLook: (api) =>
          api.say('Kompaktní záložní jaderný reaktor v servisní patici! Zářivě zelený, lehce hřeje a přesně sedne do staré vesmírné lodi.'),
        onDo: (api) => {
          api.state.flags.sq3ReactorTaken = true;
          api.giveItem('sq3_reactor');
          api.addScore('sq3_take_reactor', 15, 'Získal jsi přenosný jaderný reaktor (+15 bodů)');
          api.say('Opatrně jsi odjistil západky a vysunul přenosný jaderný reaktor! Snad z toho nebudeš v noci svítit.');
        },
      },
      {
        id: 'to_hangar',
        name: 'Hangár lodi Aluminum Mallard →',
        aliases: ['hangar', 'hangár', 'mallard', 'lod', 'loď', 'dvere', 'vpravo'],
        rect: { x: 248, y: 48, w: 70, h: 78 },
        walkTo: { x: 278, y: 138 },
        cursor: 'exit',
        walkLabel: 'Jít do Hangáru',
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_mallard_hangar', { x: 42, y: 156 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_mallard_hangar', { x: 42, y: 156 });
        },
      },
      {
        id: 'to_tunnel_back',
        name: '← Zpět do Větracího tunelu',
        aliases: ['zpet', 'zpět', 'vlevo', 'tunel'],
        rect: { x: 0, y: 78, w: 26, h: 96 },
        walkTo: { x: 24, y: 150 },
        cursor: 'exit',
        walkLabel: 'Zpět do tunelu',
        onWalk: (api) => api.goToRoom('sq3_freighter_tunnel', { x: 272, y: 150 }),
      },
    ],
    hint: (s) =>
      !s.flags.sq3ReactorTaken
        ? 'Vytáhni z patice vpravo Přenosný jaderný reaktor!'
        : 'Máš reaktor! Projdi dveřmi vpravo do Hangáru, kde stojí legendární loď Aluminum Mallard.',
  },

  // 7. ALUMINUM MALLARD HANGAR BAY
  {
    id: 'sq3_mallard_hangar',
    game: 'sq3',
    act: 1,
    title: 'Hangár – Loď Aluminum Mallard',
    subtitle: 'Tvoje jediná šance na útěk ze smetiště',
    music: 'freighter',
    walkBounds: { minX: 24, maxX: 296, minY: 124, maxY: 174, scaleMin: 0.84, scaleMax: 1.08 },
    defaultSpawn: { x: 42, y: 152 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_mallard_hangar')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 134, [
          [0, '#0a0e18'],
          [0.5, '#182234'],
          [1, '#262e40'],
        ]);
        orect(ctx, 64, 16, 192, 92, '#343e50');
        drawMetalFloor(ctx, 130, '#30384a', '#151a24');
        vgaLightShaft(ctx, 160, 0, 160, 146, 56, 140, 'rgba(130, 190, 255, 0.1)');
      }

      if (state.flags.sq3HangarDoorsBlasted) {
        orect(ctx, 102, 34, 116, 62, '#050812');
        vgaStars(ctx, 303, 36, 94, time);
      }

      // Draw the iconic Aluminum Mallard centered right inside the golden landing ring!
      drawAluminumMallard(ctx, 160, 102, 1.3, true);

      // Engine bay status lights on ship side
      rect(ctx, 180, 104, 6, 4, state.flags.sq3ReactorInstalled ? '#40ff88' : '#ff3838');
      rect(ctx, 189, 104, 6, 4, state.flags.sq3MotivatorInstalled ? '#40ff88' : '#ff3838');
    },
    hotspots: [
      {
        id: 'mallard_engine',
        name: 'Motorový prostor lodi Aluminum Mallard',
        aliases: ['motor', 'motory', 'prostor', 'kryt', 'engine', 'reaktor', 'motivator'],
        rect: { x: 168, y: 88, w: 58, h: 36 },
        walkTo: { x: 194, y: 138 },
        doLabel: 'Zkontrolovat / Opravit motory',
        onLook: (api) => {
          const r = api.state.flags.sq3ReactorInstalled;
          const m = api.state.flags.sq3MotivatorInstalled;
          api.say(
            `Otevřený servisní kryt lodi Aluminum Mallard:\n• Jaderný reaktor: ${r ? '✅ NAINSTALOVÁN' : '❌ CHYBÍ'}\n• Warpový motivátor: ${m ? '✅ NAINSTALOVÁN' : '❌ CHYBÍ'}`
          );
        },
        onDo: (api) => {
          let didSomething = false;
          if (!api.state.flags.sq3ReactorInstalled && api.hasItem('sq3_reactor')) {
            api.state.flags.sq3ReactorInstalled = true;
            api.removeItem('sq3_reactor');
            api.addScore('sq3_install_reactor', 15, 'Nainstaloval jsi jaderný reaktor (+15 bodů)');
            didSomething = true;
          }
          if (!api.state.flags.sq3MotivatorInstalled && api.hasItem('sq3_motivator')) {
            api.state.flags.sq3MotivatorInstalled = true;
            api.removeItem('sq3_motivator');
            api.addScore('sq3_install_motivator', 15, 'Nainstaloval jsi Warpový motivátor (+15 bodů)');
            didSomething = true;
          }
          if (didSomething) {
            api.playSfx('beep');
            if (api.state.flags.sq3ReactorInstalled && api.state.flags.sq3MotivatorInstalled) {
              api.say('BZZZT! Motory Aluminum Mallardu se rozběhly na plný výkon! Oba hlavní díly jsou na místě — nastup do kokpitu a odleť odtud!');
            } else {
              api.say('Díl zapadl na místo jako ulitý! Ještě ti ale chybí druhý komponent (potřebuješ jak Reaktor ze strojovny, tak Warpový motivátor z jeřábu).');
            }
          } else if (api.state.flags.sq3ReactorInstalled && api.state.flags.sq3MotivatorInstalled) {
            api.say('Motory jen předením vrní! Nastup po rampě do kokpitu Aluminum Mallardu!');
          } else {
            api.say('V motoru chybí Jaderný reaktor (najdeš ve Strojovně) a Warpový motivátor (vytáhneš magnetickým jeřábem).');
          }
        },
        onUseItem: (api, item) => {
          if (item === 'sq3_reactor' && !api.state.flags.sq3ReactorInstalled) {
            api.state.flags.sq3ReactorInstalled = true;
            api.removeItem('sq3_reactor');
            api.playSfx('beep');
            api.addScore('sq3_install_reactor', 15, 'Nainstaloval jsi jaderný reaktor (+15 bodů)');
            api.say('Zasunul jsi jaderný reaktor do motoru! Palubní kontrolky Aluminum Mallardu se rozsvítily!');
            return true;
          }
          if (item === 'sq3_motivator' && !api.state.flags.sq3MotivatorInstalled) {
            api.state.flags.sq3MotivatorInstalled = true;
            api.removeItem('sq3_motivator');
            api.playSfx('beep');
            api.addScore('sq3_install_motivator', 15, 'Nainstaloval jsi Warpový motivátor (+15 bodů)');
            api.say('Warpový motivátor zacvakl na své místo! Loď je připravena ke startu!');
            return true;
          }
          return false;
        },
      },
      {
        id: 'mallard_ramp',
        name: 'Vstupní rampa do kokpitu Aluminum Mallard',
        aliases: ['rampa', 'vstup', 'kokpit', 'mallard', 'lod', 'loď', 'nastoupit'],
        rect: { x: 112, y: 86, w: 56, h: 48 },
        walkTo: { x: 148, y: 138 },
        cursor: 'exit',
        walkLabel: 'Nastoupit do Aluminum Mallardu',
        onLook: (api) =>
          api.say('„Aluminum Mallard“ — rezavá, záplatovaná, ale legendární vesmírná krasavice! Vypadá, že ještě zvládne pár světelných let.'),
        onWalk: (api) => {
          if (!api.state.flags.sq3ReactorInstalled || !api.state.flags.sq3MotivatorInstalled) {
            api.say('Nejdřív musíš do motorového prostoru na boku lodi nainstalovat Jaderný reaktor i Warpový motivátor!');
            return;
          }
          api.playSfx('door');
          api.goToRoom('sq3_mallard_cockpit', { x: 160, y: 156 });
        },
        onDo: (api) => {
          if (!api.state.flags.sq3ReactorInstalled || !api.state.flags.sq3MotivatorInstalled) {
            api.say('Bez Reaktoru a Warpového motivátoru nikam nepoletíš! Klikni na motorový prostor vpravo na trupu lodi.');
            return;
          }
          api.playSfx('door');
          api.goToRoom('sq3_mallard_cockpit', { x: 160, y: 156 });
        },
      },
      {
        id: 'to_reactor_back',
        name: '← Zpět do Strojovny',
        aliases: ['zpet', 'zpět', 'vlevo', 'strojovna'],
        rect: { x: 0, y: 78, w: 26, h: 96 },
        walkTo: { x: 24, y: 150 },
        cursor: 'exit',
        walkLabel: 'Zpět do Strojovny',
        onWalk: (api) => api.goToRoom('sq3_freighter_reactor', { x: 274, y: 150 }),
      },
    ],
    hint: (s) => {
      if (!s.flags.sq3ReactorInstalled) return 'Vlož Přenosný jaderný reaktor ze Strojovny do motoru lodi Aluminum Mallard.';
      if (!s.flags.sq3MotivatorInstalled) return 'Vlož Warpový motivátor (vytažený magnetickým jeřábem) do motoru lodi Aluminum Mallard.';
      return 'Loď je opravená! Nastup po rampě do kokpitu Aluminum Mallardu a uteč ze smetiště!';
    },
  },

  // 8. ALUMINUM MALLARD COCKPIT (GALACTIC NAVIGATION HUB!)
  {
    id: 'sq3_mallard_cockpit',
    game: 'sq3',
    act: 1,
    title: 'Kokpit – Aluminum Mallard',
    subtitle: 'Navigační počítač, zbraně a hvězdná mapa',
    music: 'arcada',
    walkBounds: { minX: 120, maxX: 200, minY: 145, maxY: 170, scaleMin: 0.9, scaleMax: 1.0 },
    defaultSpawn: { x: 160, y: 158 },
    hideRoger: true,
    onEnter: (api) => {
      if (!api.state.flags.sq3EscapedFreighter) {
        api.say(
          'Usadil ses do pilotního křesla Aluminum Mallardu! Palubní počítač hlásí: „VŠECHNY SYSTÉMY ONLINE. VAROVÁNÍ: Vrata hangáru jsou zablokovaná! Doporučuji použít palubní laser.“',
          'Palubní počítač',
          'computer'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_mallard_cockpit')) {
        // Space canopy view
        vgaGradRect(ctx, 0, 0, VIEW_W, 118, [
          [0, '#040610'],
          [0.6, '#0c1228'],
          [1, '#1a1230'],
        ]);
        if (!state.flags.sq3EscapedFreighter) {
          // Blocked freighter blast doors right outside canopy!
          orect(ctx, 32, 10, 256, 98, '#384050');
          line(ctx, 160, 10, 160, 108, '#10141c', 4);
          rect(ctx, 112, 46, 96, 18, '#a82828');
        } else {
          vgaStars(ctx, 777, 90, 114, time);
          vgaRadialGlow(ctx, 90, 48, 8, 56, 'rgba(130, 60, 255, 0.35)');
          vgaRadialGlow(ctx, 232, 42, 6, 48, 'rgba(40, 200, 255, 0.28)');
          // Current destination planet silhouette
          const planet = state.hazard.sq3CurrentPlanet;
          if (planet === 'monolith') {
            circle(ctx, 160, 54, 18, '#ff48b0');
            rect(ctx, 140, 52, 40, 5, '#55ffff');
          } else if (planet === 'phleebhut') {
            circle(ctx, 160, 54, 22, '#d88838');
            ellipse(ctx, 160, 54, 34, 6, 'rgba(255,220,90,0.45)');
          } else if (planet === 'ortega') {
            circle(ctx, 160, 54, 22, '#c83418');
            vgaRadialGlow(ctx, 160, 54, 6, 30, 'rgba(255, 110, 20, 0.5)');
          } else if (planet === 'pestulon') {
            circle(ctx, 160, 54, 20, '#386070');
          }
        }

        // Cockpit struts & retro VGA dashboard
        poly(ctx, [[0, 0], [32, 10], [32, 112], [0, 124]], '#1c2434');
        poly(ctx, [[320, 0], [288, 10], [288, 112], [320, 124]], '#1c2434');
        orect(ctx, 0, 110, VIEW_W, 74, '#242e40');
        rect(ctx, 10, 116, VIEW_W - 20, 62, '#141c28');

        // Navigation CRT screen (left)
        orect(ctx, 18, 122, 116, 48, '#0c2434');
        // Weapons & Shield screen (right)
        orect(ctx, 186, 122, 116, 48, '#281420');
        // Center flight yoke
        orect(ctx, 146, 130, 28, 36, '#3c485c');
        circle(ctx, 160, 144, 9, '#55ffff');
      }

      // Before escaping freighter, show armored blast door blocking the front canopy!
      if (!state.flags.sq3EscapedFreighter) {
        poly(ctx, [[56, 20], [264, 20], [290, 102], [30, 102]], 'rgba(28, 34, 46, 0.92)');
        line(ctx, 160, 20, 160, 102, '#10141c', 4);
        orect(ctx, 100, 48, 120, 22, '#781820');
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffd848';
        ctx.font = 'bold 7px monospace';
        ctx.fillText('VRATA ZABLOKOVÁNA!', 160, 59);
        ctx.restore();
      }

      // Perspective-matched CRT display readouts centered precisely inside both angled black screens!
      // Left CRT glass: x=26..74 (center 50), y=117..156 (center 136), slight slant to match bezel
      ctx.save();
      ctx.translate(50, 136);
      ctx.transform(1, -0.055, 0.11, 1, 0, 0);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(70, 235, 255, 0.55)';
      ctx.shadowBlur = 4;
      ctx.fillStyle = '#58f0ff';
      ctx.font = 'bold 6px monospace';
      ctx.fillText('HVĚZDNÁ', 0, -10);
      ctx.fillText('MAPA', 0, -1);
      ctx.fillStyle = '#a8e8ff';
      ctx.font = '5.5px monospace';
      ctx.fillText(state.flags.sq3EscapedFreighter ? '▸ VYBRAT CÍL' : '▸ ZABLOKOV.', 0, 11);
      ctx.restore();

      // Right CRT glass: x=255..302 (center 278), y=117..156 (center 136), mirrored slant to match bezel
      const planetLabels: Record<string, string> = {
        space: 'VESMÍR',
        monolith: 'MONOLITH',
        phleebhut: 'PHLEEBHUT',
        ortega: 'ORTEGA',
        pestulon: 'PESTULON',
      };
      const planetName = planetLabels[state.hazard.sq3CurrentPlanet] ?? 'VESMÍR';
      ctx.save();
      ctx.translate(278, 136);
      ctx.transform(1, 0.055, -0.11, 1, 0, 0);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = state.flags.sq3EscapedFreighter ? 'rgba(80, 255, 135, 0.55)' : 'rgba(255, 90, 90, 0.6)';
      ctx.shadowBlur = 4;
      ctx.fillStyle = state.flags.sq3EscapedFreighter ? '#58ff90' : '#ff6868';
      ctx.font = 'bold 6px monospace';
      ctx.fillText(state.flags.sq3EscapedFreighter ? 'PŘISTÁT' : 'PALUBNÍ', 0, -10);
      ctx.fillText(state.flags.sq3EscapedFreighter ? 'VYSTOUPIT' : 'LASER!', 0, -1);
      ctx.fillStyle = '#ffe0a8';
      ctx.font = '5.5px monospace';
      ctx.fillText(state.flags.sq3EscapedFreighter ? planetName : '▸ STŘÍLEJ', 0, 11);
      ctx.restore();
    },
    hotspots: [
      {
        id: 'cockpit_weapons_or_land',
        name: 'Palubní laser / Přistání na planetě',
        aliases: ['laser', 'zbrane', 'zbraně', 'vystrelit', 'vystřelit', 'pristat', 'přistát', 'vystoupit', 'dvere'],
        rect: { x: 248, y: 112, w: 62, h: 54 },
        doLabel: (s) => (s.flags.sq3EscapedFreighter ? 'Přistát / Vystoupit z lodi' : 'Vystřelit laserem na vrata!'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq3EscapedFreighter
              ? 'Přistávací konzole. Jakmile vybereš cíl na Hvězdné mapě vlevo, kliknutím sem přistaneš!'
              : 'Přední laserová děla Aluminum Mallardu — ideální k otevření zablokovaných vrat hangáru!'
          ),
        onDo: (api) => {
          if (!api.state.flags.sq3EscapedFreighter) {
            api.state.flags.sq3HangarDoorsBlasted = true;
            api.state.flags.sq3EscapedFreighter = true;
            api.state.hazard.sq3CurrentPlanet = 'space';
            api.playSfx('explosion');
            api.addScore('sq3_escape_freighter', 25, 'Unikl jsi ze Smetištní lodi! (+25 bodů)');
            api.say(
              'PRÁÁÁSK!! Laser rozmetal vrata hangáru na kusy a Aluminum Mallard vyletěl do volného vesmíru!\n\nGRATULUJEME — AKT I DOKONČEN! Teď otevři vlevo HVĚZDNOU MAPU a vyber si první zastávku (Monolith Burger nebo planeta Phleebhut)!',
              'Palubní počítač',
              'computer'
            );
            return;
          }

          const p = api.state.hazard.sq3CurrentPlanet;
          if (p === 'monolith') {
            api.playSfx('door');
            api.goToRoom('sq3_monolith_exterior', { x: 64, y: 156 });
          } else if (p === 'phleebhut') {
            api.playSfx('door');
            api.goToRoom('sq3_phleebhut_landing', { x: 84, y: 156 });
          } else if (p === 'ortega') {
            api.playSfx('door');
            api.goToRoom('sq3_ortega_landing', { x: 84, y: 156 });
          } else if (p === 'pestulon') {
            api.playSfx('door');
            api.goToRoom('sq3_pestulon_landing', { x: 64, y: 158 });
          } else {
            api.say('Jsi ve volném vesmíru! Nejdřív klikni vlevo na HVĚZDNOU MAPU a zadej kurz.');
          }
        },
      },
      {
        id: 'cockpit_nav',
        name: 'Hvězdná mapa & Navigační počítač',
        aliases: ['mapa', 'navigace', 'pocitac', 'počítač', 'kurz', 'letet', 'letět', 'planety'],
        rect: { x: 18, y: 108, w: 68, h: 58 },
        doLabel: 'Otevřít Hvězdnou mapu',
        onLook: (api) => api.say('Galaktická hvězdná mapa Aluminum Mallardu. Můžeš nastavit kurz na známé lokace v sektoru.'),
        onDo: (api) => {
          if (!api.state.flags.sq3EscapedFreighter) {
            api.say('Nejdřív musíš uniknout ze smetištní lodi! Klikni vpravo na PALUBNÍ LASER a prostřel vrata hangáru!');
            return;
          }
          const choices = [
            {
              label: '🍔 Monolith Burger (orbitální fastfood)',
              action: (ctx: typeof api) => {
                ctx.state.hazard.sq3CurrentPlanet = 'monolith';
                ctx.playSfx('jetpack');
                ctx.goToRoom('sq3_monolith_exterior', { x: 64, y: 156 });
              },
            },
            {
              label: '⚡ Planeta Phleebhut (World o\' Wonders)',
              action: (ctx: typeof api) => {
                ctx.state.hazard.sq3CurrentPlanet = 'phleebhut';
                ctx.playSfx('jetpack');
                ctx.goToRoom('sq3_phleebhut_landing', { x: 84, y: 156 });
              },
            },
            {
              label: '🌋 Sopečná planeta Ortega (skrytá základna)',
              action: (ctx: typeof api) => {
                ctx.state.hazard.sq3CurrentPlanet = 'ortega';
                ctx.playSfx('jetpack');
                ctx.goToRoom('sq3_ortega_landing', { x: 84, y: 156 });
              },
            },
          ];

          if (api.state.flags.sq3GeneratorDestroyed) {
            choices.push({
              label: '🌑 Měsíc Pestulon (Sídlo ScumSoftu — AKT III!)',
              action: (ctx: typeof api) => {
                ctx.state.hazard.sq3CurrentPlanet = 'pestulon';
                ctx.playSfx('jetpack');
                ctx.goToRoom('sq3_pestulon_landing', { x: 64, y: 158 });
              },
            });
          } else if (api.state.flags.sq3MessageDecoded) {
            choices.push({
              label: '🔒 Měsíc Pestulon (ZAMASKOVÁN silovým polem z Ortegy!)',
              action: (ctx: typeof api) => {
                ctx.say(
                  'Navigační počítač hlásí: „Měsíc Pestulon je krytý silovým polem vysílaným ze sopečné planety ORTEGA! Nejdřív leť na Ortegu a znič generátor štítu!“',
                  'Palubní počítač',
                  'computer'
                );
              },
            });
          }

          api.ask({
            speaker: 'Navigační počítač Aluminum Mallardu',
            portrait: 'computer',
            text: 'Vyber cílovou destinaci pro hyperprostorový skok:',
            choices,
          });
        },
      },
      {
        id: 'cockpit_scan',
        name: 'Skener & Stav lodi',
        aliases: ['skener', 'stav', 'scanner', 'yoke', 'rizeni', 'řízení'],
        rect: { x: 116, y: 114, w: 88, h: 64 },
        doLabel: 'Zkontrolovat stav mise',
        onDo: (api) => {
          const f = api.state.flags;
          api.say(
            `STAV MISE SPACE QUEST III:\n• Útěk ze smetiště: ${f.sq3EscapedFreighter ? '✅' : '⏳'}\n• Tajná zpráva z Astro Chicken: ${f.sq3MessageDecoded ? '✅ Rozluštěna (Pestulon!)' : '⏳ Navštiv Monolith Burger'}\n• Terminátor & Neviditelný pás: ${f.sq3BeltTaken ? '✅ Získán' : '⏳ Navštiv Phleebhut'}\n• Generátor na Orteze: ${f.sq3GeneratorDestroyed ? '✅ Zničen' : '⏳ Navštiv Ortegu s ThermoWeave'}`,
            'Palubní počítač',
            'computer'
          );
        },
      },
    ],
    hint: (s) => {
      if (!s.flags.sq3EscapedFreighter) return 'Klikni na PALUBNÍ LASER vpravo a prostřel zablokovaná vrata hangáru!';
      if (!s.flags.sq3GemSold) return 'Otevři HVĚZDNOU MAPU vlevo a leť na Phleebhut prodat drahokam Orrium za Buckazoidy (nebo navštiv Monolith Burger)!';
      if (!s.flags.sq3MessageDecoded) return 'Leť do Monolith Burgeru, kup si Monolith Fun Meal (obsahuje dekodérový prsten) a vyhraj automat Astro Chicken!';
      if (!s.flags.sq3GeneratorDestroyed) return 'S termálním prádlem ThermoWeave leť na sopečnou planetu Ortega a znič generátor silového pole!';
      return 'Štít Pestulonu je dole! Otevři Hvězdnou mapu a leť na Měsíc Pestulon zachránit Dva chlapíky z Andromedy!';
    },
  },
];
