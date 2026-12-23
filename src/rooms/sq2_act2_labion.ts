import { RoomDef } from '../types';
import {
  VIEW_H,
  VIEW_W,
  circle,
  ditherRect,
  drawAlienSiren,
  drawCarnivorousPlant,
  drawRootMonster,
  drawShuttleTopDown,
  drawSwampMonster,
  drawTerrorBeast,
  drawVohaulDroid,
  ellipse,
  line,
  orect,
  poly,
  rect,
} from '../engine/pixel';
import { drawSceneImage } from '../engine/scenes';

function drawLabionSpores(ctx: CanvasRenderingContext2D, time: number): void {
  for (let i = 0; i < 8; i++) {
    const sx = (i * 43 + Math.floor(time * 7)) % VIEW_W;
    const sy = 56 + ((i * 19 + Math.floor(Math.sin(time + i) * 5)) % 68);
    rect(ctx, sx, sy, 1, 1, i % 2 === 0 ? '#55FFFF' : '#FFFF55');
  }
}

export const SQ2_ACT2_ROOMS: RoomDef[] = [
  // 7. LABION - CRASHED PRISON SHUTTLE
  {
    id: 'sq2_labion_crash',
    game: 'sq2',
    act: 2,
    title: 'Labion – Místo havárie',
    subtitle: 'Vrak transportéru v mimozemské džungli',
    music: 'labion',
    walkBounds: { minX: 16, maxX: 300, minY: 132, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 162, y: 158 },
    onEnter: (api, from) => {
      if (from === 'sq2_prison_shuttle') {
        api.say(
          'Vysoukal ses z kouřícího vraku vězeňského transportéru! Strážný droid je na padrť a kolem tebe se rozprostírá obrovská, nebezpečná džungle planety Labion.\n\nProzkoumej okolí (Údolí hub na západě, Mlžnou bažinu na jihu i Hlubokou džungli na východě) a najdi cestu k Vohaulově orbitální rampě!',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq2_labion_crash')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#1e4828', '#14341c');
      }
      drawLabionSpores(ctx, time);

      for (let i = 0; i < 4; i++) {
        const sy = 84 - ((time * 14 + i * 14) % 44);
        const sx = 64 + Math.sin(time * 2 + i) * 6;
        circle(ctx, sx, sy, 4 + (i % 2), 'rgba(70,70,85,0.5)');
      }

      if (!state.flags.sq2RopeTaken) {
        line(ctx, 116, 106, 128, 136, '#000000', 4);
        line(ctx, 116, 106, 128, 136, '#E0B870', 2);
        orect(ctx, 122, 132, 12, 8, '#C89850');
      }

      if (!state.flags.sq2BerriesTaken) {
        circle(ctx, 236, 112, 3, '#3868FF');
        circle(ctx, 248, 108, 3, '#5588FF');
        circle(ctx, 256, 116, 3, '#3868FF');
        circle(ctx, 242, 120, 3, '#5588FF');
      }

      // West (Spore Valley), East (Deep Jungle), South (Swamp)
      poly(ctx, [[16, 144], [5, 150], [16, 156]], '#FF55FF');
      poly(ctx, [[304, 144], [315, 150], [304, 156]], '#FFFF55');
      poly(ctx, [[154, 174], [160, 182], [166, 174]], '#55FFFF');
    },
    hotspots: [
      {
        id: 'shuttle_wreck',
        name: 'Vrak transportéru a padákové lano',
        aliases: ['vrak', 'transportér', 'transporter', 'lano', 'padak', 'padák', 'rope', 'shuttle'],
        rect: { x: 24, y: 84, w: 112, h: 56 },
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
          api.addScore('sq2_take_rope', 5, 'Získal jsi Pevné lano z padáku (+5 bodů)');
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
          api.addScore('sq2_take_berries', 5, 'Natrhal jsi Smradlavé modré bobule (+5 bodů)');
          api.say('Natrhal jsi hrst modrých bobulí! Rozmačkaná šťáva páchne tak děsivě, že odradí i bažinnou příšeru.');
        },
        onSmell: (api) => api.say('FUJ! Jako kdyby někdo nechal vybuchnout továrnu na zkažená vejce.'),
      },
      {
        id: 'to_spores',
        name: 'Cesta do Údolí jedovatých hub (západ)',
        aliases: ['zapad', 'západ', 'houby', 'udoli', 'údolí', 'spores', 'west', 'vlevo'],
        rect: { x: 0, y: 120, w: 24, h: 56 },
        walkTo: { x: 18, y: 150 },
        cursor: 'exit',
        walkLabel: 'Jít na západ do Údolí hub',
        onLook: (api) => api.say('Tajemná pěšina na západ mezi obřími purpurovými houbami.'),
        onWalk: (api) => api.goToRoom('sq2_labion_spores', { x: 282, y: 152 }),
        onDo: (api) => api.goToRoom('sq2_labion_spores', { x: 282, y: 152 }),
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
        : !s.flags.sq2MacheteTaken
          ? 'Vydej se na ZÁPAD do Údolí jedovatých hub (najdeš tam pryskyřici, pazourek a stezku k lovcovu táboru pro mačetu)!'
          : !s.flags.sq2GemTaken
            ? 'Zajdi na JIH k Mlžné bažině, potři se bobulemi a potop se s rákosem pro Zářící krystal!'
            : 'Máš zásoby z okolí — pokračuj na VÝCHOD do Hluboké džungle!',
  },

  // 8. NEW! LABION - VALLEY OF TOXIC SPORE MUSHROOMS (RESIN + FLINT!)
  {
    id: 'sq2_labion_spores',
    game: 'sq2',
    act: 2,
    title: 'Labion – Údolí jedovatých hub',
    subtitle: 'Pýchavky • Pryskyřičný strom • Cesta k Táboru lovce',
    music: 'labion',
    walkBounds: { minX: 24, maxX: 298, minY: 132, maxY: 174, scaleMin: 0.86, scaleMax: 1.08 },
    defaultSpawn: { x: 282, y: 152 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq2_labion_spores')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#162c22', '#0c1812');
      }
      // Periodic toxic green spore puffs above puffballs
      const puff = Math.sin(time * 2.2) > 0.3;
      if (puff) {
        circle(ctx, 146, 94, 10, 'rgba(100, 220, 100, 0.35)');
        circle(ctx, 218, 90, 12, 'rgba(100, 220, 100, 0.35)');
      }
      // Gleaming sharp flint stone on dark boulder if not taken!
      if (!state.flags.sq2FlintTaken) {
        const glint = Math.sin(time * 7) > 0 ? '#FFFFFF' : '#98F4FF';
        orect(ctx, 180, 150, 9, 7, '#607084');
        rect(ctx, 183, 151, 3, 2, glint);
      }
      // North exit arrow to Hunter's Camp & East back to Crash Site
      poly(ctx, [[106, 120], [114, 112], [122, 120]], '#55FF55');
      poly(ctx, [[304, 144], [315, 150], [304, 156]], '#FFFF55');
    },
    hotspots: [
      {
        id: 'sap_tree',
        name: 'Zářící pryskyřičný strom',
        aliases: ['strom', 'pryskyrice', 'pryskyřice', 'miza', 'míza', 'sap', 'resin', 'tree'],
        rect: { x: 34, y: 66, w: 38, h: 66 },
        walkTo: { x: 56, y: 140 },
        doLabel: (s) => (s.flags.sq2ResinTaken ? 'Prohlédnout kmen' : 'Seškrábnout Lepivou pryskyřici'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2ResinTaken
              ? 'Obří strom s jizvou v kůře. Pěknou hroudu žáruvzdorné pryskyřice už máš v batohu.'
              : 'Z kůry tohohle stromu vytéká hustá zlatavá pryskyřice! Je tak lepivá a žáruvzdorná, že by zacpala i prasklé parní potrubí!'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2ResinTaken) {
            api.say('Další pryskyřici už nepotřebuješ — už tak se ti lepí prsty.');
            return;
          }
          api.state.flags.sq2ResinTaken = true;
          api.giveItem('sq2_resin');
          api.addScore('sq2_take_resin', 5, 'Získal jsi Lepivou pryskyřici (+5 bodů)');
          api.say('Opatrně jsi nabral velký chuchvalec Lepivé džunglové pryskyřice! Tohle se bude sakra hodit na nějaké netěsnící potrubí.');
        },
      },
      {
        id: 'flint_rock',
        name: 'Ostrý vulkanický pazourek',
        aliases: ['pazourek', 'kamen', 'kámen', 'ostry', 'ostrý', 'flint', 'rock'],
        rect: { x: 168, y: 144, w: 34, h: 22 },
        walkTo: { x: 184, y: 162 },
        visible: (s) => !s.flags.sq2FlintTaken,
        doLabel: 'Sebrat Ostrý pazourek',
        onLook: (api) => api.say('Na tmavém kameni se leskne břitce ostrý vulkanický pazourek. Ideální na přeříznutí silného provazu!'),
        onDo: (api) => {
          api.state.flags.sq2FlintTaken = true;
          api.giveItem('sq2_flint');
          api.addScore('sq2_take_flint', 5, 'Sebral jsi Ostrý pazourek (+5 bodů)');
          api.say('Sebral jsi Ostrý vulkanický pazourek! Pokud tě v džungli chytí nějaká past, hravě se s ním vyřežeš.');
        },
      },
      {
        id: 'toxic_mushrooms',
        name: 'Obří jedovaté pýchavky',
        aliases: ['houby', 'pychavky', 'pýchavky', 'mushrooms', 'spores'],
        rect: { x: 124, y: 94, w: 120, h: 40 },
        walkTo: { x: 184, y: 142 },
        doLabel: 'Šťouchnout do jedovaté houby',
        onLook: (api) => api.say('Obří fialové pýchavky občas vypouštějí obláčky smrtících zelených spor. Raději do nich nekopat!'),
        onDo: (api) => {
          api.playSfx('acid');
          api.die(
            'OTRÁVEN JEDOVATÝMI SPORAMI!',
            'Šťouchl jsi do obří pýchavky a ta ti přímo do obličeje vystřelila kilogram fialových spor! Během pěti vteřin z tebe vyrostla velmi dekorativní houba.',
            'Tip: Na pýchavky nesahej — vezmi si jen Lepivou pryskyřici ze stromu vlevo a Ostrý pazourek na kameni!'
          );
        },
      },
      {
        id: 'to_hunter',
        name: 'Stezka k Táboru domorodého lovce (sever)',
        aliases: ['sever', 'tabor', 'tábor', 'lovec', 'hunter', 'north', 'camp'],
        rect: { x: 86, y: 96, w: 54, h: 36 },
        walkTo: { x: 114, y: 134 },
        cursor: 'exit',
        walkLabel: 'Jít na sever k Táboru lovce',
        onLook: (api) => api.say('Úzká stezka na sever, ze které se line slabý kouř z táboráku.'),
        onWalk: (api) => api.goToRoom('sq2_labion_hunter', { x: 160, y: 166 }),
        onDo: (api) => api.goToRoom('sq2_labion_hunter', { x: 160, y: 166 }),
      },
      {
        id: 'to_crash',
        name: 'Zpět k Místu havárie (východ)',
        aliases: ['vychod', 'východ', 'zpet', 'zpět', 'vrak', 'east'],
        rect: { x: 288, y: 120, w: 32, h: 56 },
        walkTo: { x: 296, y: 152 },
        cursor: 'exit',
        walkLabel: 'Zpět k Místu havárie',
        onLook: (api) => api.say('Cesta zpět na východ ke kouřícímu vraku transportéru.'),
        onWalk: (api) => api.goToRoom('sq2_labion_crash', { x: 34, y: 152 }),
        onDo: (api) => api.goToRoom('sq2_labion_crash', { x: 34, y: 152 }),
      },
    ],
    hint: (s) =>
      !s.flags.sq2ResinTaken
        ? 'Seškrábni zlatou Lepivou pryskyřici ze stromu vlevo (+5 bodů).'
        : !s.flags.sq2FlintTaken
          ? 'Seber Ostrý vulkanický pazourek z tmavého kamene uprostřed (+5 bodů) — budeš ho potřebovat v Táboru lovce!'
          : !s.flags.sq2MacheteTaken
            ? 'Vydej se na sever (mezi stromem a houbami) do Tábora domorodého lovce!'
            : 'Vrať se na východ k Místu havárie!',
  },

  // 9. NEW! LABION - ALIEN HUNTER'S CAMP & HANGING CAGE TRAP!
  {
    id: 'sq2_labion_hunter',
    game: 'sq2',
    act: 2,
    title: 'Labion – Tábor domorodého lovce',
    subtitle: 'Ohniště • Stojan se zbraněmi • Síťová past!',
    music: 'labion',
    walkBounds: { minX: 28, maxX: 286, minY: 132, maxY: 174, scaleMin: 0.86, scaleMax: 1.08 },
    defaultSpawn: { x: 160, y: 166 },
    onEnter: (api) => {
      if (!api.state.flags.sq2HunterEscaped && !api.state.flags.sq2HunterTrapped) {
        api.state.flags.sq2HunterTrapped = true;
        api.state.roger.x = 160;
        api.state.roger.y = 104;
        api.state.roger.targetX = 160;
        api.state.roger.targetY = 104;
        api.playSfx('alarm');
        api.say(
          'CVAK!! Sotva jsi vkročil na mýtinu, sklapla pod tebou skrytá lovcova past a vymrštila tě do visící provazové sítě dva metry nad zemí!\n\nLovec si zrovna odskočil pro koření do polévky — máš chvilku na to, abys přeřízl hlavní lano sítě něčím ostrým!',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq2_labion_hunter')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#1e4828', '#14341c');
      }
      // Flickering campfire flame
      const f = Math.sin(time * 12) * 2;
      circle(ctx, 94, 142 + f * 0.4, 5, '#FF5520');
      circle(ctx, 94, 141, 3, '#FFFF55');

      // Hunter's Machete leaning on trophy rack!
      if (!state.flags.sq2MacheteTaken) {
        line(ctx, 250, 96, 260, 126, '#000000', 4);
        line(ctx, 250, 96, 260, 126, '#D8E6F4', 2);
        rect(ctx, 258, 122, 5, 6, '#7a4820');
      }

      // Overhead rope & back strands of Hunter's net (front mesh drawn in renderFg over Roger!)
      if (state.flags.sq2HunterTrapped && !state.flags.sq2HunterEscaped) {
        const sway = Math.sin(time * 2.2) * 1.5;
        // Twisted hanging rope from branch to knot
        line(ctx, 160, 32, 160 + sway, 58, '#000000', 4);
        line(ctx, 160, 32, 160 + sway, 58, '#C89850', 2);
        for (let ry = 35; ry < 57; ry += 5) {
          rect(ctx, 159 + sway * ((ry - 32) / 26), ry, 2, 2, '#FFE098');
        }
        // Subtle shadow inside rope bag behind Roger
        ellipse(ctx, 160 + sway, 92, 18, 22, 'rgba(10, 14, 10, 0.22)');
      } else {
        // Cut rope dangling harmlessly
        line(ctx, 160, 32, 160, 52, '#000000', 4);
        line(ctx, 160, 32, 160, 52, '#E0B870', 2);
      }

      poly(ctx, [[154, 174], [160, 182], [166, 174]], '#55FFFF');
    },
    renderFg: (ctx, state, time) => {
      if (!state.flags.sq2HunterTrapped || state.flags.sq2HunterEscaped) return;
      const sway = Math.sin(time * 2.2) * 1.5;
      const cx = 160 + sway;
      // Top gathered knot
      orect(ctx, cx - 4, 55, 8, 5, '#C89850');
      rect(ctx, cx - 3, 56, 6, 2, '#FFE098');

      // Curved bag-shaped rope silhouette (drawn over Roger!)
      const leftPts: Array<[number, number]> = [
        [cx - 3, 60],
        [cx - 16, 70],
        [cx - 21, 88],
        [cx - 18, 105],
        [cx - 8, 113],
        [cx + 8, 113],
        [cx + 18, 105],
        [cx + 21, 88],
        [cx + 16, 70],
        [cx + 3, 60],
      ];
      for (let i = 0; i < leftPts.length - 1; i++) {
        line(ctx, leftPts[i][0], leftPts[i][1], leftPts[i + 1][0], leftPts[i + 1][1], '#000000', 3);
        line(ctx, leftPts[i][0], leftPts[i][1], leftPts[i + 1][0], leftPts[i + 1][1], '#D8A858', 1);
      }

      // See-through diagonal diamond rope mesh wrapping around Roger!
      const diagonals: Array<[number, number, number, number]> = [
        [cx - 4, 60, cx - 18, 86],
        [cx + 2, 60, cx - 19, 100],
        [cx + 10, 66, cx - 12, 111],
        [cx + 19, 78, cx + 2, 113],
        [cx + 4, 60, cx + 18, 86],
        [cx - 2, 60, cx + 19, 100],
        [cx - 10, 66, cx + 12, 111],
        [cx - 19, 78, cx - 2, 113],
      ];
      for (const [x0, y0, x1, y1] of diagonals) {
        line(ctx, x0, y0 + 1, x1, y1 + 1, 'rgba(0, 0, 0, 0.55)', 1);
        line(ctx, x0, y0, x1, y1, '#E0B870', 1);
      }
    },
    hotspots: [
      {
        id: 'net_trap',
        name: 'Provazová síťová past (Lano)',
        aliases: ['sit', 'síť', 'past', 'lano', 'klec', 'net', 'trap', 'rope'],
        rect: { x: 136, y: 34, w: 48, h: 82 },
        visible: (s) => s.flags.sq2HunterTrapped && !s.flags.sq2HunterEscaped,
        doLabel: 'Zkusit se vyprostit ze sítě',
        onLook: (api) =>
          api.say('Visíš vysoko nad zemí v silné síti! Hlavní závěsné lano nad hlavou by šlo snadno přeříznout Ostrým pazourkem!'),
        onDo: (api) => {
          if (api.hasItem('sq2_flint')) {
            cutHunterNet(api);
          } else {
            api.say(
              'Lano je moc tlusté, zuby ho nepřekousneš! Nemáš-li Ostrý pazourek, klikni níž na „Vzdat se a vrátit“... nebo počkej: pazourek najdeš v Údolí hub! (Hra tě raději spustí zpět do Údolí hub, ať se nezasekneš!)',
              'Vypravěč',
              'narrator',
              () => {
                api.state.flags.sq2HunterTrapped = false;
                api.goToRoom('sq2_labion_spores', { x: 114, y: 146 });
              }
            );
          }
        },
        onUseItem: (api, item) => {
          if (item === 'sq2_flint') {
            cutHunterNet(api);
            return true;
          }
          return false;
        },
      },
      {
        id: 'hunter_rack',
        name: 'Lovecký stojan a Mačeta',
        aliases: ['stojan', 'maceta', 'mačeta', 'zbran', 'zbraň', 'trofeje', 'machete', 'rack'],
        rect: { x: 208, y: 66, w: 80, h: 68 },
        walkTo: { x: 244, y: 144 },
        visible: (s) => s.flags.sq2HunterEscaped,
        doLabel: (s) => (s.flags.sq2MacheteTaken ? 'Prohlédnout stojan' : 'Sebrat Loveckou mačetu'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2MacheteTaken
              ? 'Ponurý lovecký stojan ověšený lebkami. Mačetu už sis přivlastnil.'
              : 'O dřevěný lovecký stojan se opírá parádně nabroušená Lovecká mačeta! Přesekne i ty nejtvrdší kořeny v džungli!'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2MacheteTaken) {
            api.say('Nic dalšího užitečného tu není — raději zmiz, než se lovec vrátí!');
            return;
          }
          api.state.flags.sq2MacheteTaken = true;
          api.giveItem('sq2_machete');
          api.addScore('sq2_take_machete', 10, 'Získal jsi Loveckou mačetu (+10 bodů)');
          api.say('Popadl jsi těžkou Loveckou mačetu! Teď se nezalekneš ani té nejdivočejší džunglové vegetace!');
        },
      },
      {
        id: 'to_spores',
        name: 'Zpět do Údolí hub (jih)',
        aliases: ['zpet', 'zpět', 'jih', 'houby', 'udoli', 'south'],
        rect: { x: 112, y: 168, w: 96, h: 16 },
        walkTo: { x: 160, y: 170 },
        visible: (s) => s.flags.sq2HunterEscaped,
        cursor: 'exit',
        walkLabel: 'Zpět do Údolí hub',
        onLook: (api) => api.say('Cesta zpět na jih do Údolí jedovatých hub.'),
        onWalk: (api) => api.goToRoom('sq2_labion_spores', { x: 114, y: 142 }),
        onDo: (api) => api.goToRoom('sq2_labion_spores', { x: 114, y: 142 }),
      },
    ],
    hint: (s) =>
      s.flags.sq2HunterTrapped && !s.flags.sq2HunterEscaped
        ? 'Použij Ostrý pazourek na provazovou síť (nebo klikni na síť) a přeřízni lano!'
        : !s.flags.sq2MacheteTaken
          ? 'Seber Loveckou mačetu opřenou o stojan vpravo (+10 bodů)!'
          : 'Máš Mačetu! Vrať se na jih do Údolí hub a pak na východ přes Místo havárie do Hluboké džungle!',
  },

  // 10. LABION - MISTY SWAMP (DIVING TAKES YOU INTO UNDERWATER CAVERN!)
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
      if (!drawSceneImage(ctx, 'sq2_labion_swamp')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#104c40', '#0a3028');
      }
      if (!state.flags.sq2GemTaken) {
        const pulse = 8 + Math.sin(time * 4) * 3;
        circle(ctx, 246, 152, pulse, 'rgba(85, 255, 255, 0.25)');
        circle(ctx, 246, 152, 3, '#55FFFF');
      }
      if (!state.flags.sq2ReedTaken) {
        line(ctx, 116, 138, 116, 88, '#88FF68', 2);
      }
      drawSwampMonster(ctx, 206 + Math.sin(time * 1.1) * 14, 134, time);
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
          api.say('Utrhl jsi dlouhé duté rákosové stéblo! Teď můžeš dýchat i v podvodní jeskyni.');
        },
      },
      {
        id: 'swamp_water',
        name: 'Bublající bažina (Potopit se do Podvodní jeskyně)',
        aliases: ['bazina', 'bažina', 'voda', 'laguna', 'krystal', 'drahokam', 'zare', 'záře', 'swamp', 'water', 'dive'],
        rect: { x: 138, y: 114, w: 174, h: 66 },
        walkTo: { x: 112, y: 154 },
        doLabel: (s) => (s.flags.sq2GemTaken ? 'Prohlédnout bažinu' : 'Potopit se do Podvodní jeskyně'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2GemTaken
              ? 'Kalná zelená laguna. Bažinná příšera si tě znechuceně měří z uctivé vzdálenosti.'
              : 'Pod hladinou vede vstup do zatopené Podvodní jeskyně, odkud září tyrkysový krystal! Hladinu však hlídá bažinná příšera.'
          ),
        onDo: (api) => attemptSwampDive(api),
        onUseItem: (api, item) => {
          if (item === 'sq2_reed') {
            attemptSwampDive(api);
            return true;
          }
          if (item === 'sq2_berries') {
            api.say('Neházej bobule do vody — potři jimi sám sebe! Klikni na bobule v batohu a zvol „🫐 Potřít se“ (nebo je použij na Rogera).');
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
          ? 'Potři se Smradlavými modrými bobulemi (tlačítko „🫐 Potřít se“ v batohu), aby tě bažinná příšera nesežrala!'
          : !s.flags.sq2GemTaken
            ? 'Potop se do bažiny — prozkoumáš Podvodní jeskyni a vylovíš Zářící krystal!'
            : 'Máš Zářící krystal! Vrať se na sever k vraku a vydej se na východ do Hluboké džungle.',
  },

  // 11. NEW! PLAYABLE UNDERWATER CAVERN!
  {
    id: 'sq2_labion_underwater',
    game: 'sq2',
    act: 2,
    title: 'Labion – Podvodní jeskyně',
    subtitle: 'Dno bažiny • Korálový útes • Zářící Labionit',
    music: 'labion',
    walkBounds: { minX: 44, maxX: 274, minY: 112, maxY: 164, scaleMin: 0.86, scaleMax: 1.04 },
    defaultSpawn: { x: 86, y: 132 },
    onEnter: (api) => {
      api.say(
        'Ponořil ses pod hladinu a dýcháš přes duté rákosové stéblo! Bažinná příšera nahoře cítí tvůj příšerný odér modrých bobulí a znechuceně se drží u stropu.\n\nDoplav k fialovému korálovému útesu vpravo a vylom Zářící krystal Labionitu!',
        'Vypravěč',
        'narrator'
      );
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq2_labion_underwater')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#104c40', '#062028');
      }
      // Rising air bubbles
      for (let i = 0; i < 8; i++) {
        const bx = 54 + i * 30 + Math.sin(time * 2 + i) * 5;
        const by = 160 - ((time * 24 + i * 23) % 140);
        circle(ctx, bx, by, 2, 'rgba(152, 244, 255, 0.55)');
      }
      // Patrol Swamp Monster swimming overhead (disgusted by Roger!)
      const mx = 160 + Math.sin(time * 0.9) * 68;
      drawSwampMonster(ctx, mx, 62, time);

      // Glowing Cyan Labionite Crystal embedded in coral reef!
      if (!state.flags.sq2GemTaken) {
        const pulse = 9 + Math.sin(time * 6) * 3;
        circle(ctx, 234, 130, pulse, 'rgba(85, 255, 255, 0.32)');
        poly(ctx, [[234, 120], [241, 130], [234, 138], [227, 130]], '#55FFFF');
        rect(ctx, 232, 125, 2, 6, '#FFFFFF');
      }

      // Surface arrow (Up)
      poly(ctx, [[78, 22], [86, 12], [94, 22]], '#55FFFF');
    },
    hotspots: [
      {
        id: 'underwater_crystal',
        name: 'Zářící krystal Labionitu v korálu',
        aliases: ['krystal', 'drahokam', 'labionit', 'koral', 'korál', 'crystal', 'gem'],
        rect: { x: 206, y: 114, w: 56, h: 38 },
        walkTo: { x: 222, y: 146 },
        doLabel: (s) => (s.flags.sq2GemTaken ? 'Prohlédnout prázdný korál' : 'Vylomit Zářící krystal Labionitu'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2GemTaken
              ? 'Fialový podvodní korál. Krystal už máš bezpečně u sebe!'
              : 'Uprostřed fialového korálového útesu září jasný tyrkysový krystal Labionitu! Rozzáří i tu nejtemnější jeskyni.'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2GemTaken) {
            api.say('Krystal už máš — vyplav zpět nahoru na břeh bažiny!');
            return;
          }
          api.state.flags.sq2GemTaken = true;
          api.giveItem('sq2_glow_gem');
          api.addScore('sq2_get_gem', 10, 'Vylovil jsi Zářící krystal (+10 bodů)');
          api.say('Vylomil jsi nádherný Zářící krystal Labionitu! Teď rychle vyplav zpátky na hladinu!');
        },
      },
      {
        id: 'underwater_monster',
        name: 'Znechucená bažinná příšera',
        aliases: ['prisera', 'příšera', 'ryba', 'monster'],
        rect: { x: 96, y: 44, w: 128, h: 32 },
        doLabel: 'Šťouchnout do příšery',
        onLook: (api) => api.say('Obrovská bažinná příšera krouží u hladiny, ale tvůj bobulový zápach ji drží v uctivé vzdálenosti. Rozhodně ji neprovokuj!'),
        onDo: (api) => {
          api.playSfx('explosion');
          api.die(
            'SEŽRÁN I PŘES SMRAĎOCH!',
            'Připlaval jsi přímo k bažinné příšeře a dloubl ji do oka! Přemohla nevolnost a ze vzteku tě stejně zhltla.',
            'Tip: Nech příšeru nahoře v klidu a jen si vezmi Zářící krystal z korálu vpravo!'
          );
        },
      },
      {
        id: 'swim_up',
        name: 'Vyplavat zpět na břeh bažiny',
        aliases: ['hladina', 'nahoru', 'zpet', 'zpět', 'bazina', 'bažina', 'up', 'surface'],
        rect: { x: 44, y: 4, w: 112, h: 34 },
        walkTo: { x: 86, y: 116 },
        cursor: 'exit',
        walkLabel: 'Vyplavat zpět na hladinu',
        onLook: (api) => api.say('Světlo pronikající hladinou zpět na břeh Mlžné bažiny.'),
        onWalk: (api) => {
          api.playSfx('acid');
          api.goToRoom('sq2_labion_swamp', { x: 96, y: 152 });
        },
        onDo: (api) => {
          api.playSfx('acid');
          api.goToRoom('sq2_labion_swamp', { x: 96, y: 152 });
        },
      },
    ],
    hint: (s) =>
      !s.flags.sq2GemTaken
        ? 'Doplav k fialovému korálu vpravo a vylom Zářící krystal Labionitu (+10 bodů)!'
        : 'Máš krystal! Klikni nahoře na hladinu a vyplav zpět na břeh bažiny.',
  },

  // 12. LABION - DEEP JUNGLE (CARNIVOROUS PLANT!)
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
      if (!drawSceneImage(ctx, 'sq2_labion_jungle')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#1e4828', '#14341c');
      }
      drawLabionSpores(ctx, time);

      ellipse(ctx, 92, 164, 12, 4, '#382a18');
      circle(ctx, 92, 162, 3, Math.sin(time * 7) > 0 ? '#FFFF55' : '#FF5555');

      drawCarnivorousPlant(ctx, 232, 152, time, state.flags.sq2PlantWilted);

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
              : 'Gigantická fialová masožravá rostlina s ostrými zuby! Hladově cvaká čelistmi a blokuje cestu do Jeskyně i dál na východ. Kdyby tak šlo ucpat jí chřtán něčím opravdu nechutným...'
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
            'Tip: Hoď do tlamy masožravé rostliny svůj Atletický suspenzor ze šatny!'
          );
        },
        onUseItem: (api, item) => {
          if (api.state.flags.sq2PlantWilted) return false;
          if (item === 'sq2_jockstrap') {
            api.removeItem('sq2_jockstrap');
            api.state.flags.sq2PlantWilted = true;
            api.playSfx('acid');
            api.addScore('sq2_wilt_plant', 10, 'Omráčil jsi masožravou rostlinu (+10 bodů)');
            api.say(
              'Hodil jsi svůj tři roky nepraný Atletický suspenzor přímo do otevřené tlamy Chňapavky!\n\nRostlina ho sklapla... zezelenala... zakuckala se... a s tragickým zachrčením zvadla na zem! Cesta do Temné jeskyně i na východ do Hvozdu Kořenové příšery je volná!'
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
        onLook: (api) => api.say('Uprostřed podezřele úhledného kruhu z listí se leskne něco zlatého. Vypadá to jako smrtící past.'),
        onDo: (api) => {
          api.playSfx('alarm');
          api.die(
            'CHYCEN DO PASTÍ DŽUNGLE!',
            'Šáhl jsi po falešné návnadě a *CVAK!* — ostrá past z tvrdého dřeva tě nemilosrdně vyřadila z dalšího dobrodružství!',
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
            api.say('Masožravá Chňapavka blokuje přístup ke skále! Nejdřív se jí musíš zbavit.');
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
        id: 'to_root',
        name: 'Stezka do Hvozdu Kořenové příšery (východ)',
        aliases: ['vychod', 'východ', 'koren', 'kořen', 'hvozd', 'vpravo', 'east', 'root'],
        rect: { x: 286, y: 120, w: 34, h: 56 },
        walkTo: { x: 294, y: 152 },
        cursor: 'exit',
        walkLabel: 'Pokračovat na východ do Hvozdu',
        onLook: (api) => api.say('Pěšina pokračující na východ do temného hvozdu plného obřích kořenů.'),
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
          api.goToRoom('sq2_labion_root', { x: 38, y: 152 });
        },
        onDo: (api) => {
          if (!api.state.flags.sq2PlantWilted) {
            api.say('Dokud tu straší Chňapavka, na východ neprojdeš!');
            return;
          }
          api.goToRoom('sq2_labion_root', { x: 38, y: 152 });
        },
      },
    ],
    hint: (s) =>
      !s.flags.sq2PlantWilted
        ? 'Hoď svůj smradlavý Atletický suspenzor do tlamy Obří masožravé Chňapavky!'
        : !s.flags.sq2CardTaken || !s.flags.sq2FuseTaken
          ? 'Vejdi do Temné jeskyně ve skále (se Zářícím krystalem z Podvodní jeskyně) a najdi Vohaulovu kartu i Plazmovou pojistku!'
          : 'Máš Vohaulovu kartu i pojistku! Pokračuj na východ do Hvozdu Kořenové příšery.',
  },

  // 13. NEW! LABION - ROOT MONSTER PASS (CHOP WITH MACHETE!)
  {
    id: 'sq2_labion_root',
    game: 'sq2',
    act: 2,
    title: 'Labion – Hvozd Kořenové příšery',
    subtitle: 'Úzký průsmyk ovládaný živými kořeny',
    music: 'labion',
    walkBounds: { minX: 18, maxX: 300, minY: 132, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 38, y: 152 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq2_labion_root')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#16281c', '#0c1610');
      }
      drawRootMonster(ctx, 184, 152, time, state.flags.sq2RootChopped);
      poly(ctx, [[16, 144], [5, 150], [16, 156]], '#FFFF55');
      if (state.flags.sq2RootChopped) {
        poly(ctx, [[304, 144], [315, 150], [304, 156]], '#FFFF55');
      }
    },
    hotspots: [
      {
        id: 'root_monster',
        name: 'Živá Kořenová příšera',
        aliases: ['koren', 'kořen', 'koreny', 'kořeny', 'prisera', 'příšera', 'root', 'monster'],
        rect: { x: 152, y: 102, w: 66, h: 58 },
        walkTo: { x: 142, y: 152 },
        doLabel: (s) => (s.flags.sq2RootChopped ? 'Prohlédnout přesekané kořeny' : 'Proklestit si cestu'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2RootChopped
              ? 'Přesekané pařezy Kořenové příšery. Průsmyk na východ k Bezedné propasti je volný!'
              : 'Hrozivá prastará Kořenová příšera se svítícíma očima a šlahouny blokuje celý kaňon! Holýma rukama ji nepřemůžeš — potřebuješ pořádnou Loveckou mačetu!'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2RootChopped) {
            api.say('Kořeny jsou bezpečně přesekané. Pokračuj na východ k Propasti!');
            return;
          }
          if (api.hasItem('sq2_machete')) {
            chopRootMonster(api);
          } else {
            api.playSfx('explosion');
            api.die(
              'UŠKRCEN KOŘENOVOU PŘÍŠEROU!',
              'Zkusil ses protáhnout kolem živých kořenů bez zbraně! Šlahouny tě okamžitě omotaly a udělaly z tebe nového obyvatele místní flóry.',
              'Tip: Získej Loveckou mačetu v Táboru domorodého lovce (na západ od Místa havárie přes Údolí hub)!'
            );
          }
        },
        onUseItem: (api, item) => {
          if (api.state.flags.sq2RootChopped) return false;
          if (item === 'sq2_machete') {
            chopRootMonster(api);
            return true;
          }
          if (item === 'sq2_flint') {
            api.say('Pazourek je moc malý na tyhle mohutné kořeny — potřebuješ pořádnou Loveckou mačetu z lovcova tábora!');
            return true;
          }
          return false;
        },
      },
      {
        id: 'to_jungle',
        name: 'Zpět do Hluboké džungle (západ)',
        aliases: ['zapad', 'západ', 'zpet', 'zpět', 'dzungle', 'džungle', 'west'],
        rect: { x: 0, y: 120, w: 26, h: 56 },
        walkTo: { x: 22, y: 152 },
        cursor: 'exit',
        walkLabel: 'Zpět do Hluboké džungle',
        onLook: (api) => api.say('Návrat na západ do Hluboké džungle.'),
        onWalk: (api) => api.goToRoom('sq2_labion_jungle', { x: 280, y: 152 }),
        onDo: (api) => api.goToRoom('sq2_labion_jungle', { x: 280, y: 152 }),
      },
      {
        id: 'to_chasm',
        name: 'Stezka k Bezedné propasti (východ)',
        aliases: ['vychod', 'východ', 'propast', 'vpravo', 'east', 'chasm'],
        rect: { x: 286, y: 120, w: 34, h: 56 },
        walkTo: { x: 294, y: 152 },
        cursor: 'exit',
        walkLabel: 'Pokračovat k Bezedné propasti',
        onLook: (api) => api.say('Výhled na okraj Bezedné propasti za průsmykem.'),
        onWalk: (api) => {
          if (!api.state.flags.sq2RootChopped) {
            api.say('Přes tu zuřivou Kořenovou příšeru neprojdeš! Přesekni ji Loveckou mačetou!');
            return;
          }
          api.goToRoom('sq2_labion_chasm', { x: 46, y: 150 });
        },
        onDo: (api) => {
          if (!api.state.flags.sq2RootChopped) {
            api.say('Nejdřív musíš přeseknout Kořenovou příšeru Loveckou mačetou!');
            return;
          }
          api.goToRoom('sq2_labion_chasm', { x: 46, y: 150 });
        },
      },
    ],
    hint: (s) =>
      !s.flags.sq2RootChopped
        ? s.inventory.includes('sq2_machete')
          ? 'Použij Loveckou mačetu na Živou Kořenovou příšeru uprostřed průsmyku (+10 bodů)!'
          : 'Proti Kořenové příšeře potřebuješ Loveckou mačetu! Najdeš ji v Táboru lovce (na západ od Místa havárie přes Údolí hub).'
        : 'Průsmyk je volný! Pokračuj na východ k Bezedné propasti.',
  },

  // 14. LABION - DARK CAVE (GLOW GEM + ALIEN SIREN + TUNNEL TO LABYRINTH!)
  {
    id: 'sq2_labion_cave',
    game: 'sq2',
    act: 2,
    title: 'Labion – Temná jeskyně',
    subtitle: 'Tajemná cizinka • Průchod do Krystalové síně',
    music: 'labion',
    walkBounds: { minX: 44, maxX: 276, minY: 132, maxY: 172, scaleMin: 0.86, scaleMax: 1.06 },
    defaultSpawn: { x: 160, y: 164 },
    onEnter: (api) => {
      if (!api.state.flags.sq2CaveLit && api.hasItem('sq2_glow_gem')) {
        api.state.flags.sq2CaveLit = true;
        api.addScore('sq2_light_cave', 5, 'Osvítil jsi Temnou jeskyni (+5 bodů)');
        api.say(
          'Zářící krystal Labionitu v tvé kapse se rozzářil jasným tyrkysovým světlem a zahnal temnotu jeskyně! Vlevo vidíš hlubší chodbu vedoucí do Krystalové síně.',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      if (!state.flags.sq2CaveLit) {
        rect(ctx, 0, 0, VIEW_W, VIEW_H, '#030408');
        ellipse(ctx, 160, 178, 42, 12, '#142420');
        if (Math.sin(time * 2.5) > -0.6) {
          rect(ctx, 96, 94, 3, 2, '#FF5555');
          rect(ctx, 104, 94, 3, 2, '#FF5555');
          rect(ctx, 222, 82, 3, 2, '#FFFF55');
          rect(ctx, 230, 82, 3, 2, '#FFFF55');
        }
        return;
      }

      if (!drawSceneImage(ctx, 'sq2_labion_cave')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#142638', '#0c1828');
      }

      // Mysterious Alien Siren on the right
      drawAlienSiren(ctx, 242, 146, time);

      // Left tunnel glow leading deeper into Crystal Labyrinth
      poly(ctx, [[78, 96], [86, 86], [94, 96]], '#55FFFF');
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
            'Tip: Nejdřív získej Zářící krystal v Podvodní jeskyni pod Mlžnou bažinou!'
          );
        },
        onUseItem: (api, item) => {
          if (item === 'sq2_glow_gem') {
            api.state.flags.sq2CaveLit = true;
            api.playSfx('beep');
            api.addScore('sq2_light_cave', 5, 'Osvítil jsi Temnou jeskyni (+5 bodů)');
            api.say('Zvedl jsi Zářící krystal Labionitu a celá jeskyně se zalila tyrkysovým světlem!');
            return true;
          }
          return false;
        },
      },
      {
        id: 'to_labyrinth',
        name: 'Tunel do Krystalové síně (hlouběji do jeskyně)',
        aliases: ['tunel', 'sin', 'síň', 'labyrint', 'hloubeji', 'vlevo', 'labyrinth'],
        rect: { x: 46, y: 56, w: 84, h: 78 },
        walkTo: { x: 86, y: 138 },
        visible: (s) => s.flags.sq2CaveLit,
        cursor: 'exit',
        walkLabel: 'Vstoupit do Krystalové síně',
        onLook: (api) => api.say('Azurově osvětlený skalní průchod vedoucí hlouběji do podzemní Krystalové síně.'),
        onWalk: (api) => api.goToRoom('sq2_labion_labyrinth', { x: 46, y: 154 }),
        onDo: (api) => api.goToRoom('sq2_labion_labyrinth', { x: 46, y: 154 }),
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
        ? 'Je tu tma! Získej Zářící krystal v Podvodní jeskyni pod Mlžnou bažinou a vrať se sem.'
        : !s.flags.sq2CardTaken || !s.flags.sq2FuseTaken
          ? 'Projdi levým tunelem hlouběji do podzemní Krystalové síně (a raději nelíbej podezřelou cizinku vpravo!).'
          : 'Máš všechno z jeskyně! Vyjdi na jih zpět do Hluboké džungle.',
  },

  // 15. NEW! LABION - CRYSTAL LABYRINTH (ACID DROPS + VOHAUL CARD + PLASMA FUSE!)
  {
    id: 'sq2_labion_labyrinth',
    game: 'sq2',
    act: 2,
    title: 'Labion – Podzemní krystalová síň',
    subtitle: 'Kyselinové krápníky • Kostra vězně • Plazmová pojistka',
    music: 'labion',
    walkBounds: { minX: 28, maxX: 288, minY: 132, maxY: 172, scaleMin: 0.85, scaleMax: 1.06 },
    defaultSpawn: { x: 46, y: 154 },
    onEnter: (api) => {
      api.state.hazard.acidDropY = 44;
      api.state.hazard.acidDropY2 = 104;
    },
    onUpdate: (api, dt) => {
      api.state.hazard.acidDropY += dt * 52;
      api.state.hazard.acidDropY2 += dt * 46;
      if (api.state.hazard.acidDropY > 158) api.state.hazard.acidDropY = 42;
      if (api.state.hazard.acidDropY2 > 158) api.state.hazard.acidDropY2 = 42;

      const rx = api.state.roger.x;
      const ry = api.state.roger.y;
      if (
        (Math.abs(rx - 134) < 12 && api.state.hazard.acidDropY > ry - 26 && api.state.hazard.acidDropY < ry - 2) ||
        (Math.abs(rx - 210) < 12 && api.state.hazard.acidDropY2 > ry - 26 && api.state.hazard.acidDropY2 < ry - 2)
      ) {
        api.playSfx('acid');
        api.die(
          'ROZPUŠTĚN KYSELINOVOU KAPKOU!',
          'Ze stropu na tebe skápla obří kapka koncentrované jeskynní kyseliny! Během vteřiny se z tvé helmy i hlavy zakouřilo.',
          'Tip: Počkej, až zelená kapka kyseliny spadne na zem, a pak rychle přeběhni dál!'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq2_labion_labyrinth')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#121828', '#080c18');
      }
      // Fallen prisoner skeleton on right-center holding Vohaul's card
      orect(ctx, 152, 134, 34, 10, '#c8c4b0');
      circle(ctx, 156, 136, 5, '#e8e4d0');
      rect(ctx, 154, 135, 2, 2, '#101418');
      rect(ctx, 158, 135, 2, 2, '#101418');
      if (!state.flags.sq2CardTaken) {
        const glint = Math.sin(time * 8) > 0 ? '#FFFFFF' : '#FF55FF';
        orect(ctx, 178, 136, 10, 7, '#9020a8');
        rect(ctx, 180, 138, 3, 3, glint);
      }

      // Glowing blue Plasma Fuse on far-right crystal altar!
      if (!state.flags.sq2FuseTaken) {
        orect(ctx, 254, 128, 14, 7, '#c8d4e4');
        rect(ctx, 257, 129, 8, 5, Math.sin(time * 9) > 0 ? '#98F4FF' : '#2898E8');
      }

      // Dripping green acid drops!
      circle(ctx, 134, state.hazard.acidDropY, 3, '#64D868');
      rect(ctx, 133, state.hazard.acidDropY - 5, 2, 4, '#A8FF98');
      circle(ctx, 210, state.hazard.acidDropY2, 3, '#64D868');
      rect(ctx, 209, state.hazard.acidDropY2 - 5, 2, 4, '#A8FF98');

      poly(ctx, [[16, 144], [5, 150], [16, 156]], '#FFFF55');
    },
    hotspots: [
      {
        id: 'fallen_prisoner',
        name: 'Kostra uprchlého vězně (Vohaulova karta)',
        aliases: ['kostra', 'skelet', 'vezen', 'vězeň', 'karta', 'skeleton', 'prisoner'],
        rect: { x: 146, y: 126, w: 48, h: 24 },
        walkTo: { x: 168, y: 154 },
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
          api.say('Opatrně jsi kostře vyprostil Vohaulovu čipovou kartu! Tohle určitě otevře Vohaulův orbitální raketoplán!');
        },
      },
      {
        id: 'plasma_fuse',
        name: 'Plazmová pojistka u krystalu',
        aliases: ['pojistka', 'pojistku', 'plazmova', 'krystal', 'fuse', 'cell'],
        rect: { x: 244, y: 116, w: 34, h: 30 },
        walkTo: { x: 258, y: 152 },
        visible: (s) => !s.flags.sq2FuseTaken,
        doLabel: 'Sebrat Plazmovou pojistku',
        onLook: (api) => api.say('Vohaulova záložní Plazmová pojistka zapadlá u modrého krystalu! Vypadá plně nabitá.'),
        onDo: (api) => {
          api.state.flags.sq2FuseTaken = true;
          api.giveItem('sq2_fuse');
          api.addScore('sq2_take_fuse', 5, 'Sebral jsi Plazmovou pojistku (+5 bodů)');
          api.say('Sebral jsi Plazmovou pojistku! Na Vohaulově asteroidu se stoprocentně hodí k oživení nějakého bezpečnostního panelu.');
        },
      },
      {
        id: 'to_cave',
        name: 'Zpět do Temné jeskyně (západ)',
        aliases: ['zpet', 'zpět', 'zapad', 'západ', 'jeskyne', 'jeskyně', 'west'],
        rect: { x: 0, y: 120, w: 28, h: 58 },
        walkTo: { x: 28, y: 152 },
        cursor: 'exit',
        walkLabel: 'Zpět do Temné jeskyně',
        onLook: (api) => api.say('Návrat západním tunelem do Temné jeskyně.'),
        onWalk: (api) => api.goToRoom('sq2_labion_cave', { x: 96, y: 150 }),
        onDo: (api) => api.goToRoom('sq2_labion_cave', { x: 96, y: 150 }),
      },
    ],
    hint: (s) =>
      !s.flags.sq2CardTaken
        ? 'Dej pozor na padající zelené kapky kyseliny! Dojdi ke kostře uprostřed a seber Vohaulovu čipovou kartu.'
        : !s.flags.sq2FuseTaken
          ? 'Přeběhni ještě kolem druhé kapky vpravo a seber modrou Plazmovou pojistku (+5 bodů) — na asteroidu ji budeš potřebovat!'
          : 'Máš Vohaulovu kartu i Plazmovou pojistku! Vrať se vlevo zpět do jeskyně a vyraz přes Hvozd na východ.',
  },

  // 16. LABION - BOTTOMLESS CHASM (TARZAN ROPE SWING!)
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
      if (!drawSceneImage(ctx, 'sq2_labion_chasm')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#682058', '#100c1c');
      }
      if (state.flags.sq2ChasmCrossed) {
        const sway = Math.sin(time * 2.4) * 6;
        line(ctx, 158, 32, 158 + sway, 134, '#000000', 4);
        line(ctx, 158, 32, 158 + sway, 134, '#E0B870', 2);
      }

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
          if (api.state.flags.sq2ChasmCrossed) swingAcrossChasm(api);
          else if (api.hasItem('sq2_rope')) tieAndSwingChasm(api);
          else api.say('Větev je moc vysoko! Potřebuješ pevné lano od vraku transportéru.');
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
        onLook: (api) => api.say('Hluboká, zdánlivě bezedná propast. Přeskočit tohle bez lana by zvládl jen někdo s křídly.'),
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
          if (api.state.flags.sq2ChasmCrossed) swingAcrossChasm(api);
          else if (api.hasItem('sq2_rope')) tieAndSwingChasm(api);
          else api.say('Bez lana se na druhý útes nedostaneš! Najdi lano u vraku transportéru.');
        },
        onDo: (api) => {
          if (api.state.flags.sq2ChasmCrossed) swingAcrossChasm(api);
          else if (api.hasItem('sq2_rope')) tieAndSwingChasm(api);
          else api.say('Potřebuješ pevné lano, abys ho uvázal na převislou větev!');
        },
      },
      {
        id: 'to_root',
        name: 'Zpět do Hvozdu Kořenové příšery (západ)',
        aliases: ['zapad', 'západ', 'zpet', 'zpět', 'hvozd', 'west'],
        rect: { x: 0, y: 120, w: 26, h: 56 },
        walkTo: { x: 22, y: 150 },
        cursor: 'exit',
        walkLabel: 'Zpět do Hvozdu',
        onLook: (api) => api.say('Cesta zpět na západ do Hvozdu Kořenové příšery.'),
        onWalk: (api) => api.goToRoom('sq2_labion_root', { x: 280, y: 152 }),
        onDo: (api) => api.goToRoom('sq2_labion_root', { x: 280, y: 152 }),
      },
    ],
    hint: (s) =>
      !s.flags.sq2ChasmCrossed
        ? 'Použij Pevné lano z padáku na převislou větev nad propastí a přehoupni se na východní stranu!'
        : 'Chyť se lana (nebo klikni na větev / východní útes) a přehoupni se na Mýtinu Teror-bestie!',
  },

  // 17. LABION - TERROR BEAST CLEARING (MATING WHISTLE!)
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
      if (!drawSceneImage(ctx, 'sq2_labion_clearing')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#1e4828', '#14341c');
      }
      drawLabionSpores(ctx, time);

      if (!state.flags.sq2BeastDistracted) {
        drawTerrorBeast(ctx, 218, 152, time, false);
      } else {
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
          api.say('Hrozivá fialová Labionská teror-bestie s obřími tesáky! Hladově vrčí a nepustí tě k bráně na přistávací rampu.'),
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
        onLook: (api) => api.say('Teror-bestie si zamilovaně vrká s obří kvetoucí kapradinou a o tebe už vůbec nestojí.'),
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
        ? 'Použij Vábničku na Teror-bestii (přetáhni ji z batohu na bestii, nebo dvakrát klikni na Vábničku)!'
        : 'Cesta je volná! Projdi bránou vpravo na Vohaulovu Přistávací rampu.',
  },

  // 18. LABION - ORBITAL SHUTTLE PAD (RUBIK'S CUBE + VOHAUL CARD!)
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
      if (!drawSceneImage(ctx, 'sq2_labion_pad')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#1e3038', '#142028');
      }
      rect(ctx, 236, 106, 5, 7, state.flags.sq2DroidDistracted ? '#55FF55' : '#FF5555');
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
              ? 'Strážný droid V-900 je totálně pohlcený Rubikovou krychlí a vůbec si tě nevšímá!'
              : 'Po zuby ozbrojený strážný droid V-900 hlídá vchod do orbitálního raketoplánu. Jeho procesor je posedlý logickými hlavolamy!'
          ),
        onTalk: (api) =>
          api.say(
            api.state.flags.sq2DroidDistracted
              ? '„NERUŠIT! ZBÝVAJÍ POUZE DVĚ STRANY! PROČ TA ČERVENÁ NEPASUJE?!“'
              : '„STŮJ, NEPOVOLANÁ OSOBO! TENTO RAKETOPLÁN LETÍ NA VOHAULŮV ASTEROID. VYPADNI!“',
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
          api.say('Nablýskaný orbitální raketoplán s kurzem nastaveným na tajný Vohaulův asteroid. Vedle poklopu je čtečka Vohaulových čipových karet.'),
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
          ? 'Potřebuješ Vohaulovu čipovou kartu! Najdeš ji v Podzemní krystalové síni za Temnou jeskyní.'
          : !s.inventory.includes('sq2_resin') || !s.inventory.includes('sq2_fuse')
            ? 'Tip před odletem: Nezapomeň si vzít Lepivou pryskyřici (Údolí hub) a Plazmovou pojistku (Krystalová síň) — na asteroidu se ti budou hodit!'
            : 'Použij Vohaulovu čipovou kartu na raketoplán a odstartuj k Vohaulovu asteroidu!',
  },

  // 19. NEW! PLAYABLE ARCADE MINIGAME: ASTEROID BELT APPROACH TO VOHAUL'S FORTRESS!
  {
    id: 'sq2_space_approach',
    game: 'sq2',
    act: 2,
    title: 'Vesmír – Průlet pásem meteoritů!',
    subtitle: 'Ovládání: Šipky ← → / A D / držení myši • Vyhýbej se meteoritům!',
    music: 'skimmer',
    walkBounds: { minX: 20, maxX: 300, minY: 130, maxY: 165 },
    defaultSpawn: { x: 160, y: 150 },
    hideRoger: true,
    isMinigame: true,
    onEnter: (api) => {
      api.state.hazard.skimmerX = 160;
      api.state.hazard.skimmerProgress = 0;
      api.state.hazard.skimmerHp = 3;
      api.state.hazard.skimmerRocks = [
        { x: 78, y: -15, r: 12 },
        { x: 224, y: -75, r: 14 },
        { x: 148, y: -135, r: 11 },
        { x: 268, y: -185, r: 13 },
      ];
      api.showToast('🚀 Vyhýbej se meteoritům šipkami ← → nebo držením myši! (Nahoře vpravo je Autopilot)');
    },
    onUpdate: (api, dt) => {
      const hz = api.state.hazard;
      hz.skimmerProgress += dt * 7.8;

      if (hz.skimmerProgress >= 100) {
        api.state.flags.sq2FlightCompleted = true;
        api.addScore('sq2_asteroid_flight', 5, 'Prolétl jsi pásem meteoritů k Vohaulovu asteroidu! (+5 bodů)');
        api.playSfx('score');
        api.say(
          'Mistrovská pilotáž! Protáhl jsi ukradený raketoplán hustým pásem meteoritů a přistál přímo v tajném hangáru VOHAULOVA ASTEROIDU! Začíná AKT 3!',
          'Vypravěč',
          'narrator',
          () => api.goToRoom('sq2_asteroid_hangar', { x: 162, y: 158 })
        );
        return;
      }

      for (const rock of hz.skimmerRocks) {
        rock.y += dt * (94 + hz.skimmerProgress * 0.45);
        if (rock.y > VIEW_H + 18) {
          rock.y = -18 - Math.random() * 35;
          rock.x = 28 + Math.random() * (VIEW_W - 56);
          rock.r = 9 + Math.random() * 7;
        }
        const dist = Math.hypot(rock.x - hz.skimmerX, rock.y - 148);
        if (dist < rock.r + 11) {
          rock.y = -32;
          rock.x = 30 + Math.random() * (VIEW_W - 60);
          hz.skimmerHp -= 1;
          api.playSfx('explosion');
          api.showToast(`💥 Zásah meteoritem! Štíty: ${hz.skimmerHp}/3`);
          if (hz.skimmerHp <= 0) {
            api.die(
              'RAKETOPLÁN ROZDRCEN METEORITEM!',
              'Štíty nevydržely a z ukradeného raketoplánu zbyla jen hromádka kosmického šrotu.',
              'Tip: Vyhýbej se šutrům šipkami ← / → (nebo klikni vpravo nahoře na „Autopilot“).'
            );
            return;
          }
        }
      }
    },
    renderBg: (ctx, state, time) => {
      // Deep space scrolling starfield
      rect(ctx, 0, 0, VIEW_W, VIEW_H, '#050814');
      for (let i = 0; i < 60; i++) {
        const sx = (i * 53 + 11) % VIEW_W;
        const sy = (i * 31 + Math.floor(time * (65 + (i % 3) * 40))) % VIEW_H;
        rect(ctx, sx, sy, 1, i % 4 === 0 ? 3 : 1, i % 3 === 0 ? '#55FFFF' : '#FFFFFF');
      }

      // Approaching Vohaul's Asteroid Fortress growing on horizon!
      const prog = state.hazard.skimmerProgress / 100;
      const astR = Math.round(6 + prog * 24);
      const astY = Math.round(28 + prog * 18);
      circle(ctx, 160, astY, astR + 2, '#000000');
      circle(ctx, 160, astY, astR, '#4a3a58');
      circle(ctx, 160 - astR * 0.25, astY - astR * 0.2, Math.max(2, astR * 0.35), '#766492');
      rect(ctx, 158, astY, 4, 2, '#FF5555');

      // Tumbling asteroids!
      for (const rock of state.hazard.skimmerRocks) {
        circle(ctx, rock.x, rock.y, rock.r + 1, '#000000');
        circle(ctx, rock.x, rock.y, rock.r, '#6a5448');
        circle(ctx, rock.x - rock.r * 0.28, rock.y - rock.r * 0.28, rock.r * 0.48, '#9a7e6c');
        circle(ctx, rock.x + rock.r * 0.2, rock.y + rock.r * 0.2, Math.max(2, rock.r * 0.25), '#382a24');
      }

      // Player's Vohaul Orbital Shuttle!
      drawShuttleTopDown(ctx, state.hazard.skimmerX, 148, time);

      // Clean HUD bar
      orect(ctx, 8, 6, 118, 12, '#141a2a');
      rect(ctx, 10, 8, Math.round(Math.min(100, state.hazard.skimmerProgress) * 1.14), 8, '#55FF55');
      // Shield pips
      for (let i = 0; i < 3; i++) {
        orect(ctx, 134 + i * 14, 7, 10, 10, i < state.hazard.skimmerHp ? '#55FFFF' : '#302030');
      }
      // Autopilot skip button
      orect(ctx, 232, 6, 80, 14, '#243858', '#55FFFF');
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 7px monospace';
      ctx.fillText('AUTOPILOT >>', 240, 15);
    },
    hotspots: [
      {
        id: 'skip_skimmer',
        name: 'Zapnout Autopilota (přeskočit minihru)',
        aliases: ['autopilot', 'preskocit', 'přeskočit', 'skip'],
        rect: { x: 230, y: 4, w: 84, h: 18 },
        doLabel: 'Zapnout Autopilota',
        onDo: (api) => {
          api.state.flags.sq2FlightCompleted = true;
          api.addScore('sq2_asteroid_flight', 5, 'Přistál jsi na Vohaulově asteroidu! (+5 bodů)');
          api.playSfx('score');
          api.goToRoom('sq2_asteroid_hangar', { x: 162, y: 158 });
        },
      },
    ],
    hint: () => 'Vyhýbej se meteoritům šipkami ← → / A D / držením myši, nebo klikni vpravo nahoře na „AUTOPILOT >>“.',
  },
];

