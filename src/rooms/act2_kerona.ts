import { RoomDef } from '../types';
import {
  VIEW_H,
  VIEW_W,
  circle,
  ditherRect,
  drawAlienBand,
  drawAlienBartender,
  drawElderHologram,
  drawOrat,
  drawShadyTrader,
  drawSkimmer,
  drawSpiderDroid,
  drawTinySalesman,
  ellipse,
  line,
  orect,
  poly,
  rect,
  strokeRect,
} from '../engine/pixel';
import { drawSceneImage } from '../engine/scenes';

function drawDetailedKeronaSky(ctx: CanvasRenderingContext2D, time: number): void {
  ditherRect(ctx, 0, 0, VIEW_W, 14, '#0000AA', '#AA00AA');
  ditherRect(ctx, 0, 14, VIEW_W, 16, '#AA00AA', '#AA0000');
  ditherRect(ctx, 0, 30, VIEW_W, 16, '#AA0000', '#FF5555');
  ditherRect(ctx, 0, 46, VIEW_W, 16, '#AA5500', '#FF5555');
  ditherRect(ctx, 0, 62, VIEW_W, 18, '#AA5500', '#FFFF55');
  circle(ctx, 212, 28, 15, 'rgba(255,255,85,0.35)');
  circle(ctx, 212, 28, 10, '#FFFF55');
  circle(ctx, 212, 28, 6, '#FFFFFF');
  circle(ctx, 248, 44, 10, 'rgba(255,255,85,0.35)');
  circle(ctx, 248, 44, 6, '#FFFF55');
  circle(ctx, 248, 44, 3, '#FFFFFF');
  poly(ctx, [[0, 82], [0, 56], [26, 52], [44, 72], [72, 68], [94, 82]], '#000000');
  poly(ctx, [[0, 81], [0, 58], [25, 54], [43, 73], [71, 69], [91, 81]], '#AA5500');
  poly(ctx, [[110, 82], [132, 60], [168, 58], [186, 74], [204, 82]], '#000000');
  poly(ctx, [[112, 81], [133, 62], [167, 60], [184, 75], [200, 81]], '#882818');
  ditherRect(ctx, 0, 80, VIEW_W, VIEW_H - 80, '#AA5500', '#D87830');
  for (let y = 96; y < VIEW_H; y += 22) {
    line(ctx, 0, y, VIEW_W, y + 6, '#6E2A14', 1);
  }
  const dust = Math.floor(time * 28) % VIEW_W;
  rect(ctx, dust, 94, 5, 1, '#FFFF55');
}

function tickDesertThirst(api: import('../types').GameAPI, dt: number): void {
  if (api.state.flags.drankWater) return;
  const prev = api.state.desertThirst;
  api.state.desertThirst = Math.min(100, api.state.desertThirst + dt * 2.2);
  if (prev < 45 && api.state.desertThirst >= 45) {
    api.showToast('🥵 Dvě slunce Kerony tě vysušují! Brzy se napij z Polní čutory.');
  }
  if (prev < 75 && api.state.desertThirst >= 75) {
    api.showToast('🚨 Kritická žízeň! Roger sotva plete nohama — okamžitě se napij z čutory!');
  }
  if (api.state.desertThirst >= 100) {
    api.state.desertThirst = 0;
    api.die(
      'ZEMŘEL JSI ŽÍZNÍ V POUŠTI!',
      'Dvě nemilosrdná slunce Kerony z tebe vysála poslední kapku vláhy. Měl jsi v batohu pitnou vodu, ale zapomněl ses napít!',
      'Tip: Použij Polní čutoru na Rogera (nebo klikni na „💧 Napít se“ v batohu)!'
    );
  }
}

