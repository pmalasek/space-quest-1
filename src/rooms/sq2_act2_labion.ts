import { RoomDef } from '../types';
import {
  VIEW_H,
  VIEW_W,
  circle,
  ditherRect,
  drawAlienSiren,
  drawCarnivorousPlant,
  drawSwampMonster,
  drawTerrorBeast,
  drawVohaulDroid,
  ellipse,
  line,
  orect,
  poly,
  rect,
  strokeRect,
} from '../engine/pixel';

function drawLabionJungleBackdrop(ctx: CanvasRenderingContext2D, time: number, dark = false): void {
  // Exotic purple-emerald alien jungle sky
  ditherRect(ctx, 0, 0, VIEW_W, 24, dark ? '#100820' : '#281048', dark ? '#181030' : '#481868');
  ditherRect(ctx, 0, 24, VIEW_W, 26, dark ? '#181834' : '#382868', dark ? '#102838' : '#205060');
  ditherRect(ctx, 0, 50, VIEW_W, 38, '#103838', '#082428');

  // Distant alien palms / giant canopies
  for (let i = 0; i < 6; i++) {
    const tx = 20 + i * 56;
    rect(ctx, tx, 28, 12, 74, '#1a2c24');
    rect(ctx, tx + 2, 28, 4, 74, '#2a4838');
    ellipse(ctx, tx + 6, 26, 26, 12, '#145834');
    ellipse(ctx, tx + 6, 22, 20, 8, '#288848');
  }

  // Lush jungle floor
  ditherRect(ctx, 0, 100, VIEW_W, VIEW_H - 100, '#1e4828', '#14341c');
  ditherRect(ctx, 0, 126, VIEW_W, VIEW_H - 126, '#3a4a24', '#2a3818');

  // Floating alien pollen spores
  for (let i = 0; i < 10; i++) {
    const sx = (i * 39 + Math.floor(time * 8)) % VIEW_W;
    const sy = 56 + ((i * 19 + Math.floor(Math.sin(time + i) * 6)) % 68);
    rect(ctx, sx, sy, 1, 1, i % 2 === 0 ? '#55FFFF' : '#FFFF55');
  }
}

