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
  // Rich SCI0 EGA dithered desert sunset sky matching kerona_crash.jpg!
  ditherRect(ctx, 0, 0, VIEW_W, 14, '#0000AA', '#AA00AA');
  ditherRect(ctx, 0, 14, VIEW_W, 16, '#AA00AA', '#AA0000');
  ditherRect(ctx, 0, 30, VIEW_W, 16, '#AA0000', '#FF5555');
  ditherRect(ctx, 0, 46, VIEW_W, 16, '#AA5500', '#FF5555');
  ditherRect(ctx, 0, 62, VIEW_W, 18, '#AA5500', '#FFFF55');
  // Twin glowing suns
  circle(ctx, 212, 28, 15, 'rgba(255,255,85,0.35)');
  circle(ctx, 212, 28, 10, '#FFFF55');
  circle(ctx, 212, 28, 6, '#FFFFFF');
  circle(ctx, 248, 44, 10, 'rgba(255,255,85,0.35)');
  circle(ctx, 248, 44, 6, '#FFFF55');
  circle(ctx, 248, 44, 3, '#FFFFFF');
  // Jagged black-outlined canyon mesas
  poly(ctx, [[0, 82], [0, 56], [26, 52], [44, 72], [72, 68], [94, 82]], '#000000');
  poly(ctx, [[0, 81], [0, 58], [25, 54], [43, 73], [71, 69], [91, 81]], '#AA5500');
  poly(ctx, [[110, 82], [132, 60], [168, 58], [186, 74], [204, 82]], '#000000');
  poly(ctx, [[112, 81], [133, 62], [167, 60], [184, 75], [200, 81]], '#882818');
  // Sand floor with EGA checkerboard dithering
  ditherRect(ctx, 0, 80, VIEW_W, VIEW_H - 80, '#AA5500', '#D87830');
  for (let y = 96; y < VIEW_H; y += 22) {
    line(ctx, 0, y, VIEW_W, y + 6, '#6E2A14', 1);
  }
  const dust = Math.floor(time * 28) % VIEW_W;
  rect(ctx, dust, 94, 5, 1, '#FFFF55');
}