export const ACT2_ROOMS: RoomDef[] = [
  // 9. KERONA CRASH SITE
  {
    id: 'kerona_crash',
    act: 2,
    title: 'Kerona – Místo havárie',
    subtitle: 'Vyprahlá poušť dvou sluncí',
    music: 'kerona',
    walkBounds: { minX: 16, maxX: 306, minY: 132, maxY: 174, scaleMin: 0.82, scaleMax: 1.08 },
    defaultSpawn: { x: 166, y: 160 },
    onEnter: (api, from) => {
      if (from === 'arcada_hangar') {
        api.say(
          'Únikový modul zaryl přídí do rozpáleného oranžového písku. Zázrakem jsi přežil! Nad obzorem žhnou dvě slunce pouštní planety Kerona. Než vyrazíš na východ přes duny, pořádně prohlédni vrak modulu.',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'kerona_crash')) {
        drawDetailedKeronaSky(ctx, time);
      }
      for (let i = 0; i < 3; i++) {
        const sy = 62 - ((time * 12 + i * 14) % 34);
        const sx = 122 + Math.sin(time * 2 + i) * 5;
        circle(ctx, sx, sy, 3 + (i % 2), 'rgba(60,50,55,0.45)');
      }
      if (!state.flags.podSearched) {
        orect(ctx, 64, 126, 15, 10, '#AA0000');
        rect(ctx, 70, 128, 3, 6, '#FFFFFF');
        rect(ctx, 68, 129, 7, 2, '#FFFFFF');
      }
      if (!state.flags.glassTaken) {
        const glint = Math.sin(time * 8) > 0 ? '#FFFFFF' : '#55FFFF';
        poly(ctx, [[122, 104], [131, 99], [129, 110]], '#000000');
        poly(ctx, [[123, 104], [130, 101], [128, 109]], glint);
      }
      poly(ctx, [[304, 142], [315, 148], [304, 154]], '#000000');
      poly(ctx, [[305, 144], [313, 148], [305, 152]], '#FFFF55');
    },
    hotspots: [
      {
        id: 'survival_kit',
        name: 'Vrak modulu a sada přežití',
        aliases: ['vrak', 'modul', 'sada', 'sadu', 'preziti', 'přežití', 'kit', 'pod'],
        rect: { x: 52, y: 84, w: 66, h: 58 },
        walkTo: { x: 94, y: 152 },
        doLabel: (s) => (s.flags.podSearched ? 'Prohledat vrak' : 'Vzít Sadu přežití'),
        onLook: (api) =>
          api.say(
            api.state.flags.podSearched
              ? 'Z kdysi elegantního únikového modulu zbyla jen hromada kouřícího šrotu. Sadu přežití už jsi vybral.'
              : 'Vedle pootevřeného boku havarovaného modulu leží červená Sada přežití! Mohla by se hodit.'
          ),
        onDo: (api) => {
          if (api.state.flags.podSearched) {
            api.say('Uvnitř už nic užitečného není — jen spálené pojistky a ohořelý návod k použití.');
            return;
          }
          api.state.flags.podSearched = true;
          api.giveItem('survival_kit');
          api.giveItem('canteen');
          api.giveItem('water_capsule');
          api.giveItem('knife');
          api.addScore('take_survival_kit', 5, 'Získal jsi Sadu přežití (+5 bodů)');
          api.say(
            'Vybalil jsi Sadu přežití! Našel jsi v ní:\n• Polní čutoru s pitnou vodou (proti žízni v poušti!)\n• Kapsli dehydratované vody („Stačí kapka slin a vybuchne v 500 litrů vody!“)\n• Xenónský armádní nůž!'
          );
        },
      },
      {
        id: 'broken_glass',
        name: 'Střep čelního skla',
        aliases: ['sklo', 'strep', 'střep', 'okno', 'glass'],
        rect: { x: 112, y: 92, w: 34, h: 32 },
        walkTo: { x: 136, y: 150 },
        doLabel: 'Vylomit střep skla',
        visible: (s) => !s.flags.glassTaken,
        onLook: (api) => api.say('Z prasklého průzoru modulu trčí velký, dokonale zrcadlový střep skla. Krásně odráží světlo.'),
        onDo: (api) => {
          api.state.flags.glassTaken = true;
          api.giveItem('glass');
          api.addScore('take_glass', 5, 'Vzal jsi Střep skla (+5 bodů)');
          api.say('Opatrně jsi vylomil reflexní střep skla z čelního okna.');
        },
      },
      {
        id: 'west_desert_death',
        name: 'Nekonečná západní poušť',
        aliases: ['zapad', 'západ', 'poust', 'poušť', 'west'],
        rect: { x: 0, y: 122, w: 22, h: 60 },
        walkTo: { x: 18, y: 154 },
        walkLabel: 'Jít na západ do pouště',
        onLook: (api) => api.say('Tímhle směrem jsou jen stovky kilometrů smrtící pouště bez jediné známky života.'),
        onWalk: (api) => {
          api.die(
            'ZTRACEN V POUŠTI KERONY!',
            'Vydal ses do nekonečných dun na západ. Po třech hodinách tě dvě slunce vysušila na křupavou xenónskou rozinku.',
            'Tip: Stopy a kaňon vedou na VÝCHOD (doprava).'
          );
        },
      },
      {
        id: 'east_dunes',
        name: 'Stezka na východ do dun',
        aliases: ['vychod', 'východ', 'duny', 'doprava', 'east'],
        rect: { x: 282, y: 120, w: 38, h: 62 },
        walkTo: { x: 300, y: 152 },
        cursor: 'exit',
        walkLabel: 'Vyrazit na východ do dun',
        onLook: (api) => api.say('Písečná stezka vede na východ přes rozpálené duny ke skalnímu kaňonu.'),
        onWalk: (api) => api.goToRoom('kerona_dunes', { x: 30, y: 136 }),
        onDo: (api) => api.goToRoom('kerona_dunes', { x: 30, y: 136 }),
      },
    ],
    hint: (s) => {
      if (!s.flags.podSearched) return 'Klikni na vrak modulu a vezmi červenou Sadu přežití.';
      if (!s.flags.glassTaken) return 'Vylom lesklý Střep skla z prasklého průzoru modulu!';
      return 'Vyraz doprava (na východ) přes žhavé duny Kerony.';
    },
  },

  // 10. NEW! KERONA DUNES (GRELL SAND MONSTER & THIRST HAZARD!)
  {
    id: 'kerona_dunes',
    act: 2,
    title: 'Kerona – Žhavé duny',
    subtitle: 'Pozor na písečnou příšeru Grell a žízeň!',
    music: 'kerona',
    walkBounds: { minX: 16, maxX: 304, minY: 118, maxY: 174, scaleMin: 0.78, scaleMax: 1.08 },
    defaultSpawn: { x: 30, y: 136 },
    onUpdate: (api, dt) => {
      tickDesertThirst(api, dt);
      // Grell Sand Trap in lower-center sand pit! (Safe ridge is at y < 144!)
      const rx = api.state.roger.x;
      const ry = api.state.roger.y;
      if (rx > 122 && rx < 204 && ry > 146) {
        api.playSfx('death');
        api.die(
          'SEŽRÁN PÍSEČNOU PŘÍŠEROU GRELL!',
          'Šlápl jsi přímo doprostřed chvějící se písečné prohlubně! Z písku vyskočila obří chapadlatá příšera GRELL a spolkla tě i s botami!',
          'Tip: Chvějící se písečnou prohlubeň uprostřed obejdi po horním kamenitém hřebenu (blíž ke skalám)!'
        );
      }
    },
    renderBg: (ctx, _state, time) => {
      drawDetailedKeronaSky(ctx, time);
      // Safe upper rocky ridge trail
      poly(ctx, [[0, 128], [80, 118], [176, 114], [260, 120], [320, 126], [320, 138], [240, 136], [150, 132], [60, 136], [0, 140]], '#883a22');
      // Bubbling Grell Sand Monster Pit in lower center!
      const rumble = Math.sin(time * 12) * 2;
      ellipse(ctx, 162, 160, 42, 13, '#582214');
      ellipse(ctx, 162, 160, 34 + rumble, 9, '#7a3018');
      // Tentacle tips & sand puffs twitching menacingly!
      const puff = Math.sin(time * 9) > 0;
      if (puff) {
        orect(ctx, 152, 152, 4, 7, '#689844');
        orect(ctx, 170, 154, 4, 6, '#689844');
      }
      // Warning bones around pit
      line(ctx, 114, 164, 124, 160, '#f0e6cc', 2);
      line(ctx, 206, 162, 218, 166, '#f0e6cc', 2);
      // East exit arrow
      poly(ctx, [[304, 132], [315, 138], [304, 144]], '#000000');
      poly(ctx, [[305, 134], [313, 138], [305, 142]], '#FFFF55');
    },
    hotspots: [
      {
        id: 'grell_pit',
        name: 'Chvějící se písečná prohlubeň',
        aliases: ['grell', 'prohluben', 'prohlubeň', 'pisek', 'písek', 'dira', 'díra', 'past'],
        rect: { x: 120, y: 146, w: 86, h: 28 },
        walkTo: { x: 112, y: 136 },
        onLook: (api) =>
          api.say(
            'Písek uprostřed prohlubně se zlověstně chvěje a občas z něj vykoukne slizké chapadlo písečné příšery GRELL! Kolem leží ohlodané kosti. Tuhle past je lepší obejít vrchem po skalnatém hřebenu!'
          ),
      },
      {
        id: 'west_to_crash',
        name: 'Zpět k místu havárie',
        aliases: ['zpet', 'zpět', 'havarie', 'zapad', 'west'],
        rect: { x: 0, y: 118, w: 22, h: 64 },
        walkTo: { x: 18, y: 136 },
        cursor: 'exit',
        walkLabel: 'Vrátit se k vraku modulu',
        onWalk: (api) => api.goToRoom('kerona_crash', { x: 290, y: 152 }),
        onDo: (api) => api.goToRoom('kerona_crash', { x: 290, y: 152 }),
      },
      {
        id: 'east_to_canyon',
        name: 'Stezka na východ do Údolí kostry',
        aliases: ['vychod', 'východ', 'kanon', 'kaňon', 'udoli', 'doprava', 'east'],
        rect: { x: 282, y: 118, w: 38, h: 64 },
        walkTo: { x: 300, y: 136 },
        cursor: 'exit',
        walkLabel: 'Jít do Údolí kostry',
        onWalk: (api) => api.goToRoom('kerona_desert', { x: 32, y: 152 }),
        onDo: (api) => api.goToRoom('kerona_desert', { x: 32, y: 152 }),
      },
    ],
    hint: (s) =>
      !s.flags.drankWater && s.desertThirst > 35
        ? 'Napij se z Polní čutory v batohu (klikni na ni vpravo → „💧 Napít se“), obejdi chvějící se jámu s Grellem vrchem a jdi doprava!'
        : 'Obejdi chvějící se písečnou past s příšerou Grell vrchem po skalním hřebenu a pokračuj na východ doprava!',
  },

  // 11. KERONA DESERT & SKELETON (AUTHENTIC SQ1 BOULDER VS. SPIDER DROID PUZZLE!)
  {
    id: 'kerona_desert',
    act: 2,
    title: 'Kerona – Údolí kostry & Skalní převis',
    subtitle: 'Kaňon před jeskyněmi • Viklavý balvan',
    music: 'kerona',
    walkBounds: { minX: 16, maxX: 304, minY: 122, maxY: 174, scaleMin: 0.8, scaleMax: 1.08 },
    defaultSpawn: { x: 32, y: 152 },
    onEnter: (api) => {
      if (!api.state.flags.spiderDead) {
        api.state.hazard.spiderX = 276;
        api.state.hazard.spiderY = 144;
      }
    },
    onUpdate: (api, dt, elapsed) => {
      tickDesertThirst(api, dt);
      if (api.state.flags.spiderDead) return;
      if (elapsed > 1.6) {
        const dx = api.state.roger.x - api.state.hazard.spiderX;
        const dy = api.state.roger.y - api.state.hazard.spiderY;
        const dist = Math.hypot(dx, dy);
        if (dist > 1) {
          const speed = 15;
          api.state.hazard.spiderX += (dx / dist) * speed * dt;
          api.state.hazard.spiderY += (dy / dist) * speed * dt;
        }
        if (dist < 16) {
          api.playSfx('explosion');
          api.die(
            'ZNIČEN PAVOUČÍM DROIDEM!',
            'Sárienský lovecký pavoučí droid tě dostihl a provedl na tobě rychlou autodestrukční objímku.',
            'Tip: Všimni si viklavého balvanu nahoře na útesu vpravo — zkus ho shodit na pavoučího droida!'
          );
        }
      }
    },
    renderBg: (ctx, state, time) => {
      drawDetailedKeronaSky(ctx, time);

      // Cliff wall & cave entrance on right
      poly(ctx, [[222, 156], [236, 62], [268, 48], [320, 46], [320, 162]], '#000000');
      poly(ctx, [[224, 155], [238, 64], [269, 50], [320, 48], [320, 160]], '#7C2C1A');
      poly(ctx, [[242, 155], [254, 72], [320, 66], [320, 156]], '#581E12');
      ellipse(ctx, 286, 128, 25, 29, '#000000');
      ellipse(ctx, 286, 134, 18, 20, '#0E0812');

      // AUTHENTIC SQ1 LOOSE BOULDER perched on cliff overhang!
      if (!state.flags.boulderDropped) {
        ellipse(ctx, 234, 70, 17, 13, '#000000');
        ellipse(ctx, 234, 70, 15, 11, '#8c4226');
        ellipse(ctx, 231, 67, 10, 6, '#b45c34');
      } else {
        // Fallen boulder crushing the Spider Droid on the canyon floor!
        ellipse(ctx, 214, 150, 18, 12, '#000000');
        ellipse(ctx, 214, 150, 16, 10, '#8c4226');
        ellipse(ctx, 211, 147, 10, 6, '#b45c34');
        // Squashed droid legs & glinting magnet peeking out!
        line(ctx, 194, 154, 200, 152, '#AAAAAA', 2);
        line(ctx, 228, 154, 236, 156, '#AAAAAA', 2);
        if (!state.flags.magnetTaken) {
          orect(ctx, 232, 150, 10, 7, '#FF5555');
          rect(ctx, 232, 150, 3, 3, '#FFFFFF');
          rect(ctx, 239, 150, 3, 3, '#FFFFFF');
        }
      }

      // Giant alien ribcage skeleton!
      ellipse(ctx, 126, 138, 52, 10, 'rgba(0,0,0,0.32)');
      for (let i = 0; i < 5; i++) {
        const rx = 80 + i * 15;
        line(ctx, rx, 138, rx - 5, 98, '#000000', 5);
        line(ctx, rx - 5, 98, rx + 8, 93, '#000000', 5);
        line(ctx, rx, 137, rx - 5, 99, '#FFFFFF', 3);
        line(ctx, rx - 5, 99, rx + 7, 94, '#E8DEC0', 3);
      }
      ellipse(ctx, 162, 124, 15, 11, '#000000');
      ellipse(ctx, 162, 124, 13, 9, '#F0E6CC');
      circle(ctx, 165, 122, 3, '#000000');
    },
    renderFg: (ctx, state, time) => {
      if (!state.flags.spiderDead) {
        drawSpiderDroid(ctx, state.hazard.spiderX, state.hazard.spiderY, time);
      }
    },
    hotspots: [
      {
        id: 'loose_boulder',
        name: 'Viklavý balvan na převisu',
        aliases: ['balvan', 'kamen', 'kámen', 'skala', 'skála', 'boulder', 'rock'],
        rect: { x: 214, y: 54, w: 40, h: 34 },
        walkTo: { x: 216, y: 128 },
        doLabel: 'Shodit balvan dolů!',
        visible: (s) => !s.flags.boulderDropped,
        onLook: (api) =>
          api.say(
            'Těžký balvan balancuje na samotném okraji skalního převisu přímo nad kaňonem! Stačilo by do něj strčit a rozdrtil by cokoliv pod sebou...'
          ),
        onDo: (api) => {
          api.playSfx('explosion');
          api.state.flags.boulderDropped = true;
          api.state.flags.spiderDead = true;
          api.addScore('crush_spider', 10, 'Rozdrtil jsi Pavoučího droida balvanem! (+10 bodů)');
          api.say(
            'Zatlačil jsi ze všech sil! Obří balvan se utrhnul a s ohlušujícím rachotem spadl přímo na loveckého Pavoučího droida!\n\nPRÁSK! Z hromady rozdrceného šrotu pod balvanem se vykutálel nepoškozený Silný magnet!'
          );
        },
      },
      {
        id: 'crushed_spider_magnet',
        name: 'Trosky Pavoučího droida (Magnet)',
        aliases: ['magnet', 'trosky', 'droid', 'pavouk', 'vrak'],
        rect: { x: 196, y: 140, w: 50, h: 24 },
        walkTo: { x: 226, y: 162 },
        doLabel: (s) => (s.flags.magnetTaken ? 'Prohledat trosky' : 'Sebrat Silný magnet'),
        visible: (s) => s.flags.boulderDropped,
        onLook: (api) =>
          api.say(
            api.state.flags.magnetTaken
              ? 'Placka ze sárienského pavoučího droida. Magnet už máš v batohu.'
              : 'Z rozdrcených útrob pavoučího droida vykukuje silný průmyslový MAGNET!'
          ),
        onDo: (api) => {
          if (api.state.flags.magnetTaken) {
            api.say('Magnet už sis vzal. Teď můžeš v klidu vejít do jeskyně vpravo.');
            return;
          }
          api.state.flags.magnetTaken = true;
          api.giveItem('magnet');
          api.addScore('take_magnet', 5, 'Získal jsi Silný magnet (+5 bodů)');
          api.say('Sebral jsi Silný magnet z trosek pavoučího droida! V nějaké civilizaci se určitě bude hodit.');
        },
      },
      {
        id: 'skeleton',
        name: 'Obří mimozemská kostra',
        aliases: ['kostra', 'kostru', 'kosti', 'lebka', 'skeleton'],
        rect: { x: 74, y: 90, w: 104, h: 50 },
        walkTo: { x: 126, y: 146 },
        onLook: (api) => api.say('Ostatky obřího pouštního tvora. Doufejme, že jeho bráškové dnes nemají hlad.'),
      },
      {
        id: 'cave_entrance',
        name: 'Vchod do podzemních jeskyní',
        aliases: ['jeskyne', 'jeskyně', 'jeskyni', 'vchod', 'dolu', 'cave'],
        rect: { x: 256, y: 96, w: 58, h: 64 },
        walkTo: { x: 278, y: 150 },
        cursor: 'exit',
        walkLabel: 'Vejít do jeskyně',
        onLook: (api) => api.say('Tmavý vchod do hlubokých podzemních jeskyní Kerony.'),
        onWalk: (api) => api.goToRoom('kerona_acid_passage', { x: 34, y: 156 }),
        onDo: (api) => api.goToRoom('kerona_acid_passage', { x: 34, y: 156 }),
      },
      {
        id: 'west_dunes',
        name: 'Zpět do Žhavých dun',
        aliases: ['zpet', 'zpět', 'duny', 'zapad', 'west'],
        rect: { x: 0, y: 118, w: 24, h: 64 },
        walkTo: { x: 18, y: 152 },
        cursor: 'exit',
        walkLabel: 'Vrátit se do dun',
        onWalk: (api) => api.goToRoom('kerona_dunes', { x: 286, y: 136 }),
        onDo: (api) => api.goToRoom('kerona_dunes', { x: 286, y: 136 }),
      },
    ],
    hint: (s) => {
      if (!s.flags.boulderDropped) return 'Klikni na Viklavý balvan na skalním převisu vpravo nahoře a shoď ho na Pavoučího droida!';
      if (!s.flags.magnetTaken) return 'Seber Silný magnet z rozdrceného Pavoučího droida pod balvanem!';
      return 'Vejdi tmavým vchodem vpravo do podzemních jeskyní Kerony!';
    },
  },

  // 12. NEW! KERONA ACID PASSAGE (AUTHENTIC SQ1 TRIPLE ACID-DROP CORRIDOR!)
  {
    id: 'kerona_acid_passage',
    act: 2,
    title: 'Kerona – Kyselinová průrva',
    subtitle: 'Podzemní chodba • Načasuj si přechod pod krápníky!',
    music: 'kerona',
    walkBounds: { minX: 16, maxX: 304, minY: 132, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 34, y: 156 },
    onUpdate: (api, dt) => {
      const h = api.state.hazard;
      h.acidDropY += dt * 40;
      if (h.acidDropY > 158) h.acidDropY = 44;
      h.acidDropY2 += dt * 46;
      if (h.acidDropY2 > 158) h.acidDropY2 = 44;
      h.acidDropY3 += dt * 38;
      if (h.acidDropY3 > 158) h.acidDropY3 = 44;

      const drops = [
        { x: 96, y: h.acidDropY },
        { x: 162, y: h.acidDropY2 },
        { x: 226, y: h.acidDropY3 },
      ];
      for (const d of drops) {
        if (Math.abs(api.state.roger.x - d.x) < 9 && d.y > 128 && d.y < 152) {
          api.playSfx('acid');
          api.die(
            'ROZPUŠTĚN JESKYNNÍ KYSELINOU!',
            'Zelená kapka keronianské kyseliny ti přistála přímo na temeni a během dvou vteřin z Rogera udělala bublající kaluž.',
            'Tip: Zastav se těsně před zelenou loužičkou, počkej až kapka dopadne, a pak rychle přeběhni!'
          );
          return;
        }
      }
    },
    renderBg: (ctx, state) => {
      ditherRect(ctx, 0, 0, VIEW_W, 126, '#261830', '#160e20');
      for (let sx = 0; sx < VIEW_W; sx += 28) {
        const sh = 30 + ((sx * 5) % 22);
        poly(ctx, [[sx, 0], [sx + 12, sh], [sx + 24, 0]], '#000000');
        poly(ctx, [[sx + 2, 0], [sx + 12, sh - 3], [sx + 22, 0]], '#3c2646');
      }
      ditherRect(ctx, 0, 126, VIEW_W, VIEW_H - 126, '#48303a', '#34202a');
      rect(ctx, 0, 126, VIEW_W, 2, '#000000');

      // 3 glowing green acid stalactites & puddles!
      const drops = [
        { x: 96, y: state.hazard.acidDropY },
        { x: 162, y: state.hazard.acidDropY2 },
        { x: 226, y: state.hazard.acidDropY3 },
      ];
      for (const d of drops) {
        poly(ctx, [[d.x - 10, 0], [d.x, 48], [d.x + 10, 0]], '#000000');
        poly(ctx, [[d.x - 7, 0], [d.x, 44], [d.x + 7, 0]], '#00AA00');
        ellipse(ctx, d.x, 158, 12, 3.5, '#000000');
        ellipse(ctx, d.x, 158, 10, 2.5, '#55FF55');
        circle(ctx, d.x, d.y, 4, '#000000');
        circle(ctx, d.x, d.y, 3, '#55FF55');
      }

      // West daylight exit & East Elder Chamber arch
      ellipse(ctx, 10, 144, 14, 26, '#000000');
      ellipse(ctx, 9, 144, 11, 22, '#AA5500');
      ellipse(ctx, 308, 144, 16, 26, '#000000');
      ellipse(ctx, 308, 144, 12, 22, '#14384c');
    },
    hotspots: [
      {
        id: 'back_desert',
        name: 'Východ zpět do Údolí kostry',
        aliases: ['ven', 'poust', 'poušť', 'zpet', 'zpět', 'zapad', 'west'],
        rect: { x: 0, y: 114, w: 26, h: 64 },
        walkTo: { x: 18, y: 154 },
        cursor: 'exit',
        walkLabel: 'Vyjít zpět do pouště',
        onWalk: (api) => api.goToRoom('kerona_desert', { x: 268, y: 152 }),
        onDo: (api) => api.goToRoom('kerona_desert', { x: 268, y: 152 }),
      },
      {
        id: 'east_elder_chamber',
        name: 'Průchod do Sálu Stařešiny',
        aliases: ['staresina', 'stařešina', 'sal', 'sál', 'vychod', 'východ', 'doprava', 'east'],
        rect: { x: 282, y: 114, w: 38, h: 64 },
        walkTo: { x: 298, y: 154 },
        cursor: 'exit',
        walkLabel: 'Projít do Sálu Stařešiny',
        onLook: (api) => api.say('Z jeskyně na východě vyzařuje tajemné modré světlo.'),
        onWalk: (api) => api.goToRoom('kerona_cave', { x: 38, y: 156 }),
        onDo: (api) => api.goToRoom('kerona_cave', { x: 38, y: 156 }),
      },
    ],
    hint: () => 'Opatrně projdi kolem tří zelených kyselinových krápníků doprava do Sálu Stařešiny!',
  },

  // 13. KERONA ELDER CHAMBER (HOLOGRAM, LASER & SKIMMER BAY)
  {
    id: 'kerona_cave',
    act: 2,
    title: 'Kerona – Sál Keronianského Stařešiny',
    subtitle: 'Prastarý hologram & Laserová bariéra',
    music: 'kerona',
    walkBounds: { minX: 16, maxX: 304, minY: 126, maxY: 174, scaleMin: 0.84, scaleMax: 1.08 },
    defaultSpawn: { x: 38, y: 156 },
    renderBg: (ctx, state, time) => {
      ditherRect(ctx, 0, 0, VIEW_W, 122, '#221834', '#140e24');
      for (let sx = 0; sx < VIEW_W; sx += 30) {
        const h = 30 + ((sx * 7) % 20);
        poly(ctx, [[sx, 0], [sx + 12, h], [sx + 26, 0]], '#000000');
        poly(ctx, [[sx + 2, 0], [sx + 12, h - 3], [sx + 23, 0]], '#36264a');
      }
      poly(ctx, [[92, 118], [100, 84], [110, 118]], '#000000');
      poly(ctx, [[94, 118], [100, 88], [107, 118]], '#00AAAA');
      poly(ctx, [[102, 118], [109, 94], [115, 118]], '#55FFFF');

      ditherRect(ctx, 0, 122, VIEW_W, VIEW_H - 122, '#48303e', '#34202c');
      rect(ctx, 0, 122, VIEW_W, 2, '#000000');

      orect(ctx, 146, 118, 32, 12, '#686078');
      orect(ctx, 150, 114, 24, 5, '#8A829C');
      orect(ctx, 156, 112, 12, 3, '#55FFFF');
      drawElderHologram(ctx, 162, 114, time);

      if (state.flags.skimmerUnlocked) {
        orect(ctx, 194, 66, 46, 54, '#0C121E');
        strokeRect(ctx, 194, 66, 46, 54, '#55FFFF');
        drawSkimmer(ctx, 217, 106, time, false);
      }

      orect(ctx, 246, 42, 12, 8, '#AAAAAA');
      orect(ctx, 246, 158, 12, 6, '#AAAAAA');
      if (!state.flags.laserDeflected) {
        rect(ctx, 250, 50, 4, 108, '#FF5555');
        rect(ctx, 251, 50, 2, 108, '#FFFFFF');
      } else {
        line(ctx, 252, 50, 252, 130, '#FF5555', 2);
        line(ctx, 252, 130, 226, 94, '#FF5555', 2);
        poly(ctx, [[247, 127], [257, 125], [254, 134]], '#000000');
        poly(ctx, [[248, 128], [255, 127], [253, 133]], '#55FFFF');
      }

      ellipse(ctx, 10, 140, 14, 26, '#000000');
      ellipse(ctx, 306, 140, 16, 26, '#000000');
    },
    hotspots: [
      {
        id: 'exit_acid',
        name: 'Zpět do Kyselinové průrvy',
        aliases: ['zpet', 'zpět', 'prurva', 'zapad', 'west'],
        rect: { x: 0, y: 112, w: 26, h: 62 },
        walkTo: { x: 20, y: 152 },
        cursor: 'exit',
        walkLabel: 'Vrátit se do Kyselinové průrvy',
        onWalk: (api) => api.goToRoom('kerona_acid_passage', { x: 286, y: 156 }),
        onDo: (api) => api.goToRoom('kerona_acid_passage', { x: 286, y: 156 }),
      },
      {
        id: 'elder_hologram',
        name: 'Hologram Stařešiny z Kerony',
        aliases: ['staresina', 'stařešina', 'hologram', 'hlava', 'elder', 'ctecku', 'podstavec'],
        rect: { x: 140, y: 66, w: 46, h: 66 },
        walkTo: { x: 150, y: 144 },
        talkLabel: 'Promluvit se Stařešinou',
        onLook: (api) =>
          api.say('Průsvitný modrý hologram prastarého keronianského Stařešiny. V jeho kamenném podstavci je vstupní slot na datové kazety.'),
        onTalk: (api) => talkToElder(api),
        onUseItem: (api, item) => {
          if (item === 'cartridge') {
            decodeCartridgeAtElder(api);
            return true;
          }
          if (item === 'orat_tooth') {
            giveOratToothToElder(api);
            return true;
          }
          return false;
        },
      },
      {
        id: 'laser_barrier',
        name: 'Laserová bariéra v tunelu',
        aliases: ['laser', 'bariera', 'bariéra', 'paprsek', 'beam'],
        rect: { x: 242, y: 46, w: 20, h: 116 },
        walkTo: { x: 232, y: 148 },
        doLabel: (s) => (s.flags.laserDeflected ? 'Zkontrolovat laser' : 'Sáhnout na laser'),
        onLook: (api) =>
          api.say(
            api.state.flags.laserDeflected
              ? 'Tvůj střep skla bezpečně odráží laserový paprsek do stropu. Můžeš projít dál do Oratova doupěte!'
              : 'Smrtící červený laserový paprsek blokuje průchod do východní jeskyně. Kdybys ho jen měl čím odrazit...'
          ),
        onDo: (api) => {
          if (api.state.flags.laserDeflected) {
            api.say('Paprsek už je bezpečně odražen střepem skla.');
            return;
          }
          api.playSfx('laser');
          api.die(
            'ROZŘÍZNUT LASEREM VEJPŮL!',
            'Zkusil jsi sáhnout do laserového paprsku holou rukou. Teď je z Rogera dvoudílná skládačka.',
            'Tip: Zkus na laser použít reflexní předmět z batohu!'
          );
        },
        onUseItem: (api, item) => {
          if (item === 'glass') {
            deflectLaser(api);
            return true;
          }
          return false;
        },
      },
      {
        id: 'skimmer_bay',
        name: 'Keronianské vznášedlo (Skimmer)',
        aliases: ['vznasedlo', 'vznášedlo', 'skimmer', 'vozidlo'],
        rect: { x: 192, y: 66, w: 48, h: 56 },
        walkTo: { x: 216, y: 134 },
        doLabel: 'Nasednout a vyrazit do Ulence Flats',
        visible: (s) => s.flags.skimmerUnlocked,
        onLook: (api) => api.say('Nablýskané pouštní vznášedlo! Doveze tě přes kaňon až do kosmoportu Ulence Flats.'),
        onDo: (api) => launchSkimmerRide(api),
        onWalk: (api) => launchSkimmerRide(api),
      },
      {
        id: 'to_orat',
        name: 'Tunel do Oratova doupěte',
        aliases: ['tunel', 'orat', 'doupe', 'doupě', 'vychod', 'východ', 'east'],
        rect: { x: 274, y: 108, w: 46, h: 62 },
        walkTo: { x: 288, y: 150 },
        cursor: 'exit',
        walkLabel: 'Vejít do Oratova doupěte',
        onLook: (api) => api.say('Z temného tunelu na východě se ozývá hrozivé vrčení a mlaskání.'),
        onWalk: (api) => enterOratTunnel(api),
        onDo: (api) => enterOratTunnel(api),
      },
    ],
    hint: (s) => {
      if (!s.flags.cartridgeDecoded && s.inventory.includes('cartridge')) {
        return 'Použij Datovou kazetu na Hologram Stařešiny — rozluští autodestrukční kód!';
      }
      if (!s.flags.laserDeflected) return 'Použij Střep skla na červenou laserovou bariéru vpravo!';
      if (!s.flags.oratDead) return 'Projdi tunelem vpravo do Oratova doupěte a zbav se příšery!';
      if (!s.flags.skimmerUnlocked) return 'Použij Oratův zub na Hologram Stařešiny — odemkne ti vznášedlo!';
      return 'Nasedni do vznášedla (Skimmer) v zadním výklenku a vyraz do Ulence Flats!';
    },
  },

  // 14. ORAT'S LAIR
  {
    id: 'kerona_orat',
    act: 2,
    title: 'Kerona – Oratovo doupě',
    subtitle: 'Hluboká jeskyně pod pouští',
    music: 'kerona',
    walkBounds: { minX: 20, maxX: 262, minY: 132, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 46, y: 158 },
    onUpdate: (api) => {
      if (!api.state.flags.oratDead && api.state.roger.x > 176) {
        api.playSfx('death');
        api.die(
          'SEŽRÁN PŘÍŠEROU ORAT!',
          'Přišel jsi k hladovému Oratovi na dosah tlamy. Chutnal jsi jako kuře v údržbářské kombinéze.',
          'Tip: Drž se v bezpečné vzdálenosti a použij na Orata vhodný předmět z batohu!'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'kerona_orat')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#261828', '#140c16');
      }
      drawOrat(ctx, 228, 148, time, state.flags.oratDead);
      if (state.flags.oratDead && !state.flags.oratToothTaken) {
        poly(ctx, [[216, 144], [226, 139], [223, 155]], '#000000');
        poly(ctx, [[217, 145], [224, 141], [222, 153]], '#FFFFFF');
      }
    },
    hotspots: [
      {
        id: 'exit_cave',
        name: 'Zpět do Sálu Stařešiny',
        aliases: ['zpet', 'zpět', 'jeskyne', 'jeskyně', 'vlevo', 'west'],
        rect: { x: 0, y: 100, w: 38, h: 72 },
        walkTo: { x: 26, y: 152 },
        cursor: 'exit',
        walkLabel: 'Vrátit se do Sálu Stařešiny',
        onWalk: (api) => api.goToRoom('kerona_cave', { x: 274, y: 150 }),
        onDo: (api) => api.goToRoom('kerona_cave', { x: 274, y: 150 }),
      },
      {
        id: 'orat_monster',
        name: 'Příšera Orat',
        aliases: ['orat', 'orata', 'prisera', 'příšera', 'monstrum', 'tlamu', 'monster'],
        rect: { x: 186, y: 106, w: 82, h: 60 },
        walkTo: { x: 120, y: 154 },
        talkLabel: 'Zavolat na Orata',
        doLabel: 'Zkusit zahnat Orata',
        visible: (s) => !s.flags.oratDead,
        onLook: (api) =>
          api.say(
            'Obrovská, odporná a neustále slintající příšera Orat! Její obří tlama je plná slin a zhltne všechno, co do ní hodíš.'
          ),
        onTalk: (api) => api.say('„Hodný Orat, sedni!“ Orat jen hlasitě zařval a pocákal tě slinami.'),
        onDo: (api) => {
          api.say('Holýma rukama na tohle monstrum nepůjdeš! Zkus na něj použít vhodný předmět z batohu.');
        },
        onSmell: (api) => api.say('Zápach z Oratovy tlamy by dokázal odbarvit i lodní trup.'),
        onUseItem: (api, item) => {
          if (item === 'water_capsule') {
            throwWaterAtOrat(api);
            return true;
          }
          if (item === 'knife') {
            api.say('Kapesní nožík na třímetrovou příšeru? Raději ji nakrm něčím, co jí v žaludku udělá pořádný rozruch.');
            return true;
          }
          return false;
        },
      },
      {
        id: 'orat_tooth',
        name: 'Oratův zub',
        aliases: ['zub', 'tesak', 'tesák', 'trofej', 'tooth', 'oratuv zub'],
        rect: { x: 208, y: 134, w: 32, h: 28 },
        walkTo: { x: 204, y: 156 },
        doLabel: 'Sebrat Oratův zub',
        visible: (s) => s.flags.oratDead && !s.flags.oratToothTaken,
        onLook: (api) => api.say('Obrovský tesák, který zůstal z Orata. Perfektní důkaz pro Stařešinu!'),
        onDo: (api) => {
          api.state.flags.oratToothTaken = true;
          api.giveItem('orat_tooth');
          api.addScore('take_orat_tooth', 5, 'Sebral jsi Oratův zub (+5 bodů)');
          api.say('Sebral jsi Oratův zub! Teď ho dones zpátky Stařešinovi do vedlejší jeskyně.');
        },
      },
    ],
    hint: (s) => {
      if (!s.flags.oratDead) return 'Použij na Orata Kapsli dehydratované vody z batohu!';
      if (!s.flags.oratToothTaken) return 'Seber Oratův zub z podlahy!';
      return 'Vrať se vlevo do Sálu Stařešiny a použij na něj Oratův zub!';
    },
  },

  // 15. SKIMMER DESERT RIDE MINI-GAME
  {
    id: 'kerona_skimmer',
    act: 2,
    title: 'Kerona – Jízda vznášedlem!',
    subtitle: 'Šipky ← / → nebo klikání • Vyhýbej se balvanům!',
    music: 'skimmer',
    walkBounds: { minX: 20, maxX: 300, minY: 140, maxY: 140 },
    defaultSpawn: { x: 160, y: 140 },
    hideRoger: true,
    isMinigame: true,
    onEnter: (api) => {
      api.state.hazard.skimmerX = 160;
      api.state.hazard.skimmerProgress = 0;
      api.state.hazard.skimmerHp = 3;
      api.state.hazard.skimmerRocks = [
        { x: 90, y: -20, r: 12 },
        { x: 220, y: -90, r: 14 },
        { x: 150, y: -155, r: 11 },
      ];
      api.showToast('🏜️ Vyhýbej se balvanům šipkami ←/→ (nebo kliknutím vlevo/vpravo)! Cíl: Ulence Flats.');
    },
    onUpdate: (api, dt) => {
      const h = api.state.hazard;
      h.skimmerProgress += dt * 6.5;
      const speed = 95;
      for (const rock of h.skimmerRocks) {
        rock.y += speed * dt;
        if (rock.y > VIEW_H + 20) {
          rock.y = -18 - Math.random() * 55;
          rock.x = 34 + Math.random() * (VIEW_W - 68);
          rock.r = 9 + Math.random() * 6;
        }
        const dist = Math.hypot(rock.x - h.skimmerX, rock.y - 144);
        if (dist < rock.r + 10) {
          rock.y = -40;
          h.skimmerHp -= 1;
          api.playSfx('explosion');
          if (h.skimmerHp <= 0) {
            api.die(
              'HAVÁRIE VZNÁŠEDLA!',
              'Narazil jsi v plné rychlosti do pouštního balvanu. Tvoje vznášedlo se rozletělo na milion součástek.',
              'Tip: Můžeš klikat na levý/pravý okraj, používat šipky ←/→, nebo stisknout „AUTOPILOT“ v rohu.'
            );
            return;
          } else {
            api.showToast(`💥 Náraz! Zbývají štíty: ${h.skimmerHp}/3`);
          }
        }
      }
      if (h.skimmerProgress >= 100) completeSkimmerRide(api);
    },
    renderBg: (ctx, state, time) => {
      ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#AA5500', '#D87830');
      const scroll = Math.floor(time * 130) % 24;
      for (let y = -24; y < VIEW_H + 24; y += 24) {
        orect(ctx, 14, y + scroll, 5, 12, '#782818');
        orect(ctx, 300, y + scroll, 5, 12, '#782818');
        rect(ctx, 110, y + scroll, 2, 8, '#FFFF55');
        rect(ctx, 210, y + scroll, 2, 8, '#FFFF55');
      }
      for (const rock of state.hazard.skimmerRocks) {
        ellipse(ctx, rock.x + 2, rock.y + 3, rock.r, rock.r * 0.75, 'rgba(0,0,0,0.4)');
        ellipse(ctx, rock.x, rock.y, rock.r + 1, rock.r * 0.78 + 1, '#000000');
        ellipse(ctx, rock.x, rock.y, rock.r, rock.r * 0.75, '#782C18');
        ellipse(ctx, rock.x - 2, rock.y - 2, rock.r * 0.6, rock.r * 0.45, '#AA5500');
      }
      drawSkimmer(ctx, state.hazard.skimmerX, 144, time, true);

      orect(ctx, 8, 6, 120, 14, '#101420');
      strokeRect(ctx, 8, 6, 120, 14, '#FFFF55');
      rect(ctx, 12, 10, Math.min(112, (state.hazard.skimmerProgress / 100) * 112), 6, '#55FF55');
      for (let i = 0; i < 3; i++) {
        orect(ctx, 136 + i * 14, 8, 10, 10, i < state.hazard.skimmerHp ? '#55FFFF' : '#333848');
      }
      orect(ctx, 232, 6, 80, 15, '#0000AA');
      strokeRect(ctx, 232, 6, 80, 15, '#55FFFF');
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 8px monospace';
      ctx.fillText('AUTOPILOT >>', 240, 16);
    },
    hotspots: [
      {
        id: 'skip_skimmer',
        name: 'Zapnout Autopilot',
        aliases: ['autopilot', 'preskocit', 'přeskočit', 'skip'],
        rect: { x: 230, y: 4, w: 84, h: 19 },
        doLabel: 'Přeskočit jízdu (Autopilot)',
        onDo: (api) => completeSkimmerRide(api),
        onWalk: (api) => completeSkimmerRide(api),
      },
    ],
    hint: () => 'Řiď vznášedlo šipkami ← / → (nebo kliknutím vlevo/vpravo), případně klikni na „AUTOPILOT >>“ v pravém horním rohu.',
  },

  // 16. ULENCE FLATS – STREET (NOW CONNECTS BAR, DROIDS-B-US & TINY'S!)
  {
    id: 'ulence_street',
    act: 2,
    title: 'Ulence Flats – Hlavní ulice',
    subtitle: 'Bar U Droidů • Droids-B-Us • Tinyho bazar lodí',
    music: 'kerona',
    walkBounds: { minX: 16, maxX: 304, minY: 128, maxY: 174, scaleMin: 0.84, scaleMax: 1.08 },
    defaultSpawn: { x: 64, y: 158 },
    onEnter: (api, from) => {
      if (from === 'kerona_skimmer') {
        api.say(
          'Dorazil jsi do zaprášeného kosmoportu Ulence Flats! Vlevo je Bar „U Droidů“, na severu mezi budovami vede ulička k obchodu Droids-B-Us a vpravo je Tinyho bazar vesmírných lodí. Uprostřed postává podezřelý překupník.',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'ulence_street')) {
        drawDetailedKeronaSky(ctx, time);
      }
      // Subtle cyan signpost pointing north/alley to Droids-B-Us!
      orect(ctx, 134, 62, 52, 13, '#142034');
      strokeRect(ctx, 134, 62, 52, 13, '#55FFFF');
      ctx.fillStyle = '#55FFFF';
      ctx.font = 'bold 7px monospace';
      ctx.fillText('DROIDS-B-US', 137, 71);

      if (!state.flags.skimmerSold) {
        drawSkimmer(ctx, 154, 126, time, false);
        drawShadyTrader(ctx, 154, 148);
      }
    },
    hotspots: [
      {
        id: 'to_bar',
        name: 'Vesmírný bar „U Droidů“',
        aliases: ['bar', 'kantina', 'hospoda', 'cantina', 'dvere'],
        rect: { x: 34, y: 66, w: 72, h: 66 },
        walkTo: { x: 70, y: 138 },
        cursor: 'exit',
        walkLabel: 'Vejít do Baru U Droidů',
        onLook: (api) => api.say('Z baru zní živá mimozemská hudba a cinkání výherních automatů.'),
        onWalk: (api) => api.goToRoom('ulence_bar', { x: 48, y: 156 }),
        onDo: (api) => api.goToRoom('ulence_bar', { x: 48, y: 156 }),
      },
      {
        id: 'to_droids',
        name: 'Obchod Droids-B-Us (Ulička uprostřed)',
        aliases: ['droids', 'droidi', 'obchod s droidy', 'roboti', 'droids-b-us'],
        rect: { x: 130, y: 58, w: 60, h: 40 },
        walkTo: { x: 160, y: 132 },
        cursor: 'exit',
        walkLabel: 'Jít do obchodu Droids-B-Us',
        onLook: (api) => api.say('Cedule uprostřed náměstí láká do slavného bazaru robotů „DROIDS-B-US“!'),
        onWalk: (api) => api.goToRoom('ulence_droids', { x: 42, y: 156 }),
        onDo: (api) => api.goToRoom('ulence_droids', { x: 42, y: 156 }),
      },
      {
        id: 'to_shop',
        name: 'Tinyho bazar vesmírných lodí',
        aliases: ['bazar', 'obchod', 'tiny', 'lode', 'lodě', 'shop'],
        rect: { x: 204, y: 66, w: 80, h: 66 },
        walkTo: { x: 244, y: 138 },
        cursor: 'exit',
        walkLabel: 'Vejít do Tinyho bazaru lodí',
        onLook: (api) => api.say('„Tinyho bazar ojetých vesmírných lodí – záruka až za práh kosmoportu!“'),
        onWalk: (api) => api.goToRoom('ulence_shop', { x: 42, y: 156 }),
        onDo: (api) => api.goToRoom('ulence_shop', { x: 42, y: 156 }),
      },
      {
        id: 'shady_trader',
        name: 'Podezřelý překupník',
        aliases: ['prekupnik', 'překupník', 'obchodnik', 'obchodník', 'muz', 'muž', 'trader', 'vznasedlo', 'skimmer'],
        rect: { x: 132, y: 102, w: 46, h: 52 },
        walkTo: { x: 134, y: 154 },
        talkLabel: 'Domluvit prodej vznášedla',
        visible: (s) => !s.flags.skimmerSold,
        onLook: (api) => api.say('Chlápek v plášti si mlsně prohlíží tvoje zaparkované vznášedlo.'),
        onTalk: (api) => offerSkimmerSale(api),
        onDo: (api) => offerSkimmerSale(api),
        onUseItem: (api, item) => {
          if (item === 'skimmer_key') {
            offerSkimmerSale(api);
            return true;
          }
          return false;
        },
      },
    ],
    hint: (s) => {
      if (!s.flags.skimmerSold) return 'Promluv si s překupníkem uprostřed ulice a prodej mu vznášedlo za Buckazoidy a Jetpack!';
      if (s.buckazoids < 250 && !s.flags.shipBought) {
        return 'Zajdi do Baru vlevo a vyhraj Buckazoidy na hracím automatu (použij na něj Silný magnet!).';
      }
      if (!s.flags.droidBought) return 'Zajdi do obchodu Droids-B-Us (cedule uprostřed náměstí) koupit navigačního droida!';
      return 'Jdi vpravo do Tinyho bazaru koupit spolehlivou vesmírnou loď!';
    },
  },

  // 17. ULENCE FLATS – BAR & SLOTS-O-DEATH
  {
    id: 'ulence_bar',
    act: 2,
    title: 'Ulence Flats – Bar „U Droidů“',
    subtitle: 'Mimozemská hudba, keronianské pivo & automat',
    music: 'cantina',
    walkBounds: { minX: 28, maxX: 286, minY: 132, maxY: 174, scaleMin: 0.86, scaleMax: 1.08 },
    defaultSpawn: { x: 54, y: 156 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'ulence_bar')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#2c1834', '#180c20');
      }
      drawAlienBartender(ctx, 114, 102, time);
      drawAlienBand(ctx, 224, 102, time);
      if (state.flags.slotRigged) {
        orect(ctx, 265, 112, 8, 9, '#FF5555');
        rect(ctx, 265, 112, 3, 3, '#FFFFFF');
        rect(ctx, 270, 112, 3, 3, '#FFFFFF');
      }
    },
    hotspots: [
      {
        id: 'exit_street',
        name: 'Dveře na ulici Ulence Flats',
        aliases: ['ven', 'ulice', 'dvere', 'dveře', 'zpet', 'zpět', 'exit'],
        rect: { x: 8, y: 46, w: 40, h: 108 },
        walkTo: { x: 40, y: 152 },
        cursor: 'exit',
        walkLabel: 'Vyjít na ulici',
        onWalk: (api) => api.goToRoom('ulence_street', { x: 70, y: 146 }),
        onDo: (api) => api.goToRoom('ulence_street', { x: 70, y: 146 }),
      },
      {
        id: 'bartender',
        name: 'Tříoký barman',
        aliases: ['barman', 'bar', 'pivo', 'ale', 'bartender', 'obsluha'],
        rect: { x: 72, y: 66, w: 80, h: 66 },
        walkTo: { x: 114, y: 142 },
        talkLabel: 'Promluvit s barmanem',
        onLook: (api) => api.say('Tříoký mimozemský barman zručně leští sklenice chapadlem.'),
        onTalk: (api) => talkToBarman(api),
        onDo: (api) => talkToBarman(api),
      },
      {
        id: 'band',
        name: 'Mimozemská kapela',
        aliases: ['kapela', 'hudba', 'hudebnici', 'band'],
        rect: { x: 184, y: 58, w: 76, h: 60 },
        walkTo: { x: 214, y: 138 },
        talkLabel: 'Pochválit kapelu',
        onLook: (api) => api.say('Tihle chlapíci hrají ten nejlepší chiptune jazz v celém sektoru!'),
        onTalk: (api) => api.say('„Zahrajte něco od Sierry!“ Kapela pokývla tykadly a zrychlila tempo.'),
      },
      {
        id: 'slot_machine',
        name: 'Hrací automat Slots-O-Death',
        aliases: ['automat', 'slots', 'hraci automat', 'hrací automat', 'bedna', 'slot'],
        rect: { x: 266, y: 58, w: 50, h: 98 },
        walkTo: { x: 260, y: 154 },
        doLabel: 'Hrát na automatu (5 BZ)',
        onLook: (api) =>
          api.say(
            api.state.flags.slotRigged
              ? 'Tvůj Silný magnet je přicvaknutý na boku automatu! Teď válce padají podezřele výhodně...'
              : 'Legendární hrací automat „SLOTS-O-DEATH“. Pozor — tři lebky tě doslova usmaží!'
          ),
        onDo: (api) => api.openSlotMachine(),
        onUseItem: (api, item) => {
          if (item === 'magnet') {
            if (api.state.flags.slotRigged) {
              api.say('Magnet už je na automatu připevněný! Stačí roztočit válce.');
              return true;
            }
            api.playSfx('beep');
            api.state.flags.slotRigged = true;
            api.removeItem('magnet');
            api.say('Nenápadně jsi přicvakl Silný magnet na bok automatu! Cítíš, jak se vnitřní mechanismus poslušně natočil na jackpot.');
            return true;
          }
          return false;
        },
      },
    ],
    hint: (s) => {
      if (!s.flags.slotRigged && s.inventory.includes('magnet')) return 'Použij Silný magnet na hrací automat vpravo!';
      if (!s.flags.slotWon) return 'Zahraj si na hracím automatu vpravo a vyhraj 255 Buckazoidů!';
      return 'Máš dost Buckazoidů! Vrať se na ulici a zajdi do Droids-B-Us a k Tinymu.';
    },
  },

  // 18. NEW! DROIDS-B-US SHOWROOM (ICONIC SQ1 PARODY DROID LINEUP!)
  {
    id: 'ulence_droids',
    act: 2,
    title: 'Ulence Flats – Obchod Droids-B-Us',
    subtitle: 'Výprodej použitých robotů & navigačních droidů',
    music: 'cantina',
    walkBounds: { minX: 20, maxX: 300, minY: 132, maxY: 174, scaleMin: 0.86, scaleMax: 1.08 },
    defaultSpawn: { x: 42, y: 156 },
    renderBg: (ctx, state, time) => {
      // Bright retro sci-fi showroom floor & display pedestals!
      ditherRect(ctx, 0, 0, VIEW_W, 124, '#243450', '#182438');
      // Neon showroom ceiling tubes
      rect(ctx, 24, 14, 272, 4, '#55FFFF');
      ditherRect(ctx, 0, 124, VIEW_W, VIEW_H - 124, '#364460', '#263248');
      for (let fy = 124; fy < VIEW_H; fy += 10) rect(ctx, 0, fy, VIEW_W, 1, '#000000');

      // Exit door left
      orect(ctx, 8, 52, 30, 72, '#465874');
      orect(ctx, 12, 56, 22, 64, '#182030');

      // 4 Display Pedestals for iconic sci-fi parody droids!
      const peds = [80, 142, 204, 266];
      for (const px of peds) {
        orect(ctx, px - 22, 114, 44, 12, '#4c5e7c');
        rect(ctx, px - 18, 116, 36, 3, '#55FFFF');
      }

      // 1. Artie-D2 (R2-D2 parody – blue & white dome astromech!)
      orect(ctx, 70, 88, 20, 26, '#e8eef8');
      ellipse(ctx, 80, 88, 10, 8, '#141822');
      ellipse(ctx, 80, 88, 9, 7, '#a8b8cc');
      rect(ctx, 74, 84, 12, 4, '#2858b8');
      rect(ctx, 79, 85, 3, 2, '#ff3838'); // red holo eye
      orect(ctx, 66, 94, 4, 20, '#c4d0e0');
      orect(ctx, 90, 94, 4, 20, '#c4d0e0');

      // 2. C-3P-NO (Golden anxious protocol droid parody!)
      orect(ctx, 136, 68, 12, 12, '#e8c440');
      rect(ctx, 138, 72, 3, 2, '#ffffff');
      rect(ctx, 143, 72, 3, 2, '#ffffff');
      orect(ctx, 134, 80, 16, 18, '#d4a828');
      orect(ctx, 136, 98, 5, 16, '#b88c1c');
      orect(ctx, 143, 98, 5, 16, '#b88c1c');

      // 3. Robby-9000 (1956 Forbidden Planet dome robot parody!)
      circle(ctx, 204, 72, 10, '#141822');
      circle(ctx, 204, 72, 9, '#55FFFF');
      rect(ctx, 198, 70, 12, 4, '#38465c');
      orect(ctx, 192, 82, 24, 20, '#5a667c');
      rect(ctx, 196, 88, 16, 4, Math.sin(time * 8) > 0 ? '#ff5555' : '#ffff55');
      orect(ctx, 194, 102, 7, 12, '#404a5c');
      orect(ctx, 207, 102, 7, 12, '#404a5c');

      // 4. NAV-201 (The actual affordable navigation droid – disappears when bought!)
      if (!state.flags.droidBought) {
        orect(ctx, 256, 80, 20, 22, '#58b4d8');
        orect(ctx, 260, 85, 12, 5, '#ff4040');
        rect(ctx, 262 + Math.sin(time * 6) * 3, 86, 3, 3, '#ffff55');
        orect(ctx, 259, 95, 14, 5, '#55FF55');
        orect(ctx, 258, 102, 6, 12, '#3a4c64');
        orect(ctx, 268, 102, 6, 12, '#3a4c64');
      }
    },
    hotspots: [
      {
        id: 'exit_droids_street',
        name: 'Dveře zpět na ulici',
        aliases: ['ven', 'ulice', 'zpet', 'zpět', 'dvere', 'exit'],
        rect: { x: 6, y: 50, w: 34, h: 76 },
        walkTo: { x: 26, y: 146 },
        cursor: 'exit',
        walkLabel: 'Vyjít na ulici',
        onWalk: (api) => api.goToRoom('ulence_street', { x: 160, y: 142 }),
        onDo: (api) => api.goToRoom('ulence_street', { x: 160, y: 142 }),
      },
      {
        id: 'artie_d2',
        name: 'Astromech Artie-D2',
        aliases: ['artie', 'r2', 'r2d2', 'astromech'],
        rect: { x: 60, y: 74, w: 40, h: 48 },
        walkTo: { x: 80, y: 140 },
        talkLabel: 'Zeptat se na cenu Artie-D2',
        doLabel: 'Zkusit koupit Artie-D2',
        onLook: (api) => api.say('Malý modrobílý droid s kopulovitou hlavou. Vypadá podezřele povědomě z jedné předaleké galaxie...'),
        onTalk: (api) => api.say('„PÍP-TŮT-BZZZT!“ Na štítku stojí: *„Neprodejné — blokováno právníky Galaktického studia Lucas!“*', 'Prodavač droidů', 'tiny'),
        onDo: (api) => api.say('Bohužel, tenhle slavný kousek je zabavený kvůli autorským právům. Zkus jiného droida!'),
      },
      {
        id: 'c3pno',
        name: 'Protokolární droid C-3P-NO',
        aliases: ['c3po', 'c-3p', 'zlaty', 'protokolarni'],
        rect: { x: 124, y: 66, w: 36, h: 56 },
        walkTo: { x: 142, y: 140 },
        talkLabel: 'Promluvit s C-3P-NO',
        doLabel: 'Zkusit koupit C-3P-NO',
        onLook: (api) => api.say('Zlatý humanoidní robot, který se celý třese strachy.'),
        onTalk: (api) => api.say('„Ach drahý pane! Pilotovat loď na sárienský křižník? Šance na přežití je 3 720 ku jedné! Prosím, nekupujte mě!“', 'C-3P-NO', 'quartermaster'),
        onDo: (api) => api.say('Tenhle droid by v kokpitu omdlel ještě před startem. Hledej pravého navigačního droida!'),
      },
      {
        id: 'robby_9000',
        name: 'Těžký robot Robby-9000',
        aliases: ['robby', 'tezky', '9000'],
        rect: { x: 186, y: 60, w: 38, h: 62 },
        walkTo: { x: 204, y: 140 },
        talkLabel: 'Promluvit s Robbym',
        doLabel: 'Zkusit koupit Robby-9000',
        onLook: (api) => api.say('Retro krasavec ze zakázané planety s průhlednou hlavou a 300 kilogramy litiny.'),
        onTalk: (api) => api.say('„Mohu vám vyrobit 60 galonů syntetického bourbonu, ale vesmírnou loď nepilotuju.“', 'Robby-9000', 'quartermaster'),
        onDo: (api) => api.say('Do malé vesmírné lodi by se ani nevešel — leda jako kotva.'),
      },
      {
        id: 'nav_201_pedestal',
        name: 'Navigační droid NAV-201 (50 BZ)',
        aliases: ['nav', 'nav-201', 'navigacni', 'droid'],
        rect: { x: 244, y: 74, w: 44, h: 50 },
        walkTo: { x: 266, y: 140 },
        visible: (s) => !s.flags.droidBought,
        doLabel: 'Koupit NAV-201 (50 BZ)',
        talkLabel: 'Zeptat se na NAV-201',
        onLook: (api) => api.say('Kompaktní spolehlivý navigační droid NAV-201 s aktuálními hvězdnými mapami sektoru 7. Cena: pouhých 50 Buckazoidů!'),
        onTalk: (api) => buyNavDroid(api),
        onDo: (api) => buyNavDroid(api),
      },
    ],
    hint: (s) =>
      !s.flags.droidBought
        ? 'Prohlédni si parodické roboty a kup spolehlivého navigačního droida NAV-201 úplně vpravo (50 BZ)!'
        : 'Máš NAV-201! Vrať se na ulici a zajdi vpravo do Tinyho bazaru koupit vesmírnou loď.',
  },

  // 19. TINY'S USED SPACESHIPS (AUTHENTIC SQ1 TWO-SHIPS SCAM TRAP!)
  {
    id: 'ulence_shop',
    act: 2,
    title: 'Ulence Flats – Tinyho bazar lodí',
    subtitle: 'Dvě „výhodné“ lodě • Dávej pozor, co kupuješ!',
    music: 'kerona',
    walkBounds: { minX: 16, maxX: 300, minY: 132, maxY: 174, scaleMin: 0.84, scaleMax: 1.08 },
    defaultSpawn: { x: 42, y: 158 },
    renderBg: (ctx, _state, time) => {
      if (!drawSceneImage(ctx, 'ulence_shop')) {
        drawDetailedKeronaSky(ctx, time);
      }
      // Shiny Sleek "Cheap Scam" Rocket parked on left lot (90 BZ trap!)
      ellipse(ctx, 84, 126, 28, 6, 'rgba(0,0,0,0.45)');
      poly(ctx, [[56, 120], [84, 98], [112, 120], [100, 124], [68, 124]], '#141822');
      poly(ctx, [[58, 119], [84, 100], [110, 119], [99, 123], [69, 123]], '#d83848');
      poly(ctx, [[72, 113], [84, 103], [96, 113]], '#55FFFF');
      // Sparkle glint on scam ship!
      if (Math.sin(time * 8) > 0.3) {
        rect(ctx, 82, 99, 4, 1, '#FFFFFF');
        rect(ctx, 84, 97, 1, 5, '#FFFFFF');
      }

      drawTinySalesman(ctx, 152, 138, time);
    },
    hotspots: [
      {
        id: 'exit_street',
        name: 'Zpět na ulici Ulence Flats',
        aliases: ['ven', 'ulice', 'zpet', 'zpět', 'zapad', 'west'],
        rect: { x: 0, y: 118, w: 28, h: 64 },
        walkTo: { x: 20, y: 154 },
        cursor: 'exit',
        walkLabel: 'Vrátit se na ulici',
        onWalk: (api) => api.goToRoom('ulence_street', { x: 244, y: 146 }),
        onDo: (api) => api.goToRoom('ulence_street', { x: 244, y: 146 }),
      },
      {
        id: 'scam_ship',
        name: 'Nablýskaný sporťák „Star-Cruiser“ (90 BZ)',
        aliases: ['sportak', 'sporťák', 'levna', 'levná', 'cervena', 'červená', 'cruiser', 'raketa'],
        rect: { x: 52, y: 92, w: 66, h: 38 },
        walkTo: { x: 84, y: 142 },
        doLabel: 'Nastoupit do levného sporťáku',
        onLook: (api) =>
          api.say(
            'Nablýskaná červená raketa se slevovou cedulkou „JEN 90 BZ!“. Zespodu sice podezřele kape olej a drží ji lepicí páska, ale vypadá tak lákavě...'
          ),
        onDo: (api) => buyScamShip(api),
      },
      {
        id: 'tiny_npc',
        name: 'Obchodník Tiny',
        aliases: ['tiny', 'obchodnik', 'obchodník', 'prodavac', 'prodavač', 'salesman'],
        rect: { x: 134, y: 90, w: 36, h: 52 },
        walkTo: { x: 144, y: 148 },
        talkLabel: 'Promluvit s Tinym',
        onLook: (api) => api.say('Tiny ve svém legendárním kostkovaném saku. Z jeho úsměvu doslova kape poctivost... nebo spíš vyjetý olej.'),
        onTalk: (api) => talkToTiny(api),
        onDo: (api) => talkToTiny(api),
      },
      {
        id: 'used_ship',
        name: 'Ošklivá rezavá kocábka (200 BZ)',
        aliases: ['lod', 'loď', 'kocabka', 'kocábka', 'rezava', 'ship', 'spaceship'],
        rect: { x: 186, y: 76, w: 112, h: 66 },
        walkTo: { x: 224, y: 150 },
        doLabel: (s) => (s.flags.shipBought ? 'Nastoupit a letět k Deltauru!' : 'Prohlédnout loď'),
        onLook: (api) =>
          api.say(
            api.state.flags.shipBought
              ? 'Tvoje zbrusu „nová“ ojetá vesmírná loď! Připravena k odletu na sárienský křižník Deltaur.'
              : 'Ošklivá, záplatovaná, ale poctivě stavěná vesmírná kocábka. Tiny za ni chce 200 Buckazoidů.'
          ),
        onDo: (api) => boardSpaceship(api),
        onWalk: (api) => boardSpaceship(api),
      },
    ],
    hint: (s) => {
      if (!s.flags.droidBought) return 'Nezapomeň si nejdřív koupit navigačního droida NAV-201 v obchodě Droids-B-Us na hlavní ulici!';
      if (!s.flags.shipBought) return 'Promluv si s Tinym a kup tu poctivou (i když ošklivou) loď za 200 BZ — nenech se nachytat levným sporťákem za 90 BZ!';
      return 'Nastup do své vesmírné lodi vpravo a vyraz k sárienskému křižníku Deltaur!';
    },
  },
];