function cutHunterNet(api: import('../types').GameAPI): void {
  api.playSfx('pickup');
  api.state.flags.sq2HunterEscaped = true;
  api.state.flags.sq2HunterTrapped = false;
  api.state.roger.x = 160;
  api.state.roger.y = 152;
  api.state.roger.targetX = 160;
  api.state.roger.targetY = 152;
  api.addScore('sq2_escape_cage', 10, 'Utekl jsi z lovcovy pasti (+10 bodů)');
  api.say(
    'Vytáhl jsi Ostrý vulkanický pazourek a přeřízl závěsné lano! *ŘÍZ — ŽUCH!* Živý a zdravý jsi dopadl na mýtinu! Teď rychle seber Loveckou mačetu ze stojanu vpravo, než se lovec vrátí!'
  );
}

function attemptSwampDive(api: import('../types').GameAPI): void {
  if (!api.state.flags.sq2BerriesRubbed) {
    api.playSfx('explosion');
    api.die(
      'SEŽRÁN BAŽINNOU PŘÍŠEROU!',
      'Skočil jsi do bažiny a během vteřiny se pod hladinou zableskly ostré zuby! Bažinná příšera má ráda čerstvé a voňavé údržbáře.',
      'Tip: Nejdřív se potři Smradlavými modrými bobulemi z batohu (klikni na bobule a zvol „🫐 Potřít se“)!'
    );
    return;
  }
  if (!api.hasItem('sq2_reed')) {
    api.playSfx('acid');
    api.die(
      'DOŠEL TI VZDUCH POD HLADINOU!',
      'Bažinná příšera před tvým zápachem znechuceně uplavala, ale Podvodní jeskyně je moc hluboko! Bez šnorchlu ti okamžitě došel dech.',
      'Tip: Nejdřív utrhni Duté rákosové stéblo u břehu bažiny!'
    );
    return;
  }
  api.playSfx('acid');
  api.goToRoom('sq2_labion_underwater', { x: 86, y: 132 });
}

