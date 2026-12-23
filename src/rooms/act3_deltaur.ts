import { RoomDef } from '../types';
import {
  VIEW_H,
  VIEW_W,
  circle,
  ditherRect,
  drawAlertLight,
  drawRoger,
  drawSarienGuard,
  drawStarGeneratorForcefield,
  ellipse,
  line,
  orect,
  poly,
  rect,
  strokeRect,
} from '../engine/pixel';
import { drawSceneImage } from '../engine/scenes';

export const ACT3_ROOMS: RoomDef[] = [
  // 14. DELTAUR EXTERIOR HULL (SPACEWALK)
  {
    id: 'deltaur_hull',
    act: 3,
    title: 'Deltaur – Vnější trup křižníku',
    subtitle: 'Volný vesmír • Přechodová komora',
    music: 'deltaur',
    walkBounds: { minX: 28, maxX: 276, minY: 92, maxY: 168, scaleMin: 0.9, scaleMax: 1.05 },
    defaultSpawn: { x: 48, y: 146 },
    onEnter: (api) => {
      api.state.roger.outfit = 'spacesuit';
      api.say(
        'Vznášíš se ve skafandru a s Jetpackem podél masivního pancéřového trupu sárienské bitevní lodi DELTAUR. Vpravo před tebou bliká nouzová přechodová komora (Airlock). Otevři ji a pronikni dovnitř!',
        'Vypravěč',
        'narrator'
      );
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'deltaur_hull')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#1a2030', '#0a0e18');
      }
      // Dynamic open airlock hatch overlay!
      if (state.flags.airlockOpen) {
        orect(ctx, 214, 66, 56, 54, '#08060C');
        ditherRect(ctx, 218, 70, 48, 46, '#281018', '#14080E');
        rect(ctx, 194, 92, 8, 5, '#55FF55');
      } else {
        drawAlertLight(ctx, 198, 94, time, false);
      }
    },
    hotspots: [
      {
        id: 'airlock_panel',
        name: 'Ovládací panel přechodové komory',
        aliases: ['panel', 'tlacitko', 'tlačítko', 'ovladani', 'komora', 'airlock'],
        rect: { x: 186, y: 80, w: 24, h: 34 },
        walkTo: { x: 180, y: 132 },
        doLabel: (s) => (s.flags.airlockOpen ? 'Zkontrolovat panel' : 'Otevřít přechodovou komoru'),
        onLook: (api) => api.say('Externí nouzové ovládání přechodové komory Deltauru. Sárieni na bezpečnostní zámky zvnějšku moc nedbají.'),
        onDo: (api) => {
          if (api.state.flags.airlockOpen) {
            api.say('Přechodová komora už je otevřená! Vleť dovnitř.');
            return;
          }
          api.playSfx('door');
          api.state.flags.airlockOpen = true;
          api.addScore('enter_airlock', 5, 'Otevřel jsi přechodovou komoru (+5 bodů)');
          api.say('Přetlakový poklop se s hlubokým zaduněním otevřel! Rychle vleť dovnitř.');
        },
      },
      {
        id: 'airlock_hatch',
        name: 'Přechodová komora (Vstup do Deltauru)',
        aliases: ['poklop', 'vstup', 'dvere', 'dveře', 'hatch', 'deltaur', 'dovnitř', 'dovnitr'],
        rect: { x: 210, y: 60, w: 66, h: 66 },
        walkTo: { x: 242, y: 130 },
        cursor: 'exit',
        walkLabel: (s) => (s.flags.airlockOpen ? 'Vletět do Deltauru' : 'Otevřít a vletět dovnitř'),
        doLabel: (s) => (s.flags.airlockOpen ? 'Vletět do Deltauru' : 'Otevřít a vletět dovnitř'),
        onLook: (api) =>
          api.say(
            api.state.flags.airlockOpen
              ? 'Otevřená přechodová komora vedoucí do technické sekce Deltauru.'
              : 'Masivní ocelový poklop přechodové komory. Vedle něj vlevo je ovládací panel.'
          ),
        onDo: (api) => enterDeltaurAirlock(api),
        onWalk: (api) => enterDeltaurAirlock(api),
      },
      {
        id: 'deep_space',
        name: 'Otevřený hluboký vesmír',
        aliases: ['vesmir', 'vesmír', 'space', 'hvezdy'],
        rect: { x: 0, y: 0, w: 96, h: 86 },
        walkTo: { x: 46, y: 98 },
        walkLabel: 'Odletět do hlubokého vesmíru',
        onLook: (api) => api.say('Nekonečný mrazivý vesmír. Raději se drž blízko trupu Deltauru.'),
        onWalk: (api) => {
          api.playSfx('jetpack');
          api.die(
            'ODNESEN DO HLUBOKÉHO VESMÍRU!',
            'Přepískl jsi to s jetpackem, odletěl od Deltauru a vyčerpal všechno palivo. Teď budeš obíhat kolem cizí hvězdy dalších milion let.',
            'Tip: Leť doprava k ovládacímu panelu přechodové komory a vlez dovnitř lodi!'
          );
        },
      },
    ],
    hint: (s) =>
      !s.flags.airlockOpen
        ? 'Klikni na ovládací panel vlevo od přechodové komory a otevři ji.'
        : 'Vleť otevřeným poklopem přechodové komory dovnitř Deltauru!',
  },

  // 15. DELTAUR LAUNDRY & LOCKER ROOM (Detailed SCI0 EGA Sarien Interior!)
  {
    id: 'deltaur_laundry',
    act: 3,
    title: 'Deltaur – Sárienská prádelna',
    subtitle: 'Technická paluba • Automatická čistírna uniforem',
    music: 'deltaur',
    walkBounds: { minX: 28, maxX: 294, minY: 128, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 52, y: 156 },
    onEnter: (api, from) => {
      if (from === 'deltaur_hull') {
        api.state.roger.outfit = 'janitor';
        api.say(
          'Vklouzl jsi z přechodové komory do sárienské prádelny a sundal si neskladný skafandr. Za dveřmi vpravo ale hlídkují ozbrojení Sárieni! V téhle údržbářské kombinéze by tě okamžitě zastřelili — potřebuješ převlek!',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      // Sinister black-outlined crimson & steel Sarien bulkhead interior!
      ditherRect(ctx, 0, 0, VIEW_W, 122, '#342A3A', '#221B28');
      for (let bx = 0; bx < VIEW_W; bx += 40) {
        orect(ctx, bx, 0, 8, 122, '#4A4658');
        rect(ctx, bx + 2, 16, 4, 4, '#AA0000');
      }
      orect(ctx, 0, 68, VIEW_W, 6, '#AA0000');
      rect(ctx, 0, 70, VIEW_W, 2, '#FF5555');

      // Grated steel perspective floor
      ditherRect(ctx, 0, 122, VIEW_W, VIEW_H - 122, '#363240', '#24202C');
      for (let fy = 122; fy < VIEW_H; fy += 9) {
        rect(ctx, 0, fy, VIEW_W, 1, '#000000');
      }
      for (let fx = -60; fx <= VIEW_W + 60; fx += 38) {
        line(ctx, 160 + (fx - 160) * 0.35, 122, fx, VIEW_H, '#000000', 1);
      }

      // Airlock entry door left
      orect(ctx, 12, 48, 36, 74, '#505668');
      orect(ctx, 16, 54, 28, 64, '#383C4C');

      // Giant Sarien Automated Uniform Laundry Machine!
      orect(ctx, 78, 30, 86, 92, '#60687C');
      ditherRect(ctx, 80, 32, 82, 88, '#50586A', '#40485A');
      orect(ctx, 88, 38, 66, 12, '#141820');
      rect(ctx, 92, 41, 10, 5, '#55FF55');
      rect(ctx, 108, 41, 10, 5, '#FF5555');
      rect(ctx, 124, 41, 22, 5, '#FFFF55');
      // Big round spinning drum window
      circle(ctx, 121, 82, 23, '#000000');
      circle(ctx, 121, 82, 20, '#182436');
      circle(ctx, 121, 82, 16, '#243C54');
      const ang = time * 4;
      circle(ctx, 121 + Math.cos(ang) * 7, 82 + Math.sin(ang) * 7, 6, '#AA0000');
      circle(ctx, 121 - Math.cos(ang) * 7, 82 - Math.sin(ang) * 7, 5, '#AAAAAA');

      // Steel military bench with dropped Sarien ID card!
      orect(ctx, 180, 96, 56, 14, '#6A586C');
      orect(ctx, 184, 110, 7, 12, '#3C3242');
      orect(ctx, 225, 110, 7, 12, '#3C3242');
      if (!state.flags.sarienIdTaken) {
        orect(ctx, 200, 91, 12, 7, '#FF5555');
        rect(ctx, 203, 93, 5, 2, '#FFFF55');
      }

      // Blast door to Armory & Corridor (far right)
      orect(ctx, 256, 42, 48, 80, '#544C5C');
      orect(ctx, 260, 46, 19, 74, '#443E4E');
      orect(ctx, 281, 46, 19, 74, '#443E4E');
      orect(ctx, 264, 34, 32, 7, '#AA0000');
      drawAlertLight(ctx, 160, 12, time, state.flags.generatorArmed);
    },
    hotspots: [
      {
        id: 'laundry_machine',
        name: 'Sárienská pračka a převlékárna',
        aliases: ['pracka', 'pračka', 'pradelna', 'prádelna', 'uniforma', 'uniformu', 'prevlek', 'převlek', 'stroj', 'laundry'],
        rect: { x: 76, y: 28, w: 90, h: 96 },
        walkTo: { x: 120, y: 136 },
        doLabel: (s) => (s.flags.laundryDone ? 'Prohlédnout pračku' : 'Převléknout se za Sáriena'),
        onLook: (api) =>
          api.say(
            api.state.flags.laundryDone
              ? 'Automatická sárienská čistírna uniforem. Díky ní teď vypadáš jako vzorný sárienský pěšák!'
              : 'Obří automatická pračka plná čerstvě vypraných sárienských uniforem a helem! Kdybys jednu vytáhl, mohl by ses dokonale přestrojit!'
          ),
        onDo: (api) => {
          if (api.state.flags.laundryDone) {
            api.say('Sárienskou uniformu už máš na sobě — a sekne ti!');
            return;
          }
          api.playSfx('door');
          api.state.flags.laundryDone = true;
          api.state.roger.outfit = 'sarien';
          api.giveItem('sarien_uniform');
          api.addScore('wear_sarien_uniform', 10, 'Převlékl ses za Sáriena! (+10 bodů)');
          api.say(
            'Vytáhl jsi z automatické pračky perfektní sárienskou zbroj a zaklapl neprůhlednou červenou helmu!\n\nTeď tě žádný běžný Sárien nepozná — jen raději moc nemluv a drž si helmu na hlavě.'
          );
        },
      },
      {
        id: 'id_card_bench',
        name: 'Lavice se sárienskou ID kartou',
        aliases: ['lavice', 'id', 'karta', 'kartu', 'prukaz', 'průkaz', 'badge'],
        rect: { x: 178, y: 86, w: 60, h: 38 },
        walkTo: { x: 206, y: 136 },
        doLabel: (s) => (s.flags.sarienIdTaken ? 'Prohledat lavici' : 'Sebrat Sárienskou ID kartu'),
        onLook: (api) =>
          api.say(
            api.state.flags.sarienIdTaken
              ? 'Obyčejná kovová lavice v prádelně.'
              : 'Na lavici si nějaký roztržitý sárienský četař zapomněl svoji vojenskou ID kartu!'
          ),
        onDo: (api) => {
          if (api.state.flags.sarienIdTaken) {
            api.say('Na lavici už nic neleží.');
            return;
          }
          api.state.flags.sarienIdTaken = true;
          api.giveItem('sarien_id');
          api.addScore('take_sarien_id', 5, 'Sebral jsi sárienskou ID kartu (+5 bodů)');
          api.say('Sebral jsi sárienskou ID kartu četaře K’Zarka! S ní ti ve zbrojnici určitě vydají zbraně.');
        },
      },
      {
        id: 'to_armory',
        name: 'Dveře do zbrojnice a chodby',
        aliases: ['dvere', 'dveře', 'zbrojnice', 'chodba', 'vychod', 'východ', 'doprava', 'armory'],
        rect: { x: 254, y: 38, w: 54, h: 86 },
        walkTo: { x: 278, y: 136 },
        cursor: 'exit',
        walkLabel: 'Vejít do zbrojnice',
        onLook: (api) => api.say('Vchod do sárienské zbrojnice a hlavní chodby Deltauru.'),
        onWalk: (api) => enterDeltaurArmory(api),
        onDo: (api) => enterDeltaurArmory(api),
      },
    ],
    hint: (s) => {
      if (!s.flags.laundryDone) return 'Klikni na obří pračku a převlékni se do sárienské uniformy!';
      if (!s.flags.sarienIdTaken) return 'Seber červenou Sárienskou ID kartu z lavice vpravo od pračky!';
      return 'V převleku projdi dveřmi vpravo do zbrojnice a chodby Deltauru.';
    },
  },

  // 16. DELTAUR ARMORY & PATROLLED CORRIDOR
  {
    id: 'deltaur_armory',
    act: 3,
    title: 'Deltaur – Zbrojnice & Chodba',
    subtitle: 'Výdej zbraní • Přístup k Hvězdnému generátoru',
    music: 'deltaur',
    walkBounds: { minX: 18, maxX: 300, minY: 134, maxY: 174, scaleMin: 0.86, scaleMax: 1.08 },
    defaultSpawn: { x: 44, y: 156 },
    onUpdate: (api) => {
      if (!api.state.flags.corridorGuardDead && api.state.roger.x > 214) {
        api.playSfx('laser');
        api.die(
          'PROZRAZEN A ROZPRÁŠEN!',
          'Hlídka u dveří si všimla tvé typické rozpačité údržbářské chůze, strhla ti helmu a vypálila z blasteru!',
          'Tip: Nejdřív si vyzvedni Pulzní blaster ve zbrojnici vlevo (pomocí Sárienské ID karty) a z dálky na hlídku vystřel!'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'deltaur_armory')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#302838', '#1a1420');
      }
      if (!state.flags.corridorGuardDead) {
        drawSarienGuard(ctx, 238, 152, 1.02, true, time * 2, true);
      } else {
        ellipse(ctx, 238, 154, 17, 5, '#000000');
        orect(ctx, 230, 148, 15, 5, '#AA0000');
      }
      drawAlertLight(ctx, 180, 12, time, state.flags.generatorArmed);
    },
    hotspots: [
      {
        id: 'back_laundry',
        name: 'Zpět do prádelny',
        aliases: ['pradelna', 'prádelna', 'zpet', 'zpět', 'vlevo'],
        rect: { x: 6, y: 46, w: 46, h: 108 },
        walkTo: { x: 34, y: 150 },
        cursor: 'exit',
        walkLabel: 'Vrátit se do prádelny',
        onWalk: (api) => api.goToRoom('deltaur_laundry', { x: 266, y: 152 }),
        onDo: (api) => api.goToRoom('deltaur_laundry', { x: 266, y: 152 }),
      },
      {
        id: 'quartermaster',
        name: 'Zbrojířský droid (Výdej zbraní)',
        aliases: ['zbrojnice', 'zbrojir', 'zbrojíř', 'droid', 'robot', 'zbrane', 'zbraně', 'blaster', 'quartermaster'],
        rect: { x: 64, y: 48, w: 94, h: 86 },
        walkTo: { x: 112, y: 146 },
        talkLabel: 'Požádat o zbraně',
        doLabel: (s) => (s.flags.armoryGearTaken ? 'Promluvit se zbrojířem' : 'Ukázat ID kartu a vyzvednout zbraně'),
        onLook: (api) =>
          api.say(
            api.state.flags.armoryGearTaken
              ? 'Zbrojířský droid už ti výbavu vydal. Pulzní blaster a Plazmový granát máš u sebe.'
              : 'Robotický zbrojíř vydává zbraně sárienským vojákům po předložení vojenské ID karty.'
          ),
        onTalk: (api) => requestArmoryGear(api),
        onDo: (api) => requestArmoryGear(api),
        onUseItem: (api, item) => {
          if (item === 'sarien_id') {
            requestArmoryGear(api);
            return true;
          }
          return false;
        },
      },
      {
        id: 'corridor_guard',
        name: 'Podezřívavá sárienská hlídka',
        aliases: ['hlidka', 'hlídka', 'straz', 'stráž', 'vojak', 'voják', 'sarien', 'guard'],
        rect: { x: 218, y: 110, w: 40, h: 50 },
        walkTo: { x: 158, y: 152 },
        talkLabel: 'Promluvit na hlídku',
        doLabel: (s) => (s.inventory.includes('pulseray') ? 'Vystřelit z Pulzního blasteru!' : 'Zkusit projít kolem'),
        visible: (s) => !s.flags.corridorGuardDead,
        onLook: (api) => api.say('Ozbrojený sárienský strážný hlídá vstup k Hvězdnému generátoru. Podezřívavě si tě prohlíží a má ruku na spoušti!'),
        onTalk: (api) =>
          api.say(
            '„Hej, četaři! Proč jdeš tak divně? A odkdy mají Sárieni velikost bot 42?! Stůj!“ Raději se k němu nepřibližuj bez nabité zbraně!',
            'Sárienská hlídka',
            'sarien'
          ),
        onDo: (api) => {
          if (api.hasItem('pulseray')) {
            shootCorridorGuard(api);
          } else {
            api.say('Holýma rukama proti ozbrojenému Sárienovi? Sežeň si nejdřív zbraň ve zbrojnici!');
          }
        },
        onUseItem: (api, item) => {
          if (item === 'pulseray') {
            shootCorridorGuard(api);
            return true;
          }
          return false;
        },
      },
      {
        id: 'to_generator',
        name: 'Vstup do sálu Hvězdného generátoru',
        aliases: ['jadro', 'jádro', 'generator', 'generátor', 'dvere', 'dveře', 'sal', 'sál', 'doprava'],
        rect: { x: 262, y: 40, w: 54, h: 114 },
        walkTo: { x: 276, y: 146 },
        cursor: 'exit',
        walkLabel: 'Vstoupit k Hvězdnému generátoru',
        onLook: (api) => api.say('Masivní zlaté pancéřové dveře do hlavního sálu s ukradeným Hvězdným generátorem!'),
        onWalk: (api) => enterGeneratorRoom(api),
        onDo: (api) => enterGeneratorRoom(api),
      },
    ],
    hint: (s) => {
      if (!s.flags.armoryGearTaken) {
        return s.inventory.includes('sarien_id')
          ? 'Klikni na zbrojířského droida vlevo a vyzvedni si Pulzní blaster a Granát!'
          : 'Vrať se do prádelny vlevo a seber z lavice Sárienskou ID kartu!';
      }
      if (!s.flags.corridorGuardDead) {
        return 'Zastřel podezřívavou sárienskou hlídku vpravo Pulzním blasterem!';
      }
      return 'Cesta je volná! Vstup zlatými dveřmi vpravo do sálu Hvězdného generátoru.';
    },
  },

  // 17. STAR GENERATOR CORE (Detailed SCI0 EGA Reactor Chamber!)
  {
    id: 'deltaur_generator',
    act: 3,
    title: 'Deltaur – Sál Hvězdného generátoru',
    subtitle: 'Srdce válečné lodi • Ukradený prototyp',
    music: 'deltaur',
    walkBounds: { minX: 20, maxX: 300, minY: 128, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 46, y: 156 },
    renderBg: (ctx, state, time) => {
      ditherRect(ctx, 0, 0, VIEW_W, 122, '#241C34', '#141022');
      // Towering glowing reactor conduits
      for (let cx = 20; cx < VIEW_W; cx += 46) {
        orect(ctx, cx, 0, 10, 122, '#3A3E54');
        rect(ctx, cx + 3, 4, 4, 114, state.flags.generatorArmed ? '#FF5555' : '#55FFFF');
      }
      // Perspective steel reactor floor
      ditherRect(ctx, 0, 122, VIEW_W, VIEW_H - 122, '#302C40', '#201C2C');
      for (let fy = 122; fy < VIEW_H; fy += 9) {
        rect(ctx, 0, fy, VIEW_W, 1, '#000000');
      }
      for (let fx = -60; fx <= VIEW_W + 60; fx += 38) {
        line(ctx, 160 + (fx - 160) * 0.35, 122, fx, VIEW_H, '#000000', 1);
      }

      // Left entrance door
      orect(ctx, 10, 50, 30, 72, '#505264');
      orect(ctx, 14, 54, 22, 64, '#343648');

      // Shield Emitter Pylon (left of generator)
      orect(ctx, 88, 78, 20, 44, '#586278');
      if (!state.flags.shieldDisabled) {
        circle(ctx, 98, 90, 6, '#000000');
        circle(ctx, 98, 90, 5, '#FF55FF');
        line(ctx, 104, 90, 126, 90, '#FF55FF', 2);
      } else {
        ellipse(ctx, 98, 116, 12, 4, '#000000');
        circle(ctx, 98, 84 - ((time * 12) % 16), 3, 'rgba(140,140,150,0.5)');
      }

      // MASSIVE BLACK-OUTLINED STAR GENERATOR PEDESTAL & COILS!
      orect(ctx, 130, 110, 64, 14, '#444C64');
      orect(ctx, 136, 102, 52, 9, '#687490');
      orect(ctx, 138, 52, 7, 52, '#8894B0');
      orect(ctx, 179, 52, 7, 52, '#8894B0');
      orect(ctx, 134, 46, 56, 8, '#586480');
      drawStarGeneratorForcefield(ctx, 162, 100, time, !state.flags.shieldDisabled, state.flags.generatorArmed);

      // Control keypad console pedestal
      orect(ctx, 208, 90, 26, 32, '#4C5870');
      orect(ctx, 212, 94, 18, 12, state.flags.generatorArmed ? '#FF5555' : '#55FFFF');

      // Right emergency escape blast door
      orect(ctx, 268, 42, 44, 80, state.flags.generatorArmed ? '#100C14' : '#524C5C');
      strokeRect(ctx, 268, 42, 44, 80, state.flags.generatorArmed ? '#55FF55' : '#FF5555');
      orect(ctx, 272, 32, 36, 9, state.flags.generatorArmed ? '#00AA00' : '#AA0000');
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 7px monospace';
      ctx.fillText('UNIK', 281, 39);

      drawAlertLight(ctx, 162, 10, time, state.flags.generatorArmed);
    },
    hotspots: [
      {
        id: 'back_armory',
        name: 'Zpět do zbrojnice',
        aliases: ['zbrojnice', 'zpet', 'zpět', 'vlevo'],
        rect: { x: 8, y: 48, w: 34, h: 76 },
        walkTo: { x: 26, y: 142 },
        cursor: 'exit',
        walkLabel: 'Vrátit se do zbrojnice',
        onWalk: (api) => api.goToRoom('deltaur_armory', { x: 268, y: 152 }),
        onDo: (api) => api.goToRoom('deltaur_armory', { x: 268, y: 152 }),
      },
      {
        id: 'shield_emitter',
        name: 'Silové pole a generátor štítu',
        aliases: ['stit', 'štít', 'pole', 'silove pole', 'silové pole', 'rele', 'relé', 'bariera', 'shield'],
        rect: { x: 84, y: 46, w: 116, h: 78 },
        walkTo: { x: 116, y: 144 },
        doLabel: (s) => (s.inventory.includes('grenade') ? 'Hodit Plazmový granát na štít!' : 'Sáhnout na silové pole'),
        visible: (s) => !s.flags.shieldDisabled,
        onLook: (api) =>
          api.say(
            'Hvězdný generátor je chráněn silným fialovým silovým polem, které napájí reléový sloupek vlevo! Obyčejný blaster na něj nestačí — chce to něco výbušnějšího!'
          ),
        onDo: (api) => {
          if (api.hasItem('grenade')) {
            throwGrenadeAtShield(api);
          } else {
            api.playSfx('laser');
            api.die(
              'USMAŽEN SILOVÝM POLEM!',
              'Sáhl jsi přímo na aktivní fialové silové pole. Tvé vlasy pod helmou se vztyčily do galaktických výšin a pak jsi zhasl.',
              'Tip: Znič napájecí relé silového pole Plazmovým granátem (z batohu)!'
            );
          }
        },
        onUseItem: (api, item) => {
          if (item === 'grenade') {
            throwGrenadeAtShield(api);
            return true;
          }
          if (item === 'pulseray') {
            api.playSfx('laser');
            api.say('Plazmový paprsek se od štítu jen neškodně odrazil! Na tuhle obranu budeš potřebovat Plazmový granát.');
            return true;
          }
          return false;
        },
      },
      {
        id: 'generator_console',
        name: 'Ovládací panel Hvězdného generátoru',
        aliases: ['panel', 'konzole', 'klavesnice', 'klávesnice', 'generator', 'generátor', 'kod', 'kód', 'console'],
        rect: { x: 202, y: 84, w: 38, h: 44 },
        walkTo: { x: 220, y: 142 },
        doLabel: (s) => (s.flags.generatorArmed ? 'Zkontrolovat odpočet' : 'Zadat autodestrukční kód'),
        onLook: (api) => {
          if (!api.state.flags.shieldDisabled) {
            api.say('K ovládacímu panelu se nedostaneš, dokud nezničíš silové pole!');
          } else if (api.state.flags.generatorArmed) {
            api.say('Autodestrukce Hvězdného generátoru běží! Rychle vypadni dveřmi vpravo (ÚNIK) k únikové kapsli!');
          } else {
            api.say(
              `Ovládací klávesnice Hvězdného generátoru! Vyžaduje 4místný autodestrukční kód.${
                api.state.flags.cartridgeDecoded
                  ? ` (Kód z tvého Deníku je: ${api.state.selfDestructCode}!)`
                  : ''
              }`
            );
          }
        },
        onDo: (api) => activateGeneratorKeypad(api),
      },
      {
        id: 'to_escape_bay',
        name: 'Nouzové dveře k únikové kapsli',
        aliases: ['unik', 'únik', 'kapsle', 'hangar', 'dvere', 'dveře', 'vychod', 'doprava', 'escape'],
        rect: { x: 264, y: 38, w: 50, h: 86 },
        walkTo: { x: 286, y: 140 },
        cursor: 'exit',
        walkLabel: 'Utéct do únikového hangáru!',
        onLook: (api) =>
          api.say(
            api.state.flags.generatorArmed
              ? 'Nouzové dveře do únikového hangáru jsou otevřené! Utíkej!'
              : 'Pancéřové dveře do únikového hangáru. Otevřou se teprve při spuštění autodestrukce generátoru.'
          ),
        onWalk: (api) => {
          if (!api.state.flags.generatorArmed) {
            api.say('Dveře jsou zamčené. Nejdřív musíš spustit autodestrukci Hvězdného generátoru!');
            return;
          }
          api.playSfx('door');
          api.goToRoom('deltaur_escape', { x: 42, y: 156 });
        },
        onDo: (api) => {
          if (!api.state.flags.generatorArmed) {
            api.say('Dveře jsou zamčené. Nejdřív musíš spustit autodestrukci Hvězdného generátoru!');
            return;
          }
          api.playSfx('door');
          api.goToRoom('deltaur_escape', { x: 42, y: 156 });
        },
      },
    ],
    hint: (s) => {
      if (!s.flags.shieldDisabled) return 'Hoď Plazmový granát na fialové silové pole Hvězdného generátoru!';
      if (!s.flags.generatorArmed) return `Klikni na ovládací panel vpravo od generátoru a zadej kód: ${s.selfDestructCode}!`;
      return 'Utíkej dveřmi vpravo (ÚNIK) do únikového hangáru, než Deltaur vybuchne!';
    },
  },

  // 18. DELTAUR ESCAPE POD HANGAR (Detailed Red-Alert SCI0 EGA Hangar!)
  {
    id: 'deltaur_escape',
    act: 3,
    title: 'Deltaur – Únikový hangár',
    subtitle: 'AUTODESTRUKCE BĚŽÍ! Dostaň se do kapsle!',
    music: 'escape',
    walkBounds: { minX: 20, maxX: 294, minY: 132, maxY: 174, scaleMin: 0.86, scaleMax: 1.08 },
    defaultSpawn: { x: 42, y: 156 },
    onUpdate: (api) => {
      if (!api.state.flags.finalGuardDead && api.state.roger.x > 160) {
        api.playSfx('laser');
        api.die(
          'ZASTAVEN VELITELEM SÁRIENŮ!',
          'Sárienský velitel tě na poslední chvíli odhalil a prostřílel ti únikový plán skrz naskrz!',
          'Tip: Použij Pulzní blaster na sárienského velitele dřív, než k němu dojdeš!'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      // Reuse our crisp Hangar base tinted with dramatic red Sarien self-destruct alarm lighting!
      if (drawSceneImage(ctx, 'arcada_hangar')) {
        const pulse = Math.sin(time * 12) > 0 ? 0.34 : 0.22;
        rect(ctx, 0, 0, VIEW_W, VIEW_H, `rgba(170, 0, 20, ${pulse})`);
      } else {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#381822', '#200c14');
      }
      drawAlertLight(ctx, 88, 16, time, true);
      drawAlertLight(ctx, 236, 16, time, true);

      // Final Sarien Commander guarding the pod!
      if (!state.flags.finalGuardDead) {
        drawSarienGuard(ctx, 178, 152, 1.08, true, time * 3, true);
      } else {
        ellipse(ctx, 178, 154, 18, 5, '#000000');
        orect(ctx, 170, 148, 16, 6, '#AA0000');
      }
    },
    hotspots: [
      {
        id: 'final_guard',
        name: 'Velitel sárienské stráže',
        aliases: ['velitel', 'straz', 'stráž', 'sarien', 'vojak', 'voják', 'guard', 'commander'],
        rect: { x: 158, y: 108, w: 42, h: 52 },
        walkTo: { x: 110, y: 152 },
        talkLabel: 'Promluvit na velitele',
        doLabel: (s) => (s.inventory.includes('pulseray') ? 'Zastřelit Pulzním blasterem!' : 'Zkusit projít'),
        visible: (s) => !s.flags.finalGuardDead,
        onLook: (api) => api.say('Poslední překážka! Sárienský velitel míří blasterem přímo na tebe a křičí: „Sabotér! Stůj!“'),
        onTalk: (api) => api.say('„Vy se vzdáváte, pane veliteli?“ Velitel jen cvakl pojistkou blasteru. Čas jednat!', 'Velitel Sárienů', 'sarien'),
        onDo: (api) => {
          if (api.hasItem('pulseray')) {
            shootFinalGuard(api);
          } else {
            api.say('Potřebuješ zbraň!');
          }
        },
        onUseItem: (api, item) => {
          if (item === 'pulseray') {
            shootFinalGuard(api);
            return true;
          }
          return false;
        },
      },
      {
        id: 'deltaur_pod',
        name: 'Sárienská úniková kapsle',
        aliases: ['kapsle', 'modul', 'lod', 'pod', 'unik', 'escape'],
        rect: { x: 184, y: 60, w: 108, h: 72 },
        walkTo: { x: 226, y: 146 },
        doLabel: 'Naskočit a odstartovat!',
        onLook: (api) => api.say('Sárienská úniková kapsle! Naskoč dovnitř a odpal to dřív, než celá loď vyletí do povětří!'),
        onDo: (api) => launchFinalEscape(api),
        onWalk: (api) => launchFinalEscape(api),
      },
    ],
    hint: (s) =>
      !s.flags.finalGuardDead
        ? 'Zastřel velitele sárienské stráže Pulzním blasterem!'
        : 'Rychle nastup do únikové kapsle vpravo a unikni z vybuchujícího Deltauru!',
  },

  // 19. VICTORY CEREMONY ON XENON!
  {
    id: 'ending_xenon',
    act: 3,
    title: 'Planeta Xenon – Slavnostní ceremoniál',
    subtitle: 'HRDINA GALAXIE • ZLATÝ MOP',
    music: 'victory',
    walkBounds: { minX: 160, maxX: 160, minY: 148, maxY: 148 },
    defaultSpawn: { x: 160, y: 148 },
    hideRoger: true,
    renderBg: (ctx, _state, time) => {
      if (!drawSceneImage(ctx, 'ending_xenon')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#1c2848', '#101830');
      }
      // Animated fireworks sparkles overhead!
      for (let f = 0; f < 3; f++) {
        const phase = (time * 1.4 + f * 1.1) % 2.2;
        const fx = 64 + f * 96;
        const fy = 26 + (f % 2) * 16;
        if (phase < 1.3) {
          const r = phase * 16;
          const colors = ['#FFFF55', '#55FFFF', '#FF55FF'];
          for (let a = 0; a < 8; a++) {
            const ang = (a / 8) * Math.PI * 2;
            circle(ctx, fx + Math.cos(ang) * r, fy + Math.sin(ang) * r, 1.5, colors[f]);
          }
        }
      }
      // Proud Roger Wilco + Shining Golden Mop!
      drawRoger(ctx, 160, 152, 1.25, 'down', 0, 'janitor');
      const shine = Math.sin(time * 8) > 0 ? '#FFFFFF' : '#FFFF55';
      orect(ctx, 182, 110, 3, 36, '#FFFF55');
      orect(ctx, 176, 144, 15, 7, shine);
      circle(ctx, 184, 112, 4 + Math.sin(time * 10) * 1.5, 'rgba(255,255,85,0.45)');
    },
    hotspots: [
      {
        id: 'celebrate_click',
        name: 'Závěrečná tabulka skóre',
        aliases: ['skore', 'skóre', 'konec', 'mop', 'ceremonial'],
        rect: { x: 0, y: 0, w: VIEW_W, h: VIEW_H },
        doLabel: 'Zobrazit závěrečné skóre',
        onDo: (api) => api.triggerVictory(),
        onLook: (api) => api.triggerVictory(),
        onWalk: (api) => api.triggerVictory(),
      },
    ],
    hint: () => 'Gratulujeme! Zachránil jsi planetu Xenon a vyhrál celý Space Quest I! Klikni kamkoliv pro závěrečnou tabulku.',
  },
];

// --- ACT III HELPERS ---

function enterDeltaurAirlock(api: import('../types').GameAPI): void {
  if (!api.state.flags.airlockOpen) {
    api.playSfx('door');
    api.state.flags.airlockOpen = true;
    api.addScore('enter_airlock', 5, 'Otevřel jsi přechodovou komoru (+5 bodů)');
  }
  api.playSfx('door');
  api.goToRoom('deltaur_laundry', { x: 52, y: 156 });
}

function enterDeltaurArmory(api: import('../types').GameAPI): void {
  if (!api.state.flags.laundryDone) {
    api.playSfx('laser');
    api.die(
      'ODHALEN V ÚDRŽBÁŘSKÉ KOMBINÉZE!',
      'Vyšel jsi na chodbu nepřátelské bitevní lodi v xenónské údržbářské kombinéze. Sárienská stráž neváhala ani půl sekundy.',
      'Tip: Nejdřív použij automatickou pračku v prádelně a převlékni se do sárienské uniformy!'
    );
    return;
  }
  api.playSfx('door');
  api.goToRoom('deltaur_armory', { x: 44, y: 156 });
}

function requestArmoryGear(api: import('../types').GameAPI): void {
  if (api.state.flags.armoryGearTaken) {
    api.say('„Vojáku, standardní výzbroj jste již obdržel. Vraťte se na své stanoviště!“', 'Zbrojířský droid', 'quartermaster');
    return;
  }
  if (!api.hasItem('sarien_id')) {
    api.playSfx('beep');
    api.say(
      '„ZASTAVTE! Výdej zbraní vyžaduje platnou Sárienskou ID kartu!“ (Zkus se porozhlédnout v prádelně, jestli tam někdo nezapomněl průkaz.)',
      'Zbrojířský droid',
      'quartermaster'
    );
    return;
  }
  api.playSfx('beep');
  api.state.flags.armoryGearTaken = true;
  api.giveItem('pulseray');
  api.giveItem('grenade');
  api.addScore('get_armory_gear', 10, 'Získal jsi Blaster a Granát! (+10 bodů)');
  api.say(
    '„ID karta četaře K’Zarka ověřena. Vydávám Pulzní blaster a jeden Plazmový granát. Sláva Sárienům!“\n\nS úlevou jsi si schoval obě zbraně a zamířil k východním dveřím.',
    'Zbrojířský droid',
    'quartermaster'
  );
}

function shootCorridorGuard(api: import('../types').GameAPI): void {
  api.playSfx('laser');
  api.state.flags.corridorGuardDead = true;
  api.addScore('defeat_corridor_guard', 5, 'Zneškodnil jsi sárienskou hlídku (+5 bodů)');
  api.say('Tasil jsi Pulzní blaster rychleji než samotný Han Solo! ZÁBLESK! Z podezřívavého Sáriena zbyla jen hromádka kouřícího prachu. Dveře do sálu Hvězdného generátoru jsou volné!');
}

function enterGeneratorRoom(api: import('../types').GameAPI): void {
  if (!api.state.flags.corridorGuardDead) {
    api.playSfx('laser');
    api.die(
      'ZASTŘELEN PŘED JÁDREM!',
      'Pokusil ses proklouznout kolem podezřívavé stráže, ale ta ti nedala šanci.',
      'Tip: Zneškodni strážného Pulzním blasterem!'
    );
    return;
  }
  api.playSfx('door');
  api.goToRoom('deltaur_generator', { x: 46, y: 156 });
}

function throwGrenadeAtShield(api: import('../types').GameAPI): void {
  api.playSfx('explosion');
  api.removeItem('grenade');
  api.state.flags.shieldDisabled = true;
  api.addScore('disable_shield', 10, 'Zničil jsi silové pole! (+10 bodů)');
  api.say(
    'Hodil jsi Plazmový granát přímo k napájecímu relé! PRÁSK! V gejzíru jisker se fialové silové pole zhroutilo. Přístup k ovládacímu panelu Hvězdného generátoru je volný!'
  );
}

function activateGeneratorKeypad(api: import('../types').GameAPI): void {
  if (!api.state.flags.shieldDisabled) {
    api.say('K panelu nemůžeš — pořád ho kryje aktivní fialové silové pole! Znič ho Plazmovým granátem.');
    return;
  }
  if (api.state.flags.generatorArmed) {
    api.say('Autodestrukce už běží! Rychle pryč dveřmi vpravo!');
    return;
  }
  api.openKeypad(
    'ZADEJ AUTODESTRUKČNÍ KÓD HVĚZDNÉHO GENERÁTORU',
    api.state.selfDestructCode,
    () => {
      api.playSfx('alarm');
      api.state.flags.generatorArmed = true;
      api.state.deltaurTimer = 180;
      api.addScore('arm_generator', 10, 'Autodestrukce spuštěna! (+10 bodů)');
      api.say(
        'POČÍTAČ DELTAURU: „KÓD PŘIJAT! AUTODESTRUKCE HVĚZDNÉHO GENERÁTORU AKTIVOVÁNA! DO VÝBUCHU ZBÝVAJÍ 3 MINUTY!“\n\nNouzové dveře vpravo (ÚNIK) se otevřely! Rychle uteč do únikové kapsle!',
        'Lodní počítač',
        'computer'
      );
    },
    () => {
      api.playSfx('beep');
      api.say(
        `CHYBNÝ KÓD! Zkus to znovu. (Nápověda ze záznamů Datové kazety: správný 4místný kód je ${api.state.selfDestructCode}.)`,
        'Ovládací panel',
        'computer'
      );
    }
  );
}

function shootFinalGuard(api: import('../types').GameAPI): void {
  api.playSfx('laser');
  api.state.flags.finalGuardDead = true;
  api.say('BUM! Přesný zásah z Pulzního blasteru! Velitel Sárienů se rozplynul v modrém záblesku. Teď rychle skoč do únikové kapsle!');
}

function launchFinalEscape(api: import('../types').GameAPI): void {
  if (!api.state.flags.finalGuardDead) {
    api.playSfx('laser');
    api.die(
      'ZASTŘELEN TĚSNĚ PŘED KAPSLÍ!',
      'Sárienský velitel ti nedovolil nastoupit do únikové kapsle!',
      'Tip: Nejdřív vystřel na velitele z Pulzního blasteru!'
    );
    return;
  }
  api.playSfx('explosion');
  api.state.deltaurTimer = null;
  api.state.flags.gameWon = true;
  api.addScore('escape_deltaur', 10, 'Zničil jsi Deltaur! (+10 bodů)');
  api.say(
    'Vystřelil jsi v sárienské únikové kapsli do hlubokého vesmíru přesně ve chvíli, kdy se za tebou obří válečná loď DELTAUR roztrhla v oslepující supernově!\n\nHvězdný generátor je zničen, sárienská hrozba zažehnána a na planetě Xenon už pro tebe leští nejvyšší státní vyznamenání — ZLATÝ MOP!',
    'VÍTĚZSTVÍ!',
    'narrator',
    () => {
      api.goToRoom('ending_xenon');
      api.triggerVictory();
    }
  );
}