// --- ACT II HELPERS ---

function throwWaterAtOrat(api: import('../types').GameAPI): void {
  api.playSfx('explosion');
  api.removeItem('water_capsule');
  api.state.flags.oratDead = true;
  api.addScore('kill_orat', 15, 'Zneškodnil jsi Orata! (+15 bodů)');
  api.say(
    'Hodil jsi Kapsli dehydratované vody přímo do Oratovy slintající tlamy!\n\nOrat ji chňapl... na vteřinu ztuhl... nafoukl se jako obří zelený balón... a PRÁSK! V gejzíru vody a zeleného slizu z Orata zbyl jen obří zub na podlaze!'
  );
}

function talkToElder(api: import('../types').GameAPI): void {
  api.state.flags.elderMet = true;
  if (api.state.flags.skimmerUnlocked) {
    api.say(
      `„Znovu tě zdravím, hrdino! Vznášedlo je připraveno v zadním výklenku. Nezapomeň na autodestrukční kód Hvězdného generátoru: ${api.state.selfDestructCode}. Nechť tě provází štěstí!“`,
      'Stařešina z Kerony',
      'elder'
    );
    return;
  }
  const extra = api.state.flags.cartridgeDecoded
    ? `\n\n(Kód k Hvězdnému generátoru: ${api.state.selfDestructCode})`
    : '\n\n(„Máš-li u sebe jakýkoliv datový nosič z vesmírné lodi, zkus jej vložit do mého podstavce — naše čtečka ho dokáže rozluštit.“)';
  api.say(
    `„Vítej, cizinče z hvězd! Jsem Stařešina z Kerony. Potřebuješ-li se dostat do kosmoportu Ulence Flats, věnuji ti naše pouštní vznášedlo — ale nejdřív nás zbav lidožravé příšery ORAT ve východním tunelu a přines mi důkaz její porážky!“${extra}`,
    'Stařešina z Kerony',
    'elder'
  );
}

