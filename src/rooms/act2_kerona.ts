import { RoomDef } from '../types';
import {
  VIEW_H,
  VIEW_W,
  circle,
  ditherRect,
  drawAlienBartender,
  drawElderHologram,
  drawEscapePod,
  drawGradientBands,
  drawOrat,
  drawSkimmer,
  drawSpiderDroid,
  drawTinySalesman,
  drawUsedSpaceship,
  ellipse,
  line,
  poly,
  rect,
  strokeRect,
} from '../engine/pixel';

function drawKeronaSky(ctx: CanvasRenderingContext2D, time: number): void {
  drawGradientBands(ctx, 0, 0, VIEW_W, 82, ['#581c38', '#8a3038', '#be4e30', '#e07a38', '#f0a850']);
  // Twin Kerona suns!
  circle(ctx, 232, 34, 15, '#ffe880');
  circle(ctx, 232, 34, 11, '#fff8c8');
  circle(ctx, 266, 22, 8, '#ffd068');
  circle(ctx, 266, 22, 5, '#fff0b0');
  // Distant red rock mesas
  poly(ctx, [[0, 82], [28, 56], [76, 56], [98, 82]], '#782c24');
  poly(ctx, [[120, 82], [148, 48], [190, 48], [216, 82]], '#8a3428');
  poly(ctx, [[244, 82], [268, 60], [320, 60], [320, 82]], '#702820');
  // Sand horizon
  ditherRect(ctx, 0, 82, VIEW_W, VIEW_H - 82, '#d88240', '#c46e32');
  // Desert dunes shimmer
  ellipse(ctx, 80, 126, 70, 12, '#e4924c');
  ellipse(ctx, 240, 146, 90, 16, '#c87234');
  // Heat wave speck
  const dust = Math.floor(time * 25) % VIEW_W;
  rect(ctx, dust, 94, 4, 1, 'rgba(255,220,160,0.45)');
}

