import { DialogChoice, RoomDef } from '../types';
import {
  VIEW_H,
  VIEW_W,
  circle,
  ellipse,
  line,
  orect,
  poly,
  rect,
} from '../engine/pixel';
import { drawSceneImage } from '../engine/scenes';
import {
  drawAluminumMallard,
  drawFesterBlatzSprite,
  drawMetalFloor,
  drawTerminatorSprite,
  vgaGradRect,
  vgaRadialGlow,
  vgaStars,
} from '../engine/sq3_art';

export const SQ3_ACT2_ROOMS: RoomDef[] = [
  // 9. MONOLITH BURGER - EXTERIOR DOCK
  {
    id: 'sq3_monolith_exterior',
    game: 'sq3',
    act: 2,
    title: 'Monolith Burger – Orbitální dok',
    subtitle: 'Nejslavnější (a nejmastnější) vesmírný fastfood v galaxii',
    music: 'monolith',
    walkBounds: { minX: 28, maxX: 292, minY: 136, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 64, y: 156 },
    renderBg: (ctx, _state, time) => {
      if (!drawSceneImage(ctx, 'sq3_monolith_exterior')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 134, [
          [0, '#060818'],
          [0.6, '#141234'],
          [1, '#26143c'],
        ]);
        vgaStars(ctx, 404, 70, 118, time);
        drawMetalFloor(ctx, 132, '#34304a', '#181828');

        // Giant neon Monolith Burger restaurant dome on right!
        vgaRadialGlow(ctx, 224, 72, 10, 74, 'rgba(255, 60, 180, 0.35)');
        ellipse(ctx, 224, 62, 68, 22, '#d88838'); // top bun
        rect(ctx, 158, 66, 132, 8, '#38c848'); // lettuce
        rect(ctx, 160, 74, 128, 12, '#78341c'); // patty
        orect(ctx, 168, 86, 112, 46, '#28243c');
        // Glowing neon tubes & entrance door
        rect(ctx, 164, 56, 120, 3, '#ff48d8');
        rect(ctx, 164, 86, 120, 3, '#55ffff');
        orect(ctx, 206, 94, 36, 38, '#183850');
        rect(ctx, 210, 98, 28, 32, '#48c8ff');
      }
      drawAluminumMallard(ctx, 62, 102, 0.96, true);
    },
    hotspots: [
      {
        id: 'monolith_door',
        name: 'Vchod do Monolith Burgeru →',
        aliases: ['vchod', 'dvere', 'dveře', 'burger', 'monolith', 'restaurace', 'dovnit'],
        rect: { x: 222, y: 78, w: 54, h: 56 },
        walkTo: { x: 248, y: 140 },
        cursor: 'exit',
        walkLabel: 'Vejít do Monolith Burgeru',
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_monolith_interior', { x: 48, y: 156 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_monolith_interior', { x: 48, y: 156 });
        },
      },
      {
        id: 'mallard_return',
        name: 'Nastoupit zpět do Aluminum Mallardu',
        aliases: ['lod', 'loď', 'mallard', 'kokpit', 'odletet', 'odletět', 'zpet'],
        rect: { x: 6, y: 76, w: 114, h: 56 },
        walkTo: { x: 64, y: 142 },
        cursor: 'exit',
        walkLabel: 'Nastoupit do Aluminum Mallardu',
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_mallard_cockpit', { x: 160, y: 158 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_mallard_cockpit', { x: 160, y: 158 });
        },
      },
    ],
    hint: () => 'Vejdi do zářících dveří Monolith Burgeru vpravo — čeká tam burger s překvapením i slavný automat Astro Chicken!',
  },

  // 10. MONOLITH BURGER - INTERIOR & ASTRO CHICKEN ARCADE!
  {
    id: 'sq3_monolith_interior',
    game: 'sq3',
    act: 2,
    title: 'Monolith Burger – Interiér',
    subtitle: 'Objednávkový pult a automat Astro Chicken',
    music: 'monolith',
    walkBounds: { minX: 26, maxX: 294, minY: 132, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 48, y: 156 },
    renderBg: (ctx, _state, time) => {
      if (!drawSceneImage(ctx, 'sq3_monolith_interior')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 130, [
          [0, '#1e1034'],
          [0.6, '#341850'],
          [1, '#48205c'],
        ]);
        // Checkered retro diner floor
        rect(ctx, 0, 128, VIEW_W, VIEW_H - 128, '#282038');
        for (let y = 128; y < VIEW_H; y += 12) {
          for (let x = 0; x < VIEW_W; x += 16) {
            if (((x / 16) + (y / 12)) % 2 === 0) {
              rect(ctx, x, y, 16, 12, '#3c3054');
            }
          }
        }
        // Ordering counter on left
        orect(ctx, 56, 84, 118, 46, '#d83868');
        rect(ctx, 56, 84, 118, 6, '#f8e060');
        // Glowing menu boards above counter
        orect(ctx, 64, 24, 102, 34, '#182444');
        rect(ctx, 70, 30, 38, 8, '#ff55bb');
        rect(ctx, 70, 42, 86, 6, '#55ffff');
        // Quirky alien cashier behind counter
        ellipse(ctx, 114, 70, 8, 9, '#68d898');
        rect(ctx, 106, 60, 16, 5, '#ff4080'); // paper cap
        rect(ctx, 110, 68, 2, 2, '#101018');
        rect(ctx, 116, 68, 2, 2, '#101018');

        // Iconic ASTRO CHICKEN Arcade Cabinet on right!
        vgaRadialGlow(ctx, 250, 92, 6, 36, 'rgba(255, 220, 60, 0.35)');
        orect(ctx, 226, 48, 48, 84, '#2848a8');
        rect(ctx, 230, 52, 40, 12, '#f8d838'); // marquee
        orect(ctx, 232, 68, 36, 28, '#0c1828'); // CRT screen
        // Animated pixel chicken on arcade screen!
        const cy = 78 + Math.sin(time * 6) * 4;
        rect(ctx, 246, cy, 8, 6, '#ffff55');
        rect(ctx, 254, cy + 1, 3, 2, '#ff6820');
        rect(ctx, 248, cy - 2, 3, 2, '#ff3030');
        // Joystick & button panel
        orect(ctx, 228, 98, 44, 10, '#c83048');
      }
    },
    hotspots: [
      {
        id: 'burger_counter',
        name: 'Pokladna Monolith Burgeru',
        aliases: ['pult', 'pokladna', 'prodavac', 'prodavač', 'burger', 'jidlo', 'jídlo', 'menu', 'cashier'],
        rect: { x: 4, y: 58, w: 130, h: 76 },
        walkTo: { x: 88, y: 144 },
        doLabel: 'Objednat Monolith Fun Meal (10 BZ)',
        talkLabel: 'Promluvit s pokladním',
        onLook: (api) =>
          api.say('„Vítejte v Monolith Burgeru! Dnešní specialita: Monolith Fun Meal s tajemnou hračkou uvnitř za pouhých 10 Buckazoidů!“'),
        onTalk: (api) =>
          api.say(
            '„Dobrý den, mohu vám vnutit Monolith Fun Meal? Jen 10 Buckazoidů! Každá krabička obsahuje tajný dárek — a tuk, který přežije i nukleární zimu!“',
            'Pokladní Monolithu',
            'cashier'
          ),
        onDo: (api) => {
          if (api.state.flags.sq3MealBought) {
            api.say('Už máš své Monolith Fun Meal (a tajný dekodérový prsten). Tvůj žaludek druhý burger psychicky neunese.');
            return;
          }
          if (api.state.buckazoids < 10) {
            api.say(
              '„Promiňte, pane, ale Monolith Fun Meal stojí 10 Buckazoidů! V kapse nemáte ani floka.“\n\n(Tip: Leť na planetu PHLEEbhut do obchodu World o\' Wonders a prodej tam zářící drahokam Orrium ze smetiště!)',
              'Pokladní Monolithu',
              'cashier'
            );
            return;
          }
          api.state.buckazoids -= 10;
          api.state.flags.sq3MealBought = true;
          api.state.flags.sq3DecoderFound = true;
          api.giveItem('sq3_decoder_ring');
          api.playSfx('pickup');
          api.addScore('sq3_buy_meal', 15, 'Koupil jsi Monolith Fun Meal a našel Dekodérový prsten! (+15 bodů)');
          api.say(
            'Zaplatil jsi 10 Buckazoidů, spořádal gumový Monolith Burger a na dně krabičky jsi vylovil TAJNÝ DEKODÉROVÝ PRSTEN!\n\nTeď zkus zahrát automat Astro Chicken vpravo!',
            'Vypravěč',
            'narrator'
          );
        },
      },
      {
        id: 'astro_chicken',
        name: 'Arkádový automat ASTRO CHICKEN',
        aliases: ['automat', 'hra', 'astro', 'chicken', 'kure', 'kuře', 'arcade'],
        rect: { x: 266, y: 52, w: 54, h: 78 },
        walkTo: { x: 260, y: 140 },
        doLabel: 'Hrát Astro Chicken! (5 BZ)',
        onLook: (api) =>
          api.say('Legendární arkádový automat ASTRO CHICKEN! Prý když vyhraješ, objeví se na obrazovce tajná zpráva...'),
        onDo: (api) => {
          if (api.state.flags.sq3MessageDecoded) {
            api.say('Už jsi přeborníkem v Astro Chicken a tajnou zprávu jsi rozluštil: Dva chlapíci z Andromedy jsou vězněni ScumSoftem na měsíci PESTULON!');
            return;
          }
          if (api.state.flags.sq3AstroChickenWon) {
            if (api.hasItem('sq3_decoder_ring')) {
              api.state.flags.sq3MessageDecoded = true;
              api.addScore('sq3_decode_msg', 25, 'Rozluštil jsi tajnou zprávu Dvou chlapíků z Andromedy! (+25 bodů)');
              api.say(
                'Přiložil jsi TAJNÝ DEKODÉROVÝ PRSTEN k zašifrované obrazovce Astro Chicken!\n\nPísmena se přeskládala:\n„POMOC! JSME DRŽENI V ZAJETÍ ZLOČINNOU KORPORACÍ SCUMSOFT NA MALÉM MĚSÍCI PESTULON! ŠTÍT MĚSÍCE NAPÁJÍ GENERÁTOR NA SOPEČNÉ PLANETĚ ORTEGA! — DVA CHLAPÍCI Z ANDROMEDY“',
                'Tajná zpráva',
                'andromeda'
              );
            } else {
              api.say('Na obrazovce bliká podivná šifra: „RPKQE! KUNG...“ Bez dekodérového prstenu z Monolith Fun Mealu ji nerozluštíš!');
            }
            return;
          }
          if (api.state.buckazoids < 5) {
            api.say('Automat vyžaduje 5 Buckazoidů! Prodej nejdřív drahokam Orrium v obchodě World o\' Wonders na planetě Phleebhut.');
            return;
          }
          api.ask({
            speaker: 'Automat ASTRO CHICKEN',
            portrait: 'computer',
            text: 'Vhodil jsi 5 BZ! Astro Kuře klesá na přistávací plošinu — fouká silný boční vítr a padají vajíčka! Jaký manévr zvolíš?',
            choices: [
              {
                label: '🐔 Zatáhnout křídla, vyrovnat trysky a měkce přistát uprostřed!',
                action: (ctx) => {
                  ctx.state.buckazoids -= 5;
                  ctx.state.flags.sq3AstroChickenWon = true;
                  ctx.playSfx('slot_win');
                  ctx.addScore('sq3_win_astro', 20, 'Vyhrál jsi Astro Chicken! (+20 bodů)');
                  if (ctx.hasItem('sq3_decoder_ring')) {
                    ctx.state.flags.sq3MessageDecoded = true;
                    ctx.addScore('sq3_decode_msg', 25, 'Rozluštil jsi tajnou zprávu! (+25 bodů)');
                    ctx.say(
                      'MISTROVSKÉ PŘISTÁNÍ! Na obrazovce vyskočila tajná šifra a tvůj DEKODÉROVÝ PRSTEN ji okamžitě rozluštil:\n\n„POMOC! JSME DRŽENI V ZAJETÍ KORPORACÍ SCUMSOFT NA MĚSÍCI PESTULON! MASKOVACÍ ŠTÍT NAPÁJÍ GENERÁTOR NA SOPEČNÉ PLANETĚ ORTEGA! — DVA CHLAPÍCI Z ANDROMEDY“',
                      'Tajná zpráva (Rozluštěno!)',
                      'andromeda'
                    );
                  } else {
                    ctx.say(
                      'VÝHRA! Na obrazovce se objevila záhadná zašifrovaná zpráva! K rozluštění budeš potřebovat tajný dekodérový prsten — kup si u pultu Monolith Fun Meal!'
                    );
                  }
                },
              },
              {
                label: '💥 Zapálit plný tah a vletět tam po hlavě!',
                action: (ctx) => {
                  ctx.state.buckazoids -= 5;
                  ctx.playSfx('explosion');
                  ctx.say('BUUUM! Z Astro Kuřete zbyla jen grilovaná křidélka. Zkus to znovu a přistaň opatrněji!');
                },
              },
            ],
          });
        },
        onUseItem: (api, item) => {
          if (item === 'sq3_decoder_ring' && api.state.flags.sq3AstroChickenWon && !api.state.flags.sq3MessageDecoded) {
            api.state.flags.sq3MessageDecoded = true;
            api.addScore('sq3_decode_msg', 25, 'Rozluštil jsi tajnou zprávu! (+25 bodů)');
            api.say(
              'Přiložil jsi Dekodérový prsten k obrazovce!\n\n„POMOC! JSME DRŽENI V ZAJETÍ SCUMSOFTEM NA MĚSÍCI PESTULON! ŠTÍT NAPÁJÍ GENERÁTOR NA PLANETĚ ORTEGA! — DVA CHLAPÍCI Z ANDROMEDY“',
              'Tajná zpráva',
              'andromeda'
            );
            return true;
          }
          return false;
        },
      },
      {
        id: 'monolith_exit',
        name: '← Zpět na Orbitální dok',
        aliases: ['ven', 'vychod', 'východ', 'dok', 'zpet', 'vlevo'],
        rect: { x: 0, y: 76, w: 28, h: 96 },
        walkTo: { x: 24, y: 152 },
        cursor: 'exit',
        walkLabel: 'Vyjít na Orbitální dok',
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_monolith_exterior', { x: 214, y: 150 });
        },
      },
    ],
    hint: (s) => {
      if (s.buckazoids < 15 && !s.flags.sq3MealBought) {
        return 'Potřebuješ Buckazoidy! Leť na planetu Phleebhut a prodej v obchodě World o\' Wonders fialový drahokam Orrium.';
      }
      if (!s.flags.sq3MealBought) return 'Objednej si u pultu Monolith Fun Meal (10 BZ) — najdeš v něm Tajný dekodérový prsten!';
      if (!s.flags.sq3MessageDecoded) return 'Zahraj si vpravo automat Astro Chicken (5 BZ) a rozlušti tajnou zprávu Dekodérovým prstenem!';
      return 'Tajná zpráva je rozluštěná! Vrať se na Aluminum Mallard a vydej se na Phleebhut (pro vybavení) a pak na sopečnou planetu Ortega!';
    },
  },

  // 11. PHLEEBHUT - LANDING PAD
  {
    id: 'sq3_phleebhut_landing',
    game: 'sq3',
    act: 2,
    title: 'Planeta Phleebhut – Přistání',
    subtitle: 'Blesková pouštní planeta s obchodem World o\' Wonders',
    music: 'phleebhut',
    walkBounds: { minX: 26, maxX: 296, minY: 134, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 84, y: 156 },
    renderBg: (ctx, _state, time) => {
      if (!drawSceneImage(ctx, 'sq3_phleebhut_landing')) {
        // Violet-amber lightning sky
        vgaGradRect(ctx, 0, 0, VIEW_W, 114, [
          [0, '#201038'],
          [0.5, '#54245a'],
          [1, '#b86838'],
        ]);
        // Occasional lightning flash in distance
        if (Math.sin(time * 4.7) > 0.92) {
          line(ctx, 232, 8, 224, 48, '#ffffa0', 2);
          line(ctx, 224, 48, 236, 84, '#ffffff', 2);
        }
        // Mesas & distant dome of World o' Wonders
        poly(ctx, [[0, 116], [56, 82], [120, 88], [164, 116]], '#7c3c28');
        poly(ctx, [[190, 116], [242, 78], [296, 86], [320, 116]], '#6c3424');
        // Sandy ochre desert floor
        vgaGradRect(ctx, 0, 114, VIEW_W, VIEW_H - 114, [
          [0, '#b86c34'],
          [0.5, '#964e24'],
          [1, '#683418'],
        ]);
      }
      drawAluminumMallard(ctx, 78, 86, 0.96, true);
    },
    hotspots: [
      {
        id: 'to_phleebhut_desert',
        name: 'Pouštní stezka k World o\' Wonders →',
        aliases: ['poust', 'poušť', 'stezka', 'vpravo', 'obchod', 'wonders', 'vychod'],
        rect: { x: 228, y: 74, w: 92, h: 94 },
        walkTo: { x: 286, y: 148 },
        cursor: 'exit',
        walkLabel: 'Jít do Bleskové pouště',
        onWalk: (api) => api.goToRoom('sq3_phleebhut_desert', { x: 38, y: 154 }),
        onDo: (api) => api.goToRoom('sq3_phleebhut_desert', { x: 38, y: 154 }),
      },
      {
        id: 'phleebhut_ship',
        name: 'Nastoupit zpět do Aluminum Mallardu',
        aliases: ['lod', 'loď', 'mallard', 'kokpit', 'odletet', 'zpet'],
        rect: { x: 16, y: 60, w: 124, h: 58 },
        walkTo: { x: 84, y: 138 },
        cursor: 'exit',
        walkLabel: 'Nastoupit do Aluminum Mallardu',
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_mallard_cockpit', { x: 160, y: 158 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_mallard_cockpit', { x: 160, y: 158 });
        },
      },
    ],
    hint: () => 'Vydej se doprava do Bleskové pouště Phleebhutu — vede k obchodu World o\' Wonders i k podzemní jeskyni Moga.',
  },

  // 12. PHLEEBHUT - LIGHTNING DESERT (TERMINATOR ARNOID AMBUSH!)
  {
    id: 'sq3_phleebhut_desert',
    game: 'sq3',
    act: 2,
    title: 'Blesková poušť Phleebhutu',
    subtitle: 'Pozor na blesky... a na nájemného Terminátora!',
    music: 'phleebhut',
    walkBounds: { minX: 24, maxX: 296, minY: 132, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 40, y: 154 },
    onEnter: (api) => {
      if (!api.state.flags.sq3TerminatorDefeated && api.state.flags.sq3GemSold) {
        api.state.hazard.sq3TerminatorActive = true;
        api.state.hazard.sq3TerminatorX = 270;
        if (!api.state.flags.sq3TerminatorMet) {
          api.state.flags.sq3TerminatorMet = true;
          api.say(
            'ZÁBLESK BLESKU! Z pouště vystoupil obrovský kybernetický lovec odměn — TERMINÁTOR ARNOID ANNIHILATOR!\n\n„ROGERE WILCO! Fester Blatz mi poslal tvou polohu! Máš u mě nevyřízený účet za nevrácenou píšťalku z Epizody II! PŘIPRAV SE NA TERMINACI!“\n\n(Rychle! Nalákej ho dolů do jeskyně obří sochy Moga vpravo nahoře — tam na něj nachystáš past!)',
            'Terminátor Arnoid',
            'terminator'
          );
        }
      } else {
        api.state.hazard.sq3TerminatorActive = false;
      }
    },
    onUpdate: (api, dt) => {
      if (api.state.hazard.sq3TerminatorActive && !api.state.flags.sq3TerminatorDefeated) {
        const dx = api.state.roger.x - api.state.hazard.sq3TerminatorX;
        const speed = 22;
        if (Math.abs(dx) > 10) {
          api.state.hazard.sq3TerminatorX += Math.sign(dx) * speed * dt;
        }
        if (Math.abs(api.state.roger.x - api.state.hazard.sq3TerminatorX) < 16 && api.state.roomTime > 1.2) {
          api.die(
            'TERMINOVÁN!',
            'Terminátor Arnoid tě dohnal a s kamennou tváří tě vypařil svou laserovou puškou. „Hasta la vista, údržbáři!“',
            'Tip: Jakmile se objeví Terminátor, běž do podzemní jeskyně obří sochy Moga a nalákej ho do pasti!'
          );
        }
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_phleebhut_desert')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 114, [
          [0, '#1e0e34'],
          [0.5, '#5a2658'],
          [1, '#c87238'],
        ]);
        // Crackling lightning between spires
        if (Math.sin(time * 6) > 0.78) {
          line(ctx, 76, 36, 134, 52, '#ffff88', 2);
          line(ctx, 134, 52, 188, 32, '#ffffff', 2);
        }
        // Jagged rock spires
        poly(ctx, [[40, 120], [74, 34], [108, 120]], '#683024');
        poly(ctx, [[156, 120], [188, 30], [224, 120]], '#5a2820');
        vgaGradRect(ctx, 0, 116, VIEW_W, VIEW_H - 116, [
          [0, '#b86832'],
          [1, '#6c3418'],
        ]);

        // Giant Tourist Dome of World o' Wonders on right
        ellipse(ctx, 272, 108, 36, 26, '#3878a8');
        orect(ctx, 258, 102, 28, 24, '#182438');
        rect(ctx, 250, 96, 44, 6, '#f8d838');

        // Dark cave entrance to Giant Mog underground in center
        ellipse(ctx, 146, 118, 22, 18, '#140c14');
        ellipse(ctx, 146, 120, 16, 14, '#08060c');
      }

      if (state.hazard.sq3TerminatorActive && !state.flags.sq3TerminatorDefeated) {
        drawTerminatorSprite(ctx, state.hazard.sq3TerminatorX, 156, time, state.hazard.sq3TerminatorX > state.roger.x);
      }
    },
    hotspots: [
      {
        id: 'to_wow',
        name: 'Vchod do obchodu World o\' Wonders →',
        aliases: ['obchod', 'wonders', 'wow', 'fester', 'kupole', 'vpravo', 'dvere'],
        rect: { x: 226, y: 44, w: 92, h: 86 },
        walkTo: { x: 270, y: 140 },
        cursor: 'exit',
        walkLabel: 'Vejít do World o\' Wonders',
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_phleebhut_wow', { x: 46, y: 156 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_phleebhut_wow', { x: 46, y: 156 });
        },
      },
      {
        id: 'to_mog_cave',
        name: 'Vchod do podzemí sochy Moga ↑',
        aliases: ['jeskyne', 'jeskyně', 'mog', 'podzemi', 'podzemí', 'socha', 'cave'],
        rect: { x: 136, y: 66, w: 68, h: 60 },
        walkTo: { x: 168, y: 136 },
        cursor: 'exit',
        walkLabel: 'Vejít do podzemí sochy Moga',
        onWalk: (api) => api.goToRoom('sq3_phleebhut_mog', { x: 54, y: 156 }),
        onDo: (api) => api.goToRoom('sq3_phleebhut_mog', { x: 54, y: 156 }),
      },
      {
        id: 'to_phleebhut_pad',
        name: '← Zpět na Přistávací plošinu',
        aliases: ['zpet', 'zpět', 'vlevo', 'lod', 'plosina'],
        rect: { x: 0, y: 78, w: 26, h: 96 },
        walkTo: { x: 24, y: 152 },
        cursor: 'exit',
        walkLabel: 'Zpět k lodi',
        onWalk: (api) => api.goToRoom('sq3_phleebhut_landing', { x: 274, y: 152 }),
      },
    ],
    hint: (s) => {
      if (!s.flags.sq3GemSold) return 'Vejdi vpravo do obchodu World o\' Wonders a prodej Festeru Blatzovi svůj drahokam Orrium!';
      if (!s.flags.sq3TerminatorDefeated) return 'Rychle vběhni do jeskyně sochy Moga uprostřed! Nalákáš tam Terminátora do pasti a získáš jeho Neviditelný pás!';
      return 'Terminátor je vyřízený a máš všechno z Phleebhutu! Vrať se vlevo na loď.';
    },
  },

  // 13. PHLEEBHUT - WORLD O' WONDERS SOUVENIR SHOP
  {
    id: 'sq3_phleebhut_wow',
    game: 'sq3',
    act: 2,
    title: 'World o\' Wonders – Obchod',
    subtitle: 'Suvenýry a pochybné obchody Festera Blatze',
    music: 'cantina',
    walkBounds: { minX: 28, maxX: 292, minY: 134, maxY: 174, scaleMin: 0.86, scaleMax: 1.08 },
    defaultSpawn: { x: 46, y: 156 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_phleebhut_wow')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 130, [
          [0, '#2a1834'],
          [0.5, '#482848'],
          [1, '#583438'],
        ]);
        // Warm wooden shop floor
        vgaGradRect(ctx, 0, 128, VIEW_W, VIEW_H - 128, [
          [0, '#6a4428'],
          [1, '#3c2414'],
        ]);
        // Display rack of ThermoWeave thermal underwear on left
        orect(ctx, 56, 62, 58, 66, '#283850');
        if (!state.flags.sq3ThermoBought) {
          vgaRadialGlow(ctx, 85, 92, 4, 24, 'rgba(100, 220, 255, 0.35)');
          orect(ctx, 72, 74, 26, 36, '#c8d8e8');
          rect(ctx, 78, 84, 14, 6, '#55ffff');
        }
        // Souvenir shelves in middle
        orect(ctx, 126, 56, 56, 68, '#543624');
        rect(ctx, 134, 68, 12, 12, '#f8e048'); // Astro chicken hat
        rect(ctx, 156, 68, 12, 12, '#58a848'); // Orat on a stick
        rect(ctx, 136, 94, 34, 12, '#ff68c8'); // alien trinkets

        // Shop counter on right
        orect(ctx, 198, 92, 98, 40, '#784828');
        rect(ctx, 198, 92, 98, 5, '#c89854');
      }
      drawFesterBlatzSprite(ctx, 250, 96, time);
    },
    hotspots: [
      {
        id: 'fester_blatz',
        name: 'Fester Blatz (Obchodník)',
        aliases: ['fester', 'blatz', 'obchodnik', 'obchodník', 'prodavac', 'prodavač', 'pult'],
        rect: { x: 174, y: 50, w: 142, h: 82 },
        walkTo: { x: 234, y: 144 },
        doLabel: 'Obchodovat s Festerem',
        talkLabel: 'Promluvit s Festerem Blatzem',
        onLook: (api) => api.say('Fester Blatz — nejslizštější obchodník se suvenýry v celém sektoru. Oči mu září při pohledu na jakýkoliv drahokam.'),
        onTalk: (api) => {
          const choices: DialogChoice[] = [];
          if (api.hasItem('sq3_glowing_gem') && !api.state.flags.sq3GemSold) {
            choices.push({
              label: '💎 Prodat drahokam Orrium (+425 Buckazoidů!)',
              action: (ctx) => {
                ctx.removeItem('sq3_glowing_gem');
                ctx.state.flags.sq3GemSold = true;
                ctx.state.buckazoids += 425;
                ctx.playSfx('slot_win');
                ctx.addScore('sq3_sell_gem', 20, 'Prodal jsi drahokam Orrium za 425 BZ (+20 bodů)');
                ctx.say(
                  '„OOOH!! Čisté Orrium! Tady máš 425 Buckazoidů, kamaráde! ...Mimochodem, venku v poušti se na tebe ptal nějaký velký chlápek ve slunečních brýlích!“',
                  'Fester Blatz',
                  'fester'
                );
              },
            });
          }
          if (!api.state.flags.sq3ThermoBought) {
            choices.push({
              label: '❄️ Koupit Termální prádlo ThermoWeave (390 BZ)',
              action: (ctx) => {
                if (ctx.state.buckazoids < 390) {
                  ctx.say('„ThermoWeave stojí 390 Buckazoidů! Bez peněz ani ránu — máš u sebe něco vzácného k prodeji?“', 'Fester Blatz', 'fester');
                  return;
                }
                ctx.state.buckazoids -= 390;
                ctx.state.flags.sq3ThermoBought = true;
                ctx.giveItem('sq3_thermoweave');
                ctx.addScore('sq3_buy_thermo', 15, 'Koupil jsi Termální prádlo ThermoWeave (+15 bodů)');
                ctx.say('„Skvělá volba! S ThermoWeave přežiješ i na rozpálené sopečné planetě Ortega!“', 'Fester Blatz', 'fester');
              },
            });
          }
          if (!api.state.flags.sq3OratStickBought) {
            choices.push({
              label: '🦎 Koupit Orat-on-a-Stick (10 BZ)',
              action: (ctx) => {
                if (ctx.state.buckazoids < 10) {
                  ctx.say('„Nemáš ani 10 Buckazoidů!“', 'Fester Blatz', 'fester');
                  return;
                }
                ctx.state.buckazoids -= 10;
                ctx.state.flags.sq3OratStickBought = true;
                ctx.giveItem('sq3_orat_stick');
                ctx.addScore('sq3_buy_orat', 5, 'Koupil jsi Orat-on-a-Stick (+5 bodů)');
                ctx.say('„Jeden čerstvě sušený Orat na špejli! Skvělá pochoutka!“', 'Fester Blatz', 'fester');
              },
            });
          }
          if (!api.state.flags.sq3HatBought) {
            choices.push({
              label: '🐔 Koupit klobouk Astro Chicken (10 BZ)',
              action: (ctx) => {
                if (ctx.state.buckazoids < 10) {
                  ctx.say('„Nemáš ani 10 Buckazoidů!“', 'Fester Blatz', 'fester');
                  return;
                }
                ctx.state.buckazoids -= 10;
                ctx.state.flags.sq3HatBought = true;
                ctx.giveItem('sq3_chicken_hat');
                ctx.addScore('sq3_buy_hat', 5, 'Koupil jsi klobouk Astro Chicken (+5 bodů)');
                ctx.say('„Tenhle kuřecí klobouk ti sekne! Sice vypadáš jako blázen, ale stylově!“', 'Fester Blatz', 'fester');
              },
            });
          }
          choices.push({ label: 'Nic nepotřebuji, díky.', action: () => {} });

          api.ask({
            speaker: 'Fester Blatz (World o\' Wonders)',
            portrait: 'fester',
            text: `„Vítej ve World o' Wonders! Máš ${api.state.buckazoids} Buckazoidů. Co si dáš?“`,
            choices,
          });
        },
        onDo: (api) => {
          // Route directly to trade dialog
          const hs = api.state;
          void hs;
          const self = SQ3_ACT2_ROOMS.find((r) => r.id === 'sq3_phleebhut_wow')!.hotspots[0];
          self.onTalk?.(api);
        },
        onUseItem: (api, item) => {
          if (item === 'sq3_glowing_gem' && !api.state.flags.sq3GemSold) {
            api.removeItem('sq3_glowing_gem');
            api.state.flags.sq3GemSold = true;
            api.state.buckazoids += 425;
            api.playSfx('slot_win');
            api.addScore('sq3_sell_gem', 20, 'Prodal jsi drahokam Orrium za 425 BZ (+20 bodů)');
            api.say('„ČISTÉ ORRIUM! Tady máš 425 Buckazoidů!“', 'Fester Blatz', 'fester');
            return true;
          }
          return false;
        },
      },
      {
        id: 'thermo_rack',
        name: 'Stojan s prádlem ThermoWeave',
        aliases: ['stojan', 'pradlo', 'prádlo', 'thermoweave', 'oblek'],
        rect: { x: 2, y: 32, w: 78, h: 110 },
        walkTo: { x: 86, y: 144 },
        onLook: (api) =>
          api.say('Stříbrné termoregulační prádlo ThermoWeave™ (390 BZ). Nevyhnutelná ochrana pro návštěvu lávové planety Ortega! Domluv se u pultu s Festerem.'),
      },
      {
        id: 'wow_exit',
        name: '← Vyjít zpět do Bleskové pouště',
        aliases: ['ven', 'vychod', 'východ', 'poust', 'zpet', 'vlevo'],
        rect: { x: 0, y: 78, w: 26, h: 96 },
        walkTo: { x: 24, y: 152 },
        cursor: 'exit',
        walkLabel: 'Vyjít do Bleskové pouště',
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_phleebhut_desert', { x: 256, y: 148 });
        },
      },
    ],
    hint: (s) => {
      if (!s.flags.sq3GemSold) return 'Promluv si s Festerem Blatzem vpravo a prodej mu fialový drahokam Orrium za 425 Buckazoidů!';
      if (!s.flags.sq3ThermoBought) return 'Kup u Festera Termální prádlo ThermoWeave (390 BZ) — bez něj na planetě Ortega shoříš! Zbyde ti ještě 35 BZ na Monolith Burger!';
      return 'Máš ThermoWeave i peníze na Monolith Burger! Vyjdi ven — ale pozor, v poušti na tebe čeká Terminátor Arnoid!';
    },
  },

  // 14. PHLEEBHUT - GIANT MOG CAVERN (TERMINATOR TRAP!)
  {
    id: 'sq3_phleebhut_mog',
    game: 'sq3',
    act: 2,
    title: 'Podzemí obří sochy Moga',
    subtitle: 'Kladkový mechanismus nad hlubokou propastí',
    music: 'phleebhut',
    walkBounds: { minX: 28, maxX: 290, minY: 136, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 54, y: 156 },
    onEnter: (api) => {
      if (!api.state.flags.sq3TerminatorDefeated && api.state.flags.sq3GemSold) {
        api.state.hazard.sq3TerminatorActive = true;
        api.state.hazard.sq3TerminatorX = 180;
        api.say(
          'Terminátor Arnoid vběhl do jeskyně přímo za tebou a stojí na kladkové plošině pod obří kamennou sochou Moga!\n\nRYCHLE! Zatáhni za uvolňovací páku kladky vpravo, než tě dostane!',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_phleebhut_mog')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 134, [
          [0, '#0c101c'],
          [0.5, '#1d2434'],
          [1, '#281e28'],
        ]);
        // Glowing turquoise abyss below
        vgaRadialGlow(ctx, 180, 152, 8, 68, 'rgba(40, 210, 220, 0.35)');
        // Colossal carved stone alien statue head (Mog)
        poly(ctx, [[76, 132], [86, 26], [174, 26], [186, 132]], '#585c68');
        orect(ctx, 102, 54, 18, 12, '#182028');
        orect(ctx, 142, 54, 18, 12, '#182028');
        rect(ctx, 108, 58, 6, 4, '#55ffff');
        rect(ctx, 148, 58, 6, 4, '#55ffff');
        orect(ctx, 106, 86, 50, 20, '#18141c'); // Mog's gaping mouth

        // Heavy industrial pulley & suspended chain over platform
        line(ctx, 184, 0, 184, 88, '#a0b0c0', 3);
        circle(ctx, 184, 34, 10, '#788898');
        orect(ctx, 162, 88, 44, 12, '#d89828'); // heavy counterweight

        // Rocky cavern ledge across bottom
        vgaGradRect(ctx, 0, 132, VIEW_W, VIEW_H - 132, [
          [0, '#4a3c3c'],
          [1, '#221a1e'],
        ]);

        // Pulley release lever on right
        orect(ctx, 246, 104, 16, 30, '#3a4658');
        line(
          ctx,
          254,
          112,
          state.flags.sq3TerminatorDefeated ? 268 : 240,
          96,
          '#ff4040',
          3
        );
        circle(ctx, state.flags.sq3TerminatorDefeated ? 268 : 240, 96, 4, '#ff4040');
      }

      if (!state.flags.sq3TerminatorDefeated && state.flags.sq3GemSold) {
        drawTerminatorSprite(ctx, 192, 148, time, true);
      }

      // Dropped Invisibility Belt gleaming on floor after defeating Terminator!
      if (state.flags.sq3TerminatorDefeated && !state.flags.sq3BeltTaken) {
        vgaRadialGlow(ctx, 192, 148, 2, 18, 'rgba(85, 255, 255, 0.55)');
        orect(ctx, 181, 144, 22, 8, '#384860');
        rect(ctx, 189, 143, 6, 10, '#55ffff');
        rect(ctx, 191, 145, 2, 6, '#ffffff');
      }
    },
    hotspots: [
      {
        id: 'pulley_lever',
        name: 'Páka uvolnění těžké kladky',
        aliases: ['paka', 'páka', 'kladka', 'past', 'retez', 'řetěz', 'lever', 'pulley'],
        rect: { x: 252, y: 72, w: 62, h: 68 },
        walkTo: { x: 254, y: 148 },
        doLabel: 'Zatáhnout za páku kladky!',
        onLook: (api) => api.say('Masivní uvolňovací páka těžké kladky nad centrální plošinou. Jeden tah a půltunové závaží srazí kohokoliv pod ním!'),
        onDo: (api) => {
          if (api.state.flags.sq3TerminatorDefeated) {
            api.say('Kladka už vykonala své dílo! Z Terminátora Arnoida zbyla jen hromádka šrotu v propasti a jeho Neviditelný pás.');
            return;
          }
          if (!api.state.flags.sq3GemSold) {
            api.say('Zatím tu není koho chytit do pasti. Nejdřív navštiv obchod World o\' Wonders!');
            return;
          }
          api.state.flags.sq3TerminatorDefeated = true;
          api.state.hazard.sq3TerminatorActive = false;
          api.playSfx('explosion');
          api.addScore('sq3_defeat_terminator', 30, 'Porazil jsi Terminátora Arnoida! (+30 bodů)');
          api.say(
            'PRÁÁÁSK!! Těžké závaží kladky se zřítilo přímo na Terminátora Arnoida a smetlo ho do bezedné propasti!\n\n„JÁ SE NEVRÁTÍÍÍÍÍÍM!!“ ozvalo se z hlubin. Na okraji propasti po něm zůstal jeho NEVIDITELNÝ PÁS!',
            'Vypravěč',
            'narrator'
          );
        },
      },
      {
        id: 'invis_belt_drop',
        name: 'Terminátorův neviditelný pás',
        aliases: ['pas', 'pás', 'opasek', 'belt', 'neviditelny'],
        rect: { x: 174, y: 136, w: 36, h: 24 },
        walkTo: { x: 192, y: 150 },
        visible: (s) => s.flags.sq3TerminatorDefeated && !s.flags.sq3BeltTaken,
        doLabel: 'Sebrat Neviditelný pás',
        onLook: (api) => api.say('Špičkový maskovací pás z Terminátora Arnoida! Po aktivaci tě učiní neviditelným pro skenery.'),
        onDo: (api) => {
          api.state.flags.sq3BeltTaken = true;
          api.giveItem('sq3_invis_belt');
          api.addScore('sq3_take_belt', 15, 'Získal jsi Neviditelný pás (+15 bodů)');
          api.say('Připnul sis k výbavě Terminátorův Neviditelný pás! Na měsíci Pestulon bude k nezaplacení.');
        },
      },
      {
        id: 'mog_exit',
        name: '← Zpět do Bleskové pouště',
        aliases: ['ven', 'vychod', 'východ', 'poust', 'zpet', 'vlevo'],
        rect: { x: 0, y: 78, w: 26, h: 96 },
        walkTo: { x: 24, y: 152 },
        cursor: 'exit',
        walkLabel: 'Vyjít z jeskyně',
        onWalk: (api) => api.goToRoom('sq3_phleebhut_desert', { x: 146, y: 144 }),
      },
    ],
    hint: (s) => {
      if (!s.flags.sq3TerminatorDefeated) return 'Zatáhni za červenou páku kladky vpravo, ať srazíš Terminátora Arnoida do propasti!';
      if (!s.flags.sq3BeltTaken) return 'Seber na zemi zářící Neviditelný pás po poraženém Terminátorovi!';
      return 'Máš Neviditelný pás! Vrať se na Aluminum Mallard a vydej se do Monolith Burgeru nebo na sopečnou planetu Ortega!';
    },
  },

  // 15. ORTEGA - VOLCANIC LANDING PAD
  {
    id: 'sq3_ortega_landing',
    game: 'sq3',
    act: 2,
    title: 'Planeta Ortega – Sopečné přistání',
    subtitle: 'Extrémní horko a řeky žhavé lávy',
    music: 'ortega',
    walkBounds: { minX: 26, maxX: 296, minY: 134, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 84, y: 156 },
    onEnter: (api) => {
      if (api.hasItem('sq3_thermoweave') && !api.state.flags.sq3ThermoWorn) {
        api.state.flags.sq3ThermoWorn = true;
        api.state.roger.outfit = 'thermoweave';
        api.addScore('sq3_wear_thermo', 10, 'Oblékl sis Termální prádlo ThermoWeave (+10 bodů)');
        api.showToast('❄️ ThermoWeave automaticky aktivováno — příjemných 21 °C!');
      } else if (!api.state.flags.sq3ThermoWorn) {
        api.die(
          'UPEČEN NA SOPEČNÉ PLANETĚ!',
          'Vystoupil jsi na povrch Ortegy bez termální ochrany! Během tří sekund se z Rogera stal perfektně propečený vesmírný steak.',
          'Tip: Nejdřív leť na Phleebhut, prodej Orrium a kup u Festera Blatze Termální prádlo ThermoWeave!'
        );
      }
    },
    renderBg: (ctx, _state, time) => {
      if (!drawSceneImage(ctx, 'sq3_ortega_landing')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 118, [
          [0, '#2a0808'],
          [0.5, '#7c1c10'],
          [1, '#e85818'],
        ]);
        // Distant erupting volcanoes
        poly(ctx, [[120, 118], [186, 46], [254, 118]], '#381618');
        vgaRadialGlow(ctx, 186, 46, 4, 28, 'rgba(255, 160, 40, 0.6)');
        poly(ctx, [[226, 118], [282, 62], [320, 118]], '#2e1216');
        // Obsidian basalt floor with pulsing lava cracks
        vgaGradRect(ctx, 0, 116, VIEW_W, VIEW_H - 116, [
          [0, '#322026'],
          [1, '#1a1014'],
        ]);
        const lavaCol = Math.sin(time * 4) > 0 ? '#ff6818' : '#ff9828';
        line(ctx, 160, 126, 210, 140, lavaCol, 2);
        line(ctx, 210, 140, 246, 134, lavaCol, 2);
      }
      drawAluminumMallard(ctx, 74, 108, 1.0, true);
    },
    hotspots: [
      {
        id: 'to_ortega_lava',
        name: 'Cesta k Lávovému kaňonu →',
        aliases: ['lava', 'láva', 'kanon', 'kaňon', 'vpravo', 'vychod', 'stezka'],
        rect: { x: 266, y: 78, w: 54, h: 96 },
        walkTo: { x: 288, y: 148 },
        cursor: 'exit',
        walkLabel: 'Jít k Lávovému kaňonu',
        onWalk: (api) => api.goToRoom('sq3_ortega_lava', { x: 38, y: 142 }),
        onDo: (api) => api.goToRoom('sq3_ortega_lava', { x: 38, y: 142 }),
      },
      {
        id: 'ortega_ship',
        name: 'Nastoupit zpět do Aluminum Mallardu',
        aliases: ['lod', 'loď', 'mallard', 'kokpit', 'odletet', 'zpet'],
        rect: { x: 14, y: 82, w: 120, h: 56 },
        walkTo: { x: 78, y: 142 },
        cursor: 'exit',
        walkLabel: 'Nastoupit do Aluminum Mallardu',
        onWalk: (api) => {
          api.state.ortegaTimer = null;
          api.playSfx('door');
          api.goToRoom('sq3_mallard_cockpit', { x: 160, y: 158 });
        },
        onDo: (api) => {
          api.state.ortegaTimer = null;
          api.playSfx('door');
          api.goToRoom('sq3_mallard_cockpit', { x: 160, y: 158 });
        },
      },
    ],
    hint: (s) =>
      s.flags.sq3GeneratorDestroyed
        ? 'Rychle nastup do Aluminum Mallardu a odleť na odmaskovaný Měsíc Pestulon!'
        : 'Díky ThermoWeave horko zvládáš! Vydej se doprava přes Lávový kaňon k táboru ScumSoftu a generátoru štítu.',
  },

  // 16. ORTEGA - LAVA CANYON
  {
    id: 'sq3_ortega_lava',
    game: 'sq3',
    act: 2,
    title: 'Ortega – Lávové pole a kaňon',
    subtitle: 'Rozcestí k dalekohledu a generátoru silového pole',
    music: 'ortega',
    walkBounds: { minX: 24, maxX: 296, minY: 118, maxY: 160, scaleMin: 0.84, scaleMax: 1.06 },
    defaultSpawn: { x: 38, y: 142 },
    renderBg: (ctx, _state, time) => {
      if (!drawSceneImage(ctx, 'sq3_ortega_lava')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 118, [
          [0, '#240808'],
          [0.5, '#6c1a10'],
          [1, '#d84c14'],
        ]);
        // Roaring river of molten magma
        vgaGradRect(ctx, 116, 110, 88, 74, [
          [0, '#ff4810'],
          [0.5, '#ff9820'],
          [1, '#ffe048'],
        ]);
        // Natural basalt stone bridge spanning the magma
        poly(ctx, [[0, 126], [320, 126], [320, 168], [0, 168]], '#2e1e24');
        poly(ctx, [[110, 134], [210, 134], [202, 160], [118, 160]], '#483034');
        // Glowing lava bubbles
        const by = 118 + Math.sin(time * 5) * 4;
        circle(ctx, 158, by, 4, '#ffff88');
        // Upper trail to Telescope camp
        poly(ctx, [[122, 126], [150, 74], [180, 74], [198, 126]], '#3e262c');
      }
    },
    hotspots: [
      {
        id: 'to_telescope',
        name: 'Stezka k Táboru ScumSoftu a Dalekohledu ↑',
        aliases: ['tabor', 'tábor', 'dalekohled', 'nahoru', 'telescope', 'scumsoft'],
        rect: { x: 146, y: 14, w: 92, h: 98 },
        walkTo: { x: 192, y: 124 },
        cursor: 'exit',
        walkLabel: 'Vystoupat k Táboru s dalekohledem',
        onWalk: (api) => api.goToRoom('sq3_ortega_telescope', { x: 56, y: 150 }),
        onDo: (api) => api.goToRoom('sq3_ortega_telescope', { x: 56, y: 150 }),
      },
      {
        id: 'to_generator',
        name: 'Cesta ke Generátoru silového pole →',
        aliases: ['generator', 'generátor', 'stit', 'štít', 'vpravo', 'pylon'],
        rect: { x: 238, y: 10, w: 80, h: 106 },
        walkTo: { x: 274, y: 124 },
        cursor: 'exit',
        walkLabel: 'Jít ke Generátoru štítu',
        onWalk: (api) => api.goToRoom('sq3_ortega_generator', { x: 42, y: 154 }),
        onDo: (api) => api.goToRoom('sq3_ortega_generator', { x: 42, y: 154 }),
      },
      {
        id: 'to_ortega_pad',
        name: '← Zpět k lodi Aluminum Mallard',
        aliases: ['zpet', 'zpět', 'vlevo', 'lod'],
        rect: { x: 0, y: 78, w: 26, h: 96 },
        walkTo: { x: 24, y: 152 },
        cursor: 'exit',
        walkLabel: 'Zpět na Přistávací plošinu',
        onWalk: (api) => api.goToRoom('sq3_ortega_landing', { x: 274, y: 152 }),
      },
    ],
    hint: (s) => {
      if (!s.flags.sq3DetonatorTaken) return 'Vystoupej po prostřední stezce nahoru do Tábora ScumSoftu — najdeš tam Dalekohled, Termální detonátor i Žebřík!';
      if (!s.flags.sq3GeneratorDestroyed) return 'Pokračuj doprava ke Generátoru silového pole a znič ho Termálním detonátorem!';
      return 'Utíkej doleva zpět k lodi Aluminum Mallard, než planeta vybuchne!';
    },
  },

  // 17. ORTEGA - SCUMSOFT CAMP & TELESCOPE
  {
    id: 'sq3_ortega_telescope',
    game: 'sq3',
    act: 2,
    title: 'Ortega – Tábor ScumSoftu & Dalekohled',
    subtitle: 'Výzkumná stanice s výhledem na Měsíc Pestulon',
    music: 'ortega',
    walkBounds: { minX: 28, maxX: 292, minY: 134, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 56, y: 156 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_ortega_telescope')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 120, [
          [0, '#0a0818'],
          [0.5, '#381224'],
          [1, '#b83c18'],
        ]);
        vgaStars(ctx, 909, 55, 76, time);
        // Dark basalt ridge
        vgaGradRect(ctx, 0, 120, VIEW_W, VIEW_H - 120, [
          [0, '#3a2428'],
          [1, '#1c1014'],
        ]);
        // ScumSoft supply crate on left
        orect(ctx, 74, 102, 46, 30, '#485468');
        rect(ctx, 80, 108, 34, 6, '#d83838');
        if (!state.flags.sq3DetonatorTaken) {
          circle(ctx, 96, 98, 5, '#ff4040');
          circle(ctx, 96, 98, 2, '#ffff60');
        }
        // Folding aluminum ladder leaning against tent
        if (!state.flags.sq3LadderTaken) {
          line(ctx, 152, 74, 140, 132, '#c8d8e8', 2);
          line(ctx, 166, 74, 154, 132, '#c8d8e8', 2);
          for (let i = 0; i < 5; i++) {
            line(ctx, 150 - i * 2, 82 + i * 10, 164 - i * 2, 82 + i * 10, '#e8f4ff', 2);
          }
        }
        // Sleek sci-fi telescope on tripod on right
        line(ctx, 236, 134, 246, 98, '#788898', 2);
        line(ctx, 256, 134, 246, 98, '#788898', 2);
        line(ctx, 230, 102, 272, 76, '#c8d8ec', 6);
        circle(ctx, 272, 76, 4, '#55ffff');
      }
      // Thermal Detonator glowing right on top of the left ScumSoft crate!
      if (!state.flags.sq3DetonatorTaken) {
        const pulse = 0.6 + Math.sin(time * 6) * 0.4;
        vgaRadialGlow(ctx, 28, 97, 1, 12, `rgba(255, 70, 50, ${pulse * 0.6})`);
        circle(ctx, 28, 97, 5, '#485468');
        circle(ctx, 28, 97, 3, '#ff3838');
        rect(ctx, 27, 96, 2, 2, '#ffff88');
      }
      // Folding aluminum ladder leaning neatly beside the tent!
      if (!state.flags.sq3LadderTaken) {
        line(ctx, 114, 86, 108, 125, '#18202c', 4);
        line(ctx, 125, 86, 119, 125, '#18202c', 4);
        line(ctx, 114, 86, 108, 125, '#c8d8ec', 2);
        line(ctx, 125, 86, 119, 125, '#c8d8ec', 2);
        for (let i = 0; i < 5; i++) {
          line(ctx, 113 - i * 1.2, 92 + i * 7, 124 - i * 1.2, 92 + i * 7, '#eef6ff', 1.5);
        }
      }
    },
    hotspots: [
      {
        id: 'supply_crate',
        name: 'Bedna s Termálním detonátorem',
        aliases: ['bedna', 'detonator', 'detonátor', 'bomba', 'granat', 'crate'],
        rect: { x: 2, y: 92, w: 54, h: 42 },
        walkTo: { x: 58, y: 140 },
        doLabel: (s) => (s.flags.sq3DetonatorTaken ? 'Prohlédnout prázdnou bednu' : 'Sebrat Termální detonátor'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq3DetonatorTaken
              ? 'Vojenská bedna ScumSoftu — už je prázdná.'
              : 'Na bedně ScumSoftu leží připravený Termální detonátor! Ideální na vyhození generátoru silového pole do povětří.'
          ),
        onDo: (api) => {
          if (api.state.flags.sq3DetonatorTaken) {
            api.say('Detonátor už máš v batohu.');
            return;
          }
          api.state.flags.sq3DetonatorTaken = true;
          api.giveItem('sq3_thermal_detonator');
          api.addScore('sq3_take_detonator', 15, 'Získal jsi Termální detonátor (+15 bodů)');
          api.say('Opatrně jsi sebral Termální detonátor! Hlavně ho neupusť na nohu.');
        },
      },
      {
        id: 'folding_ladder',
        name: 'Skládací hliníkový žebřík',
        aliases: ['zebrik', 'žebřík', 'ladder'],
        rect: { x: 104, y: 82, w: 28, h: 48 },
        walkTo: { x: 124, y: 138 },
        visible: (s) => !s.flags.sq3LadderTaken,
        doLabel: 'Sebrat skládací žebřík',
        onLook: (api) => api.say('Lehký teleskopický žebřík. Bude se hodit u vysoké větrací šachty generátoru!'),
        onDo: (api) => {
          api.state.flags.sq3LadderTaken = true;
          api.giveItem('sq3_ladder');
          api.addScore('sq3_take_ladder', 10, 'Sebral jsi skládací žebřík (+10 bodů)');
          api.say('Složil sis hliníkový žebřík do své bezedné adventurní kapsy.');
        },
      },
      {
        id: 'ortega_telescope',
        name: 'Astronomický dalekohled',
        aliases: ['dalekohled', 'telescope', 'obloha', 'pestulon'],
        rect: { x: 250, y: 52, w: 62, h: 78 },
        walkTo: { x: 254, y: 138 },
        doLabel: 'Podívat se dalekohledem',
        onLook: (api) => api.say('Výkonný hvězdný dalekohled namířený přesně na souřadnice tajného měsíce Pestulon.'),
        onDo: (api) => {
          api.state.flags.sq3TelescopeUsed = true;
          api.addScore('sq3_use_telescope', 10, 'Spatřil jsi dalekohledem Měsíc Pestulon (+10 bodů)');
          api.say(
            'Přiložil jsi oko k okuláru! Vidíš ponurý měsíc PESTULON obklopený modrým maskovacím silovým polem — přesně tím, které napájí obří generátor kousek odtud!',
            'Vypravěč',
            'narrator'
          );
        },
      },
      {
        id: 'telescope_back',
        name: '← Sestoupit zpět do Lávového kaňonu',
        aliases: ['zpet', 'zpět', 'dolu', 'kanon', 'vlevo'],
        rect: { x: 0, y: 78, w: 26, h: 96 },
        walkTo: { x: 24, y: 152 },
        cursor: 'exit',
        walkLabel: 'Zpět do Lávového kaňonu',
        onWalk: (api) => api.goToRoom('sq3_ortega_lava', { x: 160, y: 142 }),
      },
    ],
    hint: (s) => {
      if (!s.flags.sq3DetonatorTaken) return 'Seber z bedny vlevo Termální detonátor!';
      if (!s.flags.sq3LadderTaken) return 'Vezmi si i Skládací žebřík uprostřed — pomůže ti dosáhnout na šachtu generátoru.';
      return 'Vrať se dolů do Lávového kaňonu a jdi doprava ke Generátoru silového pole!';
    },
  },

  // 18. ORTEGA - FORCE FIELD GENERATOR
  {
    id: 'sq3_ortega_generator',
    game: 'sq3',
    act: 2,
    title: 'Ortega – Generátor silového pole',
    subtitle: 'Zdroj maskovacího štítu Měsíce Pestulon',
    music: 'ortega',
    walkBounds: { minX: 26, maxX: 286, minY: 134, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 42, y: 154 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_ortega_generator')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 126, [
          [0, '#1e0814'],
          [0.5, '#521824'],
          [1, '#a83418'],
        ]);
        drawMetalFloor(ctx, 126, '#383040', '#18141e');

        // Towering shield generator pylon!
        orect(ctx, 146, 40, 74, 88, '#38465c');
        rect(ctx, 154, 48, 58, 72, '#243044');

        if (!state.flags.sq3GeneratorDestroyed) {
          // Massive cyan-violet vertical energy beam shooting into the sky!
          const pulse = 0.65 + Math.sin(time * 8) * 0.35;
          vgaRadialGlow(ctx, 183, 36, 6, 48, `rgba(90, 220, 255, ${pulse * 0.65})`);
          rect(ctx, 173, 0, 20, 44, '#40b8ff');
          rect(ctx, 179, 0, 8, 44, '#ffffff');
          // Open exhaust shaft hatch on side
          orect(ctx, 166, 78, 34, 24, '#101824');
          rect(ctx, 170, 82, 26, 16, '#3898d8');
        } else {
          // Smoking ruined generator!
          orect(ctx, 162, 74, 42, 32, '#141014');
          vgaRadialGlow(ctx, 183, 86, 4, 30, 'rgba(255, 100, 20, 0.55)');
        }
      }
      // When generator is destroyed, visibly extinguish the sky beam & ignite fiery smoke inside the shaft!
      if (state.flags.sq3GeneratorDestroyed) {
        vgaGradRect(ctx, 196, 0, 44, 36, [
          [0, 'rgba(18, 12, 26, 0.94)'],
          [1, 'rgba(32, 16, 24, 0.85)'],
        ]);
        vgaRadialGlow(ctx, 266, 110, 4, 28, `rgba(255, 110, 25, ${0.55 + Math.sin(time * 9) * 0.25})`);
      }
    },
    hotspots: [
      {
        id: 'generator_shaft',
        name: 'Servisní šachta Generátoru silového pole',
        aliases: ['sachta', 'šachta', 'generator', 'generátor', 'otvor', 'pylon', 'stit'],
        rect: { x: 180, y: 24, w: 132, h: 108 },
        walkTo: { x: 246, y: 144 },
        doLabel: (s) => (s.flags.sq3GeneratorDestroyed ? 'Zničený generátor' : 'Zničit generátor detonátorem!'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq3GeneratorDestroyed
              ? 'Z generátoru zbyla jen kouřící troska! Maskovací štít měsíce Pestulon je konečně pryč — ale sopky na Orteze se probouzejí, rychle k lodi!'
              : 'Obří energetický pylon vystřeluje paprsek až na měsíc Pestulon! V jeho boku je otevřená chladicí šachta — jeden Termální detonátor by ho srovnal se zemí!'
          ),
        onDo: (api) => {
          if (api.state.flags.sq3GeneratorDestroyed) {
            api.say('Generátor už je na padrť! Utíkej k lodi Aluminum Mallard!');
            return;
          }
          if (!api.hasItem('sq3_thermal_detonator')) {
            api.say('Holýma rukama tenhle obří generátor nezničíš! V táboře ScumSoftu (nahoru z Lávového kaňonu) najdeš Termální detonátor.');
            return;
          }
          api.removeItem('sq3_thermal_detonator');
          api.state.flags.sq3GeneratorDestroyed = true;
          api.state.ortegaTimer = 120;
          api.playSfx('explosion');
          api.addScore('sq3_destroy_generator', 35, 'Zničil jsi generátor štítu Pestulonu! (+35 bodů)');
          api.say(
            'BOOOOOM!! Vhodil jsi Termální detonátor přímo do chladicí šachty!\n\nEnergetický paprsek zhasl — MĚSÍC PESTULON JE ODMASKOVÁN! Celá planeta Ortega se však začala třást! Utíkej zpět k lodi Aluminum Mallard, než sopky vybuchnou!',
            'Vypravěč',
            'narrator'
          );
        },
        onUseItem: (api, item) => {
          if (item === 'sq3_thermal_detonator' && !api.state.flags.sq3GeneratorDestroyed) {
            api.removeItem('sq3_thermal_detonator');
            api.state.flags.sq3GeneratorDestroyed = true;
            api.state.ortegaTimer = 120;
            api.playSfx('explosion');
            api.addScore('sq3_destroy_generator', 35, 'Zničil jsi generátor štítu Pestulonu! (+35 bodů)');
            api.say(
              'BOOOOOM!! Generátor silového pole je zničen! Měsíc Pestulon je teď viditelný na Hvězdné mapě! Rychle zpět k lodi Aluminum Mallard!'
            );
            return true;
          }
          return false;
        },
      },
      {
        id: 'gen_back',
        name: '← Zpět do Lávového kaňonu',
        aliases: ['zpet', 'zpět', 'vlevo', 'kanon', 'lod'],
        rect: { x: 0, y: 78, w: 26, h: 96 },
        walkTo: { x: 24, y: 152 },
        cursor: 'exit',
        walkLabel: 'Zpět do Lávového kaňonu',
        onWalk: (api) => api.goToRoom('sq3_ortega_lava', { x: 274, y: 152 }),
      },
    ],
    hint: (s) =>
      !s.flags.sq3GeneratorDestroyed
        ? 'Použij Termální detonátor (z tábora ScumSoftu) na servisní šachtu generátoru!'
        : 'Generátor vybuchl! Utíkej doleva přes Lávový kaňon zpět do Aluminum Mallardu a leť na Měsíc Pestulon!',
  },
];