function decodeCartridgeAtElder(api: import('../types').GameAPI): void {
  api.playSfx('beep');
  api.state.flags.cartridgeDecoded = true;
  api.addScore('decode_cartridge', 10, 'Rozluštil jsi kazetu „Astral Body“ (+10 bodů)');
  api.say(
    `Vložil jsi kazetu „ASTRAL BODY“ do prastaré čtečky Stařešiny! Hologram ožil schématem Hvězdného generátoru:\n\n„POZOR! Sárieni odvezli Hvězdný generátor na válečnou loď DELTAUR. Jediný způsob, jak zabránit zničení planety Xenon, je vypnout silové pole a zadat nouzový AUTODESTRUKČNÍ KÓD: ${api.state.selfDestructCode}! Zapsal jsem ti ho do Deníku.“`,
    'Stařešina z Kerony',
    'elder'
  );
}

function giveOratToothToElder(api: import('../types').GameAPI): void {
  api.playSfx('door');
  api.removeItem('orat_tooth');
  api.state.flags.skimmerUnlocked = true;
  api.giveItem('skimmer_key');
  api.addScore('unlock_skimmer', 7, 'Získal jsi vznášedlo! (+7 bodů)');
  const bonusCode = !api.state.flags.cartridgeDecoded
    ? `\n\n„A ještě jedna věc — naše senzory zachytily nouzový kód Hvězdného generátoru na lodi Deltaur: ${api.state.selfDestructCode}. Budeš ho potřebovat!“`
    : '';
  if (!api.state.flags.cartridgeDecoded) api.state.flags.cartridgeDecoded = true;
  api.say(
    `„Neuvěřitelné! Ty jsi opravdu zneškodnil Orata! Jak jsem slíbil, otevírám tajný výklenek s naším vznášedlem a předávám ti klíčky. Nasedni a vyraz přes poušť do Ulence Flats!“${bonusCode}`,
    'Stařešina z Kerony',
    'elder'
  );
}

