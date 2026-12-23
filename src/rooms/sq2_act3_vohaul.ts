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
  ellipse,
  line,
  orect,
  poly,
  rect,
  strokeRect,
} from '../engine/pixel';

function drawAsteroidWall(ctx: CanvasRenderingContext2D): void {
  // Rugged villain asteroid interior with steel beams
  ditherRect(ctx, 0, 0, VIEW_W, 124, '#241c2c', '#16101e');
  for (let x = 0; x < VIEW_W; x += 40) {
    rect(ctx, x, 0, 6, 124, '#100c18');
    rect(ctx, x + 2, 0, 2, 124, '#443854');
  }
  rect(ctx, 0, 114, VIEW_W, 10, '#302840');
  // Grated metallic floor
  ditherRect(ctx, 0, 124, VIEW_W, VIEW_H - 124, '#343c4c', '#222836');
  for (let i = -3; i <= 9; i++) {
    line(ctx, 160 + i * 28, 124, 160 + i * 52, VIEW_H, '#161c28', 1);
  }
}

export const SQ2_ACT3_ROOMS: RoomDef[] = [
  // 12. VOHAUL'S ASTEROID - SECRET HANGAR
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
      if (from === 'sq2_labion_pad') {
        api.say(
          'Hladké přistání! Jsi přímo uvnitř tajného asteroidu Sludga Vohaula. Někde tady chystá armádu klonovaných pojišťovacích agentů pro útok na Xenon.\n\nPorozhlédni se v hangáru po nouzovém vybavení a pronikni na hlavní chodbu!',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      drawAsteroidWall(ctx);
      // Jagged asteroid rock ceiling
      poly(ctx, [[0, 0], [320, 0], [320, 22], [260, 14], [190, 26], [120, 12], [50, 24], [0, 16]], '#382a34');

      // Parked shuttle on the left
      poly(ctx, [[14, 134], [30, 82], [96, 80], [128, 110], [122, 136]], '#7c8a9e');
      poly(ctx, [[22, 114], [120, 114], [122, 122], [20, 122]], '#AA1830');
      poly(ctx, [[88, 86], [108, 102], [82, 102]], '#55FFFF');

      // Emergency Safety Locker (contains Oxygen Mask!)
      orect(ctx, 160, 62, 42, 60, '#503438');
      rect(ctx, 164, 66, 34, 52, state.flags.sq2MaskTaken ? '#18141c' : '#2a222c');
      rect(ctx, 174, 54, 14, 6, '#55FFFF');
      if (!state.flags.sq2MaskTaken) {
        circle(ctx, 181, 92, 7, '#88E0FF');
        rect(ctx, 178, 96, 6, 5, '#F0C030');
      }

      // Blast door on right -> Main Corridor
      orect(ctx, 250, 52, 50, 72, '#443850');
      ditherRect(ctx, 256, 58, 38, 66, '#1a1424', '#100c18');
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
          api.addScore('sq2_take_mask', 10, 'Získal jsi Kyslíkovou masku (+10 bodů)');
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

  // 13. ASTEROID - MAIN CORRIDOR & JANITOR RESTROOM (THE ICONIC PLUNGER!)
  {
    id: 'sq2_asteroid_corridor',
    game: 'sq2',
    act: 3,
    title: 'Asteroid – Hlavní chodba a Údržba',
    subtitle: 'Továrna klonů • Skleněná šachta • Únikové kapsle',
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
            'Tip: Když se na chodbě objeví hlídkový droid, rychle vklouzni do některých dveří (Hangár, Klonovací hala nebo Šachta).'
          );
        }
        if (api.state.hazard.vohaulBotX < -24) {
          api.state.hazard.vohaulBotActive = false;
        }
      }
    },
    renderBg: (ctx, state, time) => {
      drawAsteroidWall(ctx);

      // Left door -> Hangar
      orect(ctx, 14, 56, 36, 68, '#403850');
      ditherRect(ctx, 18, 62, 28, 62, '#181424', '#100c18');

      // Janitor Restroom / Utility Alcove with the LEGENDARY PLUNGER!
      orect(ctx, 68, 66, 36, 56, '#344454');
      rect(ctx, 72, 70, 28, 48, '#1a2430');
      // Sink
      orect(ctx, 76, 94, 16, 10, '#c8d4e0');
      if (!state.flags.sq2PlungerTaken) {
        // Classic Red Toilet Plunger!
        line(ctx, 96, 86, 96, 112, '#D89850', 2);
        orect(ctx, 91, 110, 10, 7, '#E83838');
      }

      // Center-north door -> Insurance Salesmen Cloning Bay!
      orect(ctx, 126, 50, 56, 74, '#244c38');
      ditherRect(ctx, 132, 56, 44, 68, '#10281c', '#081810');
      rect(ctx, 138, 42, 32, 6, '#55FF55');

      // Escape Pod Sector door (lower-right wall — unlocked after defeating Vohaul!)
      orect(ctx, 200, 56, 48, 68, state.flags.sq2VohaulDead ? '#682828' : '#3a3444');
      ditherRect(ctx, 206, 62, 36, 62, state.flags.sq2VohaulDead ? '#280c10' : '#181420', '#100a12');
      rect(ctx, 212, 48, 24, 6, state.flags.sq2VohaulDead ? '#55FF55' : '#FF5555');
      if (state.flags.sq2VohaulDead) {
        drawAlertLight(ctx, 224, 38, time, true);
      }

      // East entrance -> Glass Vacuum Shaft (to Vohaul!)
      orect(ctx, 266, 52, 44, 72, '#244868');
      ditherRect(ctx, 272, 58, 32, 66, '#102c48', '#081828');
      poly(ctx, [[304, 144], [315, 150], [304, 156]], '#55FFFF');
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
        id: 'plunger_alcove',
        name: 'Údržbářský koutek se zvonem',
        aliases: ['zvon', 'plunzr', 'plunžr', 'zachod', 'záchod', 'koutek', 'plunger', 'restroom'],
        rect: { x: 66, y: 64, w: 42, h: 60 },
        walkTo: { x: 88, y: 138 },
        doLabel: (s) => (s.flags.sq2PlungerTaken ? 'Prohlédnout koutek' : 'Sebrat Zvon na záchod (Plunžr)'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq2PlungerTaken
              ? 'Skromný údržbářský výklenek. Svůj legendární zvon už máš v kapse.'
              : 'Údržbářský výklenek s umyvadlem — a vedle něj stojí nádherný, vysoce přilnavý červený Zvon na záchod! Každý fanoušek Space Questu II ví, že tohle je zlatý grál!'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2PlungerTaken) {
            api.say('Umyvadlo je čisté a zvon už máš.');
            return;
          }
          api.state.flags.sq2PlungerTaken = true;
          api.giveItem('sq2_plunger');
          api.addScore('sq2_take_plunger', 10, 'Sebral jsi legendární Zvon na záchod! (+10 bodů)');
          api.say('S úctou hodnou mistra údržbáře jsi sebral Zvon na záchod (Plunžr)! Jeho gumová přísavka udrží cokoliv na skle!');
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
              ? 'Nouzová přepážka se při autodestrukci otevřela! Rychle do únikové kapsle — ale zevnitř se valí hustý toxický kouř!'
              : 'Těžké pancéřové dveře k únikovým kapslím. Jsou zapečetěné, dokud je Sludge Vohaul u moci!'
          ),
        onWalk: (api) => enterAsteroidEscape(api),
        onDo: (api) => enterAsteroidEscape(api),
      },
      {
        id: 'to_shaft',
        name: 'Skleněná šachta k Vohaulovi (východ)',
        aliases: ['sachta', 'šachta', 'sklenena', 'skleněná', 'vohaul', 'vpravo', 'shaft', 'east'],
        rect: { x: 264, y: 50, w: 54, h: 86 },
        walkTo: { x: 288, y: 146 },
        cursor: 'exit',
        walkLabel: 'Vstoupit do Skleněné šachty',
        onLook: (api) => api.say('Průhledná skleněná vakuová šachta vedoucí přímo do řídicího centra Sludga Vohaula!'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_shaft', { x: 38, y: 152 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_shaft', { x: 38, y: 152 });
        },
      },
    ],
    hint: (s) =>
      s.flags.sq2VohaulDead
        ? 'Asteroid za chvíli vybuchne! Vstup do Sektoru únikových kapslí (červené dveře vpravo od Klonů — nezapomeň na Kyslíkovou masku!).'
        : !s.flags.sq2PlungerTaken
          ? 'Seber Zvon na záchod (Plunžr) z údržbářského koutku vlevo!'
          : !s.flags.sq2ManualTaken || !s.flags.sq2ClonesSabotaged
            ? 'Navštiv Továrnu pojišťovacích agentů (zelené dveře uprostřed) — sabotuj klony a seber Tajný manuál!'
            : 'Máš Plunžr i Tajný manuál! Vydej se vpravo do Skleněné šachty směrem k Sludgovi Vohaulovi!',
  },

  // 14. ASTEROID - INSURANCE SALESMEN CLONING BAY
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
      drawAsteroidWall(ctx);

      // 4 Tall glowing green cloning tubes with Plaid Insurance Salesmen inside!
      for (let i = 0; i < 4; i++) {
        const tx = 28 + i * 70;
        orect(ctx, tx, 20, 44, 96, '#283834');
        const liquid = state.flags.sq2ClonesSabotaged ? '#481820' : '#145838';
        rect(ctx, tx + 4, 26, 36, 84, liquid);
        // Specular glass highlight
        rect(ctx, tx + 6, 28, 4, 80, state.flags.sq2ClonesSabotaged ? 'rgba(255,85,85,0.35)' : 'rgba(85,255,170,0.35)');
        // Salesman suspended inside!
        drawInsuranceSalesman(ctx, tx + 22, 102, state.flags.sq2ClonesSabotaged ? 0 : time);
        // Rising bubbles
        if (!state.flags.sq2ClonesSabotaged) {
          const by = 104 - ((time * 22 + i * 18) % 72);
          circle(ctx, tx + 32, by, 2, '#55FF55');
        }
      }

      // Cloning Control Console & Desk on left-center
      orect(ctx, 114, 106, 84, 24, '#384660');
      rect(ctx, 120, 110, 32, 12, state.flags.sq2ClonesSabotaged ? '#FF5555' : '#55FF55');
      // Red Manual book on desk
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
              : 'Hrůzostrašný pohled! Stovky geneticky klonovaných pojišťovacích agentů v kostkovaných sacích připravených zavalit planetu Xenon nekonečnými nabídkami životního pojištění!'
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
            'Prolistoval jsi červený manuál a hned tě zaujala jedna důležitá věta:\n\n„POZOR: Pokud dojde k nechtěnému zmenšení personálu, zadejte na řídicím terminálu reverzní heslo: ENLARGE.“\n\nTohle heslo si raději zapamatuj (zapsalo se ti do deníku vpravo)!'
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
          : 'Vrať se na jih na Hlavní chodbu a vydej se vpravo do Skleněné šachty k Vohaulovi!',
  },

  // 15. ASTEROID - GLASS VACUUM SHAFT (THE ICONIC PLUNGER PUZZLE!)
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
      // Sleek high-tech glass tunnel with starry space visible outside!
      rect(ctx, 0, 0, VIEW_W, VIEW_H, '#060a14');
      for (let i = 0; i < 48; i++) {
        const sx = (i * 47 + 11) % VIEW_W;
        const sy = (i * 23 + 5) % 126;
        rect(ctx, sx, sy, 1, 1, i % 3 === 0 ? '#55FFFF' : '#FFFFFF');
      }

      // Curved glass tunnel arches
      ditherRect(ctx, 0, 20, VIEW_W, 102, 'rgba(40, 120, 180, 0.25)', 'rgba(20, 60, 100, 0.25)');
      for (let gx = 32; gx < VIEW_W; gx += 48) {
        rect(ctx, gx, 18, 4, 108, '#405068');
        rect(ctx, gx + 1, 18, 1, 108, '#88C8F0');
      }
      rect(ctx, 0, 18, VIEW_W, 5, '#506480');
      rect(ctx, 0, 122, VIEW_W, 5, '#506480');

      // Glass walkway floor
      ditherRect(ctx, 0, 127, VIEW_W, VIEW_H - 127, '#284460', '#182c44');
      for (let gx = 20; gx < VIEW_W; gx += 36) {
        line(ctx, gx, 127, gx - 10, VIEW_H, '#55FFFF', 1);
      }

      // Giant vacuum decompression vent in the center-back!
      orect(ctx, 134, 48, 52, 52, '#383044');
      rect(ctx, 140, 54, 40, 40, '#100c18');
      for (let vy = 58; vy < 92; vy += 6) {
        rect(ctx, 142, vy, 36, 2, state.flags.sq2ShaftCleared ? '#55FF55' : '#FF5555');
      }
      drawAlertLight(ctx, 160, 36, time, !state.flags.sq2ShaftCleared);

      // Plunger stuck triumphantly to the glass wall once used!
      if (state.flags.sq2ShaftCleared) {
        orect(ctx, 114, 82, 10, 10, '#E83838');
        line(ctx, 106, 87, 114, 87, '#D89850', 2);
      }

      // Exits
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
              ? 'Zvon na záchod stále drží na skleněné stěně a vakuový ventil už je bezpečně zablokovaný! Můžeš volně projít k Vohaulovi.'
              : 'Dokonale hladká skleněná stěna vedle obřího nouzového vakuového ventilu! Jakmile vstoupíš doprostřed, senzor spustí dekompresi a vycucne tě do vesmíru — leda by ses dokázal ke sklu pevně přisát!'
          ),
        onDo: (api) => {
          if (api.state.flags.sq2ShaftCleared) {
            api.say('Vakuová past už je zneškodněná! Pokračuj na východ k Sludgovi Vohaulovi.');
            return;
          }
          if (api.hasItem('sq2_plunger')) {
            anchorWithPlunger(api);
          } else {
            api.say('Sklo je hladké jako led — holýma rukama se ho při dekompresi neudržíš! Potřebuješ nějakou silnou přísavku!');
          }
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
        id: 'to_corridor',
        name: 'Zpět na Hlavní chodbu (západ)',
        aliases: ['zapad', 'západ', 'zpet', 'zpět', 'chodba', 'west'],
        rect: { x: 0, y: 120, w: 28, h: 58 },
        walkTo: { x: 24, y: 152 },
        cursor: 'exit',
        walkLabel: 'Zpět na Hlavní chodbu',
        onLook: (api) => api.say('Návrat na Hlavní chodbu asteroidu.'),
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_corridor', { x: 274, y: 150 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq2_asteroid_corridor', { x: 274, y: 150 });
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
        ? 'Utíkej na západ zpět na Hlavní chodbu a odtud do Sektoru únikových kapslí!'
        : !s.flags.sq2ShaftCleared
          ? 'Použij Zvon na záchod (Plunžr) na hladkou skleněnou stěnu, abys přežil dekompresi!'
          : 'Vakuová past je vyřazená! Pokračuj na východ do Řídicího centra Sludga Vohaula!',
  },

  // 16. VOHAUL'S CONTROL CHAMBER (THE GRAND SHOWDOWN!)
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
          'ZÁBLESK! Zvětšovací paprsek tě vrátil do plné velikosti! Sludge Vohaul leží bezvládně ve svém trůnu a po celém asteroidu řve poplach autodestrukce!\n\nRychle utíkej na západ přes Skleněnou šachtu a Hlavní chodbu do Sektoru únikových kapslí!',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      drawAsteroidWall(ctx);

      // Giant back viewscreen showing planet Xenon
      orect(ctx, 56, 14, 208, 62, '#060c1a');
      for (let i = 0; i < 32; i++) {
        rect(ctx, 60 + ((i * 37) % 198), 18 + ((i * 19) % 52), 1, 1, '#FFFFFF');
      }
      circle(ctx, 218, 46, 20, '#0078C8');
      ellipse(ctx, 214, 42, 10, 4, '#55FF55');
      strokeRect(ctx, 56, 14, 208, 62, state.flags.sq2VohaulDead ? '#FF5555' : '#AA00AA');

      // Raised central villain dais & green life-support pipes
      orect(ctx, 118, 114, 88, 22, '#342c44');
      line(ctx, 128, 76, 142, 104, state.flags.sq2VohaulDead ? '#484858' : '#55FF55', 3);
      line(ctx, 196, 76, 182, 104, state.flags.sq2VohaulDead ? '#484858' : '#55FF55', 3);

      // Sludge Vohaul on his throne!
      drawVohaul(ctx, 162, 118, time, state.flags.sq2VohaulDead);

      // Shrink/Enlarge Ray Emitter Cannon on right console
      orect(ctx, 232, 86, 48, 36, '#404a60');
      rect(ctx, 240, 92, 24, 12, '#182438');
      circle(ctx, 226, 98, 6, state.flags.sq2VohaulDead ? '#55FFFF' : '#FF55FF');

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
          if (!api.state.flags.sq2VohaulDead) {
            triggerVohaulShrinkRay(api);
          } else {
            api.say('Už jsi zase normálně velký! Rychle uteč na západ směrem k únikovým kapslím!');
          }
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
        onLook: (api) => api.say('Cesta zpět přes Skleněnou šachtu na Hlavní chodbu.'),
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
        : 'Utíkej na západ přes Skleněnou šachtu na Hlavní chodbu a pak do Sektoru únikových kapslí!',
  },

  // 17. VOHAUL'S DESK - SHRUNKEN ROGER IN THE GLASS JAR! (ICONIC SQ2 CLIMAX!)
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
      // Giant macro view of Vohaul's metal desk!
      ditherRect(ctx, 0, 0, VIEW_W, 118, '#1a1628', '#100c1c');
      ditherRect(ctx, 0, 118, VIEW_W, VIEW_H - 118, '#4a5468', '#343e52');
      line(ctx, 0, 118, VIEW_W, 118, '#000000', 2);
      // Giant bolts on the metal desk
      circle(ctx, 24, 134, 5, '#68768c');
      circle(ctx, 296, 134, 5, '#68768c');

      // Glass Jar on the left (upright & trapping Roger, OR tipped over once escaped!)
      if (!state.flags.sq2JarEscaped) {
        orect(ctx, 50, 96, 48, 66, 'rgba(120, 220, 255, 0.28)', '#88F0FF');
        orect(ctx, 54, 88, 40, 10, '#808898');
        rect(ctx, 56, 100, 5, 56, 'rgba(255,255,255,0.4)');
      } else {
        // Tipped over open glass jar!
        orect(ctx, 22, 118, 54, 34, 'rgba(120, 220, 255, 0.22)', '#88F0FF');
        orect(ctx, 80, 134, 14, 24, '#808898');
      }

      // Giant Vohaul Life Support O2 Valve & Glowing Green Tube in the center!
      orect(ctx, 134, 24, 54, 96, '#384052');
      rect(ctx, 144, 30, 34, 62, state.flags.sq2VohaulDead ? '#1c1824' : '#104828');
      // Pulsing green O2 column
      if (!state.flags.sq2VohaulDead) {
        const h = 44 + Math.sin(time * 6) * 6;
        rect(ctx, 152, 92 - h, 18, h, '#55FF55');
        rect(ctx, 156, 92 - h, 6, h, '#AAFFAA');
      }
      // Big red shutoff valve wheel!
      circle(ctx, 161, 106, 11, '#000000');
      circle(ctx, 161, 106, 9, state.flags.sq2VohaulDead ? '#606878' : '#E83838');
      line(ctx, 154, 106, 168, 106, '#FFFF55', 2);
      line(ctx, 161, 99, 161, 113, '#FFFF55', 2);

      // Giant Enlarger Keyboard Terminal on the right!
      orect(ctx, 222, 54, 74, 68, '#303c54');
      rect(ctx, 228, 60, 62, 30, '#0c2030');
      rect(ctx, 234, 66, 48, 4, '#55FFFF');
      rect(ctx, 234, 74, 34, 4, state.flags.sq2VohaulDead ? '#55FF55' : '#FFFF55');
      // Giant keyboard keys
      for (let kx = 230; kx < 286; kx += 8) {
        rect(ctx, kx, 96, 6, 6, '#c8d4e0');
        rect(ctx, kx, 105, 6, 6, '#a0b0c4');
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
          api.state.vohaulTimer = 300; // 5-minute Asteroid Self-Destruct Countdown!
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
            api.say('Kdyby ses zvětšil teď, Vohaul by tě zase zmenšil (nebo rovnou rozstřílel)! Nejdřív mu zavři červený ventil podpory života uprostřed!');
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

  // 18. ASTEROID - ESCAPE POD BAY (TOXIC SMOKE + OXYGEN MASK!)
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
      drawAsteroidWall(ctx);
      drawAlertLight(ctx, 40, 30, time, true);
      drawAlertLight(ctx, 280, 30, time, true);

      // Escape Pod launching tube on the right!
      orect(ctx, 194, 42, 92, 96, '#384660');
      ditherRect(ctx, 204, 52, 72, 82, '#182438', '#101828');
      // Sleek white-and-cyan escape pod inside!
      poly(ctx, [[214, 128], [224, 66], [256, 66], [266, 128]], '#d8e4f0');
      poly(ctx, [[228, 74], [252, 74], [256, 94], [224, 94]], '#55FFFF');
      rect(ctx, 224, 102, 32, 18, '#384c68');
      rect(ctx, 236, 108, 8, 6, '#55FF55');

      // Swirls of toxic yellow-green smoke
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

  // 19. ENDING - ESCAPE POD & CRYO SLEEP CHAMBER (CLASSIC SQ2 -> SQ3 CLIFFHANGER!)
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
      // Cozy sci-fi escape pod interior
      ditherRect(ctx, 0, 0, VIEW_W, 126, '#222c44', '#161e32');
      ditherRect(ctx, 0, 126, VIEW_W, VIEW_H - 126, '#38445c', '#263044');

      // Large starfield window with glowing asteroid explosion aftermath!
      orect(ctx, 28, 18, 174, 78, '#040814');
      for (let i = 0; i < 45; i++) {
        rect(ctx, 32 + ((i * 43) % 166), 22 + ((i * 29) % 70), 1, 1, i % 3 === 0 ? '#55FFFF' : '#FFFFFF');
      }
      // Radiant exploding asteroid glow!
      const r = 16 + Math.sin(time * 5) * 4;
      circle(ctx, 114, 56, r + 10, 'rgba(255, 110, 20, 0.25)');
      circle(ctx, 114, 56, r, '#FF5520');
      circle(ctx, 114, 56, r * 0.55, '#FFFF55');
      circle(ctx, 114, 56, 4, '#FFFFFF');

      // Glowing Cyan Cryo-Sleep Chamber on the right!
      orect(ctx, 224, 44, 64, 92, '#3a4a68');
      ditherRect(ctx, 232, 52, 48, 76, '#14445c', '#0c2c40');
      rect(ctx, 238, 56, 10, 68, 'rgba(85, 255, 255, 0.35)');
      rect(ctx, 240, 36, 32, 6, '#55FFFF');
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
