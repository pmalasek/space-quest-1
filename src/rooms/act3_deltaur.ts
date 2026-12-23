import { RoomDef } from '../types';
import {
  VIEW_H,
  VIEW_W,
  circle,
  ditherRect,
  drawEscapePod,
  drawPerspectiveFloor,
  drawRoger,
  drawSarienGuard,
  drawStarGenerator,
  drawStarfield,
  ellipse,
  line,
  poly,
  rect,
  strokeRect,
} from '../engine/pixel';

function drawSarienAlert(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, urgent = false): void {
  const on = Math.sin(time * (urgent ? 14 : 6)) > 0;
  rect(ctx, x - 5, y - 3, 10, 6, '#281820');
  rect(ctx, x - 3, y - 2, 6, 4, on ? '#ff2030' : '#4a1018');
  if (on && urgent) {
    circle(ctx, x, y, 16, 'rgba(255,32,48,0.22)');
  }
}

export const ACT3_ROOMS: RoomDef[] = [
  // 14. DELTAUR EXTERIOR HULL (SPACEWALK)
  {
    id: 'deltaur_hull',
    act: 3,
    title: 'Deltaur – Vnější trup křižníku',
    subtitle: 'Volný vesmír • Přechodová komora',
    music: 'deltaur',
    walkBounds: { minX: 28, maxX: 276, minY: 84, maxY: 164, scaleMin: 0.9, scaleMax: 1.05 },
    defaultSpawn: { x: 54, y: 132 },
    onEnter: (api) => {
      api.state.roger.outfit = 'spacesuit';
      api.say(
        'Vznášíš se ve skafandru a s Jetpackem podél masivního pancéřového trupu sárienské bitevní lodi DELTAUR. Vpravo před tebou bliká nouzová přechodová komora (Airlock). Otevři ji a pronikni dovnitř!',
        'Vypravěč',
        'narrator'
      );
    },
    renderBg: (ctx, state, time) => {
      drawStarfield(ctx, 0, 0, VIEW_W, VIEW_H, time, 303, 95);
      // Giant ominous Deltaur hull plates filling right/bottom-right!
      poly(ctx, [[0, 152], [320, 134], [320, 184], [0, 184]], '#2c3040');
      ditherRect(ctx, 110, 20, 210, 130, '#3a4054', '#303648');
      strokeRect(ctx, 110, 20, 210, 130, '#1c202c');
      // Hull armor seams & red Sarien markings
      rect(ctx, 110, 56, 210, 4, '#202430');
      rect(ctx, 110, 108, 210, 4, '#202430');
      rect(ctx, 174, 20, 4, 130, '#202430');
      poly(ctx, [[124, 34], [156, 34], [140, 50]], '#c82028'); // Sarien emblem
      // Thruster glow on far left of hull
      const glow = 8 + Math.sin(time * 12) * 3;
      ellipse(ctx, 108, 82, glow, 14, 'rgba(64, 184, 255, 0.45)');
      rect(ctx, 104, 70, 8, 24, '#48b8ff');

      // Airlock hatch at x=210..274, y=64..122
      rect(ctx, 210, 62, 66, 62, '#242836');
      strokeRect(ctx, 210, 62, 66, 62, '#78849a');
      if (state.flags.airlockOpen) {
        rect(ctx, 216, 68, 54, 50, '#0e1018');
        rect(ctx, 224, 74, 38, 38, '#281822');
      } else {
        rect(ctx, 216, 68, 26, 50, '#50586e');
        rect(ctx, 244, 68, 26, 50, '#464e62');
        rect(ctx, 232, 86, 22, 12, '#c82828');
      }
      // Airlock external control panel
      rect(ctx, 190, 84, 14, 20, '#1c202c');
      rect(ctx, 193, 88, 8, 5, state.flags.airlockOpen ? '#40f080' : '#ff3838');
      rect(ctx, 193, 96, 8, 5, '#e8c030');
    },
    hotspots: [
      {
        id: 'airlock_panel',
        name: 'Ovládací panel přechodové komory',
        aliases: ['panel', 'tlacitko', 'tlačítko', 'ovladani', 'komora', 'airlock'],
        rect: { x: 186, y: 80, w: 22, h: 28 },
        walkTo: { x: 182, y: 120 },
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
        rect: { x: 210, y: 62, w: 66, h: 62 },
        walkTo: { x: 242, y: 124 },
        cursor: 'exit',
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
        walkTo: { x: 46, y: 92 },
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
        ? 'Klikni rukou na malý ovládací panel vlevo od přechodové komory.'
        : 'Vleť otevřeným poklopem přechodové komory dovnitř Deltauru!',
  },

  // 15. DELTAUR LAUNDRY & LOCKER ROOM (DISGUISE!)
  {
    id: 'deltaur_laundry',
    act: 3,
    title: 'Deltaur – Sárienská prádelna',
    subtitle: 'Technická paluba • Automatická čistírna uniforem',
    music: 'deltaur',
    walkBounds: { minX: 28, maxX: 294, minY: 120, maxY: 170, scaleMin: 0.84, scaleMax: 1.08 },
    defaultSpawn: { x: 52, y: 150 },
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
      rect(ctx, 0, 0, VIEW_W, VIEW_H, '#18141c');
      ditherRect(ctx, 0, 14, VIEW_W, 104, '#362c3a', '#2c2430');
      // Dark red Sarien trim
      rect(ctx, 0, 68, VIEW_W, 6, '#8a1c24');
      drawPerspectiveFloor(ctx, 118, VIEW_H, '#2c2632', '#1c1822', 6);

      // Airlock hatch on left
      rect(ctx, 14, 52, 34, 66, '#484c5c');
      strokeRect(ctx, 14, 52, 34, 66, '#181820');

      // Giant Sarien Automated Uniform Laundry Machine!
      rect(ctx, 84, 34, 78, 84, '#545c6e');
      strokeRect(ctx, 84, 34, 78, 84, '#20242e');
      // Spinning drum window
      circle(ctx, 123, 76, 20, '#181c28');
      circle(ctx, 123, 76, 16, '#28384c');
      // Spinning red Sarien uniform inside!
      const ang = time * 4;
      circle(ctx, 123 + Math.cos(ang) * 7, 76 + Math.sin(ang) * 7, 5, '#c82828');
      circle(ctx, 123 - Math.cos(ang) * 7, 76 - Math.sin(ang) * 7, 4, '#8894a8');
      // Control lights
      rect(ctx, 94, 42, 58, 10, '#181c24');
      rect(ctx, 98, 45, 10, 4, '#40f080');
      rect(ctx, 114, 45, 10, 4, '#ff4040');
      rect(ctx, 130, 45, 16, 4, '#ffe040');

      // Bench with dropped Sarien ID card!
      rect(ctx, 180, 94, 52, 16, '#5a4c5e');
      rect(ctx, 184, 110, 6, 10, '#3a303e');
      rect(ctx, 222, 110, 6, 10, '#3a303e');
      if (!state.flags.sarienIdTaken) {
        rect(ctx, 200, 91, 10, 6, '#e83030');
        rect(ctx, 203, 92, 4, 2, '#ffe040');
      }

      // Blast door to Armory & Main Corridor (far right)
      rect(ctx, 256, 44, 48, 74, '#464858');
      strokeRect(ctx, 256, 44, 48, 74, '#181820');
      rect(ctx, 279, 44, 2, 74, '#181820');
      rect(ctx, 266, 36, 28, 7, '#c82828');
      drawSarienAlert(ctx, 160, 12, time, state.flags.generatorArmed);
    },
    hotspots: [
      {
        id: 'laundry_machine',
        name: 'Sárienská pračka a převlékárna',
        aliases: ['pracka', 'pračka', 'pradelna', 'prádelna', 'uniforma', 'uniformu', 'prevlek', 'převlek', 'stroj', 'laundry'],
        rect: { x: 82, y: 34, w: 82, h: 86 },
        walkTo: { x: 122, y: 128 },
        onLook: (api) =>
          api.say(
            api.state.flags.laundryDone
              ? 'Automatická sárienská čistírna uniforem. Díky ní teď vypadáš jako vzorný sárienský pěšák!'
              : 'Obří automatická pračka plná čerstvě vypraných sárienských uniforem a helem! Kdybys do ní vlezl nebo jednu vytáhl, mohl by ses dokonale přestrojit!'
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
        rect: { x: 178, y: 86, w: 56, h: 34 },
        walkTo: { x: 204, y: 128 },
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
        rect: { x: 254, y: 40, w: 52, h: 80 },
        walkTo: { x: 278, y: 128 },
        cursor: 'exit',
        onLook: (api) => api.say('Vchod do sárienské zbrojnice a hlavní chodby Deltauru.'),
        onWalk: (api) => enterDeltaurArmory(api),
        onDo: (api) => enterDeltaurArmory(api),
      },
    ],
    hint: (s) => {
      if (!s.flags.laundryDone) return 'Použij (ikona Ruka) obří pračku a oblékni si sárienskou uniformu jako převlek!';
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
    walkBounds: { minX: 18, maxX: 300, minY: 120, maxY: 170, scaleMin: 0.84, scaleMax: 1.08 },
    defaultSpawn: { x: 42, y: 150 },
    onUpdate: (api) => {
      // If Roger walks right up to the suspicious Sarien guard without shooting him!
      if (!api.state.flags.corridorGuardDead && api.state.roger.x > 218) {
        api.playSfx('laser');
        api.die(
          'PROZRAZEN A ROZPRÁŠEN!',
          'Hlídka u dveří si všimla tvé typické rozpačité údržbářské chůze, strhla ti helmu a vypálila z blasteru!',
          'Tip: Nejdřív si vyzvedni Pulzní blaster ve zbrojnici vlevo (pomocí Sárienské ID karty) a z dálky na hlídku vystřel!'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      rect(ctx, 0, 0, VIEW_W, VIEW_H, '#16121a');
      ditherRect(ctx, 0, 14, VIEW_W, 104, '#342c3c', '#2a2230');
      rect(ctx, 0, 68, VIEW_W, 5, '#9c1e28');
      drawPerspectiveFloor(ctx, 118, VIEW_H, '#2a2430', '#181420', 6);

      // Left door back to Laundry
      rect(ctx, 10, 52, 30, 66, '#464858');
      strokeRect(ctx, 10, 52, 30, 66, '#181820');

      // Armory Weapon Counter (left-center)
      rect(ctx, 64, 40, 88, 76, '#242634');
      strokeRect(ctx, 64, 40, 88, 76, '#8a242c');
      // Bars & counter
      rect(ctx, 64, 86, 88, 30, '#444858');
      rect(ctx, 68, 44, 80, 10, '#141620');
      ctx.fillStyle = '#ff5050';
      ctx.font = 'bold 8px monospace';
      ctx.fillText('ZBROJNICE', 84, 52);
      // Quartermaster Robot behind counter!
      rect(ctx, 98, 58, 20, 26, '#606c80');
      rect(ctx, 102, 62, 12, 5, '#ff3838');
      rect(ctx, 100, 72, 16, 6, '#38d898');

      // Heavy blast door to Star Generator Core (far right)
      rect(ctx, 266, 40, 44, 78, '#4e4858');
      strokeRect(ctx, 266, 40, 44, 78, '#e8b820');
      rect(ctx, 272, 48, 32, 10, '#c82028');
      ctx.fillStyle = '#ffe860';
      ctx.font = 'bold 7px monospace';
      ctx.fillText('JADRO', 277, 56);

      // Guard or defeated scorch pile!
      if (!state.flags.corridorGuardDead) {
        drawSarienGuard(ctx, 244, 146, 1.0, true, time * 2, true);
      } else {
        ellipse(ctx, 244, 148, 16, 5, '#1e1a24');
        rect(ctx, 236, 143, 14, 5, '#9c2020');
      }

      drawSarienAlert(ctx, 180, 12, time, state.flags.generatorArmed);
    },
    hotspots: [
      {
        id: 'back_laundry',
        name: 'Zpět do prádelny',
        aliases: ['pradelna', 'prádelna', 'zpet', 'zpět', 'vlevo'],
        rect: { x: 8, y: 50, w: 34, h: 72 },
        walkTo: { x: 26, y: 132 },
        cursor: 'exit',
        onWalk: (api) => api.goToRoom('deltaur_laundry', { x: 266, y: 146 }),
        onDo: (api) => api.goToRoom('deltaur_laundry', { x: 266, y: 146 }),
      },
      {
        id: 'quartermaster',
        name: 'Zbrojířský droid (Výdej zbraní)',
        aliases: ['zbrojnice', 'zbrojir', 'zbrojíř', 'droid', 'robot', 'zbrane', 'zbraně', 'blaster', 'quartermaster'],
        rect: { x: 64, y: 40, w: 88, h: 78 },
        walkTo: { x: 108, y: 130 },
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
        rect: { x: 226, y: 106, w: 38, h: 48 },
        walkTo: { x: 164, y: 146 },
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
        rect: { x: 264, y: 38, w: 48, h: 82 },
        walkTo: { x: 282, y: 132 },
        cursor: 'exit',
        onLook: (api) => api.say('Pancéřové dveře do hlavního sálu s ukradeným Hvězdným generátorem!'),
        onWalk: (api) => enterGeneratorRoom(api),
        onDo: (api) => enterGeneratorRoom(api),
      },
    ],
    hint: (s) => {
      if (!s.flags.armoryGearTaken) {
        return s.inventory.includes('sarien_id')
          ? 'Použij Sárienskou ID kartu (nebo si promluv) se zbrojířským droidem vlevo — dostaneš Pulzní blaster a Granát!'
          : 'Vrať se do prádelny vlevo a seber z lavice Sárienskou ID kartu!';
      }
      if (!s.flags.corridorGuardDead) {
        return 'Použij Pulzní blaster (z inventáře) na podezřívavou sárienskou hlídku vpravo!';
      }
      return 'Cesta je volná! Vstup dveřmi vpravo (JÁDRO) do sálu Hvězdného generátoru.';
    },
  },

  // 17. STAR GENERATOR CORE!
  {
    id: 'deltaur_generator',
    act: 3,
    title: 'Deltaur – Sál Hvězdného generátoru',
    subtitle: 'Srdce válečné lodi • Ukradený prototyp',
    music: 'deltaur',
    walkBounds: { minX: 20, maxX: 300, minY: 122, maxY: 170, scaleMin: 0.84, scaleMax: 1.08 },
    defaultSpawn: { x: 46, y: 150 },
    renderBg: (ctx, state, time) => {
      rect(ctx, 0, 0, VIEW_W, VIEW_H, '#12101a');
      ditherRect(ctx, 0, 14, VIEW_W, 104, '#282236', '#201a2c');
      // High-tech power conduits
      for (let cx = 24; cx < VIEW_W; cx += 48) {
        rect(ctx, cx, 14, 6, 104, '#1a1624');
        rect(ctx, cx + 2, 14, 2, 104, state.flags.generatorArmed ? '#ff3838' : '#38a8e8');
      }
      drawPerspectiveFloor(ctx, 118, VIEW_H, '#262232', '#161420', 7);

      // Left door back to Armory
      rect(ctx, 10, 54, 30, 64, '#444656');
      strokeRect(ctx, 10, 54, 30, 64, '#181820');

      // Shield Emitter Relay on left-of-generator
      rect(ctx, 90, 82, 20, 34, '#485064');
      if (!state.flags.shieldDisabled) {
        circle(ctx, 100, 92, 5, '#ff48c8');
        line(ctx, 105, 92, 126, 92, '#ff48c8', 2);
      } else {
        // Smoking wrecked emitter!
        ellipse(ctx, 100, 106, 10, 4, '#1c1820');
        circle(ctx, 100, 88 - ((time * 12) % 16), 3, 'rgba(120,120,130,0.5)');
      }

      // THE STAR GENERATOR!
      drawStarGenerator(ctx, 162, 102, time, !state.flags.shieldDisabled, state.flags.generatorArmed);

      // Control keypad console in front-right of generator
      rect(ctx, 208, 92, 24, 28, '#3c4658');
      strokeRect(ctx, 208, 92, 24, 28, '#181e28');
      rect(ctx, 212, 96, 16, 10, state.flags.generatorArmed ? '#ff2828' : '#38e8ff');

      // Escape Hangar Blast Door on far right!
      rect(ctx, 270, 44, 42, 74, state.flags.generatorArmed ? '#18141c' : '#4a4654');
      strokeRect(ctx, 270, 44, 42, 74, state.flags.generatorArmed ? '#40f080' : '#ff3838');
      rect(ctx, 274, 34, 34, 8, state.flags.generatorArmed ? '#28a858' : '#a82828');
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 7px monospace';
      ctx.fillText('UNIK', 281, 41);

      drawSarienAlert(ctx, 162, 10, time, state.flags.generatorArmed);
    },
    hotspots: [
      {
        id: 'back_armory',
        name: 'Zpět do zbrojnice',
        aliases: ['zbrojnice', 'zpet', 'zpět', 'vlevo'],
        rect: { x: 8, y: 52, w: 34, h: 70 },
        walkTo: { x: 26, y: 132 },
        cursor: 'exit',
        onWalk: (api) => api.goToRoom('deltaur_armory', { x: 268, y: 146 }),
        onDo: (api) => api.goToRoom('deltaur_armory', { x: 268, y: 146 }),
      },
      {
        id: 'shield_emitter',
        name: 'Silové pole a generátor štítu',
        aliases: ['stit', 'štít', 'pole', 'silove pole', 'silové pole', 'rele', 'relé', 'bariera', 'shield'],
        rect: { x: 86, y: 52, w: 112, h: 70 },
        walkTo: { x: 116, y: 136 },
        visible: (s) => !s.flags.shieldDisabled,
        onLook: (api) =>
          api.say(
            'Hvězdný generátor je chráněn silným fialovým silovým polem, které napájí reléový sloupek vlevo! Obyčejný blaster na něj nestačí — chce to něco výbušnějšího!'
          ),
        onDo: (api) => {
          api.playSfx('laser');
          api.die(
            'USMAŽEN SILOVÝM POLEM!',
            'Sáhl jsi přímo na aktivní fialové silové pole. Tvé vlasy pod helmou se vztyčily do galaktických výšin a pak jsi zhasl.',
            'Tip: Znič napájecí relé silového pole Plazmovým granátem (z inventáře)!'
          );
        },
        onUseItem: (api, item) => {
          if (item === 'grenade') {
            api.playSfx('explosion');
            api.removeItem('grenade');
            api.state.flags.shieldDisabled = true;
            api.addScore('disable_shield', 10, 'Zničil jsi silové pole! (+10 bodů)');
            api.say(
              'Hodil jsi Plazmový granát přímo k napájecímu relé! PRÁSK! V gejzíru jisker se fialové silové pole zhroutilo. Přístup k ovládacímu panelu Hvězdného generátoru je volný!'
            );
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
        rect: { x: 198, y: 84, w: 42, h: 42 },
        walkTo: { x: 218, y: 136 },
        onLook: (api) => {
          if (!api.state.flags.shieldDisabled) {
            api.say('K ovládacímu panelu se nedostaneš, dokud nezničíš silové pole!');
          } else if (api.state.flags.generatorArmed) {
            api.say('Autodestrukce Hvězdného generátoru běží! Rychle vypadni dveřmi vpravo (ÚNIK) k únikové kapsli!');
          } else {
            api.say(
              `Ovládací klávesnice Hvězdného generátoru! Vyžaduje 4místný autodestrukční kód.${
                api.state.flags.cartridgeDecoded
                  ? ` (Ze záznamů Stařešiny víš, že kód je: ${api.state.selfDestructCode}!)`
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
        rect: { x: 266, y: 38, w: 48, h: 82 },
        walkTo: { x: 286, y: 132 },
        cursor: 'exit',
        onLook: (api) =>
          api.say(
            api.state.flags.generatorArmed
              ? 'Nouzové dveře do únikového hangáru jsou otevřené! Utíkej!'
              : 'Pancéřové dveře do únikového hangáru. Otevřou se teprve při spuštění nouzového poplachu (autodestrukce generátoru).'
          ),
        onWalk: (api) => {
          if (!api.state.flags.generatorArmed) {
            api.say('Dveře jsou zamčené. Nejdřív musíš spustit autodestrukci Hvězdného generátoru!');
            return;
          }
          api.playSfx('door');
          api.goToRoom('deltaur_escape', { x: 42, y: 150 });
        },
        onDo: (api) => {
          if (!api.state.flags.generatorArmed) {
            api.say('Dveře jsou zamčené. Nejdřív musíš spustit autodestrukci Hvězdného generátoru!');
            return;
          }
          api.playSfx('door');
          api.goToRoom('deltaur_escape', { x: 42, y: 150 });
        },
      },
    ],
    hint: (s) => {
      if (!s.flags.shieldDisabled) {
        return 'Použij Plazmový granát (z inventáře) na fialové silové pole Hvězdného generátoru!';
      }
      if (!s.flags.generatorArmed) {
        return `Použij ovládací panel vpravo od generátoru a zadej autodestrukční kód: ${s.selfDestructCode}!`;
      }
      return 'Utíkej dveřmi vpravo (ÚNIK) do únikového hangáru, než Deltaur vybuchne!';
    },
  },

  // 18. DELTAUR ESCAPE POD HANGAR (FINALE!)
  {
    id: 'deltaur_escape',
    act: 3,
    title: 'Deltaur – Únikový hangár',
    subtitle: 'AUTODESTRUKCE BĚŽÍ! Dostaň se do kapsle!',
    music: 'escape',
    walkBounds: { minX: 20, maxX: 294, minY: 120, maxY: 170, scaleMin: 0.84, scaleMax: 1.08 },
    defaultSpawn: { x: 42, y: 150 },
    onUpdate: (api) => {
      if (!api.state.flags.finalGuardDead && api.state.roger.x > 160) {
        api.playSfx('laser');
        api.die(
          'ZASTAVEN VELITELEM SÁRIENŮ!',
          'Sárienský velitel tě na poslední chvíli odhalil a prostřílel ti únikový plán skrz naskrz!',
          'Tip: Použij svůj Pulzní blaster na sárienského velitele dřív, než k němu dojdeš!'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      // Dramatic red emergency lighting & space view!
      drawStarfield(ctx, 176, 18, 134, 96, time, 888, 60);
      ditherRect(ctx, 0, 0, 176, 118, '#38222a', '#2c1820');
      rect(ctx, 174, 0, 146, 18, '#281820');
      rect(ctx, 308, 0, 12, 118, '#281820');
      strokeRect(ctx, 175, 17, 134, 98, '#ff4040');

      drawPerspectiveFloor(ctx, 118, VIEW_H, '#322028', '#20141a', 6);
      drawSarienAlert(ctx, 90, 14, time, true);
      drawSarienAlert(ctx, 240, 10, time, true);

      // Sarien Escape Pod waiting!
      drawEscapePod(ctx, 246, 114, false, time);

      // Final Sarien Commander guarding the pod!
      if (!state.flags.finalGuardDead) {
        drawSarienGuard(ctx, 182, 146, 1.08, true, time * 3, true);
      } else {
        ellipse(ctx, 182, 148, 18, 5, '#1e1620');
        rect(ctx, 174, 142, 16, 6, '#b82020');
      }
    },
    hotspots: [
      {
        id: 'final_guard',
        name: 'Velitel sárienské stráže',
        aliases: ['velitel', 'straz', 'stráž', 'sarien', 'vojak', 'voják', 'guard', 'commander'],
        rect: { x: 162, y: 102, w: 42, h: 52 },
        walkTo: { x: 112, y: 146 },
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
        rect: { x: 204, y: 84, w: 86, h: 58 },
        walkTo: { x: 230, y: 138 },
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
    walkBounds: { minX: 160, maxX: 160, minY: 142, maxY: 142 },
    defaultSpawn: { x: 160, y: 142 },
    hideRoger: true,
    renderBg: (ctx, state, time) => {
      // Starry festive Xenon sky with fireworks!
      drawStarfield(ctx, 0, 0, VIEW_W, 92, time, 999, 65);
      // Fireworks bursts!
      for (let f = 0; f < 3; f++) {
        const phase = (time * 1.4 + f * 1.1) % 2.2;
        const fx = 64 + f * 96;
        const fy = 28 + (f % 2) * 18;
        if (phase < 1.3) {
          const r = phase * 18;
          const colors = ['#ffe848', '#48e8ff', '#ff58c8'];
          for (let a = 0; a < 8; a++) {
            const ang = (a / 8) * Math.PI * 2;
            circle(ctx, fx + Math.cos(ang) * r, fy + Math.sin(ang) * r, 1.5, colors[f]);
          }
        }
      }

      // Grand Xenon Marble Stage
      rect(ctx, 0, 92, VIEW_W, 92, '#2a3858');
      ditherRect(ctx, 20, 102, 280, 44, '#4c6088', '#3e5074');
      // Red royal carpet
      rect(ctx, 128, 102, 64, 82, '#b82838');
      rect(ctx, 132, 102, 56, 82, '#d83848');
      rect(ctx, 136, 102, 4, 82, '#f8d038');
      rect(ctx, 180, 102, 4, 82, '#f8d038');

      // Cheering crowd silhouettes at bottom!
      for (let cx = 14; cx < VIEW_W; cx += 18) {
        if (cx > 116 && cx < 204) continue;
        const jump = Math.abs(Math.sin(time * 6 + cx)) * 4;
        circle(ctx, cx, 162 - jump, 5, '#182034');
        rect(ctx, cx - 5, 167 - jump, 10, 18, '#182034');
      }

      // Roger Wilco standing proudly in the spotlight!
      drawRoger(ctx, 160, 144, 1.25, 'down', 0, 'janitor');

      // Shining GOLDEN MOP trophy beside Roger!
      const shine = Math.sin(time * 8) > 0 ? '#fff8a0' : '#f8c828';
      rect(ctx, 182, 104, 3, 34, '#f8c828');
      rect(ctx, 176, 136, 15, 7, shine);
      circle(ctx, 184, 106, 4 + Math.sin(time * 10) * 1.5, 'rgba(255,248,140,0.45)');

      // Banner text
      rect(ctx, 56, 68, 208, 20, '#182440');
      strokeRect(ctx, 56, 68, 208, 20, '#f8d038');
      ctx.fillStyle = '#ffe868';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('SLAVA ROGERU WILCOVI!', 86, 81);
    },
    hotspots: [
      {
        id: 'celebrate_click',
        name: 'Zobrazit závěrečné skóre',
        aliases: ['skore', 'skóre', 'konec', 'mop', 'ceremonial'],
        rect: { x: 0, y: 0, w: VIEW_W, h: VIEW_H },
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
    api.say('Poklop přechodové komory je zavřený! Zkus nejdřív použít ovládací panel vlevo od něj.');
    return;
  }
  api.playSfx('door');
  api.goToRoom('deltaur_laundry', { x: 52, y: 150 });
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
  api.goToRoom('deltaur_armory', { x: 42, y: 150 });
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
  api.goToRoom('deltaur_generator', { x: 46, y: 150 });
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
      api.state.deltaurTimer = 180; // 3 minutes to escape!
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