function deflectLaser(api: import('../types').GameAPI): void {
  api.playSfx('laser');
  api.removeItem('glass');
  api.state.flags.laserDeflected = true;
  api.addScore('deflect_laser', 10, 'Odrazil jsi laser střepem skla (+10 bodů)');
  api.say('Chytře jsi zaklínil Střep skla pod laserový paprsek! Paprsek se neškodně odrazil do skalní stěny a průchod do Oratova doupěte je volný!');
}

function enterOratTunnel(api: import('../types').GameAPI): void {
  if (!api.state.flags.laserDeflected) {
    api.playSfx('laser');
    api.die(
      'USMAŽEN JESKYNNÍM LASEREM!',
      'Pokusil ses projít skrz červený laserový paprsek. Prošel jsi... ve dvou samostatných kusech.',
      'Tip: Nejdřív odraz laser pomocí reflexního předmětu z batohu!'
    );
    return;
  }
  api.goToRoom('kerona_orat', { x: 46, y: 158 });
}

function launchSkimmerRide(api: import('../types').GameAPI): void {
  api.saveCheckpoint();
  api.goToRoom('kerona_skimmer');
}

function completeSkimmerRide(api: import('../types').GameAPI): void {
  if (api.state.flags.skimmerCompleted) return;
  api.state.flags.skimmerCompleted = true;
  api.addScore('finish_skimmer', 5, 'Dojel jsi do Ulence Flats (+5 bodů)');
  api.goToRoom('ulence_street', { x: 64, y: 158 });
}