export const SQ2_ACT2_ROOMS: RoomDef[] = [
  // 5. LABION - CRASHED PRISON SHUTTLE
  {
    id: 'sq2_labion_crash',
    game: 'sq2',
    act: 2,
    title: 'Labion – Místo havárie',
    subtitle: 'Vrak transportéru v mimozemské džungli',
    music: 'labion',
    walkBounds: { minX: 20, maxX: 300, minY: 132, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 162, y: 158 },
    onEnter: (api, from) => {
      if (from === 'sq2_prison_shuttle') {
        api.say(
          'Vysoukal ses z kouřícího vraku vězeňského transportéru! Strážný droid je na padrť a kolem tebe se rozprostírá divoká, jedovatá džungle planety Labion.\n\nMusíš najít cestu k Vohaulově orbitální rampě a zastavit jeho šílený plán s pojišťovacími agenty!',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      drawLabionJungleBackdrop(ctx, time);

      // Smoking crashed prison shuttle on the left
      poly(ctx, [[16, 134], [28, 86], [116, 94], [132, 134]], '#000000');
      poly(ctx, [[18, 132], [30, 88], [114, 96], [128, 132]], '#4a5268');
      poly(ctx, [[34, 92], [110, 99], [116, 114], [32, 112]], '#707c98');
      rect(ctx, 48, 98, 22, 10, '#102030');
      rect(ctx, 82, 102, 14, 16, '#181018');
      // Rising smoke puffs
      for (let i = 0; i < 4; i++) {
        const sy = 84 - ((time * 14 + i * 14) % 44);
        const sx = 64 + Math.sin(time * 2 + i) * 6;
        circle(ctx, sx, sy, 4 + (i % 2), 'rgba(70,70,85,0.55)');
      }

      // Parachute rope hanging from shuttle tail!
      if (!state.flags.sq2RopeTaken) {
        line(ctx, 116, 106, 128, 136, '#000000', 4);
        line(ctx, 116, 106, 128, 136, '#E0B870', 2);
        orect(ctx, 122, 132, 12, 8, '#C89850');
      }

      // Blue Stink-Berry Bush on the upper right
      ellipse(ctx, 246, 114, 28, 16, '#0c3c20');
      ellipse(ctx, 246, 110, 22, 12, '#1c6834');
      if (!state.flags.sq2BerriesTaken) {
        circle(ctx, 236, 108, 3, '#3868FF');
        circle(ctx, 248, 105, 3, '#5588FF');
        circle(ctx, 256, 112, 3, '#3868FF');
        circle(ctx, 242, 116, 3, '#5588FF');
      }

      // Path arrows: East (Deep Jungle) & South (Misty Swamp)
      poly(ctx, [[304, 144], [315, 150], [304, 156]], '#FFFF55');
      poly(ctx, [[154, 174], [160, 182], [166, 174]], '#55FFFF');
    },
    hotspots: [
      {
        id: 'shuttle_wreck',
        name: 'Vrak transportéru a padákové lano',
        aliases: ['vrak', 'transportér', 'transporter', 'lano', 'padak', 'padák', 'rope', 'shuttle'],
        rect: { x: 16, y: 84, w: 120, h: 56 },
        walkTo: { x: 118, y: 146 },
        doLabel: (s) => (s.flags.sq2RopeTaken ? 'Prohledat vrak' : 'Odříznout pevné lano z padáku'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2RopeTaken
              ? 'Z vězeňského transportéru už zůstala jen hromada horkého šrotu.'
              : 'Kouřící vrak vězeňského transportéru. Z jeho zádě visí pevné nylonové lano od brzdného padáku!'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2RopeTaken) {
            api.say('Nic dalšího v troskách není. Strážný droid je kompletně na kaši.');
            return;
          }
          api.state.flags.sq2RopeTaken = true;
          api.giveItem('sq2_rope');
          api.addScore('sq2_take_rope', 10, 'Získal jsi Pevné lano z padáku (+10 bodů)');
          api.say('Odvázal jsi pevné padákové lano a smotal ho do batohu. V džungli se lano vždycky hodí!');
        },
      },
      {
        id: 'berry_bush',
        name: 'Keř s modrými bobulemi',
        aliases: ['ker', 'keř', 'bobule', 'ovoce', 'berries', 'bush'],
        rect: { x: 218, y: 94, w: 56, h: 36 },
        walkTo: { x: 244, y: 138 },
        doLabel: (s) => (s.flags.sq2BerriesTaken ? 'Prohlédnout keř' : 'Natrhat modré bobule'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2BerriesTaken
              ? 'Exotický keř. Už máš plnou hrst jeho příšerně zapáchajících modrých bobulí.'
              : 'Hustý keř obsypaný zářivě modrými bobulemi. Už z dálky šíleně smrdí po bažinné síře!'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2BerriesTaken) {
            api.say('Další už nepotřebuješ, kapsy ti voní jako zkažený kompost i tak.');
            return;
          }
          api.state.flags.sq2BerriesTaken = true;
          api.giveItem('sq2_berries');
          api.addScore('sq2_take_berries', 10, 'Natrhal jsi Smradlavé modré bobule (+10 bodů)');
          api.say('Natrhal jsi hrst modrých bobulí! Rozmačkaná šťáva páchne tak děsivě, že by odradila i nejhladovější místní příšery.');
        },
        onSmell: (api) => api.say('FUJ! Jako kdyby někdo nechal vybuchnout továrnu na zkažená vejce.'),
      },
      {
        id: 'to_jungle',
        name: 'Cesta do Hluboké džungle (východ)',
        aliases: ['vychod', 'východ', 'dzungle', 'džungle', 'vpravo', 'east', 'jungle'],
        rect: { x: 288, y: 118, w: 32, h: 56 },
        walkTo: { x: 296, y: 150 },
        cursor: 'exit',
        walkLabel: 'Jít na východ do džungle',
        onLook: (api) => api.say('Zarostlá stezka vedoucí dál na východ do hluboké džungle Labionu.'),
        onWalk: (api) => api.goToRoom('sq2_labion_jungle', { x: 34, y: 154 }),
        onDo: (api) => api.goToRoom('sq2_labion_jungle', { x: 34, y: 154 }),
      },
      {
        id: 'to_swamp',
        name: 'Stezka k Mlžné bažině (jih)',
        aliases: ['jih', 'bazina', 'bažina', 'dolu', 'dolů', 'south', 'swamp'],
        rect: { x: 116, y: 168, w: 92, h: 16 },
        walkTo: { x: 160, y: 172 },
        cursor: 'exit',
        walkLabel: 'Jít na jih k bažině',
        onLook: (api) => api.say('Blátivá pěšina klesající k mlžné bažině na jihu.'),
        onWalk: (api) => api.goToRoom('sq2_labion_swamp', { x: 56, y: 148 }),
        onDo: (api) => api.goToRoom('sq2_labion_swamp', { x: 56, y: 148 }),
      },
    ],
    hint: (s) =>
      !s.flags.sq2RopeTaken || !s.flags.sq2BerriesTaken
        ? 'Seber Pevné lano z vraku transportéru a natrhej Smradlavé modré bobule z keře vpravo!'
        : 'Vydej se na jih k Mlžné bažině (pro zářící krystal) nebo na východ do Hluboké džungle!',
  },

  // 6. LABION - MISTY SWAMP
  {
    id: 'sq2_labion_swamp',
    game: 'sq2',
    act: 2,
    title: 'Labion – Mlžná bažina',
    subtitle: 'Bublající laguna a tajemná záře pod hladinou',
    music: 'labion',
    walkBounds: { minX: 20, maxX: 116, minY: 132, maxY: 174, scaleMin: 0.88, scaleMax: 1.08 },
    defaultSpawn: { x: 56, y: 148 },
    renderBg: (ctx, state, time) => {
      drawLabionJungleBackdrop(ctx, time, true);

      // Muddy shoreline on left
      poly(ctx, [[0, 118], [134, 118], [116, 184], [0, 184]], '#3a3420');
      poly(ctx, [[0, 126], [120, 126], [104, 184], [0, 184]], '#4c442a');

      // Deep bubbling teal-green swamp lagoon on right
      poly(ctx, [[122, 112], [320, 112], [320, 184], [104, 184]], '#0c3830');
      ditherRect(ctx, 124, 116, 196, 68, '#104c40', '#0a3028');

      // Underwater cyan glow where the Glow Gem rests!
      if (!state.flags.sq2GemTaken) {
        const pulse = 10 + Math.sin(time * 4) * 3;
        circle(ctx, 246, 152, pulse, 'rgba(85, 255, 255, 0.28)');
        circle(ctx, 246, 152, 4, '#55FFFF');
      }

      // Swamp Monster lurking in the water!
      drawSwampMonster(ctx, 206 + Math.sin(time * 1.1) * 14, 134, time);

      // Tall hollow reeds along the bank
      for (let i = 0; i < 6; i++) {
        const rx = 108 + i * 5;
        line(ctx, rx, 136, rx + Math.sin(time * 2 + i) * 2, 92 + (i % 3) * 6, '#389838', 2);
        if (!state.flags.sq2ReedTaken && i === 2) {
          line(ctx, rx, 136, rx, 88, '#88FF68', 2);
        }
      }

      // Back arrow (North)
      poly(ctx, [[48, 122], [56, 114], [64, 122]], '#FFFF55');
    },
    hotspots: [
      {
        id: 'swamp_reeds',
        name: 'Trs dutých rákosových stébel',
        aliases: ['rakos', 'rákos', 'steblo', 'stéblo', 'trubicka', 'reed', 'reeds'],
        rect: { x: 102, y: 84, w: 34, h: 56 },
        walkTo: { x: 100, y: 142 },
        doLabel: (s) => (s.flags.sq2ReedTaken ? 'Prohlédnout rákosí' : 'Utrhnout duté rákosové stéblo'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2ReedTaken
              ? 'Vysoké bažinné rákosí. Jedno pevné duté stéblo už máš v batohu.'
              : 'Vysoký trs dutých rákosových stébel. Jedno z nich by fungovalo jako perfektní šnorchl!'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2ReedTaken) {
            api.say('Jedno šnorchlovací stéblo ti bohatě stačí.');
            return;
          }
          api.state.flags.sq2ReedTaken = true;
          api.giveItem('sq2_reed');
          api.addScore('sq2_take_reed', 5, 'Získal jsi Duté rákosové stéblo (+5 bodů)');
          api.say('Utrhl jsi dlouhé duté rákosové stéblo! Teď můžeš dýchat i pod hladinou bažiny.');
        },
      },
      {
        id: 'swamp_water',
        name: 'Bublající bažina (Záře na dně)',
        aliases: ['bazina', 'bažina', 'voda', 'laguna', 'krystal', 'drahokam', 'zare', 'záře', 'swamp', 'water', 'dive'],
        rect: { x: 138, y: 114, w: 174, h: 66 },
        walkTo: { x: 112, y: 154 },
        doLabel: (s) => (s.flags.sq2GemTaken ? 'Prohlédnout bažinu' : 'Potopit se pro zářící krystal'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2GemTaken
              ? 'Kalná zelená laguna. Bažinná příšera si tě znechuceně měří z uctivé vzdálenosti.'
              : 'Pod hladinou vpravo jasně svítí nádherný tyrkysový krystal! Ale hladinu hlídá hladová bažinná příšera se žlutýma očima.'
          ),
        onDo: (api) => attemptSwampDive(api),
        onUseItem: (api, item) => {
          if (item === 'sq2_reed') {
            attemptSwampDive(api);
            return true;
          }
          if (item === 'sq2_berries') {
            api.say('Neházej bobule do vody — potři jimi sám sebe! Klikni na bobule v batohu a použij je na Rogera (nebo klikni „🫐 Potřít se“).');
            return true;
          }
          return false;
        },
      },
      {
        id: 'to_crash',
        name: 'Zpět k Místu havárie (sever)',
        aliases: ['sever', 'zpet', 'zpět', 'havarie', 'havárie', 'vrak', 'north'],
        rect: { x: 24, y: 108, w: 68, h: 28 },
        walkTo: { x: 56, y: 136 },
        cursor: 'exit',
        walkLabel: 'Zpět k Místu havárie',
        onLook: (api) => api.say('Pěšina zpět nahoru k vraku vězeňského transportéru.'),
        onWalk: (api) => api.goToRoom('sq2_labion_crash', { x: 160, y: 164 }),
        onDo: (api) => api.goToRoom('sq2_labion_crash', { x: 160, y: 164 }),
      },
    ],
    hint: (s) =>
      !s.flags.sq2ReedTaken
        ? 'Utrhni duté rákosové stéblo u břehu bažiny.'
        : !s.flags.sq2BerriesRubbed
          ? 'Potři se Smradlavými modrými bobulemi (klikni na bobule v batohu a použij je na Rogera nebo tlačítko „🫐 Potřít se“), aby tě bažinná příšera nesežrala!'
          : !s.flags.sq2GemTaken
            ? 'Teď jsi natřený smradlavými bobulemi a máš rákos — potop se do bažiny pro Zářící krystal!'
            : 'Máš Zářící krystal! Vrať se na sever k vraku a vydej se na východ do Hluboké džungle.',
  },

  // 7. LABION - DEEP JUNGLE (CARNIVOROUS PLANT!)
  {
    id: 'sq2_labion_jungle',
    game: 'sq2',
    act: 2,
    title: 'Labion – Hluboká džungle',
    subtitle: 'Masožravá Chňapavka • Vchod do Temné jeskyně',
    music: 'labion',
    walkBounds: { minX: 18, maxX: 300, minY: 132, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 38, y: 154 },
    renderBg: (ctx, state, time) => {
      drawLabionJungleBackdrop(ctx, time);

      // Dark cave entrance carved into mossy cliff in the back-center
      poly(ctx, [[104, 126], [122, 60], [198, 60], [218, 126]], '#1a2024');
      poly(ctx, [[110, 126], [128, 66], [192, 66], [210, 126]], '#384048');
      ellipse(ctx, 160, 114, 30, 34, '#040608');
      rect(ctx, 130, 114, 60, 14, '#040608');

      // Hunter's tempting glowing bait trap on lower-left-center (optional death gag!)
      ellipse(ctx, 92, 164, 14, 5, '#483820');
      const gleam = Math.sin(time * 7) > 0 ? '#FFFF55' : '#FF5555';
      circle(ctx, 92, 162, 3, gleam);

      // Giant Carnivorous Plant blocking East path & cave!
      drawCarnivorousPlant(ctx, 232, 152, time, state.flags.sq2PlantWilted);

      // Exits
      poly(ctx, [[16, 144], [5, 150], [16, 156]], '#FFFF55');
      if (state.flags.sq2PlantWilted) {
        poly(ctx, [[304, 144], [315, 150], [304, 156]], '#FFFF55');
      }
    },
    hotspots: [
      {
        id: 'carnivorous_plant',
        name: 'Obří masožravá Chňapavka',
        aliases: ['rostlina', 'kytka', 'chnapavka', 'chňapavka', 'masozrava', 'masožravá', 'plant', 'flytrap'],
        rect: { x: 204, y: 104, w: 56, h: 58 },
        walkTo: { x: 186, y: 152 },
        doLabel: (s) => (s.flags.sq2PlantWilted ? 'Prohlédnout zvadlou rostlinu' : 'Projít kolem rostliny'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2PlantWilted
              ? 'Obří Chňapavka leží zvadlá a bezvládná poté, co spolkla tvůj tříletý suspenzor. Cesta je volná!'
              : 'Gigantická fialová masožravá rostlina s ostrými zuby! Hladově cvaká čelistmi a blokuje cestu na východ i k jeskyni. Kdyby tak šlo ucpat jí chřtán něčím opravdu nechutným...'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2PlantWilted) {
            api.say('Rostlina je úplně vyřízená. Nech ji trávit tvůj atletický suspenzor.');
            return;
          }
          api.playSfx('explosion');
          api.die(
            'SEŽRÁN MASOŽRAVOU ROSTLINOU!',
            'Přiblížil ses k obří Chňapavce a ta tě v jediném soustu spolkla i s botami! Alespoň z tebe bude kvalitní organické hnojivo.',
            'Tip: Nemáš v batohu ze šatny něco tak nechutného a smradlavého, co by rostlině zkazilo chuť k jídlu?'
          );
        },
        onUseItem: (api, item) => {
          if (api.state.flags.sq2PlantWilted) return false;
          if (item === 'sq2_jockstrap') {
            api.removeItem('sq2_jockstrap');
            api.state.flags.sq2PlantWilted = true;
            api.playSfx('acid');
            api.addScore('sq2_wilt_plant', 15, 'Omráčil jsi masožravou rostlinu (+15 bodů)');
            api.say(
              'Hodil jsi svůj tři roky nepraný Atletický suspenzor přímo do otevřené tlamy Chňapavky!\n\nRostlina ho sklapla... zezelenala... zakuckala se... a s tragickým zachrčením zvadla na zem! Cesta do Jeskyně i na východ k Propasti je volná!'
            );
            return true;
          }
          if (item === 'sq2_berries') {
            api.say('Chňapavka jen znechuceně odfrkla, ale pořád hlídá stezku! Potřebuješ něco MNOHEM silnějšího ze své šatny.');
            return true;
          }
          return false;
        },
      },
      {
        id: 'hunter_trap',
        name: 'Třpytivá návnada v listí',
        aliases: ['navnada', 'návnada', 'past', 'sit', 'síť', 'trap', 'bait'],
        rect: { x: 76, y: 152, w: 32, h: 20 },
        walkTo: { x: 92, y: 162 },
        doLabel: 'Sebrat třpytivou věc',
        onLook: (api) => api.say('Uprostřed podezřele úhledného kruhu z listí se leskne něco zlatého. Vypadá to jako klasická past domorodých lovců.'),
        onDo: (api) => {
          api.playSfx('alarm');
          api.die(
            'CHYCEN DO LOVCOVY SÍTĚ!',
            'Šáhl jsi po návnadě a *CVAK!* — pružná liána tě vymrštila dvacet metrů vysoko do sítě domorodých lovců, kteří právě chystali kotel na polévku!',
            'Tip: Návnadu v listí nech být a soustřeď se na masožravou rostlinu!'
          );
        },
      },
      {
        id: 'to_cave',
        name: 'Vchod do Temné jeskyně',
        aliases: ['jeskyne', 'jeskyně', 'vchod', 'skala', 'skála', 'cave', 'north'],
        rect: { x: 130, y: 74, w: 60, h: 56 },
        walkTo: { x: 160, y: 134 },
        cursor: 'exit',
        walkLabel: 'Vstoupit do Temné jeskyně',
        onLook: (api) => api.say('Černočerný vchod do hluboké jeskyně ve skále. Uvnitř není vidět ani na krok.'),
        onWalk: (api) => {
          if (!api.state.flags.sq2PlantWilted) {
            api.say('Masožravá Chňapavka má příliš dlouhý stonek a blokuje ti přístup ke skále! Nejdřív se jí musíš zbavit.');
            return;
          }
          api.goToRoom('sq2_labion_cave', { x: 160, y: 164 });
        },
        onDo: (api) => {
          if (!api.state.flags.sq2PlantWilted) {
            api.say('Kolem té hladové rostliny neprojdeš! Zbav se jí něčím z batohu.');
            return;
          }
          api.goToRoom('sq2_labion_cave', { x: 160, y: 164 });
        },
      },
      {
        id: 'to_crash',
        name: 'Zpět k Místu havárie (západ)',
        aliases: ['zapad', 'západ', 'zpet', 'zpět', 'vlevo', 'west'],
        rect: { x: 0, y: 120, w: 26, h: 56 },
        walkTo: { x: 22, y: 152 },
        cursor: 'exit',
        walkLabel: 'Zpět k Místu havárie',
        onLook: (api) => api.say('Stezka zpět na západ k troskám vězeňského transportéru.'),
        onWalk: (api) => api.goToRoom('sq2_labion_crash', { x: 282, y: 152 }),
        onDo: (api) => api.goToRoom('sq2_labion_crash', { x: 282, y: 152 }),
      },
      {
        id: 'to_chasm',
        name: 'Stezka k Bezedné propasti (východ)',
        aliases: ['vychod', 'východ', 'propast', 'vpravo', 'east', 'chasm'],
        rect: { x: 286, y: 120, w: 34, h: 56 },
        walkTo: { x: 294, y: 152 },
        cursor: 'exit',
        walkLabel: 'Pokračovat na východ k Propasti',
        onLook: (api) => api.say('Pěšina pokračující hlouběji na východ k horské propasti.'),
        onWalk: (api) => {
          if (!api.state.flags.sq2PlantWilted) {
            api.playSfx('explosion');
            api.die(
              'CHŇAP! ROSTLINA TĚ DOSTALA!',
              'Zkusil ses prosmýknout kolem hladové Chňapavky, ale byla rychlejší!',
              'Tip: Hoď do tlamy masožravé rostliny svůj Atletický suspenzor ze šatny!'
            );
            return;
          }
          api.goToRoom('sq2_labion_chasm', { x: 46, y: 150 });
        },
        onDo: (api) => {
          if (!api.state.flags.sq2PlantWilted) {
            api.say('Dokud tu straší Chňapavka, na východ neprojdeš!');
            return;
          }
          api.goToRoom('sq2_labion_chasm', { x: 46, y: 150 });
        },
      },
    ],
    hint: (s) =>
      !s.flags.sq2PlantWilted
        ? 'Hoď svůj smradlavý Atletický suspenzor do tlamy Obří masožravé Chňapavky!'
        : !s.flags.sq2CardTaken
          ? 'Teď můžeš bezpečně vejít do Temné jeskyně ve skále (nezapomeň mít Zářící krystal z bažiny!).'
          : 'Máš Vohaulovu kartu! Pokračuj na východ k Bezedné propasti.',
  },

  // 8. LABION - DARK CAVE (GLOW GEM + ALIEN KISS PARODY + VOHAUL CARD!)
  {
    id: 'sq2_labion_cave',
    game: 'sq2',
    act: 2,
    title: 'Labion – Temná jeskyně',
    subtitle: 'Tajemné podzemí a záhadná cizinka',
    music: 'labion',
    walkBounds: { minX: 44, maxX: 276, minY: 132, maxY: 172, scaleMin: 0.86, scaleMax: 1.06 },
    defaultSpawn: { x: 160, y: 164 },
    onEnter: (api) => {
      if (!api.state.flags.sq2CaveLit && api.hasItem('sq2_glow_gem')) {
        api.state.flags.sq2CaveLit = true;
        api.addScore('sq2_light_cave', 10, 'Osvítil jsi Temnou jeskyni (+10 bodů)');
        api.say(
          'Zářící krystal Labionitu v tvé kapse se rozzářil jasným tyrkysovým světlem a zahnal temnotu jeskyně!',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      if (!state.flags.sq2CaveLit) {
        rect(ctx, 0, 0, VIEW_W, VIEW_H, '#030408');
        // Faint daylight silhouette of exit at bottom
        ellipse(ctx, 160, 178, 42, 12, '#142420');
        // Spooky glowing eyes in the dark!
        if (Math.sin(time * 2.5) > -0.6) {
          rect(ctx, 96, 94, 3, 2, '#FF5555');
          rect(ctx, 104, 94, 3, 2, '#FF5555');
          rect(ctx, 222, 82, 3, 2, '#FFFF55');
          rect(ctx, 230, 82, 3, 2, '#FFFF55');
        }
        return;
      }

      // Illuminated crystal cavern!
      ditherRect(ctx, 0, 0, VIEW_W, 126, '#142638', '#0c1828');
      ditherRect(ctx, 0, 126, VIEW_W, VIEW_H - 126, '#283848', '#1a2434');
      // Stalactites
      for (let sx = 24; sx < VIEW_W; sx += 36) {
        poly(ctx, [[sx, 0], [sx + 16, 0], [sx + 8, 22 + (sx % 18)]], '#20384c');
      }
      // Glowing cyan ambient light from Roger's crystal
      circle(ctx, 160, 110, 85, 'rgba(85, 255, 255, 0.08)');

      // Fallen prisoner skeleton on left holding Vohaul's card
      orect(ctx, 64, 134, 36, 12, '#c8c4b0');
      circle(ctx, 68, 136, 5, '#e8e4d0');
      rect(ctx, 66, 135, 2, 2, '#101418');
      rect(ctx, 70, 135, 2, 2, '#101418');
      if (!state.flags.sq2CardTaken) {
        const glint = Math.sin(time * 8) > 0 ? '#FFFFFF' : '#FF55FF';
        orect(ctx, 92, 136, 10, 7, '#9020a8');
        rect(ctx, 94, 138, 3, 3, glint);
      }

      // Mysterious Alien Siren on the right (classic SQ2 Alien Chestburster parody!)
      drawAlienSiren(ctx, 242, 146, time);

      // Exit arrow South
      poly(ctx, [[154, 174], [160, 182], [166, 174]], '#55FFFF');
    },
    hotspots: [
      {
        id: 'darkness',
        name: 'Černočerná tma',
        aliases: ['tma', 'temnota', 'jeskyne', 'jeskyně', 'dark'],
        rect: { x: 20, y: 16, w: 280, h: 140 },
        visible: (s) => !s.flags.sq2CaveLit,
        doLabel: 'Jít naslepo do tmy',
        onLook: (api) => api.say('Je tu absolutní tma. Z hlubin se ozývá zlověstné mlaskání — bez zdroje světla ani krok!'),
        onDo: (api) => {
          api.playSfx('explosion');
          api.die(
            'SEŽRÁN JESKYNNÍ PŘÍŠEROU VE TMĚ!',
            'Vyrazil jsi poslepu do černočerné jeskyně. Něco obrovského a slizkého si řeklo: „Jé, donáška večeře až do postele!“',
            'Tip: Nejdřív získej Zářící krystal z Mlžné bažiny (na jih od Místa havárie)!'
          );
        },
        onUseItem: (api, item) => {
          if (item === 'sq2_glow_gem') {
            api.state.flags.sq2CaveLit = true;
            api.playSfx('beep');
            api.addScore('sq2_light_cave', 10, 'Osvítil jsi Temnou jeskyni (+10 bodů)');
            api.say('Zvedl jsi Zářící krystal Labionitu a celá jeskyně se zalila tyrkysovým světlem!');
            return true;
          }
          return false;
        },
      },
      {
        id: 'fallen_prisoner',
        name: 'Kostra uprchlého vězně',
        aliases: ['kostra', 'skelet', 'vezen', 'vězeň', 'karta', 'skeleton', 'prisoner'],
        rect: { x: 56, y: 124, w: 54, h: 28 },
        walkTo: { x: 86, y: 152 },
        visible: (s) => s.flags.sq2CaveLit,
        doLabel: (s) => (s.flags.sq2CardTaken ? 'Prohlédnout kostru' : 'Sebrat Vohaulovu kartu'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2CardTaken
              ? 'Chudák předchozí vězeň z Vohaulových dolů. Jeho kartu už máš.'
              : 'Kostra dávného uprchlíka z Vohaulových dolů. V kostnaté ruce stále svírá fialovou Vohaulovu čipovou kartu!'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2CardTaken) {
            api.say('Už u sebe nic dalšího nemá. Odpočívej v pokoji, kamaráde.');
            return;
          }
          api.state.flags.sq2CardTaken = true;
          api.giveItem('sq2_vohaul_card');
          api.addScore('sq2_take_card', 10, 'Získal jsi Vohaulovu čipovou kartu (+10 bodů)');
          api.say('Opatrně jsi kostře vyprostil Vohaulovu čipovou kartu! Tohle určitě otevře Vohaulův raketoplán na rampě!');
        },
      },
      {
        id: 'alien_siren',
        name: 'Záhadná cizinka v kápi',
        aliases: ['cizinka', 'zena', 'žena', 'divka', 'dívka', 'polibek', 'siren', 'alien', 'kiss'],
        rect: { x: 224, y: 108, w: 38, h: 46 },
        walkTo: { x: 214, y: 150 },
        visible: (s) => s.flags.sq2CaveLit,
        doLabel: 'Políbit cizinku',
        talkLabel: 'Promluvit s cizinkou',
        onLook: (api) =>
          api.say('Tajemná fialově zářící cizinka na tebe svůdně mrká a špulí rty. Něco na jejím úsměvu ti však připomíná film Vetřelec...'),
        onTalk: (api) =>
          api.ask({
            speaker: 'Záhadná cizinka',
            portrait: 'siren',
            text: '„Vítej, pohledný pozemšťane... pojď blíž a dej mi jeden sladký polibek!“',
            choices: [
              {
                label: '💋 Políbit ji (na vlastní riziko!)',
                action: (a) => triggerAlienKissDeath(a),
              },
              {
                label: '🏃 Zdvořile odmítnout („Díky, jsem zadaný s mopem!“)',
                action: (a) =>
                  a.say(
                    'Chytré rozhodnutí, Rogere! Cizinka zklamaně zasyčela, ukázala druhou sadu čelistí a stáhla se do stínu. Právě sis zachránil hrudní koš!',
                    'Vypravěč',
                    'narrator'
                  ),
              },
            ],
          }),
        onDo: (api) => triggerAlienKissDeath(api),
      },
      {
        id: 'to_jungle',
        name: 'Východ zpět do džungle (jih)',
        aliases: ['vychod', 'východ', 'ven', 'dzungle', 'džungle', 'zpet', 'zpět', 'south'],
        rect: { x: 112, y: 168, w: 96, h: 16 },
        walkTo: { x: 160, y: 170 },
        cursor: 'exit',
        walkLabel: 'Vyjít zpět do džungle',
        onLook: (api) => api.say('Cesta zpět ven do Hluboké džungle.'),
        onWalk: (api) => api.goToRoom('sq2_labion_jungle', { x: 160, y: 140 }),
        onDo: (api) => api.goToRoom('sq2_labion_jungle', { x: 160, y: 140 }),
      },
    ],
    hint: (s) =>
      !s.flags.sq2CaveLit
        ? 'Je tu tma! Získej Zářící krystal v Mlžné bažině (na jih od Místa havárie) a vrať se sem.'
        : !s.flags.sq2CardTaken
          ? 'Prohledej kostru uprchlého vězně vlevo a seber Vohaulovu čipovou kartu! (A raději nelíbej podezřelou cizinku vpravo!)'
          : 'Máš Vohaulovu kartu! Vyjdi na jih zpět do džungle a pokračuj na východ k Bezedné propasti.',
  },

  // 9. LABION - BOTTOMLESS CHASM (TARZAN ROPE SWING!)
  {
    id: 'sq2_labion_chasm',
    game: 'sq2',
    act: 2,
    title: 'Labion – Bezedná propast',
    subtitle: 'Kaňon nad džunglí a převislá větev',
    music: 'labion',
    walkBounds: { minX: 18, maxX: 98, minY: 134, maxY: 172, scaleMin: 0.86, scaleMax: 1.06 },
    defaultSpawn: { x: 46, y: 150 },
    renderBg: (ctx, state, time) => {
      // Dramatic orange-purple alien canyon sky
      ditherRect(ctx, 0, 0, VIEW_W, 30, '#281048', '#581868');
      ditherRect(ctx, 0, 30, VIEW_W, 34, '#682058', '#AA4438');
      ditherRect(ctx, 0, 64, VIEW_W, 30, '#AA5530', '#D88040');
      // Distant alien mountains
      poly(ctx, [[0, 96], [42, 62], [96, 86], [150, 56], [218, 88], [278, 58], [320, 96]], '#281834');

      // Deep dark chasm abyss in center
      ditherRect(ctx, 92, 94, 136, 90, '#100c1c', '#06040c');

      // Left cliff ledge
      poly(ctx, [[0, 122], [108, 126], [96, 184], [0, 184]], '#3a4a24');
      poly(ctx, [[96, 126], [108, 126], [96, 184], [84, 184]], '#282018');

      // Right cliff ledge
      poly(ctx, [[216, 124], [320, 120], [320, 184], [228, 184]], '#3a4a24');
      poly(ctx, [[216, 124], [228, 124], [240, 184], [228, 184]], '#282018');

      // Massive sturdy overhanging alien tree branch stretching over the chasm!
      poly(ctx, [[0, 14], [190, 24], [190, 36], [0, 42]], '#382010');
      poly(ctx, [[0, 18], [186, 27], [186, 33], [0, 36]], '#683c1c');
      // Leaves on branch
      ellipse(ctx, 56, 16, 36, 12, '#1c6834');
      ellipse(ctx, 130, 20, 28, 10, '#288848');

      // Tied rope hanging over chasm once used!
      if (state.flags.sq2ChasmCrossed) {
        const sway = Math.sin(time * 2.4) * 6;
        line(ctx, 158, 32, 158 + sway, 134, '#000000', 4);
        line(ctx, 158, 32, 158 + sway, 134, '#E0B870', 2);
      }

      // West back arrow
      poly(ctx, [[16, 144], [5, 150], [16, 156]], '#FFFF55');
      if (state.flags.sq2ChasmCrossed) {
        poly(ctx, [[304, 144], [315, 150], [304, 156]], '#FFFF55');
      }
    },
    hotspots: [
      {
        id: 'overhanging_branch',
        name: 'Silná převislá větev nad propastí',
        aliases: ['vetev', 'větev', 'strom', 'lano', 'branch', 'tree', 'swing'],
        rect: { x: 100, y: 12, w: 104, h: 42 },
        walkTo: { x: 88, y: 146 },
        doLabel: (s) => (s.flags.sq2ChasmCrossed ? 'Přehoupnout se na druhou stranu' : 'Prohlédnout větev'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2ChasmCrossed
              ? 'Na silné větvi visí pevně uvázané padákové lano. Stačí se chytit a zhoupnout na druhou stranu!'
              : 'Pevná, silná větev přečnívající přesně nad středem propasti! Kdybys na ni hodil pevné lano, mohl by ses jako Tarzan přehoupnout na východní útes!'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2ChasmCrossed) {
            swingAcrossChasm(api);
          } else if (api.hasItem('sq2_rope')) {
            tieAndSwingChasm(api);
          } else {
            api.say('Větev je moc vysoko, abys na ni doskočil! Potřebuješ nějaké pevné lano (třeba od vraku transportéru).');
          }
        },
        onUseItem: (api, item) => {
          if (item === 'sq2_rope') {
            tieAndSwingChasm(api);
            return true;
          }
          return false;
        },
      },
      {
        id: 'chasm_abyss',
        name: 'Bezedná propast',
        aliases: ['propast', 'kanon', 'kaňon', 'dolu', 'skok', 'chasm', 'jump'],
        rect: { x: 106, y: 106, w: 112, h: 74 },
        walkTo: { x: 96, y: 152 },
        doLabel: (s) => (s.flags.sq2ChasmCrossed ? 'Přehoupnout se na laně' : 'Zkusit přeskočit propast'),
        onLook: (api) => api.say('Hluboká, zdánlivě bezedná propast. Přeskočit tohle bez lana by zvládl jen někdo s křídly... což Roger rozhodně není.'),
        onDo: (api) => {
          if (api.state.flags.sq2ChasmCrossed) {
            swingAcrossChasm(api);
            return;
          }
          api.playSfx('explosion');
          api.die(
            'PLAC! GRAVITACE VYHRÁLA!',
            'Rozběhl ses ze všech sil a skočil přes dvacetimetrovou propast! Uletěl jsi úctyhodné dva metry a zbytek jsi letěl svisle dolů: „Áááááááá... *ŽUCH!*“',
            'Tip: Použij Pevné lano z padáku na převislou větev nad propastí!'
          );
        },
        onUseItem: (api, item) => {
          if (item === 'sq2_rope') {
            tieAndSwingChasm(api);
            return true;
          }
          return false;
        },
      },
      {
        id: 'east_cliff',
        name: 'Východní okraj propasti (Mýtina)',
        aliases: ['vychod', 'východ', 'druha strana', 'druhá strana', 'utes', 'útes', 'east'],
        rect: { x: 220, y: 116, w: 98, h: 64 },
        walkTo: { x: 94, y: 150 },
        cursor: 'exit',
        walkLabel: (s) => (s.flags.sq2ChasmCrossed ? 'Přehoupnout se na Mýtinu' : 'Přeskočit (nebezpečné!)'),
        onLook: (api) => api.say('Druhá strana propasti. Za ní vidíš mýtinu a v dálce vrchol startovací rampy!'),
        onWalk: (api) => {
          if (api.state.flags.sq2ChasmCrossed) {
            swingAcrossChasm(api);
          } else if (api.hasItem('sq2_rope')) {
            tieAndSwingChasm(api);
          } else {
            api.say('Bez lana se na druhý útes nedostaneš! Najdi lano u vraku transportéru.');
          }
        },
        onDo: (api) => {
          if (api.state.flags.sq2ChasmCrossed) swingAcrossChasm(api);
          else if (api.hasItem('sq2_rope')) tieAndSwingChasm(api);
          else api.say('Potřebuješ pevné lano, abys ho uvázal na převislou větev!');
        },
      },
      {
        id: 'to_jungle',
        name: 'Zpět do Hluboké džungle (západ)',
        aliases: ['zapad', 'západ', 'zpet', 'zpět', 'dzungle', 'džungle', 'west'],
        rect: { x: 0, y: 120, w: 26, h: 56 },
        walkTo: { x: 22, y: 150 },
        cursor: 'exit',
        walkLabel: 'Zpět do džungle',
        onLook: (api) => api.say('Cesta zpět na západ do Hluboké džungle.'),
        onWalk: (api) => api.goToRoom('sq2_labion_jungle', { x: 280, y: 152 }),
        onDo: (api) => api.goToRoom('sq2_labion_jungle', { x: 280, y: 152 }),
      },
    ],
    hint: (s) =>
      !s.flags.sq2ChasmCrossed
        ? 'Použij Pevné lano z padáku na převislou větev nad propastí a přehoupni se na východní stranu!'
        : 'Chyť se lana (nebo klikni na větev / východní útes) a přehoupni se na Mýtinu Teror-bestie!',
  },

  // 10. LABION - TERROR BEAST CLEARING (MATING WHISTLE!)
  {
    id: 'sq2_labion_clearing',
    game: 'sq2',
    act: 2,
    title: 'Labion – Mýtina Teror-bestie',
    subtitle: 'Revír nejobávanějšího predátora Labionu',
    music: 'labion',
    walkBounds: { minX: 18, maxX: 300, minY: 132, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 42, y: 154 },
    renderBg: (ctx, state, time) => {
      drawLabionJungleBackdrop(ctx, time);

      // Giant romantic alien fern on upper-left where the beast gets distracted!
      ellipse(ctx, 114, 108, 22, 16, '#288848');
      ellipse(ctx, 114, 102, 14, 10, '#55FF55');
      circle(ctx, 114, 100, 4, '#FF55FF');

      // Metal security gate on the right leading to the Shuttle Pad
      orect(ctx, 266, 72, 46, 74, '#485468');
      ditherRect(ctx, 272, 78, 34, 68, '#1a2434', '#101824');
      rect(ctx, 278, 66, 22, 6, '#55FF55');

      // Labion Terror Beast!
      if (!state.flags.sq2BeastDistracted) {
        drawTerrorBeast(ctx, 218, 152, time, false);
      } else {
        // Lovestruck Terror Beast happily serenading the giant fern in the back!
        drawTerrorBeast(ctx, 134, 126, time, true);
      }

      poly(ctx, [[16, 144], [5, 150], [16, 156]], '#FFFF55');
      if (state.flags.sq2BeastDistracted) {
        poly(ctx, [[304, 144], [315, 150], [304, 156]], '#FFFF55');
      }
    },
    hotspots: [
      {
        id: 'terror_beast',
        name: 'Labionská teror-bestie',
        aliases: ['bestie', 'teror', 'prisera', 'příšera', 'monstrum', 'beast', 'monster'],
        rect: { x: 186, y: 106, w: 66, h: 56 },
        walkTo: { x: 162, y: 154 },
        visible: (s) => !s.flags.sq2BeastDistracted,
        doLabel: 'Zkusit odehnat bestii',
        talkLabel: 'Promluvit na bestii',
        onLook: (api) =>
          api.say('Hrozivá fialová Labionská teror-bestie s obřími tesáky! Hladově vrčí a nepustí tě k bráně na přistávací rampu. Na tohle se přece dá objednat speciální vábnička!'),
        onTalk: (api) => api.say('„Hodná bestie... sedni... lehni!“ Bestie si jen olízla tesáky a zakručelo jí v břiše.'),
        onDo: (api) => {
          api.playSfx('explosion');
          api.die(
            'ROZTRHÁN TEROR-BESTIÍ!',
            'Přiblížil ses k Labionské teror-bestii bez plánu. Během tří sekund si z tebe udělala výživnou svačinku!',
            'Tip: Použij Vábničku na Teror-bestii (z Galaktické pošty na Stanici 4)!'
          );
        },
        onUseItem: (api, item) => {
          if (item === 'sq2_whistle') {
            distractTerrorBeast(api);
            return true;
          }
          return false;
        },
      },
      {
        id: 'lovestruck_beast',
        name: 'Zamilovaná Teror-bestie',
        aliases: ['bestie', 'zamilovana', 'beast'],
        rect: { x: 108, y: 92, w: 54, h: 42 },
        visible: (s) => s.flags.sq2BeastDistracted,
        onLook: (api) => api.say('Teror-bestie si zamilovaně vrká s obří kvetoucí kapradinou a o tebe už vůbec nestojí. Síla lásky (a galaktického zásilkového obchodu)!'),
      },
      {
        id: 'to_pad',
        name: 'Brána k Přistávací rampě (východ)',
        aliases: ['brana', 'brána', 'rampa', 'raketoplan', 'raketoplán', 'vychod', 'východ', 'pad', 'east'],
        rect: { x: 266, y: 72, w: 52, h: 86 },
        walkTo: { x: 284, y: 148 },
        cursor: 'exit',
        walkLabel: 'Projít na Přistávací rampu',
        onLook: (api) => api.say('Průchod k Vohaulově skryté přistávací rampě na Labionu.'),
        onWalk: (api) => {
          if (!api.state.flags.sq2BeastDistracted) {
            api.playSfx('explosion');
            api.die(
              'TEROR-BESTIE TĚ ZASTAVILA!',
              'Chtěl ses proplížit kolem Labionské teror-bestie k bráně, ale před ní nic neunikne!',
              'Tip: Zapískej na Vábničku na Teror-bestii!'
            );
            return;
          }
          api.goToRoom('sq2_labion_pad', { x: 42, y: 156 });
        },
        onDo: (api) => {
          if (!api.state.flags.sq2BeastDistracted) {
            api.say('Přes tu zuřivou Teror-bestii neprojdeš! Použij na ni svou Vábničku!');
            return;
          }
          api.goToRoom('sq2_labion_pad', { x: 42, y: 156 });
        },
      },
      {
        id: 'to_chasm',
        name: 'Zpět k Bezedné propasti (západ)',
        aliases: ['zapad', 'západ', 'zpet', 'zpět', 'propast', 'west'],
        rect: { x: 0, y: 120, w: 26, h: 56 },
        walkTo: { x: 22, y: 154 },
        cursor: 'exit',
        walkLabel: 'Zpět k Propasti',
        onLook: (api) => api.say('Cesta zpět na západ k Bezedné propasti.'),
        onWalk: (api) => api.goToRoom('sq2_labion_chasm', { x: 76, y: 150 }),
        onDo: (api) => api.goToRoom('sq2_labion_chasm', { x: 76, y: 150 }),
      },
    ],
    hint: (s) =>
      !s.flags.sq2BeastDistracted
        ? 'Použij Vábničku na Teror-bestii (přetáhni ji z batohu na bestii, nebo klikni na ni a pak na bestii)!'
        : 'Cesta je volná! Projdi bránou vpravo na Vohaulovu Přistávací rampu.',
  },

  // 11. LABION - ORBITAL SHUTTLE PAD (RUBIK'S CUBE + VOHAUL CARD!)
  {
    id: 'sq2_labion_pad',
    game: 'sq2',
    act: 2,
    title: 'Labion – Přistávací rampa',
    subtitle: 'Vohaulův orbitální raketoplán • Strážný droid V-900',
    music: 'labion',
    walkBounds: { minX: 18, maxX: 288, minY: 132, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 42, y: 156 },
    renderBg: (ctx, state, time) => {
      drawLabionJungleBackdrop(ctx, time, true);

      // Concrete metallic landing pad
      poly(ctx, [[74, 126], [308, 126], [320, 178], [52, 178]], '#384050');
      poly(ctx, [[86, 130], [298, 130], [308, 170], [66, 170]], '#4e586c');
      // Hazard markings
      for (let x = 92; x < 292; x += 20) {
        rect(ctx, x, 130, 10, 3, '#FFFF55');
      }

      // Sleek silver-and-crimson Vohaul Orbital Shuttle!
      poly(ctx, [[168, 134], [192, 74], [254, 70], [296, 108], [290, 138]], '#000000');
      poly(ctx, [[172, 132], [194, 76], [252, 73], [292, 108], [286, 136]], '#909eb4');
      poly(ctx, [[196, 80], [248, 78], [278, 104], [188, 104]], '#c8d4e4');
      // Red villain racing stripe
      poly(ctx, [[178, 114], [284, 114], [286, 124], [175, 124]], '#AA1830');
      // Cockpit glass
      poly(ctx, [[252, 82], [274, 98], [244, 98]], '#55FFFF');
      // Boarding hatch
      orect(ctx, 206, 98, 24, 34, '#242c3c');
      rect(ctx, 234, 110, 5, 7, state.flags.sq2DroidDistracted ? '#55FF55' : '#FF5555');
      // Landing struts
      rect(ctx, 186, 136, 8, 10, '#283040');
      rect(ctx, 268, 136, 8, 10, '#283040');

      // Guard Droid V-900 standing in front of shuttle!
      drawVohaulDroid(ctx, state.flags.sq2DroidDistracted ? 132 : 176, 152, time, state.flags.sq2DroidDistracted);

      poly(ctx, [[16, 144], [5, 150], [16, 156]], '#FFFF55');
    },
    hotspots: [
      {
        id: 'pad_droid',
        name: 'Strážný droid V-900',
        aliases: ['droid', 'robot', 'strazny', 'strážný', 'guard', 'v-900'],
        rect: { x: 112, y: 112, w: 86, h: 48 },
        walkTo: { x: 114, y: 156 },
        doLabel: (s) => (s.flags.sq2DroidDistracted ? 'Sledovat droida' : 'Promluvit s droidem'),
        talkLabel: 'Promluvit s droidem',
        onLook: (api) =>
          api.say(
            api.state.flags.sq2DroidDistracted
              ? 'Strážný droid V-900 je totálně pohlcený Rubikovou krychlí: „ROHU-3 DOLEVA... NE! SYSTÉMOVÝ KONFLIKT! MUSÍM TO VYŘEŠIT!“ Vůbec si tě nevšímá!'
              : 'Po zuby ozbrojený strážný droid V-900 hlídá vchod do orbitálního raketoplánu. Jeho procesor je posedlý logickými úlohami — kdybys ho jen dokázal něčím zabavit!'
          ),
        onTalk: (api) =>
          api.say(
            api.state.flags.sq2DroidDistracted
              ? '„NERUŠIT! ZBÝVAJÍ POUZE DVĚ STRANY! PROČ TA ČERVENÁ NEPASUJE?!“'
              : '„STŮJ, NEPOVOLANÁ OSOBO! TENTO RAKETOPLÁN LETÍ PŘÍMO NA VOHAULŮV ASTEROID. VŠECHNY LOGICKÉ HÁDANKY JSOU MOJE SLABOST — TEDA CHCI ŘÍCT: VYPADNI!“',
            'Droid V-900',
            'droid'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2DroidDistracted) {
            api.say('Raději ho nech kroutit Rubikovou krychlí a rychle nastup do raketoplánu!');
            return;
          }
          api.say('Droid na tebe okamžitě namířil laser! Musíš odlákat jeho logický procesor nějakým hlavolamem z batohu.');
        },
        onUseItem: (api, item) => {
          if (item === 'sq2_rubiks_cube') {
            api.removeItem('sq2_rubiks_cube');
            api.state.flags.sq2DroidDistracted = true;
            api.playSfx('beep');
            api.addScore('sq2_distract_droid', 10, 'Zabavil jsi droida Rubikovou krychlí (+10 bodů)');
            api.say(
              'Hodil jsi droidovi Rubikovu krychli! Jeho červený senzor se rozsvítil žlutě:\n\n„DETEKOVÁNA KOMBINATORICKÁ HÁDANKA! 43 TRILIONŮ PERMUTACÍ! PRIORITA 1: VYŘEŠIT!“\n\nDroid ustoupil stranou a zběsile kroutí krychlí! Cesta k raketoplánu je volná!',
              'Droid V-900',
              'droid'
            );
            return true;
          }
          return false;
        },
      },
      {
        id: 'orbital_shuttle',
        name: 'Vohaulův orbitální raketoplán',
        aliases: ['raketoplan', 'raketoplán', 'lod', 'loď', 'dvere', 'poklop', 'shuttle', 'hatch'],
        rect: { x: 186, y: 74, w: 108, h: 72 },
        walkTo: { x: 218, y: 150 },
        doLabel: 'Otevřít poklop a odletět na Vohaulův asteroid',
        onLook: (api) =>
          api.say('Nablýskaný orbitální raketoplán s kurzem nastaveným na tajný Vohaulův asteroid. Vedle poklopu je čtečka fialových Vohaulových čipových karet.'),
        onDo: (api) => attemptShuttleLaunch(api),
        onUseItem: (api, item) => {
          if (item === 'sq2_vohaul_card') {
            attemptShuttleLaunch(api);
            return true;
          }
          return false;
        },
      },
      {
        id: 'to_clearing',
        name: 'Zpět na Mýtinu (západ)',
        aliases: ['zapad', 'západ', 'zpet', 'zpět', 'mytina', 'mýtina', 'west'],
        rect: { x: 0, y: 120, w: 26, h: 56 },
        walkTo: { x: 22, y: 154 },
        cursor: 'exit',
        walkLabel: 'Zpět na Mýtinu',
        onLook: (api) => api.say('Návrat zpět na Mýtinu Teror-bestie.'),
        onWalk: (api) => api.goToRoom('sq2_labion_clearing', { x: 274, y: 152 }),
        onDo: (api) => api.goToRoom('sq2_labion_clearing', { x: 274, y: 152 }),
      },
    ],
    hint: (s) =>
      !s.flags.sq2DroidDistracted
        ? 'Hoď Strážnému droidovi V-900 Rubikovu krychli z batohu — naprosto ho pohltí!'
        : !s.inventory.includes('sq2_vohaul_card')
          ? 'Potřebuješ Vohaulovu čipovou kartu! Najdeš ji v Temné jeskyni (za masožravou rostlinou v Hluboké džungli).'
          : 'Použij Vohaulovu čipovou kartu na raketoplán a odleť na Vohaulův asteroid!',
  },
];