export const ACT2_ROOMS: RoomDef[] = [
  // 6. KERONA CRASH SITE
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
          'Únikový modul zaryl přídí do rozpáleného oranžového písku. Zázrakem jsi přežil! Nad obzorem žhnou dvě slunce pouštní planety Kerona. Než vyrazíš na východ do pouště, pořádně prohlédni vrak modulu.',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'kerona_crash')) {
        drawDetailedKeronaSky(ctx, time);
      }
      // Subtle animated smoke rising from crashed pod
      for (let i = 0; i < 3; i++) {
        const sy = 62 - ((time * 12 + i * 14) % 34);
        const sx = 122 + Math.sin(time * 2 + i) * 5;
        circle(ctx, sx, sy, 3 + (i % 2), 'rgba(60,50,55,0.45)');
      }
      // Red Survival Kit peeking beside pod if not yet searched!
      if (!state.flags.podSearched) {
        orect(ctx, 64, 126, 15, 10, '#AA0000');
        rect(ctx, 70, 128, 3, 6, '#FFFFFF');
        rect(ctx, 68, 129, 7, 2, '#FFFFFF');
      }
      // Glinting reflective glass shard on cracked windshield if not yet taken!
      if (!state.flags.glassTaken) {
        const glint = Math.sin(time * 8) > 0 ? '#FFFFFF' : '#55FFFF';
        poly(ctx, [[122, 104], [131, 99], [129, 110]], '#000000');
        poly(ctx, [[123, 104], [130, 101], [128, 109]], glint);
      }
      // Subtle east arrow sign in sand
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
          api.giveItem('water_capsule');
          api.giveItem('knife');
          api.addScore('take_survival_kit', 5, 'Získal jsi Sadu přežití (+5 bodů)');
          api.say(
            'Vybalil jsi Sadu přežití! Našel jsi v ní:\n• Kapsli dehydratované vody („Stačí kapka slin a vybuchne v 500 litrů vody!“)\n• Xenónský armádní nůž!'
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
          api.say('Opatrně jsi vylomil reflexní střep skla z čelního okna. Jako zrcátko proti laserům by byl k nezaplacení!');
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
        id: 'east_desert',
        name: 'Stezka na východ do kaňonu',
        aliases: ['vychod', 'východ', 'kanon', 'kaňon', 'doprava', 'east'],
        rect: { x: 282, y: 120, w: 38, h: 62 },
        walkTo: { x: 300, y: 152 },
        cursor: 'exit',
        walkLabel: 'Vyrazit na východ do kaňonu',
        onLook: (api) => api.say('Písečná stezka vede na východ k obří kostře a skalním jeskyním.'),
        onWalk: (api) => api.goToRoom('kerona_desert', { x: 32, y: 152 }),
        onDo: (api) => api.goToRoom('kerona_desert', { x: 32, y: 152 }),
      },
    ],
    hint: (s) => {
      if (!s.flags.podSearched) return 'Klikni na vrak modulu a vezmi červenou Sadu přežití.';
      if (!s.flags.glassTaken) return 'Vylom lesklý Střep skla z prasklého průzoru modulu!';
      return 'Vyraz doprava (na východ) směrem do pouštního kaňonu.';
    },
  },

  // 7. KERONA DESERT & SKELETON (Detailed SCI0 EGA Pixel Art!)
  {
    id: 'kerona_desert',
    act: 2,
    title: 'Kerona – Údolí kostry',
    subtitle: 'Kaňon před jeskyněmi',
    music: 'kerona',
    walkBounds: { minX: 16, maxX: 304, minY: 122, maxY: 174, scaleMin: 0.8, scaleMax: 1.08 },
    defaultSpawn: { x: 32, y: 152 },
    onEnter: (api) => {
      api.state.hazard.spiderX = 290;
      api.state.hazard.spiderY = 126;
    },
    onUpdate: (api, dt, elapsed) => {
      if (elapsed > 1.8) {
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
            'Tip: Rychle seber magnet z vraku robota u kostry a zmiz do jeskyně vpravo!'
          );
        }
      }
    },
    renderBg: (ctx, state, time) => {
      drawDetailedKeronaSky(ctx, time);

      // Jagged black-outlined cliff wall with dark cave mouth on right!
      poly(ctx, [[226, 156], [238, 66], [268, 52], [320, 48], [320, 162]], '#000000');
      poly(ctx, [[228, 155], [240, 68], [269, 54], [320, 50], [320, 160]], '#7C2C1A');
      poly(ctx, [[244, 155], [254, 74], [320, 68], [320, 156]], '#581E12');
      // Dark cave mouth
      ellipse(ctx, 286, 128, 25, 29, '#000000');
      ellipse(ctx, 286, 134, 18, 20, '#0E0812');

      // Massive black-outlined sun-bleached alien ribcage skeleton!
      ellipse(ctx, 146, 138, 56, 10, 'rgba(0,0,0,0.32)');
      for (let i = 0; i < 5; i++) {
        const rx = 98 + i * 16;
        line(ctx, rx, 138, rx - 5, 98, '#000000', 5);
        line(ctx, rx - 5, 98, rx + 9, 93, '#000000', 5);
        line(ctx, rx, 137, rx - 5, 99, '#FFFFFF', 3);
        line(ctx, rx - 5, 99, rx + 8, 94, '#E8DEC0', 3);
      }
      ellipse(ctx, 184, 124, 16, 12, '#000000');
      ellipse(ctx, 184, 124, 14, 10, '#F0E6CC');
      circle(ctx, 187, 122, 3, '#000000');

      // Wrecked metallic probe droid in foreground holding the Strong Magnet!
      ellipse(ctx, 136, 158, 17, 7, '#000000');
      ellipse(ctx, 136, 158, 15, 5, '#555555');
      orect(ctx, 127, 147, 18, 9, '#AAAAAA');
      if (!state.flags.magnetTaken) {
        orect(ctx, 131, 144, 10, 7, '#FF5555');
        rect(ctx, 131, 144, 3, 3, '#FFFFFF');
        rect(ctx, 138, 144, 3, 3, '#FFFFFF');
      }
    },
    renderFg: (ctx, state, time) => {
      drawSpiderDroid(ctx, state.hazard.spiderX, state.hazard.spiderY, time);
    },
    hotspots: [
      {
        id: 'skeleton',
        name: 'Obří mimozemská kostra',
        aliases: ['kostra', 'kostru', 'kosti', 'lebka', 'skeleton'],
        rect: { x: 92, y: 90, w: 108, h: 50 },
        walkTo: { x: 146, y: 146 },
        onLook: (api) => api.say('Ostatky obřího pouštního tvora. Doufejme, že jeho bráškové dnes nemají hlad.'),
      },
      {
        id: 'wrecked_droid',
        name: 'Vrak průzkumného droida',
        aliases: ['magnet', 'vrak', 'droid', 'robot', 'trosky'],
        rect: { x: 118, y: 140, w: 38, h: 24 },
        walkTo: { x: 136, y: 162 },
        doLabel: (s) => (s.flags.magnetTaken ? 'Prohledat vrak' : 'Vymontovat Silný magnet'),
        onLook: (api) =>
          api.say(
            api.state.flags.magnetTaken
              ? 'Rozbitý průzkumný droid. Magnet už sis z něj vymontoval.'
              : 'V písku leží rozbitý droid. V jeho otevřeném boku se leskne silný průmyslový MAGNET!'
          ),
        onDo: (api) => {
          if (api.state.flags.magnetTaken) {
            api.say('Už jsi magnet vzal. Rychle odtud, než tě dožene pavoučí droid!');
            return;
          }
          api.state.flags.magnetTaken = true;
          api.giveItem('magnet');
          api.addScore('take_magnet', 5, 'Získal jsi Silný magnet (+5 bodů)');
          api.say('Rychle jsi vypáčil Silný magnet z rozbitého droida! Ten se bude určitě hodit v civilizaci... teď ale zdrhej před tím pavoučím droidem!');
        },
        onUseItem: (api, item) => {
          if (item === 'knife' && !api.state.flags.magnetTaken) {
            api.state.flags.magnetTaken = true;
            api.giveItem('magnet');
            api.addScore('take_magnet', 5, 'Získal jsi Silný magnet (+5 bodů)');
            api.say('Xenónským nožem jsi bleskově uvolnil Silný magnet z vraku droida!');
            return true;
          }
          return false;
        },
      },
      {
        id: 'cave_entrance',
        name: 'Vchod do podzemních jeskyní',
        aliases: ['jeskyne', 'jeskyně', 'jeskyni', 'vchod', 'dolu', 'cave'],
        rect: { x: 256, y: 96, w: 58, h: 64 },
        walkTo: { x: 278, y: 150 },
        cursor: 'exit',
        walkLabel: 'Vejít do jeskyně',
        onLook: (api) => api.say('Tmavý vchod do hlubokých podzemních jeskyní Kerony. Tam tě pavoučí droid nenásleduje.'),
        onWalk: (api) => api.goToRoom('kerona_cave', { x: 40, y: 156 }),
        onDo: (api) => api.goToRoom('kerona_cave', { x: 40, y: 156 }),
      },
      {
        id: 'west_crash',
        name: 'Zpět k místu havárie',
        aliases: ['zpet', 'zpět', 'havarie', 'vrak modulu', 'zapad', 'west'],
        rect: { x: 0, y: 118, w: 24, h: 64 },
        walkTo: { x: 18, y: 152 },
        cursor: 'exit',
        walkLabel: 'Vrátit se k vraku modulu',
        onWalk: (api) => api.goToRoom('kerona_crash', { x: 290, y: 152 }),
        onDo: (api) => api.goToRoom('kerona_crash', { x: 290, y: 152 }),
      },
    ],
    hint: (s) =>
      !s.flags.magnetTaken
        ? 'Rychle klikni na vrak droida u kostry, vymontuj Silný magnet a uteč do jeskyně vpravo!'
        : 'Utíkej vpravo do vchodu jeskyně!',
  },

  // 8. KERONA UNDERGROUND CAVE (Detailed SCI0 EGA Cavern!)
  {
    id: 'kerona_cave',
    act: 2,
    title: 'Kerona – Jeskyně Stařešiny',
    subtitle: 'Kyselinové krápníky & Prastarý hologram',
    music: 'kerona',
    walkBounds: { minX: 16, maxX: 304, minY: 126, maxY: 174, scaleMin: 0.84, scaleMax: 1.08 },
    defaultSpawn: { x: 40, y: 156 },
    onUpdate: (api, dt) => {
      api.state.hazard.acidDropY += dt * 42;
      if (api.state.hazard.acidDropY > 156) {
        api.state.hazard.acidDropY = 48;
      }
      if (
        Math.abs(api.state.roger.x - 96) < 9 &&
        api.state.hazard.acidDropY > 128 &&
        api.state.hazard.acidDropY < 150
      ) {
        api.playSfx('acid');
        api.die(
          'ROZPUŠTĚN JESKYNNÍ KYSELINOU!',
          'Kapka žíravé keronianské kyseliny ti přistála přesně na temeni. Za dvě sekundy z tebe zbyla jen bublající loužička s blonďatou patkou.',
          'Tip: Počkej, až zelená kapka spadne na zem, a pak rychle přeběhni dál!'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      ditherRect(ctx, 0, 0, VIEW_W, 122, '#281834', '#181022');
      // Layered jagged black-outlined cave stalactites!
      for (let sx = 0; sx < VIEW_W; sx += 30) {
        const h = 34 + ((sx * 7) % 24);
        poly(ctx, [[sx, 0], [sx + 12, h], [sx + 26, 0]], '#000000');
        poly(ctx, [[sx + 2, 0], [sx + 12, h - 3], [sx + 23, 0]], '#3E284A');
      }
      // Glowing cyan alien crystal clusters
      poly(ctx, [[118, 118], [126, 84], [136, 118]], '#000000');
      poly(ctx, [[120, 118], [126, 88], [133, 118]], '#00AAAA');
      poly(ctx, [[127, 118], [134, 94], [140, 118]], '#55FFFF');

      // Rocky dithered cavern floor
      ditherRect(ctx, 0, 122, VIEW_W, VIEW_H - 122, '#4E323C', '#38222C');
      rect(ctx, 0, 122, VIEW_W, 2, '#000000');

      // Glowing green acid stalactite & puddle at x=96
      poly(ctx, [[86, 0], [96, 52], [106, 0]], '#000000');
      poly(ctx, [[89, 0], [96, 48], [103, 0]], '#00AA00');
      ellipse(ctx, 96, 156, 12, 4, '#000000');
      ellipse(ctx, 96, 156, 10, 3, '#55FF55');
      circle(ctx, 96, state.hazard.acidDropY, 4, '#000000');
      circle(ctx, 96, state.hazard.acidDropY, 3, '#55FF55');

      // Stone Elder Pedestal + Animated Hologram!
      orect(ctx, 158, 118, 32, 12, '#686078');
      orect(ctx, 162, 114, 24, 5, '#8A829C');
      orect(ctx, 168, 112, 12, 3, '#55FFFF');
      drawElderHologram(ctx, 174, 114, time);

      // Hidden Skimmer bay opens after Orat!
      if (state.flags.skimmerUnlocked) {
        orect(ctx, 198, 66, 44, 54, '#0C121E');
        strokeRect(ctx, 198, 66, 44, 54, '#55FFFF');
        drawSkimmer(ctx, 220, 106, time, false);
      }

      // Laser barrier emitters at x=252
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

      // West daylight exit & East Orat tunnel
      ellipse(ctx, 10, 140, 14, 26, '#000000');
      ellipse(ctx, 9, 140, 11, 22, '#AA5500');
      ellipse(ctx, 306, 140, 16, 26, '#000000');
    },
    hotspots: [
      {
        id: 'exit_desert',
        name: 'Východ zpět do pouště',
        aliases: ['ven', 'poust', 'poušť', 'zpet', 'zpět', 'zapad', 'west'],
        rect: { x: 0, y: 112, w: 26, h: 62 },
        walkTo: { x: 20, y: 152 },
        cursor: 'exit',
        walkLabel: 'Vyjít zpět do pouště',
        onWalk: (api) => api.goToRoom('kerona_desert', { x: 268, y: 152 }),
        onDo: (api) => api.goToRoom('kerona_desert', { x: 268, y: 152 }),
      },
      {
        id: 'elder_hologram',
        name: 'Hologram Stařešiny z Kerony',
        aliases: ['staresina', 'stařešina', 'hologram', 'hlava', 'elder', 'ctecku', 'podstavec'],
        rect: { x: 152, y: 66, w: 46, h: 66 },
        walkTo: { x: 162, y: 144 },
        talkLabel: 'Promluvit se Stařešinou',
        doLabel: (s) =>
          s.inventory.includes('orat_tooth')
            ? 'Ukázat Oratův zub'
            : s.inventory.includes('cartridge') && !s.flags.cartridgeDecoded
              ? 'Vložit Datovou kazetu'
              : 'Promluvit se Stařešinou',
        onLook: (api) =>
          api.say('Průsvitný modrý hologram prastarého keronianského Stařešiny. V jeho kamenném podstavci je čtečka datových kazet.'),
        onTalk: (api) => talkToElder(api),
        onDo: (api) => talkToElder(api),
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
        doLabel: (s) =>
          s.flags.laserDeflected
            ? 'Zkontrolovat odražený laser'
            : s.inventory.includes('glass')
              ? 'Odrazit laser Střepem skla'
              : 'Sáhnout na laser',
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
          if (api.hasItem('glass')) {
            deflectLaser(api);
          } else {
            api.playSfx('laser');
            api.die(
              'ROZŘÍZNUT LASEREM VEJPŮL!',
              'Zkusil jsi sáhnout do laserového paprsku holou rukou. Teď je z Rogera dvoudílná skládačka.',
              'Tip: Potřebuješ reflexní Střep skla z havarovaného únikového modulu!'
            );
          }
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
        rect: { x: 196, y: 66, w: 48, h: 56 },
        walkTo: { x: 218, y: 134 },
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
        return 'Klikni na Hologram Stařešiny a vlož Datovou kazetu (nebo ji na něj přetáhni z batohu).';
      }
      if (!s.flags.laserDeflected) {
        return 'Použij Střep skla na červenou laserovou bariéru vpravo!';
      }
      if (!s.flags.oratDead) {
        return 'Projdi tunelem vpravo do Oratova doupěte a zbav se příšery!';
      }
      if (!s.flags.skimmerUnlocked) {
        return 'Ukaž Oratův zub Hologramu Stařešiny — odemkne ti vznášedlo!';
      }
      return 'Nasedni do vznášedla (Skimmer) v zadním výklenku a vyraz do Ulence Flats!';
    },
  },

  // 9. ORAT'S LAIR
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
          'Tip: Drž se v bezpečné vzdálenosti a použij na Orata Kapsli dehydratované vody z batohu!'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'kerona_orat')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#261828', '#140c16');
      }
      // Animated SQ3 Black-Outlined ORAT monster!
      drawOrat(ctx, 228, 148, time, state.flags.oratDead);
      if (state.flags.oratDead && !state.flags.oratToothTaken) {
        poly(ctx, [[216, 144], [226, 139], [223, 155]], '#000000');
        poly(ctx, [[217, 145], [224, 141], [222, 153]], '#FFFFFF');
      }
    },
    hotspots: [
      {
        id: 'exit_cave',
        name: 'Zpět do jeskyně Stařešiny',
        aliases: ['zpet', 'zpět', 'jeskyne', 'jeskyně', 'vlevo', 'west'],
        rect: { x: 0, y: 100, w: 38, h: 72 },
        walkTo: { x: 26, y: 152 },
        cursor: 'exit',
        walkLabel: 'Vrátit se do jeskyně Stařešiny',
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
        doLabel: (s) => (s.inventory.includes('water_capsule') ? 'Hodit Kapsli dehydratované vody' : 'Zkusit zahnat Orata'),
        visible: (s) => !s.flags.oratDead,
        onLook: (api) =>
          api.say(
            'Obrovská, odporná a neustále slintající příšera Orat! Její obří tlama je plná slin a zhltne všechno, co do ní hodíš.'
          ),
        onTalk: (api) => api.say('„Hodný Orat, sedni!“ Orat jen hlasitě zařval a pocákal tě slinami.'),
        onDo: (api) => {
          if (api.hasItem('water_capsule')) {
            throwWaterAtOrat(api);
          } else {
            api.say('Holýma rukama na tohle monstrum nepůjdeš! Potřebuješ něco ze Sady přežití, co mu v žaludku udělá rozruch.');
          }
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
      if (!s.flags.oratDead) return 'Hoď na Orata Kapsli dehydratované vody (klikni na něj nebo přetáhni vodu z batohu)!';
      if (!s.flags.oratToothTaken) return 'Seber Oratův zub z podlahy!';
      return 'Vrať se vlevo do jeskyně Stařešiny a ukaž mu Oratův zub!';
    },
  },

  // 10. SKIMMER DESERT RIDE MINI-GAME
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
      if (h.skimmerProgress >= 100) {
        completeSkimmerRide(api);
      }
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

  // 11. ULENCE FLATS – STREET
  {
    id: 'ulence_street',
    act: 2,
    title: 'Ulence Flats – Hlavní ulice',
    subtitle: 'Pouštní kosmoport na Keroně',
    music: 'kerona',
    walkBounds: { minX: 16, maxX: 304, minY: 128, maxY: 174, scaleMin: 0.84, scaleMax: 1.08 },
    defaultSpawn: { x: 64, y: 158 },
    onEnter: (api, from) => {
      if (from === 'kerona_skimmer') {
        api.say(
          'Dorazil jsi do zaprášeného kosmoportu Ulence Flats! Vlevo je vesmírný bar, vpravo Tinyho bazar vesmírných lodí. Uprostřed ulice postává podezřelý překupník, který obdivně pokukuje po tvém vznášedle.',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'ulence_street')) {
        drawDetailedKeronaSky(ctx, time);
      }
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
        id: 'to_shop',
        name: 'Tinyho bazar vesmírných lodí',
        aliases: ['bazar', 'obchod', 'tiny', 'lode', 'lodě', 'shop', 'droids'],
        rect: { x: 204, y: 66, w: 80, h: 66 },
        walkTo: { x: 244, y: 138 },
        cursor: 'exit',
        walkLabel: 'Vejít do Tinyho bazaru',
        onLook: (api) => api.say('„Tinyho bazar ojetých vesmírných lodí & Droids-B-Us – záruka až za práh kosmoportu!“'),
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
      return 'Jdi vpravo do Tinyho bazaru koupit navigačního droida a vesmírnou loď!';
    },
  },

  // 12. ULENCE FLATS – BAR & SLOTS-O-DEATH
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
      // Animated 3-eyed Bartender behind the bar!
      drawAlienBartender(ctx, 114, 102, time);
      // Animated Alien Cantina Band on the neon stage!
      drawAlienBand(ctx, 224, 108, time);
      // Magnet stuck to the side of Slots-O-Death if rigged!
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
        onLook: (api) => api.say('Tihle chlapíci hrají ten nejlepší chiptune jazz v celém sektoru! Podezřele připomínají jednu slavnou kapelu z předaleké galaxie...'),
        onTalk: (api) => api.say('„Zahrajte něco od Sierry!“ Kapela jen pokývla tykadly a zrychlila tempo.'),
      },
      {
        id: 'slot_machine',
        name: 'Hrací automat Slots-O-Death',
        aliases: ['automat', 'slots', 'hraci automat', 'hrací automat', 'bedna', 'slot'],
        rect: { x: 266, y: 58, w: 50, h: 98 },
        walkTo: { x: 260, y: 154 },
        doLabel: (s) => (s.flags.slotRigged ? 'Roztočit cinknutý automat!' : 'Hrát na automatu (5 BZ)'),
        onLook: (api) =>
          api.say(
            api.state.flags.slotRigged
              ? 'Tvůj Silný magnet je přicvaknutý na boku automatu! Teď válce padají podezřele výhodně...'
              : 'Legendární hrací automat „SLOTS-O-DEATH“. Pozor — tři lebky tě doslova usmaží! Šance na férovou výhru je skoro nulová, ledaže bys nějak ovlivnil jeho kovové válce...'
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
            api.say('Nenápadně jsi přicvakl Silný magnet na bok automatu! Cítíš, jak se vnitřní mechanismus poslušně natočil na jackpot. Zkus si teď zahrát!');
            return true;
          }
          return false;
        },
      },
    ],
    hint: (s) => {
      if (!s.flags.slotRigged && s.inventory.includes('magnet')) {
        return 'Použij Silný magnet z batohu (klikni nebo přetáhni) na hrací automat vpravo!';
      }
      if (!s.flags.slotWon) {
        return 'Klikni na hrací automat vpravo a vyhraj 250 Buckazoidů!';
      }
      return 'Máš dost Buckazoidů! Vrať se na ulici a zajdi do Tinyho bazaru vpravo.';
    },
  },

  // 13. TINY'S USED SPACESHIPS & DROIDS-B-US
  {
    id: 'ulence_shop',
    act: 2,
    title: 'Ulence Flats – Tinyho bazar & Droids-B-Us',
    subtitle: 'Ojeté lodě & navigační droidi',
    music: 'kerona',
    walkBounds: { minX: 16, maxX: 300, minY: 132, maxY: 174, scaleMin: 0.84, scaleMax: 1.08 },
    defaultSpawn: { x: 42, y: 158 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'ulence_shop')) {
        drawDetailedKeronaSky(ctx, time);
      }
      // Display NAV-201 droid in booth window if not yet bought!
      if (!state.flags.droidBought) {
        orect(ctx, 68, 92, 16, 20, '#55FFFF');
        orect(ctx, 71, 96, 10, 4, '#FF5555');
        rect(ctx, 71, 104, 10, 4, '#55FF55');
      }
      // Animated Tiny the salesman!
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
        id: 'droid_booth',
        name: 'Stánek Droids-B-Us (NAV-201)',
        aliases: ['droid', 'robot', 'nav', 'nav-201', 'stanek', 'stánek', 'droids'],
        rect: { x: 40, y: 60, w: 74, h: 68 },
        walkTo: { x: 78, y: 142 },
        doLabel: (s) => (s.flags.droidBought ? 'Prohlédnout stánek' : 'Koupit droida NAV-201 (50 BZ)'),
        onLook: (api) =>
          api.say(
            api.state.flags.droidBought
              ? 'Navigačního droida NAV-201 už máš v batohu.'
              : 'Ve výloze stojí spolehlivý navigační droid NAV-201 za pouhých 50 Buckazoidů! Bez navigačního droida bys k lodi Deltaur nikdy netrefil.'
          ),
        onTalk: (api) => buyNavDroid(api),
        onDo: (api) => buyNavDroid(api),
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
        name: 'Ojetá vesmírná loď',
        aliases: ['lod', 'loď', 'raketa', 'ship', 'spaceship', 'kocabka'],
        rect: { x: 186, y: 76, w: 112, h: 66 },
        walkTo: { x: 224, y: 150 },
        doLabel: (s) => (s.flags.shipBought ? 'Nastoupit a letět k Deltauru!' : 'Prohlédnout loď'),
        onLook: (api) =>
          api.say(
            api.state.flags.shipBought
              ? 'Tvoje zbrusu „nová“ ojetá vesmírná loď! Připravena k odletu na sárienský křižník Deltaur.'
              : 'Rezavá, ale překvapivě rychlá kosmická kocábka. Tiny za ni chce 200 Buckazoidů.'
          ),
        onDo: (api) => boardSpaceship(api),
        onWalk: (api) => boardSpaceship(api),
      },
    ],
    hint: (s) => {
      if (!s.flags.droidBought) return 'Kup si navigačního droida NAV-201 ve stánku vlevo (50 Buckazoidů).';
      if (!s.flags.shipBought) return 'Promluv si s Tinym a kup si vesmírnou loď (200 Buckazoidů). Peníze vyhraješ v Baru na automatu s magnetem!';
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
  if (api.hasItem('orat_tooth')) {
    giveOratToothToElder(api);
    return;
  }
  if (api.hasItem('cartridge') && !api.state.flags.cartridgeDecoded) {
    decodeCartridgeAtElder(api);
    return;
  }
  const extra = api.state.flags.cartridgeDecoded
    ? `\n\n(Kód k Hvězdnému generátoru: ${api.state.selfDestructCode})`
    : '\n\n(Pokud máš z lodi Arcada Datovou kazetu, vlož ji do mého podstavce — rozluštím ji!)';
  api.say(
    `„Vítej, cizinče z hvězd! Jsem Stařešina z Kerony. Potřebuješ-li se dostat do kosmoportu Ulence Flats, věnuji ti naše pouštní vznášedlo — ale nejdřív nás zbav lidožravé příšery ORAT ve východním tunelu a přines důkaz její porážky!“${extra}`,
    'Stařešina z Kerony',
    'elder'
  );
}