function offerSkimmerSale(api: import('../types').GameAPI): void {
  api.ask({
    speaker: 'Podezřelý překupník',
    portrait: 'trader',
    text: '„Pssst, fešáku! To je ale pěkné keronianské vznášedlo. Koupím ho od tebe hned teď za 30 Buckazoidů a jako bonus ti přihodím skoro nepoužitý vesmírný JETPACK. Bereš?“',
    choices: [
      {
        label: '🤝 Prodat vznášedlo (získat 30 BZ + Jetpack)',
        action: (a) => {
          a.removeItem('skimmer_key');
          a.state.flags.skimmerSold = true;
          a.state.buckazoids += 30;
          a.giveItem('jetpack');
          a.addScore('sell_skimmer', 5, 'Prodal jsi vznášedlo (+5 bodů)');
          a.say(
            '„Skvělý obchod!“ Překupník ti vsypal do dlaně 30 Buckazoidů, podal ti Tryskový batoh (Jetpack) a s úsměvem odsvištěl na tvém vznášedle do pouště.',
            'Podezřelý překupník',
            'trader'
          );
        },
      },
      {
        label: '❌ Ještě si to rozmyslím',
        action: (a) => a.say('„Jak chceš, budu tu stát ještě chvíli.“', 'Podezřelý překupník', 'trader'),
      },
    ],
  });
}

