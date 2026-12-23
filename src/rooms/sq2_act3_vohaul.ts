import { RoomDef } from '../types';
import {
  VIEW_H,
  VIEW_W,
  circle,
  ditherRect,
  drawAlertLight,
  drawInsuranceSalesman,
  drawVohaul,
  drawVohaulDroid,
  line,
  orect,
  poly,
  rect,
  strokeRect,
} from '../engine/pixel';
import { drawSceneImage } from '../engine/scenes';

export const SQ2_ACT3_ROOMS: RoomDef[] = [
  // 20. VOHAUL'S ASTEROID - SECRET HANGAR
  {
    id: 'sq2_asteroid_hangar',
    game: 'sq2',
    act: 3,
    title: 'Vohaulův asteroid – Tajný hangár',
    subtitle: 'Pevnost Sludga Vohaula • Nouzová skříňka',
    music: 'vohaul',
    walkBounds: { minX: 24, maxX: 294, minY: 132, maxY: 174, scaleMin: 0.86, scaleMax: 1.08 },
    defaultSpawn: { x: 162, y: 158 },
    onEnter: (api, from) => {
      if (from === 'sq2_space_approach' || from === 'sq2_labion_pad') {
        api.say(
          'Hladké přistání! Jsi přímo uvnitř tajného asteroidu Sludga Vohaula. Někde tady chystá armádu klonovaných pojišťovacích agentů pro útok na Xenon.\n\nPorozhlédni se v hangáru po nouzovém vybavení a pronikni na hlavní chodbu!',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq2_asteroid_hangar')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#241c2c', '#16101e');
      }
      if (!state.flags.sq2MaskTaken) {
        circle(ctx, 181, 92, 7, '#88E0FF');
        rect(ctx, 178, 96, 6, 5, '#F0C030');
      }
      drawAlertLight(ctx, 275, 44, time, state.flags.sq2VohaulDead);
    },
    hotspots: [
      {
        id: 'safety_locker',
        name: 'Nouzová skříňka s dýchací technikou',
        aliases: ['skrinka', 'skříňka', 'maska', 'kyslik', 'kyslík', 'locker', 'oxygen'],
        rect: { x: 158, y: 58, w: 46, h: 66 },
        walkTo: { x: 180, y: 136 },
        doLabel: (s) => (s.flags.sq2MaskTaken ? 'Prohlédnout skříňku' : 'Vzít Kyslíkovou masku'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2MaskTaken
              ? 'Nouzová protipožární skříňka. Kyslíkovou masku už máš u sebe.'
              : 'Nouzová bezpečnostní skříňka s nápisem „PŘI POŽÁRU A ÚNIKU PLYNŮ“. Uvnitř leží kvalitní Kyslíková maska!'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2MaskTaken) {
            api.say('Skříňka už je prázdná.');
            return;
          }
          api.state.flags.sq2MaskTaken = true;
          api.giveItem('sq2_oxygen_mask');
          api.addScore('sq2_take_mask', 5, 'Získal jsi Kyslíkovou masku (+5 bodů)');
          api.say('Sebral jsi Kyslíkovou masku! Až tu všechno začne hořet a kouřit, bude k nezaplacení.');
        },
      },
      {
        id: 'parked_shuttle',
        name: 'Tvůj ukradený raketoplán',
        aliases: ['raketoplan', 'raketoplán', 'lod', 'loď', 'shuttle'],
        rect: { x: 14, y: 80, w: 116, h: 58 },
        onLook: (api) => api.say('Raketoplán z Labionu. Má prázdnou nádrž, takže na útěk budeš muset použít Vohaulovy únikové kapsle.'),
      },
      {
        id: 'to_corridor',
        name: 'Vrata na Hlavní chodbu asteroidu',
        aliases: ['vrata', 'dvere', 'dveře', 'chodba', 'vychod', 'východ', 'corridor'],
        rect: { x: 248, y: 50, w: 56, h: 76 },
        walkTo: { x: 274, y: 136 },
        cursor: 'exit',
        walkLabel: 'Projít na Hlavní chodbu',
        onLook: (api) => api.say('Těžká ocelová vrata vedoucí do nitra Vohaulova asteroidu.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_corridor', { x: 40, y: 152 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_corridor', { x: 40, y: 152 });
        },
      },
    ],
    hint: (s) =>
      !s.flags.sq2MaskTaken
        ? 'Otevři nouzovou skříňku uprostřed stěny a vezmi si Kyslíkovou masku!'
        : 'Projdi pravými vraty na Hlavní chodbu Vohaulova asteroidu!',
  },

  // 21. ASTEROID - MAIN CORRIDOR HUB
  {
    id: 'sq2_asteroid_corridor',
    game: 'sq2',
    act: 3,
    title: 'Asteroid – Hlavní chodba',
    subtitle: 'Hangár • Toalety • Továrna klonů • Kapsle • Bezpečnostní kontrola',
    music: 'vohaul',
    walkBounds: { minX: 18, maxX: 300, minY: 132, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 40, y: 152 },
    onEnter: (api) => {
      api.state.hazard.vohaulBotActive = false;
      api.state.hazard.vohaulBotX = 334;
    },
    onUpdate: (api, dt, elapsed) => {
      if (elapsed > 24 && !api.state.hazard.vohaulBotActive && !api.state.flags.sq2VohaulDead) {
        api.state.hazard.vohaulBotActive = true;
        api.state.hazard.vohaulBotX = 330;
        api.showToast('⚠️ Pozor! Na chodbě hlídkuje Vohaulův bezpečnostní droid! Schovej se do některých dveří!');
      }
      if (api.state.hazard.vohaulBotActive) {
        api.state.hazard.vohaulBotX -= dt * 24;
        if (Math.abs(api.state.hazard.vohaulBotX - api.state.roger.x) < 34) {
          api.playSfx('laser');
          api.die(
            'ZNEŠKODNĚN HLÍDKOVÝM DROIDEM!',
            'Vohaulův bezpečnostní droid tě načapal uprostřed chodby a okamžitě tě proměnil v kouřící hromádku atomů!',
            'Tip: Když se na chodbě objeví hlídkový droid, rychle vklouzni do některých dveří.'
          );
        }
        if (api.state.hazard.vohaulBotX < -24) {
          api.state.hazard.vohaulBotActive = false;
        }
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq2_asteroid_corridor')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#241c2c', '#16101e');
      }
      if (state.flags.sq2VohaulDead) {
        rect(ctx, 212, 56, 24, 3, '#55FF55');
        drawAlertLight(ctx, 224, 42, time, true);
      }
      poly(ctx, [[304, 144], [315, 150], [304, 156]], '#FFFF55');
    },
    renderFg: (ctx, state, time) => {
      if (state.hazard.vohaulBotActive) {
        drawVohaulDroid(ctx, state.hazard.vohaulBotX, 154, time, false);
      }
    },
    hotspots: [
      {
        id: 'to_hangar',
        name: 'Tajný hangár',
        aliases: ['hangar', 'hangár', 'vlevo', 'zpet', 'zpět'],
        rect: { x: 12, y: 54, w: 40, h: 74 },
        walkTo: { x: 32, y: 138 },
        cursor: 'exit',
        walkLabel: 'Zpět do Hangáru',
        onLook: (api) => api.say('Vrata zpět do Tajného hangáru.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_hangar', { x: 268, y: 146 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_hangar', { x: 268, y: 146 });
        },
      },
      {
        id: 'to_restroom',
        name: 'Toalety asteroidu (WC & Údržba)',
        aliases: ['toalety', 'toaleta', 'wc', 'zachod', 'záchod', 'restroom', 'bathroom'],
        rect: { x: 64, y: 52, w: 46, h: 74 },
        walkTo: { x: 88, y: 138 },
        cursor: 'exit',
        walkLabel: 'Vejít na Toalety asteroidu',
        onLook: (api) => api.say('Modré dveře s piktogramem mimozemšťana. Každý údržbář ví, že na toaletách se skrývají ty nejlepší nástroje i tajné vzkazy!'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_restroom', { x: 46, y: 152 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_restroom', { x: 46, y: 152 });
        },
      },
      {
        id: 'to_clones',
        name: 'Továrna pojišťovacích agentů',
        aliases: ['tovarna', 'továrna', 'klony', 'agenti', 'clones', 'lab'],
        rect: { x: 124, y: 48, w: 60, h: 78 },
        walkTo: { x: 154, y: 138 },
        cursor: 'exit',
        walkLabel: 'Vejít do Továrny klonů',
        onLook: (api) => api.say('Zeleně ozářené dveře s nápisem „KLONOVÁNÍ POJIŠŤOVACÍCH AGENTŮ – PŘÍSNĚ TAJNÉ“.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_clones', { x: 160, y: 164 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_clones', { x: 160, y: 164 });
        },
      },
      {
        id: 'to_escape',
        name: 'Sektor únikových kapslí',
        aliases: ['unik', 'únik', 'kapsle', 'modul', 'escape', 'pods'],
        rect: { x: 198, y: 54, w: 52, h: 72 },
        walkTo: { x: 224, y: 138 },
        cursor: 'exit',
        walkLabel: (s) => (s.flags.sq2VohaulDead ? 'Utéct k únikovým kapslím!' : 'Zkontrolovat dveře kapslí'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2VohaulDead
              ? 'Nouzová přepážka se při autodestrukci otevřela! Rychle do únikové kapsle!'
              : 'Těžké pancéřové dveře k únikovým kapslím. Jsou zapečetěné, dokud je Sludge Vohaul u moci!'
          ),
        onWalk: (api) => enterAsteroidEscape(api),
        onDo: (api) => enterAsteroidEscape(api),
      },
      {
        id: 'to_security',
        name: 'Bezpečnostní kontrola a Laserová mříž (východ)',
        aliases: ['kontrola', 'lasery', 'laser', 'bezpecnost', 'vpravo', 'security', 'east'],
        rect: { x: 264, y: 50, w: 54, h: 86 },
        walkTo: { x: 288, y: 146 },
        cursor: 'exit',
        walkLabel: 'Jít k Bezpečnostní kontrole',
        onLook: (api) => api.say('Průchod k Bezpečnostní ústředně a laserové bariéře, která chrání cestu k Sludgovi Vohaulovi.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_security', { x: 38, y: 152 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_security', { x: 38, y: 152 });
        },
      },
    ],
    hint: (s) =>
      s.flags.sq2VohaulDead
        ? 'Asteroid vybuchne! Vstup do Sektoru únikových kapslí (červené dveře vpravo od Továrny klonů — s Kyslíkovou maskou!).'
        : !s.flags.sq2PlungerTaken || !s.flags.sq2LaserPinKnown
          ? 'Zajdi na Toalety asteroidu (modré dveře vlevo) — najdeš tam legendární Plunžr, tajný PIN na zdi i větrací šachtu!'
          : !s.flags.sq2ManualTaken || !s.flags.sq2ClonesSabotaged
            ? 'Navštiv Továrnu pojišťovacích agentů (zelené dveře uprostřed) — sabotuj klony a seber Tajný manuál!'
            : !s.flags.sq2LasersDisabled
              ? 'Laserovou mříž na východě musíš obejít Větrací šachtou z Toalet asteroidu!'
              : 'Laserová mříž je vypnutá! Projdi vpravo přes Bezpečnostní kontrolu a Skleněnou šachtu k Vohaulovi!',
  },

  // 22. NEW! VOHAUL'S ASTEROID RESTROOM (PLUNGER + GRAFFITI PIN 7391 + VENT GRATE!)
  {
    id: 'sq2_asteroid_restroom',
    game: 'sq2',
    act: 3,
    title: 'Asteroid – Vohaulovy toalety',
    subtitle: 'Kabinky • Legendární Zvon na záchod • Větrací mřížka',
    music: 'vohaul',
    walkBounds: { minX: 28, maxX: 288, minY: 132, maxY: 174, scaleMin: 0.86, scaleMax: 1.08 },
    defaultSpawn: { x: 46, y: 152 },
    renderBg: (ctx, state) => {
      if (!drawSceneImage(ctx, 'sq2_asteroid_restroom')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#263448', '#182434');
      }
      // Classic Red Toilet Plunger leaning by the sink!
      if (!state.flags.sq2PlungerTaken) {
        line(ctx, 236, 92, 236, 122, '#000000', 4);
        line(ctx, 236, 92, 236, 122, '#D89850', 2);
        orect(ctx, 231, 120, 10, 7, '#E83838');
      }
    },
    hotspots: [
      {
        id: 'to_corridor',
        name: 'Zpět na Hlavní chodbu',
        aliases: ['zpet', 'zpět', 'chodba', 'dvere', 'dveře', 'vlevo'],
        rect: { x: 10, y: 52, w: 42, h: 74 },
        walkTo: { x: 34, y: 142 },
        cursor: 'exit',
        walkLabel: 'Zpět na Hlavní chodbu',
        onLook: (api) => api.say('Východ zpět na hlavní chodbu asteroidu.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_corridor', { x: 88, y: 148 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_corridor', { x: 88, y: 148 });
        },
      },
      {
        id: 'stall_graffiti',
        name: 'Kabinka č. 2 s nápisem na dveřích',
        aliases: ['kabinka', 'napis', 'nápis', 'graffiti', 'kod', 'kód', 'pin', 'stall', 'bob'],
        rect: { x: 120, y: 46, w: 50, h: 80 },
        walkTo: { x: 144, y: 138 },
        doLabel: 'Přečíst nápis na dveřích kabinky',
        onLook: (api) => readRestroomGraffiti(api),
        onDo: (api) => readRestroomGraffiti(api),
        onSmell: (api) => api.say('Směs dezinfekce a zlé kosmické stravy. Jako doma na Arcadě!'),
      },
      {
        id: 'toilet_plunger',
        name: 'Zvon na záchod (Plunžr)',
        aliases: ['zvon', 'plunzr', 'plunžr', 'zachod', 'záchod', 'umyvadlo', 'plunger'],
        rect: { x: 222, y: 86, w: 28, h: 44 },
        walkTo: { x: 230, y: 138 },
        visible: (s) => !s.flags.sq2PlungerTaken,
        doLabel: 'Sebrat Zvon na záchod (Plunžr)',
        onLook: (api) =>
          api.say('U umyvadla stojí nádherný, průmyslově přilnavý červený Zvon na záchod! Každý fanoušek Space Questu II ví, že tohle je zlatý grál!'),
        onDo: (api) => {
          api.state.flags.sq2PlungerTaken = true;
          api.giveItem('sq2_plunger');
          api.addScore('sq2_take_plunger', 10, 'Sebral jsi legendární Zvon na záchod! (+10 bodů)');
          api.say('S úctou hodnou mistra údržbáře jsi sebral Zvon na záchod (Plunžr)! Jeho gumová přísavka udrží cokoliv na skle!');
        },
      },
      {
        id: 'vent_grate',
        name: 'Velká větrací mřížka ve zdi',
        aliases: ['mrizka', 'mřížka', 'vetrani', 'větrání', 'sachta', 'šachta', 'vent', 'grate', 'vpravo'],
        rect: { x: 250, y: 54, w: 52, h: 64 },
        walkTo: { x: 266, y: 138 },
        cursor: 'exit',
        walkLabel: 'Vlézt do Větrací šachty',
        doLabel: 'Otevřít a vlézt do Větrací šachty',
        onLook: (api) => api.say('Velká, špatně upevněná větrací mřížka vedoucí na východ — přímo za laserovou mříž v Bezpečnostní ústředně!'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_vents', { x: 46, y: 152 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_vents', { x: 46, y: 152 });
        },
      },
    ],
    hint: (s) =>
      !s.flags.sq2PlungerTaken
        ? 'Seber legendární Zvon na záchod (Plunžr) vedle umyvadla!'
        : !s.flags.sq2LaserPinKnown
          ? 'Přečti si vzkaz načmáraný na dveřích kabinky č. 2 — obsahuje tajný PIN k laserové mříži!'
          : 'Vlez velkou větrací mřížkou vpravo do Větrací šachty a obejdi laserovou bariéru!',
  },

  // 23. NEW! ASTEROID VENTILATION SHAFT (BURSTING STEAM PIPE + RESIN!)
  {
    id: 'sq2_asteroid_vents',
    game: 'sq2',
    act: 3,
    title: 'Asteroid – Větrací šachta',
    subtitle: 'Tajná cesta za laserovou mříž • Prasklé parní potrubí',
    music: 'vohaul',
    walkBounds: { minX: 24, maxX: 294, minY: 136, maxY: 168, scaleMin: 0.78, scaleMax: 0.92 },
    defaultSpawn: { x: 46, y: 152 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq2_asteroid_vents')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#1c2430', '#0c1018');
      }
      // Scalding high-pressure steam jet blocking center until sealed with Resin!
      if (!state.flags.sq2SteamSealed) {
        for (let i = 0; i < 6; i++) {
          const sy = 96 + ((time * 42 + i * 11) % 58);
          const sx = 160 + Math.sin(time * 9 + i) * 7;
          circle(ctx, sx, sy, 6 + (i % 3), 'rgba(235, 248, 255, 0.55)');
        }
        rect(ctx, 152, 82, 16, 4, '#FF5555');
      } else {
        // Golden resin patch sealing the pipe!
        orect(ctx, 148, 80, 24, 14, '#d89820');
        rect(ctx, 152, 83, 12, 4, '#fff4a0');
      }
      poly(ctx, [[16, 146], [5, 152], [16, 158]], '#FFFF55');
      poly(ctx, [[304, 146], [315, 152], [304, 158]], '#55FF55');
    },
    hotspots: [
      {
        id: 'steam_pipe',
        name: 'Prasklé vysokotlaké parní potrubí',
        aliases: ['potrubi', 'potrubí', 'trubka', 'para', 'pára', 'unik', 'únik', 'pipe', 'steam'],
        rect: { x: 136, y: 34, w: 48, h: 118 },
        walkTo: { x: 120, y: 152 },
        doLabel: (s) => (s.flags.sq2SteamSealed ? 'Zkontrolovat zalepenou trubku' : 'Zkusit prolézt skrz páru'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2SteamSealed
              ? 'Prasklé potrubí je dokonale utěsněné žáruvzdornou Lepivou pryskyřicí z Labionu! Cesta vpravo je bezpečná.'
              : 'Z praskliny ve vysokotlakém potrubí syčí proud 300°C horké páry přímo přes celou šachtu! Potřebuješ nějakou žáruvzdornou lepivou hmotu, která trhlinu ucpe!'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2SteamSealed) {
            api.say('Pryskyřice drží jako beton! Pokračuj k pravé mřížce.');
            return;
          }
          if (api.hasItem('sq2_resin')) {
            sealSteamPipe(api);
          } else {
            api.playSfx('acid');
            api.die(
              'UVAŘEN V PÁŘE JAKO KNEDLÍK!',
              'Zkusil ses proplazit přímo skrz tryskající 300°C páru! Za tři sekundy z tebe byl prvotřídní dušený údržbář.',
              'Tip: Zalep prasklé parní potrubí Lepivou džunglovou pryskyřicí z Labionu!'
            );
          }
        },
        onUseItem: (api, item) => {
          if (!api.state.flags.sq2SteamSealed && item === 'sq2_resin') {
            sealSteamPipe(api);
            return true;
          }
          return false;
        },
      },
      {
        id: 'to_restroom',
        name: 'Zpět na Toalety asteroidu (západ)',
        aliases: ['zpet', 'zpět', 'toalety', 'wc', 'vlevo', 'west'],
        rect: { x: 4, y: 64, w: 42, h: 86 },
        walkTo: { x: 30, y: 152 },
        cursor: 'exit',
        walkLabel: 'Zpět na Toalety',
        onLook: (api) => api.say('Větrací mřížka zpět na Toalety asteroidu.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_restroom', { x: 260, y: 146 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_restroom', { x: 260, y: 146 });
        },
      },
      {
        id: 'to_security_east',
        name: 'Výstupní mřížka do Bezpečnostní ústředny (východ)',
        aliases: ['vychod', 'východ', 'mrizka', 'mřížka', 'ustredna', 'ústředna', 'vpravo', 'east', 'security'],
        rect: { x: 272, y: 60, w: 46, h: 92 },
        walkTo: { x: 282, y: 152 },
        cursor: 'exit',
        walkLabel: 'Vylézt za laserovou mříží',
        onLook: (api) => api.say('Výstupní mřížka ústící přímo za laserovou bariérou v Bezpečnostní ústředně!'),
        onWalk: (api) => {
          if (!api.state.flags.sq2SteamSealed) {
            api.playSfx('acid');
            api.die(
              'OPAŘEN HORKOU PÁROU!',
              'Bez zalepení prasklého potrubí tě proud páry okamžitě uvařil!',
              'Tip: Použij Lepivou pryskyřici na prasklé parní potrubí uprostřed šachty!'
            );
            return;
          }
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_security', { x: 182, y: 146 });
        },
        onDo: (api) => {
          if (!api.state.flags.sq2SteamSealed) {
            api.say('Přes tu tryskající páru se nedostaneš! Zalep potrubí Lepivou pryskyřicí.');
            return;
          }
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_security', { x: 182, y: 146 });
        },
      },
    ],
    hint: (s) =>
      !s.flags.sq2SteamSealed
        ? 'Použij Lepivou džunglovou pryskyřici na prasklé parní potrubí uprostřed šachty (+10 bodů)!'
        : 'Pára je zastavená! Prolez pravou mřížkou přímo do zadní části Bezpečnostní ústředny!',
  },

  // 24. ASTEROID - INSURANCE SALESMEN CLONING BAY
  {
    id: 'sq2_asteroid_clones',
    game: 'sq2',
    act: 3,
    title: 'Asteroid – Továrna pojišťovacích agentů',
    subtitle: 'Vohaulova nejstrašnější zbraň proti Xenonu',
    music: 'vohaul',
    walkBounds: { minX: 28, maxX: 292, minY: 132, maxY: 174, scaleMin: 0.86, scaleMax: 1.08 },
    defaultSpawn: { x: 160, y: 164 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq2_asteroid_clones')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#241c2c', '#16101e');
      }
      for (let i = 0; i < 4; i++) {
        const tx = 28 + i * 70;
        if (state.flags.sq2ClonesSabotaged) {
          rect(ctx, tx + 3, 29, 38, 78, 'rgba(140, 20, 35, 0.55)');
        }
        drawInsuranceSalesman(ctx, tx + 22, 102, state.flags.sq2ClonesSabotaged ? 0 : time);
        if (!state.flags.sq2ClonesSabotaged) {
          const by = 104 - ((time * 22 + i * 18) % 72);
          circle(ctx, tx + 32, by, 2, '#A8FF98');
        }
      }
      if (state.flags.sq2ClonesSabotaged) {
        rect(ctx, 118, 108, 34, 12, 'rgba(255, 45, 45, 0.55)');
      }
      if (!state.flags.sq2ManualTaken) {
        orect(ctx, 166, 110, 18, 12, '#D83848');
        rect(ctx, 169, 113, 12, 3, '#FFFF55');
      }
      poly(ctx, [[154, 174], [160, 182], [166, 174]], '#55FFFF');
    },
    hotspots: [
      {
        id: 'cloning_vats',
        name: 'Klonovací nádrže pojišťovacích agentů',
        aliases: ['klony', 'agenti', 'nadrze', 'nádrže', 'obchodnici', 'salesmen', 'clones', 'tubes'],
        rect: { x: 24, y: 18, w: 266, h: 86 },
        talkLabel: 'Promluvit na klony',
        onLook: (api) =>
          api.say(
            api.state.flags.sq2ClonesSabotaged
              ? 'Klonovací nádrže jsou vypnuté a blikají červeně! Žádný dotěrný pojišťovací agent už na Xenon nedorazí!'
              : 'Hrůzostrašný pohled! Stovky geneticky klonovaných pojišťovacích agentů v kostkovaných sacích připravených zavalit Xenon nabídkami životního pojištění!'
          ),
        onTalk: (api) =>
          api.say(
            api.state.flags.sq2ClonesSabotaged
              ? 'Ze zhasnutých nádrží se ozývá jen smutné chrápání.'
              : 'Tlumeně přes sklo: „DOBRÝ DEN! MÁTE CHVILKU NA POVÍDÁNÍ O VÝHODNÉM ÚRAZOVÉM POJIŠTĚNÍ?!“ Brrr!',
            'Klonovaný agent #409',
            'salesman'
          ),
      },
      {
        id: 'cloning_console',
        name: 'Ovládací terminál klonovací linky',
        aliases: ['terminal', 'terminál', 'konzole', 'ovladani', 'vypinac', 'console'],
        rect: { x: 112, y: 102, w: 48, h: 30 },
        walkTo: { x: 136, y: 142 },
        doLabel: (s) => (s.flags.sq2ClonesSabotaged ? 'Zkontrolovat terminál' : 'Sabotovat klonovací linku'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2ClonesSabotaged
              ? 'Obrazovka hlásí: „KLONOVÁNÍ POJIŠŤOVÁKŮ TRVALE ZRUŠENO. XENON JE ZACHRÁNĚN!“'
              : 'Hlavní řídicí panel klonovací linky s velkým červeným tlačítkem „NOUZOVÉ VYPNUTÍ KLONOVÁNÍ“.'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2ClonesSabotaged) {
            api.say('Linka už je trvale mimo provoz. Skvělá práce!');
            return;
          }
          api.state.flags.sq2ClonesSabotaged = true;
          api.playSfx('explosion');
          api.addScore('sq2_sabotage_clones', 10, 'Sabotoval jsi továrnu klonů! (+10 bodů)');
          api.say(
            'Přepnul jsi hlavní jistič a přetížil klonovací reaktor! Nádrže zhasly a hrozba invaze milionu kostkovaných pojišťováků na Xenon je zažehnána!'
          );
        },
      },
      {
        id: 'shrink_manual',
        name: 'Červený manuál Zmenšovacího paprsku',
        aliases: ['manual', 'manuál', 'kniha', 'navod', 'návod', 'kod', 'kód', 'enlarge'],
        rect: { x: 162, y: 104, w: 34, h: 26 },
        walkTo: { x: 178, y: 142 },
        visible: (s) => !s.flags.sq2ManualTaken,
        doLabel: 'Sebrat Tajný manuál',
        onLook: (api) => api.say('Červená technická příručka s nápisem „VOHAULŮV ZMENŠOVACÍ PAPRSEK – NÁVOD K OBSLUZE“.'),
        onDo: (api) => {
          api.state.flags.sq2ManualTaken = true;
          api.giveItem('sq2_manual');
          api.addScore('sq2_take_manual', 5, 'Získal jsi Tajný manuál (+5 bodů)');
          api.say(
            'Prolistoval jsi červený manuál a hned tě zaujala jedna důležitá věta:\n\n„POZOR: Pokud dojde k nechtěnému zmenšení personálu, zadejte na řídicím terminálu reverzní heslo: ENLARGE.“\n\n(Heslo se ti zapsalo do Deníku vpravo!)'
          );
        },
      },
      {
        id: 'to_corridor',
        name: 'Zpět na Hlavní chodbu (jih)',
        aliases: ['zpet', 'zpět', 'chodba', 'vychod', 'východ', 'south'],
        rect: { x: 112, y: 168, w: 96, h: 16 },
        walkTo: { x: 160, y: 170 },
        cursor: 'exit',
        walkLabel: 'Zpět na Hlavní chodbu',
        onLook: (api) => api.say('Východ zpět na hlavní chodbu asteroidu.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_corridor', { x: 154, y: 148 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_corridor', { x: 154, y: 148 });
        },
      },
    ],
    hint: (s) =>
      !s.flags.sq2ClonesSabotaged
        ? 'Sabotuj ovládací terminál klonovací linky uprostřed!'
        : !s.flags.sq2ManualTaken
          ? 'Nezapomeň sebrat červený Tajný manuál Zmenšovače na pravé straně pultu!'
          : 'Vrať se na jih na Hlavní chodbu!',
  },

  // 25. NEW! ASTEROID SECURITY CONTROL & LASER GRID (FUSE + KEYPAD 7391!)
  {
    id: 'sq2_asteroid_security',
    game: 'sq2',
    act: 3,
    title: 'Asteroid – Bezpečnostní ústředna',
    subtitle: 'Smrtící laserová mříž • Řídicí konzole s klávesnicí',
    music: 'vohaul',
    walkBounds: { minX: 20, maxX: 298, minY: 134, maxY: 170, scaleMin: 0.86, scaleMax: 1.06 },
    defaultSpawn: { x: 38, y: 152 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq2_asteroid_security')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#241c2c', '#16101e');
      }
      // Deadly red laser beams splitting room at x=126..132 unless disabled!
      if (!state.flags.sq2LasersDisabled) {
        const pulse = 0.65 + Math.sin(time * 14) * 0.25;
        for (let lx = 126; lx <= 132; lx += 3) {
          rect(ctx, lx, 38, 1, 122, `rgba(255, 50, 50, ${pulse})`);
        }
      }
      // Fuse slot indicator on console
      rect(ctx, 226, 86, 12, 10, state.flags.sq2FuseInstalled ? '#55FFFF' : '#181020');
      if (state.flags.sq2LasersDisabled) {
        rect(ctx, 184, 82, 32, 16, 'rgba(85, 255, 85, 0.35)');
      }
      poly(ctx, [[16, 144], [5, 150], [16, 156]], '#FFFF55');
      poly(ctx, [[304, 144], [315, 150], [304, 156]], '#55FFFF');
    },
    hotspots: [
      {
        id: 'laser_grid',
        name: 'Smrtící laserová mříž',
        aliases: ['laser', 'lasery', 'mriz', 'mříž', 'bariera', 'bariéra', 'grid'],
        rect: { x: 118, y: 36, w: 24, h: 128 },
        visible: (s) => !s.flags.sq2LasersDisabled,
        doLabel: 'Zkusit projít skrz lasery',
        onLook: (api) =>
          api.say('Hustá mříž vysoce energetických červených laserů dělí místnost napůl! Na konzoli za mříží se z levé strany nedostaneš — musíš lasery obejít Větrací šachtou z Toalet!'),
        onDo: (api) => {
          api.playSfx('laser');
          api.die(
            'NAKRAJOVÁN NA ÚHLEDNÉ PLÁTKY!',
            'Vstoupil jsi přímo do aktivní laserové mříže! Vohaulovi uklízeči tě teď budou muset zamést po plátcích.',
            'Tip: Obejdi laserovou mříž Větrací šachtou z Toalet asteroidu a vypni ji na konzoli z druhé strany!'
          );
        },
      },
      {
        id: 'security_console',
        name: 'Bezpečnostní konzole laserů',
        aliases: ['konzole', 'terminal', 'terminál', 'klavesnice', 'klávesnice', 'pojistka', 'console', 'keypad'],
        rect: { x: 174, y: 74, w: 76, h: 52 },
        walkTo: { x: 212, y: 146 },
        doLabel: (s) =>
          s.flags.sq2LasersDisabled
            ? 'Zkontrolovat vypnutou konzoli'
            : !s.flags.sq2FuseInstalled
              ? 'Zkontrolovat spálenou pojistku'
              : 'Zadat PIN kód k vypnutí laserů',
        onLook: (api) =>
          api.say(
            api.state.flags.sq2LasersDisabled
              ? 'Obrazovka hlásí: „LASEROVÁ BARIÉRA TRVALE DEAKTIVOVÁNA.“ Cesta z chodby do Skleněné šachty je zcela volná!'
              : !api.state.flags.sq2FuseInstalled
                ? 'Bezpečnostní ovládací pult laserové mříže! Má ale spálenou plazmovou pojistku ve zdířce vpravo — bez nové pojistky klávesnice nereaguje.'
                : 'Konzole svítí plným výkonem a čeká na 4-místný PIN kód k deaktivaci laserové mříže!'
          ),
        onDo: (api) => {
          if (api.state.roger.x < 134 && !api.state.flags.sq2LasersDisabled) {
            api.say('Přes aktivní laserovou mříž na konzoli nedosáhneš! Obejdi ji Větrací šachtou z Toalet asteroidu!');
            return;
          }
          if (api.state.flags.sq2LasersDisabled) {
            api.say('Lasery už jsou trvale vypnuté! Teď pokračuj na východ do Skleněné vakuové šachty.');
            return;
          }
          if (!api.state.flags.sq2FuseInstalled) {
            if (api.hasItem('sq2_fuse')) {
              installSecurityFuse(api);
            } else {
              api.say('Konzole je bez proudu — potřebuje novou Plazmovou pojistku!');
            }
            return;
          }
          openLaserKeypad(api);
        },
        onUseItem: (api, item) => {
          if (api.state.roger.x < 134 && !api.state.flags.sq2LasersDisabled) {
            api.say('Z téhle strany laserů na konzoli nedosáhneš! Přilez z východní strany přes Větrací šachtu.');
            return true;
          }
          if (!api.state.flags.sq2FuseInstalled && item === 'sq2_fuse') {
            installSecurityFuse(api);
            return true;
          }
          return false;
        },
      },
      {
        id: 'vent_return',
        name: 'Větrací šachta (návrat na Toalety)',
        aliases: ['vetrani', 'větrání', 'sachta', 'šachta', 'mrizka', 'vent'],
        rect: { x: 162, y: 26, w: 40, h: 30 },
        walkTo: { x: 182, y: 138 },
        cursor: 'exit',
        walkLabel: 'Vlézt zpět do Větrací šachty',
        onLook: (api) => api.say('Větrací mřížka nad konzolí vedoucí zpět k prasklému parnímu potrubí a Toaletám.'),
        onWalk: (api) => {
          if (api.state.roger.x < 134 && !api.state.flags.sq2LasersDisabled) {
            api.say('Z téhle strany laserů na větrací mřížku nedosáhneš!');
            return;
          }
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_vents', { x: 274, y: 152 });
        },
        onDo: (api) => {
          if (api.state.roger.x < 134 && !api.state.flags.sq2LasersDisabled) {
            api.say('Z téhle strany laserů na mřížku nedosáhneš!');
            return;
          }
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_vents', { x: 274, y: 152 });
        },
      },
      {
        id: 'to_corridor',
        name: 'Zpět na Hlavní chodbu (západ)',
        aliases: ['zapad', 'západ', 'zpet', 'zpět', 'chodba', 'west'],
        rect: { x: 0, y: 54, w: 42, h: 98 },
        walkTo: { x: 28, y: 152 },
        cursor: 'exit',
        walkLabel: 'Zpět na Hlavní chodbu',
        onLook: (api) => api.say('Dveře zpět na Hlavní chodbu asteroidu.'),
        onWalk: (api) => {
          if (api.state.roger.x > 130 && !api.state.flags.sq2LasersDisabled) {
            api.say('Laserová mříž ti brání projít na západ! Nejdřív lasery vypni na Bezpečnostní konzoli (PIN 7391)!');
            return;
          }
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_corridor', { x: 274, y: 150 });
        },
        onDo: (api) => {
          if (api.state.roger.x > 130 && !api.state.flags.sq2LasersDisabled) {
            api.say('Nejdřív vypni laserovou mříž na konzoli!');
            return;
          }
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_corridor', { x: 274, y: 150 });
        },
      },
      {
        id: 'to_shaft',
        name: 'Skleněná vakuová šachta (východ)',
        aliases: ['vychod', 'východ', 'sachta', 'šachta', 'sklenena', 'skleněná', 'vpravo', 'east', 'shaft'],
        rect: { x: 266, y: 50, w: 52, h: 102 },
        walkTo: { x: 284, y: 152 },
        cursor: 'exit',
        walkLabel: 'Vstoupit do Skleněné šachty',
        onLook: (api) => api.say('Průchod do Skleněné vakuové šachty vedoucí přímo k Sludgovi Vohaulovi.'),
        onWalk: (api) => {
          if (api.state.roger.x < 134 && !api.state.flags.sq2LasersDisabled) {
            api.say('Přes aktivní laserovou mříž neprojdeš! Obejdi ji Větrací šachtou z Toalet!');
            return;
          }
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_shaft', { x: 38, y: 152 });
        },
        onDo: (api) => {
          if (api.state.roger.x < 134 && !api.state.flags.sq2LasersDisabled) {
            api.say('Obejdi lasery Větrací šachtou z Toalet!');
            return;
          }
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_shaft', { x: 38, y: 152 });
        },
      },
    ],
    hint: (s) =>
      s.flags.sq2VohaulDead
        ? 'Utíkej na západ zpět na Hlavní chodbu a odtud do Sektoru únikových kapslí!'
        : !s.flags.sq2LasersDisabled && s.roger.x < 134
          ? 'Laserovou mříž z téhle strany nevypneš! Vrať se na Hlavní chodbu, zajdi na Toalety asteroidu a prolez Větrací šachtou za lasery!'
          : !s.flags.sq2FuseInstalled
            ? 'Vlož do Bezpečnostní konzole Plazmovou pojistku (+5 bodů)!'
            : !s.flags.sq2LasersDisabled
              ? 'Klikni na Bezpečnostní konzoli a zadej PIN kód z nápisu na toaletách: 7391!'
              : 'Laserová mříž je trvale vypnutá! Pokračuj na východ do Skleněné vakuové šachty!',
  },

  // 26. ASTEROID - GLASS VACUUM SHAFT (THE ICONIC PLUNGER PUZZLE!)
  {
    id: 'sq2_asteroid_shaft',
    game: 'sq2',
    act: 3,
    title: 'Asteroid – Skleněná vakuová šachta',
    subtitle: 'Přístupový tunel k Vohaulovu řídicímu centru',
    music: 'vohaul',
    walkBounds: { minX: 20, maxX: 298, minY: 134, maxY: 170, scaleMin: 0.88, scaleMax: 1.06 },
    defaultSpawn: { x: 38, y: 152 },
    onEnter: (api) => {
      api.state.hazard.shaftVacuumTimer = 0;
      api.state.hazard.shaftVacuumActive = false;
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq2_asteroid_shaft')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#102030', '#060a14');
      }
      for (let vy = 58; vy < 92; vy += 6) {
        rect(ctx, 142, vy, 36, 2, state.flags.sq2ShaftCleared ? '#55FF55' : '#FF5555');
      }
      drawAlertLight(ctx, 160, 36, time, !state.flags.sq2ShaftCleared);

      if (state.flags.sq2ShaftCleared) {
        orect(ctx, 114, 82, 10, 10, '#E83838');
        line(ctx, 106, 87, 114, 87, '#D89850', 2);
      }

      poly(ctx, [[16, 144], [5, 150], [16, 156]], '#FFFF55');
      poly(ctx, [[304, 144], [315, 150], [304, 156]], '#55FFFF');
    },
    hotspots: [
      {
        id: 'glass_wall',
        name: 'Hladká skleněná stěna a vakuová šachta',
        aliases: ['sklo', 'stena', 'stěna', 'sachta', 'šachta', 'vakuum', 'ventil', 'glass', 'wall'],
        rect: { x: 94, y: 36, w: 132, h: 86 },
        walkTo: { x: 120, y: 148 },
        doLabel: (s) => (s.flags.sq2ShaftCleared ? 'Zkontrolovat šachtu' : 'Prohlédnout skleněnou stěnu'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2ShaftCleared
              ? 'Zvon na záchod stále drží na skleněné stěně a vakuový ventil už je bezpečně zablokovaný!'
              : 'Dokonale hladká skleněná stěna vedle obřího vakuového ventilu! Jakmile vstoupíš doprostřed, spustí se dekomprese — leda by ses dokázal ke sklu pevně přisát!'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2ShaftCleared) {
            api.say('Vakuová past už je zneškodněná! Pokračuj na východ k Sludgovi Vohaulovi.');
            return;
          }
          if (api.hasItem('sq2_plunger')) anchorWithPlunger(api);
          else api.say('Sklo je hladké jako led — potřebuješ silnou přísavku (Zvon na záchod z Toalet asteroidu)!');
        },
        onUseItem: (api, item) => {
          if (item === 'sq2_plunger') {
            anchorWithPlunger(api);
            return true;
          }
          return false;
        },
      },
      {
        id: 'to_security',
        name: 'Zpět do Bezpečnostní ústředny (západ)',
        aliases: ['zapad', 'západ', 'zpet', 'zpět', 'ustredna', 'security', 'west'],
        rect: { x: 0, y: 120, w: 28, h: 58 },
        walkTo: { x: 24, y: 152 },
        cursor: 'exit',
        walkLabel: 'Zpět do Bezpečnostní ústředny',
        onLook: (api) => api.say('Návrat na západ do Bezpečnostní ústředny.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_security', { x: 274, y: 150 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_security', { x: 274, y: 150 });
        },
      },
      {
        id: 'to_vohaul',
        name: 'Řídicí centrum Sludga Vohaula (východ)',
        aliases: ['vohaul', 'centrum', 'vychod', 'východ', 'vpravo', 'east', 'chamber'],
        rect: { x: 278, y: 112, w: 42, h: 66 },
        walkTo: { x: 286, y: 152 },
        cursor: 'exit',
        walkLabel: 'Vstoupit k Sludgovi Vohaulovi',
        onLook: (api) => api.say('Přímý vstup do srdce asteroidu — řídicího centra Sludga Vohaula!'),
        onWalk: (api) => {
          if (!api.state.flags.sq2ShaftCleared) {
            api.playSfx('jetpack');
            api.die(
              'VYCUCNUT DO VESMÍRNÉHO VAKUA!',
              'Uprostřed šachty se náhle spustila Vohaulova vakuová past! Neměl ses čeho chytit a proud vzduchu tě katapultoval mezi hvězdy!',
              'Tip: Použij Zvon na záchod (Plunžr) na hladkou skleněnou stěnu!'
            );
            return;
          }
          api.playSfx('door');
          api.goToRoom('sq2_vohaul_chamber', { x: 46, y: 156 });
        },
        onDo: (api) => {
          if (!api.state.flags.sq2ShaftCleared) {
            api.say('Pozor! Bez přísavky tě vakuová past uprostřed šachty vysaje do vesmíru! Použij Plunžr na skleněnou stěnu.');
            return;
          }
          api.playSfx('door');
          api.goToRoom('sq2_vohaul_chamber', { x: 46, y: 156 });
        },
      },
    ],
    hint: (s) =>
      s.flags.sq2VohaulDead
        ? 'Utíkej na západ přes Bezpečnostní ústřednu na Hlavní chodbu a pak do Sektoru únikových kapslí!'
        : !s.flags.sq2ShaftCleared
          ? 'Použij Zvon na záchod (Plunžr) na hladkou skleněnou stěnu, abys přežil dekompresi!'
          : 'Vakuová past je vyřazená! Pokračuj na východ do Řídicího centra Sludga Vohaula!',
  },

  // 27. VOHAUL'S CONTROL CHAMBER
  {
    id: 'sq2_vohaul_chamber',
    game: 'sq2',
    act: 3,
    title: 'Asteroid – Řídicí centrum Sludga Vohaula',
    subtitle: 'Finální konfrontace s arcipadouchem galaxie',
    music: 'vohaul',
    walkBounds: { minX: 20, maxX: 294, minY: 134, maxY: 174, scaleMin: 0.86, scaleMax: 1.08 },
    defaultSpawn: { x: 46, y: 156 },
    onEnter: (api, from) => {
      if (!api.state.flags.sq2VohaulShrunk && !api.state.flags.sq2VohaulDead) {
        api.say(
          'Dorazil jsi do samotného srdce asteroidu! Na vyvýšeném kybernetickém trůnu připojeném ke svítícím hadicím podpory života sedí samotný SLUDGE VOHAUL!\n\n„Ááá, údržbář Wilco! Tak ty ses dostal až sem? Pojď blíž... ukážu ti svůj nový Zmenšovací paprsek!“',
          'Sludge Vohaul',
          'vohaul'
        );
      } else if (from === 'sq2_vohaul_jar' && api.state.flags.sq2Enlarged) {
        api.say(
          'ZÁBLESK! Zvětšovací paprsek tě vrátil do plné velikosti! Sludge Vohaul leží bezvládně ve svém trůnu a po celém asteroidu řve poplach autodestrukce!\n\nRychle utíkej na západ přes Skleněnou šachtu, Bezpečnostní ústřednu a Hlavní chodbu do Sektoru únikových kapslí!',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq2_vohaul_chamber')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#241c2c', '#16101e');
      }
      line(ctx, 128, 76, 142, 104, state.flags.sq2VohaulDead ? '#484858' : '#55FF55', 3);
      line(ctx, 196, 76, 182, 104, state.flags.sq2VohaulDead ? '#484858' : '#55FF55', 3);
      drawVohaul(ctx, 162, 118, time, state.flags.sq2VohaulDead);
      circle(ctx, 226, 98, 5, state.flags.sq2VohaulDead ? '#55FFFF' : '#FF55FF');

      if (state.flags.sq2VohaulDead) {
        drawAlertLight(ctx, 34, 34, time, true);
        drawAlertLight(ctx, 286, 34, time, true);
      }
      poly(ctx, [[16, 144], [5, 150], [16, 156]], '#FFFF55');
    },
    hotspots: [
      {
        id: 'sludge_vohaul',
        name: 'Sludge Vohaul na kybernetickém trůnu',
        aliases: ['vohaul', 'sludge', 'padouch', 'trun', 'trůn', 'podpora', 'villain'],
        rect: { x: 126, y: 70, w: 72, h: 66 },
        walkTo: { x: 162, y: 146 },
        doLabel: (s) => (s.flags.sq2VohaulDead ? 'Prohlédnout poraženého Vohaula' : 'Postavit se Sludgovi Vohaulovi'),
        talkLabel: 'Promluvit s Vohaulem',
        onLook: (api) =>
          api.say(
            api.state.flags.sq2VohaulDead
              ? 'Sludge Vohaul je nadobro vyřazen! Jeho skleněná kopule podpory života zhasla. Teď rychle k únikovým kapslím!'
              : 'Zelený šílený vědec Sludge Vohaul v obřím křesle podpory života! Jeho ovládací konzole je příliš vysoko a hlídá ji zmenšovací paprsek...'
          ),
        onTalk: (api) => {
          if (api.state.flags.sq2VohaulDead) {
            api.say('Vohaul už má po zlověstných monolozích.');
            return;
          }
          triggerVohaulShrinkRay(api);
        },
        onDo: (api) => {
          if (api.state.flags.sq2VohaulDead) {
            api.say('Dobojováno! Pospěš si na západ k únikovým kapslím, než asteroid vybouchne!');
            return;
          }
          triggerVohaulShrinkRay(api);
        },
      },
      {
        id: 'shrink_console',
        name: 'Ovládací pult Zmenšovacího paprsku',
        aliases: ['pult', 'paprsek', 'zmensovac', 'zmenšovač', 'konzole', 'console', 'ray'],
        rect: { x: 222, y: 80, w: 62, h: 48 },
        walkTo: { x: 244, y: 144 },
        doLabel: 'Prozkoumat Zmenšovač',
        onLook: (api) =>
          api.say(
            api.state.flags.sq2VohaulDead
              ? 'Zmenšovací i zvětšovací paprsek odvedl svou práci. Je čas vypadnout z tohoto asteroidu!'
              : 'Vohaulův experimentální Zmenšovací paprsek — míří přímo doprostřed místnosti!'
          ),
        onDo: (api) => {
          if (!api.state.flags.sq2VohaulDead) triggerVohaulShrinkRay(api);
          else api.say('Už jsi zase normálně velký! Rychle uteč na západ směrem k únikovým kapslím!');
        },
      },
      {
        id: 'to_shaft',
        name: 'Zpět do Skleněné šachty (západ)',
        aliases: ['zapad', 'západ', 'sachta', 'šachta', 'zpet', 'zpět', 'unik', 'west'],
        rect: { x: 0, y: 120, w: 28, h: 58 },
        walkTo: { x: 24, y: 152 },
        cursor: 'exit',
        walkLabel: (s) => (s.flags.sq2VohaulDead ? 'UTÍKAT k únikovým kapslím!' : 'Zpět do Skleněné šachty'),
        onLook: (api) => api.say('Cesta zpět přes Skleněnou šachtu do Bezpečnostní ústředny.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_shaft', { x: 280, y: 152 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_shaft', { x: 280, y: 152 });
        },
      },
    ],
    hint: (s) =>
      !s.flags.sq2VohaulDead
        ? 'Promluv si se Sludgem Vohaulem (nebo k němu přistup) — nech ho, ať tě zmenší, právě malá velikost je tvou tajnou zbraní!'
        : 'Utíkej na západ přes Skleněnou šachtu a Bezpečnostní ústřednu na Hlavní chodbu do Sektoru únikových kapslí!',
  },

  // 28. VOHAUL'S DESK - SHRUNKEN ROGER IN GLASS JAR!
  {
    id: 'sq2_vohaul_jar',
    game: 'sq2',
    act: 3,
    title: 'Vohaulův stůl – Zmenšený Roger!',
    subtitle: 'Velikost 5 cm • Skleněná nádoba • Podpora života',
    music: 'vohaul',
    walkBounds: { minX: 36, maxX: 286, minY: 136, maxY: 168, scaleMin: 0.62, scaleMax: 0.72 },
    defaultSpawn: { x: 74, y: 154 },
    onEnter: (api) => {
      api.say(
        'Vohaul tě zmenšil na pět centimetrů a zavřel do skleněné zavařovačky přímo na svém řídicím pultu! Pak se otočil zády a začal se maniakálně smát u obrazovky Xenonu.\n\nTo byla jeho osudová chyba! Zkus se dostat ze sklenice, odpojit Vohaulovu podporu života a pak se zvětšit zpátky!',
        'Vypravěč',
        'narrator'
      );
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq2_vohaul_jar')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#4a5468', '#1a1628');
      }
      // Tipped jar behind/beside Roger once escaped (upright transparent jar is drawn in renderFg over Roger!)
      if (state.flags.sq2JarEscaped) {
        rect(ctx, 22, 120, 54, 34, 'rgba(120, 220, 255, 0.22)');
        strokeRect(ctx, 21, 119, 56, 36, '#000000');
        strokeRect(ctx, 22, 120, 54, 34, '#88F0FF');
        rect(ctx, 26, 124, 46, 3, 'rgba(255, 255, 255, 0.45)');
        orect(ctx, 82, 134, 12, 24, '#808898');
        rect(ctx, 84, 136, 3, 20, '#b2c2da');
      }

      if (!state.flags.sq2VohaulDead) {
        const h = 44 + Math.sin(time * 6) * 6;
        rect(ctx, 152, 92 - h, 18, h, '#55FF55');
        rect(ctx, 156, 92 - h, 6, h, '#AAFFAA');
      }
      circle(ctx, 161, 106, 11, '#000000');
      circle(ctx, 161, 106, 9, state.flags.sq2VohaulDead ? '#606878' : '#E83838');
      line(ctx, 154, 106, 168, 106, '#FFFF55', 2);
      line(ctx, 161, 99, 161, 113, '#FFFF55', 2);
    },
    renderFg: (ctx, state) => {
      if (state.flags.sq2JarEscaped) return;
      // Crystal-clear transparent glass jar drawn IN FRONT OF shrunken Roger!
      rect(ctx, 50, 98, 48, 64, 'rgba(120, 225, 255, 0.18)');
      strokeRect(ctx, 49, 97, 50, 66, '#000000');
      strokeRect(ctx, 50, 98, 48, 64, '#88F0FF');
      // Crisp specular glass reflections
      rect(ctx, 54, 102, 3, 56, 'rgba(255, 255, 255, 0.42)');
      rect(ctx, 59, 104, 1, 50, 'rgba(255, 255, 255, 0.25)');
      rect(ctx, 93, 104, 2, 52, 'rgba(152, 244, 255, 0.35)');
      // Metallic screw-on jar lid on top
      orect(ctx, 53, 88, 42, 10, '#78889c');
      rect(ctx, 55, 90, 38, 2, '#c8d4e4');
      for (let lx = 57; lx < 93; lx += 5) {
        rect(ctx, lx, 92, 1, 5, '#404c5e');
      }
    },
    hotspots: [
      {
        id: 'glass_jar',
        name: 'Skleněná nádoba (Zavařovačka)',
        aliases: ['sklenice', 'nadoba', 'nádoba', 'zavarovacka', 'zavařovačka', 'jar', 'glass', 'vicko'],
        rect: { x: 46, y: 86, w: 56, h: 78 },
        visible: (s) => !s.flags.sq2JarEscaped,
        doLabel: 'Rozhoupat a převrhnout sklenici!',
        onLook: (api) => api.say('Jsi uvězněný uvnitř obří skleněné nádoby! Ale její víčko není pořádně dotažené — kdybys ji zevnitř rozhoupal, převrhne se a odskočí!'),
        onDo: (api) => {
          api.playSfx('door');
          api.state.flags.sq2JarEscaped = true;
          api.state.roger.x = 104;
          api.state.roger.y = 154;
          api.state.roger.targetX = 104;
          api.state.roger.targetY = 154;
          api.addScore('sq2_escape_jar', 5, 'Utekl jsi ze sklenice! (+5 bodů)');
          api.say(
            'Rozeběhl ses proti skleněné stěně *BUM! BUM!* Sklenice se zakymácela, převrhla se na bok a víčko s cinknutím odletělo! Jsi volný na Vohaulově řídicím stole!'
          );
        },
      },
      {
        id: 'life_support',
        name: 'Ventil Vohaulovy podpory života',
        aliases: ['ventil', 'podpora', 'zivot', 'život', 'hadice', 'kyslik', 'kyslík', 'vohaul', 'valve', 'life'],
        rect: { x: 132, y: 24, w: 58, h: 100 },
        walkTo: { x: 161, y: 146 },
        doLabel: (s) => (s.flags.sq2VohaulDead ? 'Podpora života je vypnutá' : 'Zavřít ventil podpory života!'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2VohaulDead
              ? 'Ventil je pevně utažený a zelená trubice zhasla. Vohaulova éra skončila!'
              : 'Hlavní červený ventil Vohaulova systému podpory života! Stačí jím otočit a galaktický tyran dohraje!'
          ),
        onDo: (api) => {
          if (!api.state.flags.sq2JarEscaped) {
            api.say('Ze zavřené sklenice na ventil nedosáhneš! Nejdřív sklenici zevnitř převrhni!');
            return;
          }
          if (api.state.flags.sq2VohaulDead) {
            api.say('Vohaul už je nadobro mimo provoz! Teď běž k terminálu Zvětšovače vpravo a zadej heslo z manuálu!');
            return;
          }
          api.state.flags.sq2VohaulDead = true;
          api.state.vohaulTimer = 300;
          api.playSfx('alarm');
          api.addScore('sq2_defeat_vohaul', 15, 'Porazil jsi Sludga Vohaula! (+15 bodů)');
          api.say(
            'Vší silou jsi otočil obřím červeným ventilem! *KŘUP — PŠŠŠT!*\n\nZa tebou se ozvalo dramatické zasípání: „CO TO... KDO MI VYPNUL KYSLÍK?! NE-E-E-E... *ŽUCH!*“\n\nPOČÍTAČ ASTEROIDU: „ŽIVOTNÍ FUNKCE VELITELE VOHAULA NULOVÉ. AKTIVUJI AUTODESTRUKCI ASTEROIDU ZA 5 MINUT! NOUZOVÝ SEKTOR ÚNIKOVÝCH KAPSLÍ ODEMČEN!“\n\nRychle! Použij Terminál Zvětšovače vpravo a vrať se do své normální velikosti!',
            'Počítač asteroidu',
            'computer'
          );
        },
      },
      {
        id: 'enlarger_terminal',
        name: 'Terminál Zvětšovacího paprsku',
        aliases: ['terminal', 'terminál', 'klavesnice', 'klávesnice', 'zvetsovac', 'zvětšovač', 'enlarge', 'keyboard'],
        rect: { x: 220, y: 52, w: 78, h: 74 },
        walkTo: { x: 256, y: 146 },
        doLabel: 'Zadat heslo Zvětšovače',
        onLook: (api) =>
          api.say('Obří klávesnice ovládající reverzní zvětšovací paprsek! Na obrazovce bliká výzva: „ZADEJTE PŘÍKAZ PRO NÁVRAT VELIKOSTI:“'),
        onDo: (api) => {
          if (!api.state.flags.sq2JarEscaped) {
            api.say('Nejdřív se musíš dostat ze sklenice!');
            return;
          }
          if (!api.state.flags.sq2VohaulDead) {
            api.say('Kdyby ses zvětšil teď, Vohaul by tě zase zmenšil! Nejdřív mu zavři červený ventil podpory života uprostřed!');
            return;
          }
          api.openTextPrompt({
            title: 'Terminál Zvětšovacího paprsku',
            prompt: 'Zadej tajný příkaz z Vohaulova manuálu pro návrat do původní velikosti:',
            placeholder: 'Např. ENLARGE',
            onSubmit: (val) => {
              const norm = val.trim().toUpperCase();
              if (norm === 'ENLARGE' || norm === 'ZVETSI' || norm === 'ZVĚTŠI' || norm === 'ZVETSIT' || norm === 'ZVĚTŠIT') {
                api.playSfx('score');
                api.state.flags.sq2Enlarged = true;
                api.addScore('sq2_enlarge_self', 10, 'Vrátil ses do normální velikosti! (+10 bodů)');
                api.goToRoom('sq2_vohaul_chamber', { x: 238, y: 152 });
              } else {
                api.playSfx('beep');
                api.say(
                  `Terminál zapípal: „NEZNÁMÝ PŘÍKAZ: ${val}.“\nPodívej se do Tajného manuálu Zmenšovače (nebo do Deníku vpravo) — správné heslo je ENLARGE!`
                );
              }
            },
          });
        },
      },
    ],
    hint: (s) =>
      !s.flags.sq2JarEscaped
        ? 'Klikni na skleněnou nádobu kolem sebe a převrhni ji zevnitř!'
        : !s.flags.sq2VohaulDead
          ? 'Dojdi k červenému ventilu Vohaulovy podpory života uprostřed a zavři ho!'
          : 'Klikni na Terminál Zvětšovacího paprsku vpravo a napiš heslo ENLARGE!',
  },

  // 29. ASTEROID - ESCAPE POD BAY
  {
    id: 'sq2_asteroid_escape',
    game: 'sq2',
    act: 3,
    title: 'Asteroid – Sektor únikových kapslí',
    subtitle: 'POPLACH AUTODESTRUKCE! Hustý toxický kouř!',
    music: 'escape',
    walkBounds: { minX: 24, maxX: 290, minY: 132, maxY: 174, scaleMin: 0.86, scaleMax: 1.08 },
    defaultSpawn: { x: 46, y: 156 },
    onEnter: (api) => {
      if (api.hasItem('sq2_oxygen_mask') && !api.state.flags.sq2MaskWorn) {
        api.state.flags.sq2MaskWorn = true;
        api.showToast('😷 Automaticky sis nasadil Kyslíkovou masku proti kouři!');
      } else if (!api.hasItem('sq2_oxygen_mask')) {
        api.playSfx('acid');
        api.die(
          'UDUSIL SES TOXICKÝM KOUŘEM!',
          'Sektor únikových kapslí je zaplavený smrtelně jedovatým kouřem z hořících kabelů! Bez Kyslíkové masky jsi padl k zemi dva metry od kapsle!',
          'Tip: Vezmi si Kyslíkovou masku z nouzové skříňky v Tajném hangáru (úplně vlevo na asteroidu)!'
        );
      }
    },
    renderBg: (ctx, _state, time) => {
      if (!drawSceneImage(ctx, 'sq2_asteroid_escape')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#241c2c', '#16101e');
      }
      drawAlertLight(ctx, 40, 30, time, true);
      drawAlertLight(ctx, 280, 30, time, true);

      for (let i = 0; i < 8; i++) {
        const sx = (i * 44 + Math.floor(time * 22)) % VIEW_W;
        const sy = 80 + Math.sin(time * 2 + i) * 32;
        circle(ctx, sx, sy, 18, 'rgba(140, 180, 60, 0.14)');
      }

      poly(ctx, [[16, 144], [5, 150], [16, 156]], '#FFFF55');
    },
    hotspots: [
      {
        id: 'escape_pod',
        name: 'Úniková kapsle (KRYO-1)',
        aliases: ['kapsle', 'modul', 'unik', 'únik', 'pod', 'escape', 'launch', 'start'],
        rect: { x: 194, y: 42, w: 94, h: 102 },
        walkTo: { x: 224, y: 152 },
        doLabel: 'Nastoupit a odpálit únikovou kapsli!',
        onLook: (api) => api.say('Plně funkční úniková kapsle vybavená kryospánkovou komorou! Připravena k okamžitému odpalu!'),
        onDo: (api) => launchEscapePod(api),
        onUseItem: (api, item) => {
          if (item === 'sq2_vohaul_card' || item === 'sq2_oxygen_mask') {
            launchEscapePod(api);
            return true;
          }
          return false;
        },
      },
      {
        id: 'to_corridor',
        name: 'Zpět na Hlavní chodbu (západ)',
        aliases: ['zpet', 'zpět', 'chodba', 'west'],
        rect: { x: 0, y: 120, w: 28, h: 58 },
        walkTo: { x: 24, y: 152 },
        cursor: 'exit',
        walkLabel: 'Zpět na Hlavní chodbu',
        onLook: (api) => api.say('Zpět na Hlavní chodbu (ale proč bys tam chodil, když asteroid vybuchuje?!).'),
        onWalk: (api) => api.goToRoom('sq2_asteroid_corridor', { x: 224, y: 148 }),
        onDo: (api) => api.goToRoom('sq2_asteroid_corridor', { x: 224, y: 148 }),
      },
    ],
    hint: () => 'Nastup do Únikové kapsle vpravo a odleť dřív, než Vohaulův asteroid exploduje!',
  },

  // 30. ENDING - ESCAPE POD & CRYO SLEEP CHAMBER
  {
    id: 'sq2_ending_cryo',
    game: 'sq2',
    act: 3,
    title: 'Hluboký vesmír – Úniková kapsle',
    subtitle: 'Vohaulův asteroid zničen • Kryospánková komora',
    music: 'victory',
    walkBounds: { minX: 50, maxX: 266, minY: 138, maxY: 170, scaleMin: 0.9, scaleMax: 1.05 },
    defaultSpawn: { x: 132, y: 156 },
    onEnter: (api) => {
      api.state.vohaulTimer = null;
      api.state.flags.sq2Escaped = true;
      api.state.flags.gameWon = true;
      api.playSfx('explosion');
      api.say(
        'PRÁSK!! Za zadním oknem tvé únikové kapsle se Vohaulův asteroid proměnil v oslňující ohnivou kouli! Sludge Vohaul i jeho armáda kostkovaných pojišťovacích agentů jsou minulostí!\n\nPalivo došlo a jsi daleko v hlubokém vesmíru — zbývá jediné: ulehnout do Kryospánkové komory vpravo a čekat, až tě někdo najde... (třeba ve Space Quest III!)',
        'Vypravěč',
        'narrator'
      );
    },
    renderBg: (ctx, _state, time) => {
      if (!drawSceneImage(ctx, 'sq2_ending_cryo')) {
        ditherRect(ctx, 0, 0, VIEW_W, VIEW_H, '#222c44', '#161e32');
      }
      const r = 14 + Math.sin(time * 5) * 4;
      circle(ctx, 114, 56, r + 8, 'rgba(255, 120, 20, 0.22)');
      circle(ctx, 114, 56, r * 0.45, 'rgba(255, 255, 150, 0.5)');
    },
    hotspots: [
      {
        id: 'cryo_chamber',
        name: 'Kryospánková komora (Dokončit hru)',
        aliases: ['kryo', 'komora', 'spanek', 'spánek', 'hibernace', 'konec', 'cryo', 'sleep'],
        rect: { x: 222, y: 40, w: 68, h: 100 },
        walkTo: { x: 244, y: 150 },
        doLabel: 'Ulehnout do kryospánku (Závěr hry)',
        onLook: (api) => api.say('Pohodlná kryospánková kapsle. Nastavena na „Probudit, až mě najde nějaká popelářská loď“.'),
        onDo: (api) => {
          api.playSfx('score');
          api.triggerVictory();
        },
      },
      {
        id: 'explosion_window',
        name: 'Výhled na trosky Vohaulova asteroidu',
        aliases: ['okno', 'vyhled', 'asteroid', 'vybuch', 'výbuch', 'window'],
        rect: { x: 28, y: 18, w: 174, h: 78 },
        onLook: (api) => api.say('Nádherný ohňostroj z Vohaulovy pevnosti. Xenon může zase klidně spát bez jediného pojišťovacího agenta!'),
      },
    ],
    hint: () => 'Klikni na svítící Kryospánkovou komoru vpravo a oslav vítězství ve Space Quest II!',
  },
];