export const ACT2_ROOMS: RoomDef[] = [
  // 6. KERONA CRASH SITE
  {
    id: 'kerona_crash',
    act: 2,
    title: 'Kerona – Místo havárie',
    subtitle: 'Vyprahlá poušť dvou sluncí',
    music: 'kerona',
    walkBounds: { minX: 16, maxX: 306, minY: 112, maxY: 172, scaleMin: 0.78, scaleMax: 1.08 },
    defaultSpawn: { x: 112, y: 156 },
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
      drawKeronaSky(ctx, time);
      // Crashed escape pod
      drawEscapePod(ctx, 114, 126, true, time);
      // Glinting piece of glass near windshield if not taken
      if (!state.flags.glassTaken) {
        const glint = Math.sin(time * 8) > 0.2 ? '#ffffff' : '#80e8ff';
        poly(ctx, [[122, 128], [130, 124], [128, 134]], glint);
      }
      // Red survival kit box peeking out if not taken
      if (!state.flags.podSearched) {
        rect(ctx, 82, 132, 12, 8, '#d83030');
        rect(ctx, 87, 134, 2, 4, '#ffffff');
        rect(ctx, 85, 135, 6, 2, '#ffffff');
      }
      // Desert rocks & cacti
      ellipse(ctx, 36, 152, 14, 7, '#8c3c24');
      ellipse(ctx, 272, 118, 16, 8, '#964228');
      // East exit signpost / trail arrow
      rect(ctx, 294, 136, 20, 4, '#ffe898');
      poly(ctx, [[310, 132], [318, 138], [310, 144]], '#ffe898');
    },
    hotspots: [
      {
        id: 'survival_kit',
        name: 'Vrak modulu a sada přežití',
        aliases: ['vrak', 'modul', 'sada', 'sadu', 'preziti', 'přežití', 'kit', 'pod'],
        rect: { x: 74, y: 102, w: 46, h: 40 },
        walkTo: { x: 96, y: 146 },
        onLook: (api) =>
          api.say(
            api.state.flags.podSearched
              ? 'Z kdysi elegantního únikového modulu zbyla jen hromada kouřícího šrotu. Už jsi z něj vybral sadu přežití.'
              : 'Z pootevřeného boku havarovaného modulu vykukuje červená Sada přežití! Mohla by se hodit.'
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
        rect: { x: 118, y: 114, w: 28, h: 26 },
        walkTo: { x: 134, y: 144 },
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
        rect: { x: 0, y: 110, w: 22, h: 66 },
        walkTo: { x: 18, y: 144 },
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
        name: 'Cesta na východ do kaňonu',
        aliases: ['vychod', 'východ', 'kanon', 'kaňon', 'doprava', 'east'],
        rect: { x: 282, y: 108, w: 38, h: 68 },
        walkTo: { x: 300, y: 144 },
        cursor: 'exit',
        onLook: (api) => api.say('Písečná stezka vede na východ k obří kostře a skalním jeskyním.'),
        onWalk: (api) => api.goToRoom('kerona_desert', { x: 32, y: 146 }),
        onDo: (api) => api.goToRoom('kerona_desert', { x: 32, y: 146 }),
      },
    ],
    hint: (s) => {
      if (!s.flags.podSearched) return 'Prohledej červenou Sadu přežití u vraku modulu (ikona Ruka).';
      if (!s.flags.glassTaken) return 'Vezmi lesklý Střep skla z prasklého okna modulu!';
      return 'Vyraz doprava (na východ) směrem do pouštního kaňonu.';
    },
  },

  // 7. KERONA DESERT & SKELETON (SPIDER DROID HAZARD!)
  {
    id: 'kerona_desert',
    act: 2,
    title: 'Kerona – Údolí kostry',
    subtitle: 'Kaňon před jeskyněmi',
    music: 'kerona',
    walkBounds: { minX: 16, maxX: 304, minY: 112, maxY: 172, scaleMin: 0.78, scaleMax: 1.08 },
    defaultSpawn: { x: 32, y: 146 },
    onEnter: (api) => {
      api.state.hazard.spiderX = 290;
      api.state.hazard.spiderY = 122;
    },
    onUpdate: (api, dt, elapsed) => {
      // Spider droid patrols and slowly homes in on Roger!
      if (elapsed > 1.5) {
        const dx = api.state.roger.x - api.state.hazard.spiderX;
        const dy = api.state.roger.y - api.state.hazard.spiderY;
        const dist = Math.hypot(dx, dy);
        if (dist > 1) {
          const speed = 15; // Slow enough to easily grab magnet and escape!
          api.state.hazard.spiderX += (dx / dist) * speed * dt;
          api.state.hazard.spiderY += (dy / dist) * speed * dt;
        }
        if (dist < 16) {
          api.playSfx('explosion');
          api.die(
            'ZNIČEN PAVOUČÍM DROIDEM!',
            'Sárienský lovecký pavoučí droid tě dostihl a provedl na tobě rychlou autodestrukční objímku.',
            'Tip: Nezůstávej stát na jednom místě! Rychle seber magnet z vraku robota u kostry a zmiz do jeskyně vpravo!'
          );
        }
      }
    },
    renderBg: (ctx, state, time) => {
      drawKeronaSky(ctx, time);
      // Cave entrance cliffs on right
      poly(ctx, [[236, 152], [248, 66], [320, 62], [320, 158]], '#6e2e20');
      poly(ctx, [[252, 150], [262, 74], [320, 74], [320, 152]], '#582218');
      // Dark cave mouth
      ellipse(ctx, 286, 128, 22, 26, '#140c14');
      ellipse(ctx, 286, 134, 18, 18, '#0a060a');

      // Giant alien ribcage skeleton!
      for (let i = 0; i < 5; i++) {
        const rx = 104 + i * 16;
        line(ctx, rx, 136, rx - 4, 100, '#efe6cc', 3);
        line(ctx, rx - 4, 100, rx + 8, 96, '#d8ccaa', 3);
      }
      ellipse(ctx, 182, 126, 14, 10, '#e8dec0'); // skull
      circle(ctx, 185, 124, 3, '#381c18');

      // Wrecked probe droid near skeleton holding the Strong Magnet!
      ellipse(ctx, 136, 154, 14, 6, '#505868');
      rect(ctx, 128, 145, 16, 8, '#707c90');
      if (!state.flags.magnetTaken) {
        // Red U-magnet glinting!
        rect(ctx, 132, 144, 8, 6, '#e82828');
        rect(ctx, 132, 144, 3, 2, '#e0e8f0');
        rect(ctx, 137, 144, 3, 2, '#e0e8f0');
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
        rect: { x: 98, y: 92, w: 96, h: 48 },
        walkTo: { x: 146, y: 142 },
        onLook: (api) => api.say('Ostatky obřího pouštního tvora. Doufejme, že jeho bráškové dnes nemají hlad.'),
      },
      {
        id: 'wrecked_droid',
        name: 'Vrak průzkumného droida (Magnet)',
        aliases: ['magnet', 'vrak', 'droid', 'robot', 'trosky'],
        rect: { x: 120, y: 140, w: 34, h: 22 },
        walkTo: { x: 136, y: 158 },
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
          api.say('Rychle jsi vypáčil Silný magnet z rozbitého droida! Ten se bude určitě hodit v nějaké civilizaci... teď ale zdrhej před tím pavoučím droidem!');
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
        id: 'spider_droid',
        name: 'Sárienský pavoučí droid',
        aliases: ['pavouk', 'pavouci droid', 'pavoučí droid', 'spider'],
        rect: { x: 0, y: 0, w: 0, h: 0 }, // dynamic hint via parser
        visible: () => false,
        onLook: (api) => api.say('Sárienský lovecký pavoučí droid! Sleduje tě po písku — rozhodně se k němu nepřibližuj!'),
      },
      {
        id: 'cave_entrance',
        name: 'Vchod do podzemních jeskyní',
        aliases: ['jeskyne', 'jeskyně', 'jeskyni', 'vchod', 'dolu', 'cave'],
        rect: { x: 260, y: 98, w: 54, h: 58 },
        walkTo: { x: 278, y: 146 },
        cursor: 'exit',
        onLook: (api) => api.say('Tmavý vchod do hlubokých podzemních jeskyní Kerony. Tam tě pavoučí droid nenásleduje.'),
        onWalk: (api) => api.goToRoom('kerona_cave', { x: 40, y: 152 }),
        onDo: (api) => api.goToRoom('kerona_cave', { x: 40, y: 152 }),
      },
      {
        id: 'west_crash',
        name: 'Zpět k místu havárie',
        aliases: ['zpet', 'zpět', 'havarie', 'vrak modulu', 'zapad', 'west'],
        rect: { x: 0, y: 112, w: 22, h: 66 },
        walkTo: { x: 18, y: 148 },
        cursor: 'exit',
        onWalk: (api) => api.goToRoom('kerona_crash', { x: 292, y: 146 }),
        onDo: (api) => api.goToRoom('kerona_crash', { x: 292, y: 146 }),
      },
    ],
    hint: (s) =>
      !s.flags.magnetTaken
        ? 'Rychle seber Silný magnet z rozbitého droida u kostry a utíkej do jeskyně vpravo, než tě chytí pavoučí droid!'
        : 'Utíkej vpravo do vchodu jeskyně!',
  },

  // 8. KERONA UNDERGROUND CAVE (ACID, LASER, ELDER HOLOGRAM & SKIMMER BAY)
  {
    id: 'kerona_cave',
    act: 2,
    title: 'Kerona – Jeskyně Stařešiny',
    subtitle: 'Kyselinové krápníky & Prastarý hologram',
    music: 'kerona',
    walkBounds: { minX: 16, maxX: 304, minY: 120, maxY: 170, scaleMin: 0.82, scaleMax: 1.06 },
    defaultSpawn: { x: 40, y: 152 },
    onUpdate: (api, dt) => {
      // Dripping green acid drop at x = 96!
      api.state.hazard.acidDropY += dt * 42;
      if (api.state.hazard.acidDropY > 152) {
        api.state.hazard.acidDropY = 46;
      }
      // Acid splash check (generous safe timing!)
      if (
        Math.abs(api.state.roger.x - 96) < 10 &&
        api.state.hazard.acidDropY > 124 &&
        api.state.hazard.acidDropY < 146
      ) {
        api.playSfx('acid');
        api.die(
          'ROZPUŠTĚN JESKYNNÍ KYSELINOU!',
          'Kapka žíravé keronianské kyseliny ti přistála přesně na temeni. Za dvě sekundy z tebe zbyla jen bublající loužička s blonďatou patkou.',
          'Tip: Počkej, až zelená kapka spadne na zem u x=96, a pak rychle přeběhni dál!'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      // Dark rocky alien cavern
      rect(ctx, 0, 0, VIEW_W, VIEW_H, '#1a1220');
      ditherRect(ctx, 0, 18, VIEW_W, 104, '#362438', '#2a1c2e');
      // Glowing cyan mineral crystals
      poly(ctx, [[120, 96], [126, 74], [134, 96]], '#38b8d8');
      poly(ctx, [[128, 96], [135, 80], [140, 96]], '#68e8ff');
      poly(ctx, [[222, 92], [228, 72], [234, 92]], '#38b8d8');
      // Stalactites on ceiling
      for (let sx = 24; sx < VIEW_W; sx += 36) {
        poly(ctx, [[sx, 0], [sx + 10, 44 + (sx % 12)], [sx + 20, 0]], '#241828');
      }
      // Cave floor
      ditherRect(ctx, 0, 118, VIEW_W, VIEW_H - 118, '#4a323e', '#3c2632');

      // Acid puddle & dripping stalactite at x = 96
      poly(ctx, [[88, 0], [96, 48], [104, 0]], '#324828');
      ellipse(ctx, 96, 152, 10, 3, '#58e848');
      circle(ctx, 96, state.hazard.acidDropY, 3, '#88ff68');

      // Ancient laser barrier blocking the eastern tunnel (at x = 250)
      rect(ctx, 244, 42, 12, 8, '#586878');
      rect(ctx, 244, 154, 12, 6, '#586878');
      if (!state.flags.laserDeflected) {
        rect(ctx, 249, 50, 3, 104, '#ff2838');
        rect(ctx, 248, 50, 5, 104, 'rgba(255,40,56,0.28)');
      } else {
        // Deflected laser hitting rock safely via glass shard!
        line(ctx, 250, 50, 250, 126, '#ff2838', 2);
        line(ctx, 250, 126, 224, 92, '#ff6868', 2);
        poly(ctx, [[246, 124], [254, 122], [252, 130]], '#98f0ff');
      }

      // Elder Hologram pedestal in center!
      drawElderHologram(ctx, 174, 118, time);

      // Hidden Skimmer bay door at back-left-center (opens after Orat!)
      if (state.flags.skimmerUnlocked) {
        rect(ctx, 198, 66, 42, 52, '#121824');
        strokeRect(ctx, 198, 66, 42, 52, '#48e8ff');
        drawSkimmer(ctx, 219, 104, time, false);
      }

      // East tunnel to Orat's Lair
      ellipse(ctx, 304, 136, 16, 24, '#0c0810');
      // West exit back to desert
      ellipse(ctx, 12, 136, 14, 24, '#8a3c28');
    },
    hotspots: [
      {
        id: 'exit_desert',
        name: 'Východ zpět do pouště',
        aliases: ['ven', 'poust', 'poušť', 'zpet', 'zpět', 'zapad', 'west'],
        rect: { x: 0, y: 108, w: 26, h: 60 },
        walkTo: { x: 20, y: 148 },
        cursor: 'exit',
        onWalk: (api) => api.goToRoom('kerona_desert', { x: 268, y: 148 }),
        onDo: (api) => api.goToRoom('kerona_desert', { x: 268, y: 148 }),
      },
      {
        id: 'elder_hologram',
        name: 'Hologram Stařešiny z Kerony',
        aliases: ['staresina', 'stařešina', 'hologram', 'hlava', 'elder', 'ctecku', 'podstavec'],
        rect: { x: 152, y: 66, w: 46, h: 66 },
        walkTo: { x: 162, y: 140 },
        onLook: (api) =>
          api.say('Průsvitný modrý hologram prastarého keronianského Stařešiny. V jeho kamenném podstavci je dokonce čtečka datových kazet!'),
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
        rect: { x: 240, y: 46, w: 20, h: 112 },
        walkTo: { x: 232, y: 144 },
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
        rect: { x: 196, y: 66, w: 46, h: 56 },
        walkTo: { x: 218, y: 128 },
        visible: (s) => s.flags.skimmerUnlocked,
        onLook: (api) => api.say('Nablýskané pouštní vznášedlo! Doveze tě přes kaňon až do kosmoportu Ulence Flats.'),
        onDo: (api) => launchSkimmerRide(api),
        onWalk: (api) => launchSkimmerRide(api),
      },
      {
        id: 'to_orat',
        name: 'Tunel do Oratova doupěte',
        aliases: ['tunel', 'orat', 'doupe', 'doupě', 'vychod', 'východ', 'east'],
        rect: { x: 274, y: 106, w: 46, h: 60 },
        walkTo: { x: 288, y: 146 },
        cursor: 'exit',
        onLook: (api) => api.say('Z temného tunelu na východě se ozývá hrozivé vrčení a mlaskání.'),
        onWalk: (api) => enterOratTunnel(api),
        onDo: (api) => enterOratTunnel(api),
      },
    ],
    hint: (s) => {
      if (!s.flags.cartridgeDecoded && s.inventory.includes('cartridge')) {
        return 'Použij Datovou kazetu na Hologram Stařešiny (nebo si s ním promluv), abys zjistil autodestrukční kód!';
      }
      if (!s.flags.laserDeflected) {
        return 'Použij Střep skla na červenou laserovou bariéru vpravo, ať projdeš k Oratovi!';
      }
      if (!s.flags.oratDead) {
        return 'Projdi tunelem vpravo do Oratova doupěte a zbav se příšery!';
      }
      if (!s.flags.skimmerUnlocked) {
        return 'Ukaž (použij) Oratův zub na Hologram Stařešiny — odemkne ti vznášedlo!';
      }
      return 'Nasedni do vznášedla (Skimmer) v zadní výklenku a vyraz do Ulence Flats!';
    },
  },

  // 9. ORAT'S LAIR
  {
    id: 'kerona_orat',
    act: 2,
    title: 'Kerona – Oratovo doupě',
    subtitle: 'Hluboká jeskyně pod pouští',
    music: 'kerona',
    walkBounds: { minX: 20, maxX: 260, minY: 122, maxY: 170, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 46, y: 152 },
    onUpdate: (api) => {
      // If Roger walks right into living Orat's jaws -> eaten!
      if (!api.state.flags.oratDead && api.state.roger.x > 176) {
        api.playSfx('death');
        api.die(
          'SEŽRÁN PŘÍŠEROU ORAT!',
          'Přišel jsi k hladovému Oratovi na dosah tlamy. Chutnal jsi jako kuře v údržbářské kombinéze.',
          'Tip: Drž se v bezpečné vzdálenosti a hoď do Oratovy tlamy něco z tvé Sady přežití (co prudce expanduje ve vlhku!).'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      rect(ctx, 0, 0, VIEW_W, VIEW_H, '#16101a');
      ditherRect(ctx, 0, 12, VIEW_W, 110, '#302030', '#241826');
      ditherRect(ctx, 0, 118, VIEW_W, VIEW_H - 118, '#422c34', '#34222a');
      // Bones scattered on floor
      line(ctx, 132, 158, 146, 154, '#e8e0c8', 2);
      line(ctx, 158, 162, 170, 166, '#d8d0b8', 2);
      // Exit tunnel left
      ellipse(ctx, 14, 136, 16, 26, '#0c0810');
      // ORAT!
      drawOrat(ctx, 224, 144, time, state.flags.oratDead);
      // Giant gleaming Orat Tooth left behind after explosion!
      if (state.flags.oratDead && !state.flags.oratToothTaken) {
        poly(ctx, [[214, 142], [222, 138], [220, 152]], '#fff4d0');
      }
    },
    hotspots: [
      {
        id: 'exit_cave',
        name: 'Zpět do jeskyně Stařešiny',
        aliases: ['zpet', 'zpět', 'jeskyne', 'jeskyně', 'vlevo', 'west'],
        rect: { x: 0, y: 106, w: 30, h: 66 },
        walkTo: { x: 26, y: 148 },
        cursor: 'exit',
        onWalk: (api) => api.goToRoom('kerona_cave', { x: 274, y: 146 }),
        onDo: (api) => api.goToRoom('kerona_cave', { x: 274, y: 146 }),
      },
      {
        id: 'orat_monster',
        name: 'Příšera Orat',
        aliases: ['orat', 'orata', 'prisera', 'příšera', 'monstrum', 'tlamu', 'monster'],
        rect: { x: 184, y: 104, w: 78, h: 58 },
        walkTo: { x: 124, y: 150 },
        visible: (s) => !s.flags.oratDead,
        onLook: (api) =>
          api.say(
            'Obrovská, odporná a neustále slintající příšera Orat! Její obří tlama je plná slin a zhltne všechno, co do ní hodíš.'
          ),
        onTalk: (api) => api.say('„Hodný Orat, sedni!“ Orat jen hlasitě zařval a pocákal tě slinami.'),
        onDo: (api) => api.say('Holýma rukama na tohle monstrum nepůjdeš! Zkus do jeho slintající tlamy něco hodit z inventáře.'),
        onSmell: (api) => api.say('Zápach z Oratovy tlamy by dokázal odbarvit i lodní trup.'),
        onUseItem: (api, item) => {
          if (item === 'water_capsule') {
            api.playSfx('explosion');
            api.removeItem('water_capsule');
            api.state.flags.oratDead = true;
            api.addScore('kill_orat', 15, 'Zneškodnil jsi Orata! (+15 bodů)');
            api.say(
              'Hodil jsi Kapsli dehydratované vody přímo do Oratovy slintající tlamy!\n\nOrat ji chňapl... na vteřinu ztuhl... nafoukl se jako obří zelený balón... a PRÁSK! V gejzíru vody a zeleného slizu z Orata zbyl jen obří zub na podlaze!'
            );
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
        rect: { x: 204, y: 132, w: 32, h: 28 },
        walkTo: { x: 204, y: 152 },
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
      if (!s.flags.oratDead) {
        return 'Použij Kapsli dehydratované vody (z inventáře) na příšeru Orat!';
      }
      if (!s.flags.oratToothTaken) {
        return 'Seber Oratův zub z podlahy!';
      }
      return 'Vrať se vlevo do jeskyně Stařešiny a ukaž mu Oratův zub!';
    },
  },

  // 10. SKIMMER DESERT RIDE MINI-GAME!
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
      h.skimmerProgress += dt * 6.5; // ~15 seconds ride!
      const speed = 95;
      for (const rock of h.skimmerRocks) {
        rock.y += speed * dt;
        if (rock.y > VIEW_H + 20) {
          rock.y = -18 - Math.random() * 55;
          rock.x = 34 + Math.random() * (VIEW_W - 68);
          rock.r = 9 + Math.random() * 6;
        }
        // Collision check
        const dist = Math.hypot(rock.x - h.skimmerX, rock.y - 144);
        if (dist < rock.r + 10) {
          rock.y = -40;
          h.skimmerHp -= 1;
          api.playSfx('explosion');
          if (h.skimmerHp <= 0) {
            api.die(
              'HAVÁRIE VZNÁŠEDLA!',
              'Narazil jsi v plné rychlosti do pouštního balvanu. Tvoje vznášedlo se rozletělo na milion součástek.',
              'Tip: Můžeš klikat na levý/pravý okraj, používat šipky ←/→, nebo stisknout „Autopilot“ v rohu.'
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
      // Top-down scrolling orange desert!
      ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#d88240', '#c87234');
      // Scrolling sand tracks
      const scroll = Math.floor(time * 130) % 24;
      for (let y = -24; y < VIEW_H + 24; y += 24) {
        rect(ctx, 18, y + scroll, 4, 12, '#a85224');
        rect(ctx, 298, y + scroll, 4, 12, '#a85224');
        rect(ctx, 110, y + scroll, 2, 8, '#e89c58');
        rect(ctx, 210, y + scroll, 2, 8, '#e89c58');
      }
      // Rocks
      for (const rock of state.hazard.skimmerRocks) {
        ellipse(ctx, rock.x + 2, rock.y + 3, rock.r, rock.r * 0.75, 'rgba(0,0,0,0.3)');
        ellipse(ctx, rock.x, rock.y, rock.r, rock.r * 0.78, '#783420');
        ellipse(ctx, rock.x - 2, rock.y - 2, rock.r * 0.65, rock.r * 0.48, '#9a482c');
      }
      // Player Skimmer!
      drawSkimmer(ctx, state.hazard.skimmerX, 144, time, true);

      // HUD progress bar & shields
      rect(ctx, 8, 6, 120, 14, 'rgba(16,20,30,0.8)');
      strokeRect(ctx, 8, 6, 120, 14, '#f0c848');
      rect(ctx, 12, 10, Math.min(112, (state.hazard.skimmerProgress / 100) * 112), 6, '#48e880');
      // Shield hearts/bars
      for (let i = 0; i < 3; i++) {
        rect(ctx, 136 + i * 14, 8, 10, 10, i < state.hazard.skimmerHp ? '#38c8ff' : '#303848');
      }
      // Autopilot / Skip button rendered in top-right!
      rect(ctx, 232, 6, 80, 15, '#283858');
      strokeRect(ctx, 232, 6, 80, 15, '#98e0ff');
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 8px monospace';
      ctx.fillText('AUTOPILOT >>', 240, 16);
    },
    hotspots: [
      {
        id: 'skip_skimmer',
        name: 'Zapnout Autopilot (přeskočit jízdu)',
        aliases: ['autopilot', 'preskocit', 'přeskočit', 'skip'],
        rect: { x: 230, y: 4, w: 84, h: 19 },
        onDo: (api) => completeSkimmerRide(api),
        onWalk: (api) => completeSkimmerRide(api),
      },
    ],
    hint: () => 'Řiď vznášedlo šipkami ← / → (nebo klikáním vlevo/vpravo), případně klikni na „AUTOPILOT >>“ v pravém horním rohu.',
  },

  // 11. ULENCE FLATS – STREET
  {
    id: 'ulence_street',
    act: 2,
    title: 'Ulence Flats – Hlavní ulice',
    subtitle: 'Pouštní kosmoport na Keroně',
    music: 'kerona',
    walkBounds: { minX: 16, maxX: 304, minY: 120, maxY: 172, scaleMin: 0.82, scaleMax: 1.08 },
    defaultSpawn: { x: 64, y: 152 },
    onEnter: (api, from) => {
      if (from === 'kerona_skimmer') {
        api.say(
          'Dorazil jsi do zaprášeného kosmoportu Ulence Flats! Tady najdeš vesmírný bar a bazar s ojetými loděmi. Na ulici postává podezřelý překupník, který obdivně pokukuje po tvém zaparkovaném vznášedle.',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      drawKeronaSky(ctx, time);
      // Left building: Alien Cantina ("BAR")
      rect(ctx, 18, 42, 108, 78, '#7a4838');
      strokeRect(ctx, 18, 42, 108, 78, '#4a2820');
      // Glowing neon sign
      const neon = Math.sin(time * 6) > -0.6 ? '#ff48c8' : '#782058';
      rect(ctx, 34, 48, 76, 16, '#181420');
      strokeRect(ctx, 34, 48, 76, 16, neon);
      ctx.fillStyle = neon;
      ctx.font = 'bold 10px monospace';
      ctx.fillText('BAR U DROIDU', 38, 60);
      // Bar doorway
      rect(ctx, 56, 76, 32, 44, '#1a1018');
      strokeRect(ctx, 56, 76, 32, 44, '#c88048');

      // Right building: Tiny's Used Spaceships
      rect(ctx, 182, 46, 122, 74, '#586078');
      strokeRect(ctx, 182, 46, 122, 74, '#2c3244');
      rect(ctx, 192, 52, 102, 16, '#142030');
      strokeRect(ctx, 192, 52, 102, 16, '#48e8ff');
      ctx.fillStyle = '#ffe848';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('TINYHO BAZAR', 206, 63);
      // Entrance arch
      rect(ctx, 224, 78, 40, 42, '#282028');
      strokeRect(ctx, 224, 78, 40, 42, '#ffe848');

      // Parked skimmer (if not yet sold)
      if (!state.flags.skimmerSold) {
        drawSkimmer(ctx, 152, 114, time, false);
      }

      // Shady alien trader standing near middle
      if (!state.flags.skimmerSold) {
        // Long trenchcoat alien
        ellipse(ctx, 152, 140, 8, 3, 'rgba(0,0,0,0.4)');
        rect(ctx, 146, 116, 12, 24, '#483858');
        ellipse(ctx, 152, 111, 5, 6, '#90b870');
        rect(ctx, 147, 107, 10, 3, '#282034'); // hat brim
        rect(ctx, 149, 103, 6, 4, '#282034');
      }
    },
    hotspots: [
      {
        id: 'to_bar',
        name: 'Vesmírný bar „U Droidů“',
        aliases: ['bar', 'kantina', 'hospoda', 'cantina', 'dvere'],
        rect: { x: 46, y: 66, w: 50, h: 56 },
        walkTo: { x: 72, y: 126 },
        cursor: 'exit',
        onLook: (api) => api.say('Z baru zní živá mimozemská hudba a cinkání výherních automatů.'),
        onWalk: (api) => api.goToRoom('ulence_bar', { x: 44, y: 152 }),
        onDo: (api) => api.goToRoom('ulence_bar', { x: 44, y: 152 }),
      },
      {
        id: 'to_shop',
        name: 'Tinyho bazar vesmírných lodí',
        aliases: ['bazar', 'obchod', 'tiny', 'lode', 'lodě', 'shop', 'droids'],
        rect: { x: 210, y: 70, w: 64, h: 52 },
        walkTo: { x: 244, y: 126 },
        cursor: 'exit',
        onLook: (api) => api.say('„Tinyho bazar ojetých vesmírných lodí & Droids-B-Us – záruka až za práh kosmoportu!“'),
        onWalk: (api) => api.goToRoom('ulence_shop', { x: 42, y: 152 }),
        onDo: (api) => api.goToRoom('ulence_shop', { x: 42, y: 152 }),
      },
      {
        id: 'shady_trader',
        name: 'Podezřelý překupník',
        aliases: ['prekupnik', 'překupník', 'obchodnik', 'obchodník', 'muz', 'muž', 'trader', 'vznasedlo', 'skimmer'],
        rect: { x: 138, y: 98, w: 30, h: 46 },
        walkTo: { x: 132, y: 146 },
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
        return 'Zajdi do Baru vlevo a zkus vyhrát Buckazoidy na hracím automatu (použij na něj Silný magnet!).';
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
    walkBounds: { minX: 20, maxX: 296, minY: 120, maxY: 170, scaleMin: 0.84, scaleMax: 1.08 },
    defaultSpawn: { x: 44, y: 152 },
    renderBg: (ctx, state, time) => {
      rect(ctx, 0, 0, VIEW_W, VIEW_H, '#1c1224');
      ditherRect(ctx, 0, 14, VIEW_W, 104, '#36223e', '#2c1a34');
      // Floor
      ditherRect(ctx, 0, 118, VIEW_W, VIEW_H - 118, '#462c38', '#38222c');

      // Exit door on far left
      rect(ctx, 10, 56, 28, 62, '#281820');
      strokeRect(ctx, 10, 56, 28, 62, '#c87840');

      // Bar counter in center-left
      rect(ctx, 56, 86, 114, 34, '#6e3a28');
      rect(ctx, 52, 82, 122, 6, '#9c5838');
      // Glowing alien bottles behind bar
      for (let i = 0; i < 6; i++) {
        rect(ctx, 64 + i * 16, 48, 8, 16, ['#40f0a0', '#ff50a0', '#48b8ff', '#ffe040', '#c060ff', '#ff7030'][i]);
      }
      // 3-eyed Bartender!
      drawAlienBartender(ctx, 112, 84, time);

      // Alien Cantina Band on stage (back right-center)
      rect(ctx, 180, 62, 56, 48, '#241430');
      strokeRect(ctx, 180, 62, 56, 48, '#ff48c8');
      const bob = Math.sin(time * 9) * 2;
      // Musician 1 (blue sax)
      ellipse(ctx, 198, 80 + bob, 6, 7, '#4898e8');
      rect(ctx, 194, 86 + bob, 8, 14, '#284888');
      rect(ctx, 202, 84 + bob, 6, 8, '#f0c830');
      // Musician 2 (pink drummer)
      ellipse(ctx, 222, 82 - bob, 6, 7, '#e85898');
      rect(ctx, 218, 88 - bob, 8, 12, '#782858');

      // SLOTS-O-DEATH Machine on far right!
      rect(ctx, 254, 52, 46, 68, '#b82838');
      strokeRect(ctx, 254, 52, 46, 68, '#ffe048');
      rect(ctx, 260, 60, 34, 18, '#141824');
      // 3 reels
      const colors = ['#ffe040', '#48e8ff', '#ff48c8'];
      for (let r = 0; r < 3; r++) {
        rect(ctx, 263 + r * 10, 63, 8, 12, '#f8f8f0');
        rect(ctx, 265 + r * 10, 67, 4, 4, colors[(r + Math.floor(time * 2)) % 3]);
      }
      // Pull lever
      rect(ctx, 300, 68, 4, 20, '#c0cad8');
      circle(ctx, 302, 66, 4, '#ff3030');
      // Magnet stuck to side if rigged!
      if (state.flags.slotRigged) {
        rect(ctx, 250, 86, 6, 8, '#e82828');
        rect(ctx, 250, 86, 2, 3, '#e0e8f0');
      }
    },
    hotspots: [
      {
        id: 'exit_street',
        name: 'Dveře na ulici Ulence Flats',
        aliases: ['ven', 'ulice', 'dvere', 'dveře', 'zpet', 'zpět', 'exit'],
        rect: { x: 8, y: 54, w: 32, h: 68 },
        walkTo: { x: 26, y: 132 },
        cursor: 'exit',
        onWalk: (api) => api.goToRoom('ulence_street', { x: 72, y: 134 }),
        onDo: (api) => api.goToRoom('ulence_street', { x: 72, y: 134 }),
      },
      {
        id: 'bartender',
        name: 'Tříoký barman',
        aliases: ['barman', 'bar', 'pivo', 'ale', 'bartender', 'obsluha'],
        rect: { x: 88, y: 54, w: 48, h: 66 },
        walkTo: { x: 112, y: 130 },
        onLook: (api) => api.say('Tříoký mimozemský barman zručně leští sklenice chapadlem.'),
        onTalk: (api) => talkToBarman(api),
        onDo: (api) => talkToBarman(api),
      },
      {
        id: 'band',
        name: 'Mimozemská kapela',
        aliases: ['kapela', 'hudba', 'hudebnici', 'band'],
        rect: { x: 180, y: 62, w: 56, h: 50 },
        walkTo: { x: 204, y: 128 },
        onLook: (api) => api.say('Tihle chlapíci hrají ten nejlepší chiptune jazz v celém sektoru! Podezřele připomínají jednu slavnou kapelu z předaleké galaxie...'),
        onTalk: (api) => api.say('„Zahrajte něco od Sierry!“ Kapela jen pokývla tykadly a zrychlila tempo.'),
      },
      {
        id: 'slot_machine',
        name: 'Hrací automat Slots-O-Death',
        aliases: ['automat', 'slots', 'hraci automat', 'hrací automat', 'bedna', 'slot'],
        rect: { x: 248, y: 50, w: 58, h: 74 },
        walkTo: { x: 266, y: 130 },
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
        return 'Použij Silný magnet (z inventáře) na hrací automat vpravo — pak zaručeně vyhraješ Buckazoidy!';
      }
      if (!s.flags.slotWon) {
        return 'Klikni rukou na hrací automat vpravo a roztoč válce pro výhru 250 Buckazoidů!';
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
    walkBounds: { minX: 16, maxX: 300, minY: 120, maxY: 170, scaleMin: 0.82, scaleMax: 1.08 },
    defaultSpawn: { x: 42, y: 152 },
    renderBg: (ctx, state, time) => {
      drawKeronaSky(ctx, time);
      // Pennant flags strung across lot!
      line(ctx, 20, 44, 300, 48, '#303848');
      for (let fx = 30; fx < 295; fx += 24) {
        poly(
          ctx,
          [[fx, 45], [fx + 10, 46], [fx + 5, 58]],
          ['#ff3848', '#ffe840', '#40e8ff', '#58f078'][(fx / 24) % 4]
        );
      }

      // Droids-B-Us booth on left-center
      rect(ctx, 44, 62, 68, 56, '#384c68');
      strokeRect(ctx, 44, 62, 68, 56, '#90c8f0');
      ctx.fillStyle = '#80f0ff';
      ctx.font = 'bold 8px monospace';
      ctx.fillText('DROIDS-B-US', 50, 74);
      // Display NAV-201 droid if not yet bought
      if (!state.flags.droidBought) {
        rect(ctx, 68, 86, 18, 22, '#60a8c8');
        rect(ctx, 72, 91, 10, 4, '#ff3838');
        rect(ctx, 71, 100, 12, 4, '#40f080');
      }

      // Tiny the salesman!
      drawTinySalesman(ctx, 150, 128, time);

      // Used Spaceship on right!
      drawUsedSpaceship(ctx, 240, 118, time);
    },
    hotspots: [
      {
        id: 'exit_street',
        name: 'Zpět na ulici Ulence Flats',
        aliases: ['ven', 'ulice', 'zpet', 'zpět', 'zapad', 'west'],
        rect: { x: 0, y: 114, w: 28, h: 64 },
        walkTo: { x: 20, y: 148 },
        cursor: 'exit',
        onWalk: (api) => api.goToRoom('ulence_street', { x: 244, y: 134 }),
        onDo: (api) => api.goToRoom('ulence_street', { x: 244, y: 134 }),
      },
      {
        id: 'droid_booth',
        name: 'Stánek Droids-B-Us (NAV-201)',
        aliases: ['droid', 'robot', 'nav', 'nav-201', 'stanek', 'stánek', 'droids'],
        rect: { x: 44, y: 62, w: 68, h: 60 },
        walkTo: { x: 78, y: 132 },
        onLook: (api) =>
          api.say(
            api.state.flags.droidBought
              ? 'Navigačního droida NAV-201 už máš v inventáři.'
              : 'Ve výloze stojí spolehlivý navigační droid NAV-201 za pouhých 50 Buckazoidů! Bez navigačního droida bys k lodi Deltaur nikdy netrefil.'
          ),
        onTalk: (api) => buyNavDroid(api),
        onDo: (api) => buyNavDroid(api),
      },
      {
        id: 'tiny_npc',
        name: 'Obchodník Tiny',
        aliases: ['tiny', 'obchodnik', 'obchodník', 'prodavac', 'prodavač', 'salesman'],
        rect: { x: 134, y: 84, w: 32, h: 48 },
        walkTo: { x: 144, y: 138 },
        onLook: (api) => api.say('Tiny ve svém legendárním kostkovaném saku. Z jeho úsměvu doslova kape poctivost... nebo spíš vyjetý olej.'),
        onTalk: (api) => talkToTiny(api),
        onDo: (api) => talkToTiny(api),
      },
      {
        id: 'used_ship',
        name: 'Ojetá vesmírná loď',
        aliases: ['lod', 'loď', 'raketa', 'ship', 'spaceship', 'kocabka'],
        rect: { x: 192, y: 86, w: 96, h: 54 },
        walkTo: { x: 220, y: 142 },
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
      if (!s.flags.shipBought) return 'Promluv si s Tinym a kup si vesmírnou loď (200 Buckazoidů). Pokud nemáš peníze, vyhraj je v Baru na automatu s magnetem!';
      return 'Nastup do své vesmírné lodi vpravo a vyraz k sárienskému křižníku Deltaur!';
    },
  },
];

// --- ACT II HELPER INTERACTIONS ---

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
    : '\n\n(Pokud máš z lodi Arcada Datovou kazetu, použij ji na můj podstavec — rozluštím ji!)';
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
    `Vložil jsi Datovou kazetu do prastaré čtečky Stařešiny! Hologram ožil schématem Hvězdného generátoru:\n\n„POZOR! Sárieni odvezli Hvězdný generátor na válečnou loď DELTAUR. Jediný způsob, jak zabránit zničení planety Xenon, je zadat do generátoru nouzový AUTODESTRUKČNÍ KÓD: ${api.state.selfDestructCode}! Zapiš si ho dobře!“`,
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
  api.goToRoom('kerona_orat', { x: 46, y: 152 });
}

function launchSkimmerRide(api: import('../types').GameAPI): void {
  api.saveCheckpoint();
  api.goToRoom('kerona_skimmer');
}

function completeSkimmerRide(api: import('../types').GameAPI): void {
  if (api.state.flags.skimmerCompleted) return;
  api.state.flags.skimmerCompleted = true;
  api.addScore('finish_skimmer', 5, 'Dojel jsi do Ulence Flats (+5 bodů)');
  api.goToRoom('ulence_street', { x: 64, y: 152 });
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
      api.goToRoom('deltaur_hull', { x: 46, y: 132 });
    }
  );
}