function attemptSwampDive(api: import('../types').GameAPI): void {
  if (api.state.flags.sq2GemTaken) {
    api.say('Krystal už máš, podruhé se v téhle smradlavé polévce koupat opravdu nemusíš.');
    return;
  }
  if (!api.state.flags.sq2BerriesRubbed) {
    api.playSfx('explosion');
    api.die(
      'SEŽRÁN BAŽINNOU PŘÍŠEROU!',
      'Skočil jsi do bažiny a během vteřiny se pod hladinou zableskly ostré zuby! Bažinná příšera má ráda čerstvé a voňavé údržbáře.',
      'Tip: Nejdřív se potři Smradlavými modrými bobulemi z batohu (klikni na bobule a zvol „🫐 Potřít se“ nebo je použij na Rogera)!'
    );
    return;
  }
  if (!api.hasItem('sq2_reed')) {
    api.playSfx('acid');
    api.die(
      'DOŠEL TI VZDUCH POD HLADINOU!',
      'Bažinná příšera před tvým zápachem znechuceně uplavala, ale krystal leží moc hluboko! Došel ti kyslík dřív, než jsi ho vyhrabal z bahna.',
      'Tip: Nejdřív utrhni Duté rákosové stéblo u břehu bažiny, abys mohl pod vodou dýchat!'
    );
    return;
  }
  api.state.flags.sq2GemTaken = true;
  api.giveItem('sq2_glow_gem');
  api.addScore('sq2_get_gem', 15, 'Vylovil jsi Zářící krystal (+15 bodů)');
  api.say(
    'Nasadil sis rákosové stéblo jako šnorchl a ponořil se do bažiny! Bažinná příšera tě očichala, znechuceně zakroutila chapadly nad tvým odérem modrých bobulí a zmizela v hlubinách.\n\nZe dna jsi vylovil nádherný Zářící krystal Labionitu!'
  );
}