function talkToBarman(api: import('../types').GameAPI): void {
  api.ask({
    speaker: 'Tříoký barman',
    portrait: 'barman',
    text: '„Co si dáš, cizinče? Máme čerstvé Keronianské pivo za 2 Buckazoidy... nebo hledáš informace?“',
    choices: [
      {
        label: '🍺 Objednat Keronianské pivo (2 BZ)',
        action: (a) => {
          if (a.state.buckazoids < 2) {
            a.say('„Nemáš ani 2 Buckazoidy, kamaráde! Zkus prodat něco na ulici.“', 'Tříoký barman', 'barman');
            return;
          }
          a.state.buckazoids -= 2;
          a.state.flags.aleOrdered = true;
          a.say(
            'Kopnul jsi do sebe zářivě zelené Keronianské pivo. Oči se ti na chvíli protočily... ale u vedlejšího stolu jsi zaslechl opilé pašeráky:\n\n„Sárienský křižník DELTAUR kotví v sektoru 7! A ten automat tady v rohu je cinknutý — leda by mu někdo na bok přiložil silný magnet! Jo, a od Tinyho nikdy nekupuj ten levný červený sporťák!“',
            'Tříoký barman',
            'barman'
          );
        },
      },
      {
        label: '🗣️ Zeptat se na sárienskou loď Deltaur',
        action: (a) => {
          a.say(
            '„Deltaur? To je obří sárienská bitevní loď! Jestli se k ní chceš dostat, zajdi do Droids-B-Us pro navigačního droida a pak k Tinymu pro spolehlivou loď.“',
            'Tříoký barman',
            'barman'
          );
        },
      },
      {
        label: '👋 Díky, nic nechci',
        action: () => {},
      },
    ],
  });
}