function chopRootMonster(api: import('../types').GameAPI): void {
  api.playSfx('explosion');
  api.state.flags.sq2RootChopped = true;
  api.addScore('sq2_chop_root', 10, 'Přesekl jsi Kořenovou příšeru (+10 bodů)');
  api.say(
    'Ohnal ses Loveckou mačetou *ŠVIK! ŠVIK!* Hlavní kořenové šlahouny povolily a prastará příšera se s uraženým zavrzáním stáhla pod zem! Průsmyk na východ k Bezedné propasti je volný!'
  );
}

function triggerAlienKissDeath(api: import('../types').GameAPI): void {
  api.playSfx('explosion');
  api.die(
    'VETŘELEC Z HRUDNÍKU! (KLASIKA SQ2!)',
    'Váš vášnivý polibek měl drobný háček — cizinka ti do krku vložila mimozemské vajíčko! O pár minut později ti z hrudníku s veselým zakvičením vyskočil malý vetřelec a zatančil kankán!',
    'Tip: Nikdy nelíbej podezřelé mimozemské krásky v temných jeskyních! Projdi levým tunelem do Krystalové síně.'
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
  api.addScore('sq2_distract_beast', 10, 'Odlákal jsi Teror-bestii vábničkou (+10 bodů)');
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
    api.say('Poklop raketoplánu vyžaduje Vohaulovu čipovou kartu! Najdeš ji v Podzemní krystalové síni za Temnou jeskyní.');
    return;
  }
  // Friendly anti-softlock warning if player forgot resin or fuse needed on the Asteroid!
  if (!api.hasItem('sq2_resin') || !api.hasItem('sq2_fuse')) {
    const missing = [
      !api.hasItem('sq2_resin') ? '• Lepivou pryskyřici (v Údolí jedovatých hub na západ od Místa havárie)' : null,
      !api.hasItem('sq2_fuse') ? '• Plazmovou pojistku (v Podzemní krystalové síni za Temnou jeskyní)' : null,
    ]
      .filter(Boolean)
      .join('\n');
    api.say(
      `Před odletem na Vohaulův asteroid ti intuice zkušeného údržbáře radí, že na Labionu leží ještě něco klíčového:\n\n${missing}\n\nRaději se pro to vrať, než nastoupíš — zpátky na Labion už cesta nevede!`,
      'Roger Wilco',
      'roger'
    );
    return;
  }
  api.playSfx('jetpack');
  api.state.flags.sq2ShuttleLaunched = true;
  api.addScore('sq2_launch_shuttle', 5, 'Odstartoval jsi z Labionu! (+5 bodů)');
  api.say(
    'Přiložil jsi Vohaulovu čipovou kartu ke čtečce! Poklop se otevřel, skočil jsi do kokpitu a zažehl motory!\n\nPřed Vohaulovým asteroidem však leží husté pásmo meteoritů — chyť knipl a proleť skrz!',
    'Vypravěč',
    'narrator',
    () => api.goToRoom('sq2_space_approach')
  );
}