function readRestroomGraffiti(api: import('../types').GameAPI): void {
  api.state.flags.sq2LaserPinKnown = true;
  api.addScore('sq2_read_graffiti', 5, 'Zjistil jsi tajný PIN laserové mříže (+5 bodů)');
  api.say(
    'Na dveřích kabinky č. 2 je lihovým fixem naškrábáno:\n\n„Pozor kluci, šéf zase změnil PIN k laserové mříži v Bezpečnostní ústředně na: 7391! A nezapomeňte, že v konzoli shořela plazmová pojistka! — Údržbář Bob“\n\n(PIN 7391 se ti zapsal do Deníku vpravo!)',
    'Nápis na dveřích kabinky',
    'narrator'
  );
}

function sealSteamPipe(api: import('../types').GameAPI): void {
  api.playSfx('pickup');
  api.removeItem('sq2_resin');
  api.state.flags.sq2SteamSealed = true;
  api.addScore('sq2_seal_steam', 10, 'Zalepil jsi parní potrubí pryskyřicí (+10 bodů)');
  api.say(
    'Plácl jsi hroudu žáruvzdorné Lepivé pryskyřice z Labionu přímo na prasklinu v potrubí! Pryskyřice ztvrdla jako kámen a syčící pára okamžitě ustala! Teď můžeš bezpečně prolézt pravou mřížkou do Bezpečnostní ústředny!'
  );
}