function decodeCartridgeAtElder(api: import('../types').GameAPI): void {
  api.playSfx('beep');
  api.state.flags.cartridgeDecoded = true;
  api.addScore('decode_cartridge', 10, 'Rozluštil jsi Datovou kazetu (+10 bodů)');
  api.say(
    `Vložil jsi Datovou kazetu do prastaré čtečky Stařešiny! Hologram ožil schématem Hvězdného generátoru:\n\n„POZOR! Sárieni odvezli Hvězdný generátor na válečnou loď DELTAUR. Jediný způsob, jak zabránit zničení planety Xenon, je zadat do generátoru nouzový AUTODESTRUKČNÍ KÓD: ${api.state.selfDestructCode}! Zapsal jsem ti ho do Deníku.“`,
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
  if (!api.state.flags.cartridgeDecoded) {
    api.state.flags.cartridgeDecoded = true;
  }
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
      'Tip: Nejdřív odraz laser pomocí Střepu skla z havarovaného modulu!'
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
            'Kopnul jsi do sebe zářivě zelené Keronianské pivo. Oči se ti na chvíli protočily, uši zapískaly... ale u vedlejšího stolu jsi zaslechl opilé pašeráky:\n\n„Sárienský křižník DELTAUR kotví v sektoru 7! A ten automat tady v rohu je zmanipulovaný... leda by mu někdo na bok přiložil silný magnet!“',
            'Tříoký barman',
            'barman'
          );
        },
      },
      {
        label: '🗣️ Zeptat se na sárienskou loď Deltaur',
        action: (a) => {
          a.say(
            '„Deltaur? To je obří sárienská bitevní loď! Jestli se k ní chceš dostat, zajdi k Tinymu na konci ulice pro loď a navigačního droida. A na cestu kolem trupu budeš potřebovat skafandr a jetpack!“',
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
            a.say('Nemáš dost Buckazoidů! Zkus vydělat v baru na hracím automatu (s pomocí magnetu!).');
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

function talkToTiny(api: import('../types').GameAPI): void {
  if (api.state.flags.shipBought) {
    api.say('„Loď je tvoje, hochu! Stačí nasednout a stisknout start. Reklamace nepřijímáme!“', 'Tiny', 'tiny');
    return;
  }
  api.ask({
    speaker: 'Tiny – Král ojetých lodí',
    portrait: 'tiny',
    text: `„Nazdar, příteli! Tuhle krásnou vesmírnou loď s minimálním náletem (jen 4 miliony světelných let!) ti nechám za kamarádských 200 Buckazoidů! Máš u sebe ${api.state.buckazoids} BZ.“`,
    choices: [
      {
        label: '🚀 Koupit vesmírnou loď (200 BZ)',
        action: (a) => {
          if (a.state.buckazoids < 200) {
            a.say(
              '„Kdepak, kamaráde, na dluh neprodávám! Zkus štěstí v Baru U Droidů na hracím automatu.“',
              'Tiny',
              'tiny'
            );
            return;
          }
          a.state.buckazoids -= 200;
          a.state.flags.shipBought = true;
          a.addScore('buy_ship', 5, 'Koupil jsi vesmírnou loď! (+5 bodů)');
          a.say(
            '„Plácneme si! Klíčky jsou v zapalování. A pro vlastní dobro si před odletem nezapomeň koupit navigačního droida tady vedle!“',
            'Tiny',
            'tiny'
          );
        },
      },
      {
        label: '❌ Ještě našetřím',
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
              'Tip: Před odletem si kup navigačního droida NAV-201 v Droids-B-Us!'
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
    api.say('Počkej! Na přistání u trupu Deltauru budeš určitě potřebovat Jetpack — nezapomeň prodat vznášedlo překupníkovi na ulici!');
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