function triggerAlienKissDeath(api: import('../types').GameAPI): void {
  api.playSfx('explosion');
  api.die(
    'VETŘELEC Z HRUDNÍKU! (KLASIKA SQ2!)',
    'Váš vášnivý polibek měl drobný háček — cizinka ti do krku vložila mimozemské vajíčko! O pár minut později ti z hrudníku s veselým zakvičením vyskočil malý vetřelec a zatančil kankán!',
    'Tip: Nikdy nelíbej podezřelé mimozemské krásky v temných jeskyních! Jen vezmi kartu od kostry vlevo.'
  );
}

function tieAndSwingChasm(api: import('../types').GameAPI): void {
  api.playSfx('pickup');
  api.removeItem('sq2_rope');
  api.state.flags.sq2ChasmCrossed = true;
  api.addScore('sq2_cross_chasm', 10, 'Přehoupl ses přes Bezednou propast (+10 bodů)');
  api.say(
    'Hodil jsi padákové lano přes silnou větev, pevně ho utáhl a s hrdinským pokřikem „Ááá-ÁÁÁ-ááá!“ ses jako galaktický Tarzan přehoupl přes Bezednou propast!',
    'Vypravěč',
    'narrator',
    () => api.goToRoom('sq2_labion_clearing', { x: 42, y: 154 })
  );
}