function installSecurityFuse(api: import('../types').GameAPI): void {
  api.playSfx('beep');
  api.removeItem('sq2_fuse');
  api.state.flags.sq2FuseInstalled = true;
  api.addScore('sq2_install_fuse', 5, 'Oživil jsi Bezpečnostní konzoli (+5 bodů)');
  api.say(
    'Zacvakl jsi Plazmovou pojistku do prázdné zdířky! Konzole s bzučením naskočila a na obrazovce bliká číselná klávesnice pro deaktivaci laserové mříže!'
  );
}

function openLaserKeypad(api: import('../types').GameAPI): void {
  api.openKeypad(
    'Deaktivace laserové mříže',
    '7391',
    () => {
      api.playSfx('score');
      api.state.flags.sq2LasersDisabled = true;
      api.addScore('sq2_disable_lasers', 10, 'Vypnul jsi laserovou mříž! (+10 bodů)');
      api.say(
        'BEEP-BEEP! Červené lasery s tichým zabzučením zhasly! Celý průchod z Hlavní chodby do Skleněné vakuové šachty je teď bezpečně otevřený!'
      );
    },
    () => {
      api.playSfx('alarm');
      api.say('CHYBNÝ PIN! Mrkni na nápis od údržbáře Boba na dveřích kabinky č. 2 na Toaletách asteroidu (nebo do Deníku vpravo)!');
    }
  );
}