function buyNavDroid(api: import('../types').GameAPI): void {
  if (api.state.flags.droidBought) {
    api.say('Navigačního droida NAV-201 už máš koupeného.');
    return;
  }
  api.ask({
    speaker: 'Droids-B-Us',
    portrait: 'tiny',
    text: `Navigační droid NAV-201 stojí 50 Buckazoidů. (Máš ${api.state.buckazoids} BZ.) Chceš ho koupit?`,
    choices: [
      {
        label: '🤖 Koupit NAV-201 (50 BZ)',
        action: (a) => {
          if (a.state.buckazoids < 50) {
            a.say('Nemáš dost Buckazoidů! Zkus vydělat v Baru U Droidů na hracím automatu.');
            return;
          }
          a.state.buckazoids -= 50;
          a.state.flags.droidBought = true;
          a.giveItem('nav_droid');
          a.addScore('buy_droid', 5, 'Koupil jsi NAV-201 (+5 bodů)');
          a.say('PÍP-PÍP! Navigační droid NAV-201 se k tobě nadšeně připojil. Teď znáš přesný kurz k lodi Deltaur!');
        },
      },
      {
        label: '❌ Zatím ne',
        action: () => {},
      },
    ],
  });
}

function buyScamShip(api: import('../types').GameAPI): void {
  api.saveCheckpoint();
  api.ask({
    speaker: 'Tiny – Král ojetých lodí',
    portrait: 'tiny',
    text: `„Ááá, znalec! Tenhle nablýskaný Star-Cruiser Deluxe po důchodkyni z Rigelu ti dám za pouhých 90 Buckazoidů! Bereš?“ (Máš ${api.state.buckazoids} BZ.)`,
    choices: [
      {
        label: '✨ Koupit levný sporťák a nastartovat (90 BZ)',
        action: (a) => {
          if (a.state.buckazoids < 90) {
            a.say('„Nemáš ani 90 Buckazoidů, kamaráde!“', 'Tiny', 'tiny');
            return;
          }
          a.playSfx('explosion');
          a.die(
            'TINYHO KLASICKÝ PODVOD!',
            'Otočil jsi klíčkem v zapalování. Levé křídlo odpadlo, motor zakašlal a celý nablýskaný sporťák vybuchl přímo na parkovišti! Tiny si jen oprášil sako a zamumlal: „Žádné reklamace!“',
            'Legendární vtip z originálního Space Quest I! Kup raději tu ošklivou, ale spolehlivou loď vpravo za 200 BZ!'
          );
        },
      },
      {
        label: '🤨 Ne díky, raději tu dražší vpravo',
        action: () => {},
      },
    ],
  });
}

function talkToTiny(api: import('../types').GameAPI): void {
  if (api.state.flags.shipBought) {
    api.say('„Loď je tvoje, hochu! Stačí nasednout a stisknout start. Reklamace nepřijímáme!“', 'Tiny', 'tiny');
    return;
  }
  api.ask({
    speaker: 'Tiny – Král ojetých lodí',
    portrait: 'tiny',
    text: `„Nazdar, příteli! Mám tu pro tebe dva skvosty! Vlevo nablýskaný sporťák za směšných 90 BZ, nebo vpravo poctivou (trochu rezavou) kocábku za 200 BZ! Máš u sebe ${api.state.buckazoids} BZ.“`,
    choices: [
      {
        label: '🚀 Koupit spolehlivou kocábku vpravo (200 BZ)',
        action: (a) => {
          if (a.state.buckazoids < 200) {
            a.say('„Kdepak, na dluh neprodávám! Zkus štěstí v Baru U Droidů.“', 'Tiny', 'tiny');
            return;
          }
          a.state.buckazoids -= 200;
          a.state.flags.shipBought = true;
          a.addScore('buy_ship', 5, 'Koupil jsi vesmírnou loď! (+5 bodů)');
          a.say(
            '„Skvělá volba! Tahle kráska tě nezklame. Klíčky jsou v zapalování — a pro vlastní dobro si nezapomeň koupit navigačního droida v Droids-B-Us!“',
            'Tiny',
            'tiny'
          );
        },
      },
      {
        label: '✨ Chci ten levný červený sporťák vlevo (90 BZ)',
        action: (a) => buyScamShip(a),
      },
      {
        label: '❌ Ještě se rozhlédnu',
        action: () => {},
      },
    ],
  });
}

function boardSpaceship(api: import('../types').GameAPI): void {
  if (!api.state.flags.shipBought) {
    api.say('Hej! Ta loď ještě není tvoje — promluv si nejdřív s Tinym!');
    return;
  }
  if (!api.state.flags.droidBought) {
    api.saveCheckpoint();
    api.ask({
      speaker: 'Kokpit lodi',
      portrait: 'computer',
      text: 'POZOR! V lodi chybí navigační droid! Opravdu chceš vzlétnout naslepo bez navigace?',
      choices: [
        {
          label: '🚀 Odstartovat naslepo',
          action: (a) => {
            a.die(
              'ZTRACEN V HLUBOKÉM VESMÍRU!',
              'Vzlétl jsi bez navigačního droida a po třech hodinách bloudění ti došlo palivo uprostřed ničeho. Dobrou noc, Rogere.',
              'Tip: Před odletem si kup navigačního droida NAV-201 v obchodě Droids-B-Us!'
            );
          },
        },
        {
          label: '🔙 Vylézt a koupit droida',
          action: () => {},
        },
      ],
    });
    return;
  }
  if (!api.hasItem('jetpack')) {
    api.say('Počkej! Na přistání u trupu Deltauru budeš potřebovat Jetpack — nezapomeň prodat vznášedlo překupníkovi na ulici!');
    return;
  }
  api.playSfx('explosion');
  api.say(
    'NAV-201 zaměřil souřadnice a tvoje rezavá kocábka se s řevem odlepila od písku Kerony!\n\nPo krátkém hyperprostorovém skoku se před tebou zjevila kolosální silueta sárienské válečné lodi DELTAUR. Zaparkoval jsi ve stínu trupu, oblékl skafandr a připnul Jetpack. Čas na infiltraci!',
    'Akt II dokončen!',
    'narrator',
    () => {
      api.state.roger.outfit = 'spacesuit';
      api.goToRoom('deltaur_hull', { x: 48, y: 146 });
    }
  );
}