function swingAcrossChasm(api: import('../types').GameAPI): void {
  api.playSfx('jetpack');
  api.goToRoom('sq2_labion_clearing', { x: 42, y: 154 });
}

function distractTerrorBeast(api: import('../types').GameAPI): void {
  api.playSfx('beep');
  api.state.flags.sq2BeastDistracted = true;
  api.addScore('sq2_distract_beast', 15, 'Odlákal jsi Teror-bestii vábničkou (+15 bodů)');
  api.say(
    'Z plných plic jsi foukl do Vábničky na Teror-bestii! Džunglí se rozlehlo romantické *FÍÍÍ-VŮŮŮŮ!*\n\nOči zuřivé bestie se proměnily v růžová srdíčka! Okamžitě zapomněla na tebe, přihopkala ke kvetoucí kapradině a začala jí skládat milostnou ódu! Cesta na východ je volná!'
  );
}

function attemptShuttleLaunch(api: import('../types').GameAPI): void {
  if (!api.state.flags.sq2DroidDistracted) {
    api.playSfx('laser');
    api.die(
      'ZASTŘELEN STRÁŽNÝM DROIDEM!',
      'Pokusil ses nastoupit do raketoplánu přímo před nosem ozbrojeného droida V-900! Přesný zásah plazmou ukončil tvou misi.',
      'Tip: Nejdřív zabav Strážného droida Rubikovou krychlí z batohu!'
    );
    return;
  }
  if (!api.hasItem('sq2_vohaul_card')) {
    api.say('Poklop raketoplánu vyžaduje Vohaulovu čipovou kartu! Zkus prohledat Temnou jeskyni v Hluboké džungli.');
    return;
  }
  api.playSfx('jetpack');
  api.state.flags.sq2ShuttleLaunched = true;
  api.addScore('sq2_launch_shuttle', 10, 'Odstartoval jsi na Vohaulův asteroid! (+10 bodů)');
  api.say(
    'Přiložil jsi Vohaulovu čipovou kartu ke čtečce! Poklop se s cvaknutím otevřel, skočil jsi do kokpitu a stiskl AUTOPILOT.\n\nZážeh motorů tě zatlačil do sedadla! Raketoplán prorazil mraky Labionu a zamířil rovnou do tajného hangáru obřího VOHAULOVA ASTEROIDU! Začíná AKT 3!',
    'Vypravěč',
    'narrator',
    () => api.goToRoom('sq2_asteroid_hangar', { x: 162, y: 158 })
  );
}