function anchorWithPlunger(api: import('../types').GameAPI): void {
  api.playSfx('pickup');
  api.state.flags.sq2ShaftCleared = true;
  api.addScore('sq2_plunger_shaft', 10, 'Přežil jsi vakuovou šachtu se zvonem! (+10 bodů)');
  api.say(
    '*MLASK!* Pevně jsi přisál Zvon na záchod ke skleněné stěně a chytil se násady!\n\nVzápětí se spustila dekomprese *FÚÚÚÚÚÚ!* — ale tvůj legendární Plunžr tě udržel jako přibitého, dokud se nouzová pojistka nezablokovala v bezpečném režimu! Cesta k Sludgovi Vohaulovi na východě je volná!'
  );
}

function triggerVohaulShrinkRay(api: import('../types').GameAPI): void {
  api.playSfx('laser');
  api.state.flags.sq2VohaulShrunk = true;
  api.say(
    'Sludge Vohaul stiskl tlačítko na svém trůnu: „OCHUTNEJ MŮJ ZMENŠOVACÍ PAPRSEK, ÚDRŽBÁŘI!“\n\n*BZZZ-ZAP!* Celá místnost kolem tebe náhle vyrostla do gigantických rozměrů — a obří ruka tě vhodila do skleněné nádoby na Vohaulově řídicím stole!',
    'Sludge Vohaul',
    'vohaul',
    () => api.goToRoom('sq2_vohaul_jar', { x: 74, y: 154 })
  );
}

function enterAsteroidEscape(api: import('../types').GameAPI): void {
  if (!api.state.flags.sq2VohaulDead) {
    api.say('Přepážka Sektoru únikových kapslí je zapečetěná! Dokud nezastavíš Sludga Vohaula na konci Skleněné šachty, odsud neunikneš.');
    return;
  }
  api.playSfx('door');
  api.goToRoom('sq2_asteroid_escape', { x: 46, y: 156 });
}

function launchEscapePod(api: import('../types').GameAPI): void {
  api.playSfx('jetpack');
  api.addScore('sq2_launch_escape', 5, 'Unikl jsi z vybuchujícího asteroidu! (+5 bodů)');
  api.goToRoom('sq2_ending_cryo', { x: 132, y: 156 });
}
