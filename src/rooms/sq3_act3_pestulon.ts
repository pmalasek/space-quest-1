import { RoomDef } from '../types';
import {
  VIEW_H,
  VIEW_W,
  circle,
  drawAlertLight,
  ellipse,
  line,
  orect,
  poly,
  rect,
} from '../engine/pixel';
import { drawSceneImage } from '../engine/scenes';
import {
  drawAluminumMallard,
  drawCombatMech,
  drawElmoPugSprite,
  drawMetalFloor,
  drawScumSoftFighter,
  drawTwoGuysCelebration,
  drawTwoGuysInJello,
  vgaGradRect,
  vgaLightShaft,
  vgaRadialGlow,
  vgaStars,
} from '../engine/sq3_art';

// === REAL-TIME MECH ARENA SIMULATION STATE ===
const arenaSim = {
  playerX: 96,
  elmoX: 224,
  playerPunchT: 0,
  playerLaserT: 0,
  playerLaserCd: 0,
  playerShieldT: 0,
  playerShieldCd: 0,
  elmoState: 'stalk' as 'stalk' | 'telegraph_punch' | 'telegraph_laser' | 'attack_punch' | 'attack_laser' | 'recover',
  elmoTimer: 1.4,
  shakeT: 0,
  holdMove: 0 as -1 | 0 | 1,
  sparks: [] as Array<{ x: number; y: number; vx: number; vy: number; col: string; life: number }>,
  popups: [] as Array<{ x: number; y: number; text: string; col: string; life: number }>,
  finished: false,
};

function resetArenaSim(): void {
  arenaSim.playerX = 96;
  arenaSim.elmoX = 224;
  arenaSim.playerPunchT = 0;
  arenaSim.playerLaserT = 0;
  arenaSim.playerLaserCd = 0;
  arenaSim.playerShieldT = 0;
  arenaSim.playerShieldCd = 0;
  arenaSim.elmoState = 'stalk';
  arenaSim.elmoTimer = 1.4;
  arenaSim.shakeT = 0;
  arenaSim.holdMove = 0;
  arenaSim.sparks = [];
  arenaSim.popups = [];
  arenaSim.finished = false;
}

function spawnArenaSparks(x: number, y: number, col: string, count = 10): void {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 35 + Math.random() * 85;
    arenaSim.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20, col, life: 0.45 + Math.random() * 0.25 });
  }
}

// === REAL-TIME SPACE BATTLE TURRET SHOOTER STATE ===
interface SpaceFighter {
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: number; // 0.35 (far) -> 1.15 (close)
  fireTimer: number;
  flashT: number;
}

const spaceSim = {
  aimX: 160,
  aimY: 84,
  fighters: [] as SpaceFighter[],
  bolts: [] as Array<{ x1: number; y1: number; x2: number; y2: number; col: string; life: number }>,
  explosions: [] as Array<{ x: number; y: number; r: number; life: number }>,
  fireCd: 0,
  hitFlash: 0,
  hyperjumpT: 0,
  spawnRemaining: 6,
  finished: false,
};

function spawnSpaceFighter(): SpaceFighter {
  const fromLeft = Math.random() > 0.5;
  return {
    x: fromLeft ? 28 : 292,
    y: 34 + Math.random() * 68,
    vx: (fromLeft ? 1 : -1) * (46 + Math.random() * 34),
    vy: (Math.random() - 0.5) * 28,
    depth: 0.42,
    fireTimer: 2.2 + Math.random() * 1.4,
    flashT: 0,
  };
}

function resetSpaceSim(): void {
  spaceSim.aimX = 160;
  spaceSim.aimY = 84;
  spaceSim.bolts = [];
  spaceSim.explosions = [];
  spaceSim.fireCd = 0;
  spaceSim.hitFlash = 0;
  spaceSim.hyperjumpT = 0;
  spaceSim.spawnRemaining = 4;
  spaceSim.finished = false;
  spaceSim.fighters = [spawnSpaceFighter(), spawnSpaceFighter()];
}

export const SQ3_ACT3_ROOMS: RoomDef[] = [
  // 19. PESTULON - SCUMSOFT FORTRESS GATE
  {
    id: 'sq3_pestulon_landing',
    game: 'sq3',
    act: 3,
    title: 'Měsíc Pestulon – Brána ScumSoftu',
    subtitle: 'Přísně střežené sídlo zlé herní korporace',
    music: 'pestulon',
    walkBounds: { minX: 24, maxX: 294, minY: 122, maxY: 174, scaleMin: 0.84, scaleMax: 1.08 },
    defaultSpawn: { x: 74, y: 154 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_pestulon_landing')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 126, [
          [0, '#040810'],
          [0.6, '#0c1c26'],
          [1, '#162c34'],
        ]);
        vgaStars(ctx, 515, 65, 96, time);
        circle(ctx, 74, 48, 22, '#3a6078');
        ellipse(ctx, 74, 48, 38, 6, 'rgba(130, 210, 240, 0.45)');
        vgaGradRect(ctx, 0, 124, VIEW_W, VIEW_H - 124, [
          [0, '#2c424a'],
          [1, '#142026'],
        ]);
        orect(ctx, 166, 30, 146, 98, '#283240');
        rect(ctx, 174, 38, 130, 14, '#881828');
        orect(ctx, 218, 72, 46, 56, '#141c28');
      }
      // Live sweeping red security scanner beam over the ScumSoft fortress gate
      if (!state.flags.sq3BeltActive) {
        const beamX = 242 + Math.sin(time * 2.6) * 28;
        line(ctx, 242, 76, beamX, 126, 'rgba(255, 45, 70, 0.72)', 2);
        vgaRadialGlow(ctx, beamX, 126, 1, 10, 'rgba(255, 50, 70, 0.55)');
      }
      drawAluminumMallard(ctx, 72, 108, 0.94, true);
    },
    hotspots: [
      {
        id: 'scumsoft_gate',
        name: 'Hlavní bezpečnostní brána ScumSoftu →',
        aliases: ['brana', 'brána', 'vchod', 'dvere', 'dveře', 'scumsoft', 'zakladna', 'gate'],
        rect: { x: 204, y: 58, w: 80, h: 66 },
        walkTo: { x: 244, y: 132 },
        cursor: 'exit',
        walkLabel: 'Proniknout branou ScumSoftu',
        onLook: (api) =>
          api.say(
            'Hlavní brána korporace ScumSoft je chráněná smrtícím optickým skenerem! Bez maskování tě rozstřílí dřív, než uděláš dva kroky.'
          ),
        onWalk: (api) => {
          if (!api.state.flags.sq3BeltActive) {
            if (api.hasItem('sq3_invis_belt')) {
              api.state.flags.sq3BeltActive = true;
              api.state.flags.sq3GatePassed = true;
              api.playSfx('beep');
              api.addScore('sq3_use_invis_belt', 25, 'Aktivoval jsi Neviditelný pás a proklouzl branou! (+25 bodů)');
              api.say(
                'BZZZT! Zapnul jsi Terminátorův Neviditelný pás — Roger se rozplynul ve vzduchu a nepozorovaně proklouzl přímo skrz skenery do recepce ScumSoftu!',
                'Vypravěč',
                'narrator',
                () => api.goToRoom('sq3_scumsoft_lobby', { x: 48, y: 156 })
              );
              return;
            }
            api.die(
              'ODHALEN SKENEREM SCUMSOFTU!',
              'Bezpečnostní věže ScumSoftu tě okamžitě zaměřily a proměnily v hromádku teplého popela.',
              'Tip: Potřebuješ Terminátorův Neviditelný pás! Získáš ho na planetě Phleebhut v jeskyni obří sochy Moga.'
            );
            return;
          }
          api.playSfx('door');
          api.goToRoom('sq3_scumsoft_lobby', { x: 48, y: 156 });
        },
        onDo: (api) => {
          const self = SQ3_ACT3_ROOMS[0].hotspots[0];
          self.onWalk?.(api);
        },
        onUseItem: (api, item) => {
          if (item === 'sq3_invis_belt') {
            api.state.flags.sq3BeltActive = true;
            api.state.flags.sq3GatePassed = true;
            api.playSfx('beep');
            api.addScore('sq3_use_invis_belt', 25, 'Aktivoval jsi Neviditelný pás! (+25 bodů)');
            api.say(
              'Aktivoval jsi Neviditelný pás a jako duch jsi prošel hlavní branou ScumSoftu!',
              'Vypravěč',
              'narrator',
              () => api.goToRoom('sq3_scumsoft_lobby', { x: 48, y: 156 })
            );
            return true;
          }
          return false;
        },
      },
      {
        id: 'pestulon_ship',
        name: '← Zpět do Aluminum Mallardu',
        aliases: ['lod', 'loď', 'mallard', 'kokpit', 'zpet'],
        rect: { x: 14, y: 84, w: 114, h: 52 },
        walkTo: { x: 74, y: 142 },
        cursor: 'exit',
        walkLabel: 'Nastoupit do Aluminum Mallardu',
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_mallard_cockpit', { x: 160, y: 158 });
        },
      },
    ],
    hint: (s) =>
      !s.flags.sq3BeltTaken
        ? 'Brána je střežená lasery! Vrať se na planetu Phleebhut, poraz Terminátora v jeskyni Moga a seber jeho Neviditelný pás!'
        : 'Použij Neviditelný pás na hlavní bránu ScumSoftu (nebo na ni rovnou klikni) a pronikni dovnitř!',
  },

  // 20. SCUMSOFT - CORPORATE LOBBY
  {
    id: 'sq3_scumsoft_lobby',
    game: 'sq3',
    act: 3,
    title: 'ScumSoft – Recepce',
    subtitle: 'Sterilní korporátní hala a údržbářský výklenek',
    music: 'pestulon',
    walkBounds: { minX: 28, maxX: 292, minY: 134, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 48, y: 156 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_scumsoft_lobby')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 130, [
          [0, '#101828'],
          [0.5, '#1c2a40'],
          [1, '#26344a'],
        ]);
        drawMetalFloor(ctx, 128, '#283448', '#141a24');
        // Chrome pillars
        for (const px of [34, 122, 200]) {
          orect(ctx, px, 10, 14, 120, '#485870');
          rect(ctx, px + 3, 10, 3, 120, '#88a0bc');
        }
        // Janitor locker / coverall alcove on left
        orect(ctx, 56, 66, 50, 62, '#243044');
        if (!state.flags.sq3CoverallWorn) {
          orect(ctx, 70, 78, 22, 36, '#687488');
          rect(ctx, 75, 84, 12, 6, '#d83838');
        }
        // Ominous reception desk in center
        orect(ctx, 140, 94, 86, 36, '#1a2030');
        rect(ctx, 144, 98, 78, 4, '#d83040');
        // Security elevator doors on right
        orect(ctx, 256, 56, 48, 74, '#364458');
        rect(ctx, 262, 62, 17, 62, '#202a38');
        rect(ctx, 281, 62, 17, 62, '#202a38');
        drawAlertLight(ctx, 280, 48, time, !state.flags.sq3CoverallWorn);
      }
      // Subtle glowing janitor coverall hanging neatly inside the left supply closet!
      if (!state.flags.sq3CoverallWorn) {
        orect(ctx, 25, 74, 15, 24, '#5a687c', '#10141c');
        rect(ctx, 28, 76, 9, 4, '#d83848');
        rect(ctx, 27, 81, 11, 14, '#708096');
        rect(ctx, 31, 86, 3, 10, '#3a4658');
      }
    },
    hotspots: [
      {
        id: 'janitor_alcove',
        name: 'Údržbářská skříňka s kombinézou ScumSoftu',
        aliases: ['skrinka', 'skříňka', 'kombineza', 'kombinéza', 'oblek', 'uniforma', 'prevlek'],
        rect: { x: 4, y: 56, w: 52, h: 72 },
        walkTo: { x: 44, y: 138 },
        doLabel: (s) => (s.flags.sq3CoverallWorn ? 'Prohlédnout skříňku' : 'Obléknout kombinézu ScumSoftu'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq3CoverallWorn
              ? 'Skříňka je prázdná — šedou kombinézu údržbáře ScumSoftu už máš na sobě!'
              : 'Visí tu čistá šedá údržbářská kombinéza korporace ScumSoft! Perfektní přestrojení pro pohyb mezi kancelářemi.'
          ),
        onDo: (api) => {
          if (api.state.flags.sq3CoverallWorn) {
            api.say('Převlek už máš na sobě — vypadáš jako vzorný korporátní uklízeč!');
            return;
          }
          api.state.flags.sq3CoverallWorn = true;
          api.state.roger.outfit = 'scumsoft';
          api.giveItem('sq3_scumsoft_coverall');
          api.playSfx('pickup');
          api.addScore('sq3_wear_coverall', 15, 'Převlékl ses za údržbáře ScumSoftu (+15 bodů)');
          api.say('Bleskově sis navlékl šedou kombinézu ScumSoftu! Neviditelný pás se už vybil, ale v tomhle převleku tě stráže u výtahu nechají projít.');
        },
      },
      {
        id: 'scumsoft_elevator',
        name: 'Výtah do Kancelářských kójí →',
        aliases: ['vytah', 'výtah', 'dvere', 'dveře', 'kancelare', 'kóje', 'vpravo'],
        rect: { x: 260, y: 50, w: 58, h: 76 },
        walkTo: { x: 282, y: 136 },
        cursor: 'exit',
        walkLabel: 'Vyjet výtahem do Kanceláří',
        onWalk: (api) => {
          if (!api.state.flags.sq3CoverallWorn) {
            api.say('Baterie Neviditelného pásu právě klesla na nulu! Než vejdeš do výtahu plného zaměstnanců, převlékni se u skříňky vlevo do údržbářské kombinézy!');
            return;
          }
          api.playSfx('door');
          api.goToRoom('sq3_scumsoft_corridor', { x: 42, y: 156 });
        },
        onDo: (api) => {
          const self = SQ3_ACT3_ROOMS[1].hotspots[1];
          self.onWalk?.(api);
        },
      },
      {
        id: 'lobby_back',
        name: '← Zpět před Bránu ScumSoftu',
        aliases: ['ven', 'zpet', 'vlevo'],
        rect: { x: 0, y: 78, w: 26, h: 96 },
        walkTo: { x: 24, y: 152 },
        cursor: 'exit',
        walkLabel: 'Vyjít před bránu',
        onWalk: (api) => api.goToRoom('sq3_pestulon_landing', { x: 230, y: 152 }),
      },
    ],
    hint: (s) =>
      !s.flags.sq3CoverallWorn
        ? 'Otevři skříňku vlevo a převlékni se do údržbářské kombinézy ScumSoftu!'
        : 'V převleku údržbáře nastup do výtahu vpravo a vyjeď do patra s kancelářskými kójemi.',
  },

  // 21. SCUMSOFT - CUBICLE MAZE & PHOTOCOPIER
  {
    id: 'sq3_scumsoft_corridor',
    game: 'sq3',
    act: 3,
    title: 'ScumSoft – Kancelářské kóje',
    subtitle: 'Labyrint vyčerpaných programátorů a tajná kopírka',
    music: 'pestulon',
    walkBounds: { minX: 26, maxX: 294, minY: 134, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 42, y: 156 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_scumsoft_corridor')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 130, [
          [0, '#141e2c'],
          [0.6, '#243246'],
          [1, '#2c3a4e'],
        ]);
        drawMetalFloor(ctx, 128, '#384458', '#1a222e');
        // Fluorescent ceiling lights
        rect(ctx, 48, 8, 84, 5, '#d8f4ff');
        rect(ctx, 188, 8, 84, 5, '#d8f4ff');
        // Rows of grey cubicles with glowing green CRT screens
        for (const cx of [108, 174]) {
          orect(ctx, cx, 68, 56, 58, '#465468');
          orect(ctx, cx + 10, 80, 22, 16, '#142820');
          rect(ctx, cx + 13, 83, 16, 10, Math.sin(time * 4 + cx) > 0 ? '#40f088' : '#28c068');
        }
        // Sci-fi photocopier on left!
        orect(ctx, 36, 78, 50, 50, '#5a687c');
        rect(ctx, 40, 82, 42, 6, '#55ffff');
        rect(ctx, 44, 96, 16, 10, '#202834');
        // Rolling supply cart with Jello-Vaporizer!
        orect(ctx, 238, 100, 34, 28, '#4a5868');
        if (!state.flags.sq3VaporizerTaken) {
          vgaRadialGlow(ctx, 255, 96, 2, 16, 'rgba(85, 255, 136, 0.5)');
          orect(ctx, 245, 92, 20, 8, '#387858');
          rect(ctx, 260, 93, 5, 6, '#55ff88');
        }
        // Executive Office door on far right
        orect(ctx, 278, 58, 38, 72, '#682030');
        rect(ctx, 284, 66, 26, 12, '#f0c838');
      }
      // Crisp glowing Jello-Vaporizer sitting on top of the rolling maintenance cart!
      if (!state.flags.sq3VaporizerTaken) {
        const pulse = 0.55 + Math.sin(time * 6) * 0.35;
        vgaRadialGlow(ctx, 246, 94, 2, 14, `rgba(85, 255, 136, ${pulse * 0.5})`);
        orect(ctx, 236, 91, 16, 6, '#387858', '#101820');
        rect(ctx, 248, 92, 6, 4, '#55ff88');
        rect(ctx, 239, 96, 4, 5, '#263444');
      }
    },
    hotspots: [
      {
        id: 'photocopier',
        name: 'Korporátní fotokopírka ScumSoftu',
        aliases: ['kopirka', 'kopírka', 'xerox', 'stroj', 'copier', 'fotka'],
        rect: { x: 4, y: 72, w: 62, h: 70 },
        walkTo: { x: 70, y: 144 },
        doLabel: 'Použít kopírku',
        onLook: (api) =>
          api.say(
            'Vysoce přesná xeroxová kopírka ScumSoftu! Dokáže udělat věrnou kopii čehokoliv v měřítku 1:1 — třeba portrétu CEO Elma Puga!'
          ),
        onDo: (api) => {
          if (api.state.flags.sq3CopyPassMade) {
            api.say('Kopie obličeje Elma Puga už máš hotovou! Použij ji na skener v Elmově kanceláři.');
            return;
          }
          if (api.hasItem('sq3_elmo_photo')) {
            api.state.flags.sq3CopyPassMade = true;
            api.giveItem('sq3_copy_pass');
            api.playSfx('beep');
            api.addScore('sq3_copy_elmo', 20, 'Vyrobil jsi kopii obličeje Elma Puga (+20 bodů)');
            api.say(
              'BZZZZT! ZÁBLESK! Z kopírky vyjel dokonalý sken obličeje CEO Elma Puga v měřítku 1:1! Tímhle snadno oklameš biometrický skener u žaláře!',
              'Vypravěč',
              'narrator'
            );
          } else {
            api.say('Zatím nemáš co okopírovat! Podívej se nejdřív do kanceláře CEO Elma Puga vpravo.');
          }
        },
        onUseItem: (api, item) => {
          if (item === 'sq3_elmo_photo' && !api.state.flags.sq3CopyPassMade) {
            api.state.flags.sq3CopyPassMade = true;
            api.giveItem('sq3_copy_pass');
            api.playSfx('beep');
            api.addScore('sq3_copy_elmo', 20, 'Vyrobil jsi kopii obličeje Elma Puga (+20 bodů)');
            api.say('ZÁBLESK! Máš perfektní kopii obličeje Elma Puga! Teď se vrať do jeho kanceláře a použij ji na biometrický skener!');
            return true;
          }
          return false;
        },
      },
      {
        id: 'jello_vaporizer',
        name: 'Jello-Vaporizér na vozíku',
        aliases: ['vaporizer', 'vaporizér', 'vozik', 'vozík', 'zbran', 'zbraň', 'zele', 'želé'],
        rect: { x: 224, y: 82, w: 48, h: 54 },
        walkTo: { x: 244, y: 142 },
        visible: (s) => !s.flags.sq3VaporizerTaken,
        doLabel: 'Sebrat Jello-Vaporizér',
        onLook: (api) =>
          api.say('Na technickém vozíku leží experimentální „Jello-Vaporizér“! Štítek hlásá: „Okamžitě rozpouští stázové želé všech příchutí.“'),
        onDo: (api) => {
          api.state.flags.sq3VaporizerTaken = true;
          api.giveItem('sq3_vaporizer');
          api.addScore('sq3_take_vaporizer', 20, 'Získal jsi Jello-Vaporizér (+20 bodů)');
          api.say('Popadl jsi Jello-Vaporizér! Tohle se bude sakra hodit při osvobozování Dvou chlapíků z Andromedy!');
        },
      },
      {
        id: 'to_elmo_office',
        name: 'Dveře do kanceláře CEO Elma Puga →',
        aliases: ['kancelar', 'kancelář', 'elmo', 'ceo', 'dvere', 'dveře', 'vpravo'],
        rect: { x: 274, y: 34, w: 46, h: 106 },
        walkTo: { x: 286, y: 144 },
        cursor: 'exit',
        walkLabel: 'Vejít do kanceláře Elma Puga',
        onWalk: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_scumsoft_office', { x: 46, y: 156 });
        },
        onDo: (api) => {
          api.playSfx('door');
          api.goToRoom('sq3_scumsoft_office', { x: 46, y: 156 });
        },
      },
      {
        id: 'corridor_back',
        name: '← Zpět výtahem do Recepce',
        aliases: ['zpet', 'zpět', 'recepce', 'vytah', 'vlevo'],
        rect: { x: 0, y: 78, w: 26, h: 96 },
        walkTo: { x: 24, y: 152 },
        cursor: 'exit',
        walkLabel: 'Zpět do Recepce',
        onWalk: (api) => api.goToRoom('sq3_scumsoft_lobby', { x: 266, y: 150 }),
      },
    ],
    hint: (s) => {
      if (!s.flags.sq3VaporizerTaken) return 'Seber z vozíku vpravo experimentální Jello-Vaporizér!';
      if (!s.flags.sq3ElmoPhotoTaken) return 'Vejdi dveřmi vpravo do kanceláře CEO Elma Puga a vezmi jeho portrét ze zdi!';
      if (!s.flags.sq3CopyPassMade) return 'Použij Portrét Elma Puga na fotokopírku vlevo a vyrob věrnou kopii jeho obličeje!';
      return 'Máš kopii obličeje i Jello-Vaporizér! Vrať se doprava do kanceláře Elma Puga a odemkni tajný žalář!';
    },
  },

  // 22. SCUMSOFT - CEO ELMO PUG'S OFFICE
  {
    id: 'sq3_scumsoft_office',
    game: 'sq3',
    act: 3,
    title: 'Kancelář CEO Elma Puga',
    subtitle: 'Ředitelna ScumSoftu a biometrický skener žaláře',
    music: 'pestulon',
    walkBounds: { minX: 28, maxX: 292, minY: 134, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 46, y: 156 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_scumsoft_office')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 130, [
          [0, '#180c1c'],
          [0.5, '#341428'],
          [1, '#441c2c'],
        ]);
        // Panoramic window overlooking Pestulon
        orect(ctx, 36, 18, 128, 56, '#08121c');
        vgaStars(ctx, 616, 25, 70, time);
        circle(ctx, 84, 40, 12, '#3c6880');

        // Plush executive crimson carpet
        vgaGradRect(ctx, 0, 126, VIEW_W, VIEW_H - 126, [
          [0, '#5a1828'],
          [1, '#2c0c14'],
        ]);
        // Framed portrait of Elmo Pug on wall!
        if (!state.flags.sq3ElmoPhotoTaken) {
          orect(ctx, 182, 26, 36, 46, '#d8a838');
          rect(ctx, 186, 30, 28, 38, '#283850');
          circle(ctx, 200, 44, 7, '#f0c098');
          rect(ctx, 193, 52, 14, 12, '#982038');
        }
        // Massive obsidian CEO desk
        orect(ctx, 108, 92, 108, 38, '#1a1e2a');
        rect(ctx, 114, 96, 96, 4, '#d83848');
        // Biometric Face Scanner & Vault Door on right!
        orect(ctx, 252, 54, 52, 76, '#303a4c');
        rect(ctx, 258, 60, 40, 64, state.flags.sq3VaultUnlocked ? '#102820' : '#181c28');
        orect(ctx, 236, 84, 14, 20, '#202838');
        rect(ctx, 239, 88, 8, 12, state.flags.sq3VaultUnlocked ? '#55ff88' : '#ff3838');
      }
      // Ornate gold-framed portrait of CEO Elmo Pug hanging directly under the wall spotlight!
      if (!state.flags.sq3ElmoPhotoTaken) {
        orect(ctx, 192, 26, 36, 46, '#c89428', '#1c1208');
        rect(ctx, 194, 28, 32, 42, '#f0c850');
        orect(ctx, 196, 30, 28, 38, '#1e283c', '#583810');
        // Elmo Pug painted bust inside frame
        rect(ctx, 200, 52, 20, 15, '#8e1c30'); // crimson suit
        rect(ctx, 207, 52, 6, 12, '#f4f4fc'); // shirt
        rect(ctx, 209, 53, 2, 9, '#f0c830'); // gold tie
        circle(ctx, 210, 44, 7, '#f0c098'); // face
        rect(ctx, 203, 36, 14, 4, '#241610'); // slicked hair
        rect(ctx, 206, 43, 2, 2, '#14141c');
        rect(ctx, 212, 43, 2, 2, '#14141c');
        rect(ctx, 207, 48, 6, 1, '#782828'); // smug smirk
      }
    },
    hotspots: [
      {
        id: 'elmo_portrait',
        name: 'Portrét CEO Elma Puga',
        aliases: ['portret', 'portrét', 'obraz', 'fotka', 'elmo', 'picture'],
        rect: { x: 186, y: 24, w: 48, h: 54 },
        walkTo: { x: 208, y: 136 },
        visible: (s) => !s.flags.sq3ElmoPhotoTaken,
        doLabel: 'Sundat portrét Elma Puga',
        onLook: (api) => api.say('Samolibý olejový portrét ředitele ScumSoftu Elma Puga. Elmo má zrovna poradu, takže kancelář je prázdná!'),
        onDo: (api) => {
          api.state.flags.sq3ElmoPhotoTaken = true;
          api.giveItem('sq3_elmo_photo');
          api.addScore('sq3_take_elmo_photo', 15, 'Sebral jsi portrét CEO Elma Puga (+15 bodů)');
          api.say('Sundal jsi ze zdi portrét Elma Puga! Na fotokopírce v kancelářských kójích z něj uděláš perfektní klíč k biometrickému skeneru!');
        },
      },
      {
        id: 'vault_scanner',
        name: 'Biometrický skener & Dveře do Žaláře →',
        aliases: ['skener', 'dvere', 'dveře', 'zalar', 'žalář', 'trezor', 'vault', 'scanner'],
        rect: { x: 264, y: 22, w: 56, h: 100 },
        walkTo: { x: 274, y: 136 },
        cursor: 'exit',
        doLabel: (s) => (s.flags.sq3VaultUnlocked ? 'Vejít do Žaláře Andromedy' : 'Oklamat biometrický skener'),
        walkLabel: 'Vejít do Žaláře',
        onLook: (api) =>
          api.say(
            api.state.flags.sq3VaultUnlocked
              ? 'Dveře do tajného podzemního žaláře jsou otevřené!'
              : 'Biometrický skener obličeje hlídá vstup do tajného žaláře: „PŘÍSTUP POVOLEN POUZE CEO ELMU PUGOVI!“'
          ),
        onWalk: (api) => {
          if (api.state.flags.sq3VaultUnlocked) {
            api.playSfx('door');
            api.goToRoom('sq3_scumsoft_vault', { x: 46, y: 156 });
            return;
          }
          if (api.hasItem('sq3_copy_pass')) {
            api.state.flags.sq3VaultUnlocked = true;
            api.playSfx('beep');
            api.addScore('sq3_unlock_vault', 20, 'Oklamal jsi biometrický skener! (+20 bodů)');
            api.say(
              'PÍP! „IDENTITA POTVRZENA: VÍTEJTE, PANE PUGU!“ Dveře do tajného žaláře Dvou chlapíků z Andromedy se s syčením otevřely!',
              'Biometrický skener',
              'computer',
              () => api.goToRoom('sq3_scumsoft_vault', { x: 46, y: 156 })
            );
          } else {
            api.say('„PŘÍSTUP ZAMÍTNUT! NEJSTE ELMO PUG!“ Musíš získat věrnou kopii Elmova obličeje (sundej jeho portrét ze zdi a okopíruj ho vedle v kójích!).');
          }
        },
        onDo: (api) => {
          const self = SQ3_ACT3_ROOMS[3].hotspots[1];
          self.onWalk?.(api);
        },
        onUseItem: (api, item) => {
          if (item === 'sq3_copy_pass' && !api.state.flags.sq3VaultUnlocked) {
            api.state.flags.sq3VaultUnlocked = true;
            api.playSfx('beep');
            api.addScore('sq3_unlock_vault', 20, 'Oklamal jsi biometrický skener! (+20 bodů)');
            api.say(
              'PÍP! Skener naletěl na xeroxovou kopii Elmova obličeje! Cesta do žaláře je volná!',
              'Biometrický skener',
              'computer',
              () => api.goToRoom('sq3_scumsoft_vault', { x: 46, y: 156 })
            );
            return true;
          }
          return false;
        },
      },
      {
        id: 'office_back',
        name: '← Zpět do Kancelářských kójí',
        aliases: ['zpet', 'zpět', 'koje', 'kóje', 'vlevo'],
        rect: { x: 0, y: 78, w: 26, h: 96 },
        walkTo: { x: 24, y: 152 },
        cursor: 'exit',
        walkLabel: 'Zpět do Kancelářských kójí',
        onWalk: (api) => api.goToRoom('sq3_scumsoft_corridor', { x: 270, y: 150 }),
      },
    ],
    hint: (s) => {
      if (!s.flags.sq3ElmoPhotoTaken) return 'Sundej ze zdi portrét CEO Elma Puga!';
      if (!s.flags.sq3CopyPassMade) return 'Vrať se doleva do Kancelářských kójí a okopíruj portrét Elma Puga na fotokopírce!';
      return 'Přilož Kopii obličeje Elma Puga k biometrickému skeneru vpravo a zachraň Dva chlapíky z Andromedy!';
    },
  },

  // 23. SCUMSOFT - TWO GUYS FROM ANDROMEDA JELLO VAULT!
  {
    id: 'sq3_scumsoft_vault',
    game: 'sq3',
    act: 3,
    title: 'Žalář Dvou chlapíků z Andromedy',
    subtitle: 'Mark Crowe & Scott Murphy uvěznění ve stázovém želé!',
    music: 'pestulon',
    walkBounds: { minX: 28, maxX: 292, minY: 136, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 46, y: 156 },
    onEnter: (api) => {
      if (!api.state.flags.sq3GuysRescued) {
        api.say(
          'Tady jsou!! DVA CHLAPÍCI Z ANDROMEDY — tvůrci tvého vesmíru — visí nad energetickou jámou uvnitř obří nádrže ze zeleného stázového želé!\n\nPoužij Jello-Vaporizér na nádrž nebo její generátor a osvoboď je!',
          'Vypravěč',
          'narrator'
        );
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_scumsoft_vault')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 134, [
          [0, '#0a1618'],
          [0.5, '#142828'],
          [1, '#241428'],
        ]);
        vgaLightShaft(ctx, 176, 0, 176, 136, 48, 120, 'rgba(60, 255, 130, 0.12)');
        drawMetalFloor(ctx, 130, '#2a3842', '#121820');
        // Stasis generator console on left
        orect(ctx, 56, 86, 44, 44, '#384658');
        rect(ctx, 62, 92, 32, 14, '#102820');
        rect(ctx, 66, 96, 24, 6, state.flags.sq3GuysRescued ? '#ff4040' : '#55ff88');
      }
      drawTwoGuysInJello(ctx, 178, 66, time, state.flags.sq3GuysRescued);
      if (state.flags.sq3GuysRescued) {
        drawElmoPugSprite(ctx, 260, 154, time);
      }
    },
    hotspots: [
      {
        id: 'jello_tank',
        name: 'Nádrž se stázovým želé (Dva chlapíci z Andromedy)',
        aliases: ['nadrz', 'nádrž', 'zele', 'želé', 'chlapici', 'chlapíci', 'andromeda', 'mark', 'scott', 'jello', 'konzole', 'generator'],
        rect: { x: 136, y: 24, w: 84, h: 88 },
        walkTo: { x: 172, y: 148 },
        doLabel: (s) => (s.flags.sq3GuysRescued ? 'Prázdná nádrž' : 'Rozpustit želé Jello-Vaporizérem!'),
        onLook: (api) =>
          api.say(
            api.state.flags.sq3GuysRescued
              ? 'Nádrž je prázdná — Dva chlapíci z Andromedy jsou volní!'
              : 'Mark a Scott zoufale mávají skrz průhledné zelené želé! Jediná věc, která to rozpustí, je Jello-Vaporizér!'
          ),
        onDo: (api) => {
          if (api.state.flags.sq3GuysRescued) {
            api.say('Chlapíci jsou už volní — ale Elmo Pug ti zablokoval cestu a vyzývá tě do Arény bojových mechů!');
            return;
          }
          if (!api.hasItem('sq3_vaporizer')) {
            api.say('Bez Jello-Vaporizéru želé nerozpustíš! Najdeš ho na vozíku v Kancelářských kójích.');
            return;
          }
          api.state.flags.sq3GuysRescued = true;
          api.playSfx('laser');
          api.addScore('sq3_rescue_guys', 35, 'Osvobodil jsi Dva chlapíky z Andromedy! (+35 bodů)');
          api.say(
            'ZAAAAP!! Jello-Vaporizér během vteřiny proměnil celé stázové želé v neškodnou limetkovou páru! Mark a Scott dopadli na lávku a vděčně ti třesou rukou!\n\n„Díky, Rogere! Teď rychle k lodi!“\n\nV tu chvíli ale vtrhl CEO ELMO PUG: „NIKAM NEJDETE! VYZÝVÁM TĚ NA SOUBOJ V ARÉNĚ NUKEM DUKEM ROBOTS!“',
            'CEO Elmo Pug',
            'elmo',
            () => {
              api.state.hazard.sq3PlayerMechHp = 100;
              api.state.hazard.sq3ElmoMechHp = 100;
              api.goToRoom('sq3_scumsoft_arena', { x: 160, y: 158 });
            }
          );
        },
        onUseItem: (api, item) => {
          if (item === 'sq3_vaporizer' && !api.state.flags.sq3GuysRescued) {
            const self = SQ3_ACT3_ROOMS[4].hotspots[0];
            self.onDo?.(api);
            return true;
          }
          return false;
        },
      },
      {
        id: 'vault_back',
        name: '← Zpět do Kanceláře Elma Puga',
        aliases: ['zpet', 'zpět', 'kancelar', 'vlevo'],
        rect: { x: 0, y: 78, w: 26, h: 96 },
        walkTo: { x: 24, y: 152 },
        cursor: 'exit',
        walkLabel: 'Zpět do Kanceláře',
        onWalk: (api) => api.goToRoom('sq3_scumsoft_office', { x: 244, y: 150 }),
      },
    ],
    hint: (s) =>
      !s.flags.sq3VaporizerTaken
        ? 'Vrať se do Kancelářských kójí a seber z vozíku Jello-Vaporizér!'
        : 'Použij Jello-Vaporizér na zelenou nádrž s Dvěma chlapíky z Andromedy!',
  },

  // 24. SCUMSOFT - NUKEM DUKEM MECH ARENA (REAL-TIME 60 FPS BOSS FIGHT!)
  {
    id: 'sq3_scumsoft_arena',
    game: 'sq3',
    act: 3,
    title: 'Aréna bojových mechů (Nukem Dukem)',
    subtitle: 'Akční souboj obřích robotů v reálném čase!',
    music: 'arena',
    walkBounds: { minX: 120, maxX: 200, minY: 146, maxY: 170, scaleMin: 0.9, scaleMax: 1.0 },
    defaultSpawn: { x: 160, y: 158 },
    hideRoger: true,
    isMinigame: true,
    onEnter: (api) => {
      api.state.hazard.sq3PlayerMechHp = 100;
      api.state.hazard.sq3ElmoMechHp = 100;
      resetArenaSim();
      api.say(
        'Vítej v ARÉNĚ NUKEM DUKEM ROBOTS!\n\n• Pohyb: šipky ←/→ (nebo A/D)\n• 🥊 PĚST [Mezerník / Z]: drtivý úder zblízka (-22 HP)\n• ⚡ PLAZMOVÝ LASER [X]: výstřel na dálku (-18 HP)\n• 🛡️ ENERGETICKÝ ŠTÍT [C / Shift]: vykryje Elmův nabíjený útok, odrazí mu -10 HP a opraví +8 HP!\n\nSleduj žluté varování, kdy Elmo nabíjí útok — a rozmlať ho na šrot!',
        'Komentátor Arény',
        'boss'
      );
    },
    onKeyDown: (api, key) => {
      if (arenaSim.finished) return true;
      const triggerPunch = () => {
        if (arenaSim.playerPunchT > 0) return;
        arenaSim.playerPunchT = 0.28;
        api.playSfx('explosion');
        const dist = Math.abs(arenaSim.elmoX - arenaSim.playerX);
        if (dist <= 92) {
          api.state.hazard.sq3ElmoMechHp = Math.max(0, api.state.hazard.sq3ElmoMechHp - 22);
          arenaSim.elmoX = Math.min(266, arenaSim.elmoX + 20);
          arenaSim.shakeT = 0.16;
          spawnArenaSparks(arenaSim.elmoX - 18, 92, '#78e8ff', 14);
          arenaSim.popups.push({ x: arenaSim.elmoX, y: 60, text: '-22 PĚST!', col: '#78f0ff', life: 0.8 });
        } else {
          arenaSim.popups.push({ x: arenaSim.playerX + 28, y: 74, text: 'MOC DALEKO!', col: '#ffd860', life: 0.65 });
        }
      };
      const triggerLaser = () => {
        if (arenaSim.playerLaserCd > 0) return;
        arenaSim.playerLaserT = 0.24;
        arenaSim.playerLaserCd = 1.25;
        api.playSfx('laser');
        api.state.hazard.sq3ElmoMechHp = Math.max(0, api.state.hazard.sq3ElmoMechHp - 18);
        arenaSim.shakeT = 0.12;
        spawnArenaSparks(arenaSim.elmoX - 12, 86, '#55ffff', 12);
        arenaSim.popups.push({ x: arenaSim.elmoX, y: 56, text: '-18 LASER!', col: '#55ffff', life: 0.8 });
      };
      const triggerShield = () => {
        if (arenaSim.playerShieldCd > 0) return;
        arenaSim.playerShieldT = 1.05;
        arenaSim.playerShieldCd = 2.2;
        api.playSfx('beep');
        arenaSim.popups.push({ x: arenaSim.playerX, y: 58, text: '🛡️ ŠTÍT AKTIVNÍ!', col: '#66ff99', life: 0.8 });
      };

      if (key === ' ' || key === 'z') { triggerPunch(); return true; }
      if (key === 'x') { triggerLaser(); return true; }
      if (key === 'c' || key === 'shift') { triggerShield(); return true; }
      return false;
    },
    onPointerDown: (api, x, y, button) => {
      if (button !== 0 || arenaSim.finished) return false;
      // Sleek bottom arcade bar buttons (y >= 146)
      if (y >= 146) {
        if (x < 54) { arenaSim.holdMove = -1; return true; }
        if (x < 104) { arenaSim.holdMove = 1; return true; }
        if (x < 176) { SQ3_ACT3_ROOMS[5].onKeyDown?.(api, ' '); return true; }
        if (x < 248) { SQ3_ACT3_ROOMS[5].onKeyDown?.(api, 'x'); return true; }
        SQ3_ACT3_ROOMS[5].onKeyDown?.(api, 'c');
        return true;
      }
      // Clicking directly on Elmo fires laser if far or punches if close!
      if (Math.abs(x - arenaSim.elmoX) < 42 && y > 45 && y < 138) {
        const dist = Math.abs(arenaSim.elmoX - arenaSim.playerX);
        SQ3_ACT3_ROOMS[5].onKeyDown?.(api, dist <= 92 ? ' ' : 'x');
        return true;
      }
      return true;
    },
    onPointerUp: () => {
      arenaSim.holdMove = 0;
    },
    onUpdate: (api, dt) => {
      if (arenaSim.finished) return;

      // Cooldowns & timers
      arenaSim.playerPunchT = Math.max(0, arenaSim.playerPunchT - dt);
      arenaSim.playerLaserT = Math.max(0, arenaSim.playerLaserT - dt);
      arenaSim.playerLaserCd = Math.max(0, arenaSim.playerLaserCd - dt);
      arenaSim.playerShieldT = Math.max(0, arenaSim.playerShieldT - dt);
      arenaSim.playerShieldCd = Math.max(0, arenaSim.playerShieldCd - dt);
      arenaSim.shakeT = Math.max(0, arenaSim.shakeT - dt);

      // Player mech movement
      let move = arenaSim.holdMove;
      if (api.isKeyDown('arrowleft') || api.isKeyDown('a')) move = -1;
      if (api.isKeyDown('arrowright') || api.isKeyDown('d')) move = 1;
      arenaSim.playerX = Math.max(50, Math.min(arenaSim.elmoX - 58, arenaSim.playerX + move * 95 * dt));

      // Check victory!
      if (api.state.hazard.sq3ElmoMechHp <= 0) {
        arenaSim.finished = true;
        api.state.flags.sq3ArenaWon = true;
        api.playSfx('explosion');
        api.addScore('sq3_win_arena', 40, 'Rozdrtil jsi Elma Puga v Aréně mechů! (+40 bodů)');
        api.say(
          'K.O.!! Tvůj modrý bojový mech poslal Elma Puga v spršce jisker k zemi!\n\nMark a Scott už nastartovali Aluminum Mallard — rychle na palubu, stíhačky ScumSoftu už startují!',
          'Vítězství v Aréně!',
          'andromeda',
          () => {
            api.state.hazard.sq3FightersLeft = 6;
            api.state.hazard.sq3ShipShields = 100;
            api.goToRoom('sq3_space_battle', { x: 160, y: 158 });
          }
        );
        return;
      }

      // Elmo AI state machine (stalk -> telegraph -> attack -> recover)
      arenaSim.elmoTimer -= dt;
      const dist = arenaSim.elmoX - arenaSim.playerX;

      if (arenaSim.elmoState === 'stalk') {
        const desiredDist = 78;
        if (dist > desiredDist + 6) arenaSim.elmoX -= 54 * dt;
        else if (dist < desiredDist - 10) arenaSim.elmoX += 42 * dt;
        arenaSim.elmoX = Math.max(arenaSim.playerX + 58, Math.min(272, arenaSim.elmoX));
        if (arenaSim.elmoTimer <= 0) {
          arenaSim.elmoState = dist <= 96 && Math.random() > 0.45 ? 'telegraph_punch' : 'telegraph_laser';
          arenaSim.elmoTimer = 0.78; // generous clear telegraph window to block or dodge!
          api.playSfx('alarm');
        }
      } else if (arenaSim.elmoState === 'telegraph_punch' && arenaSim.elmoTimer <= 0) {
        arenaSim.elmoState = 'attack_punch';
        arenaSim.elmoTimer = 0.3;
        api.playSfx('explosion');
        if (arenaSim.elmoX - arenaSim.playerX <= 98) {
          if (arenaSim.playerShieldT > 0) {
            api.state.hazard.sq3PlayerMechHp = Math.min(100, api.state.hazard.sq3PlayerMechHp + 8);
            api.state.hazard.sq3ElmoMechHp = Math.max(0, api.state.hazard.sq3ElmoMechHp - 10);
            spawnArenaSparks(arenaSim.playerX + 22, 92, '#66ff99', 14);
            arenaSim.popups.push({ x: arenaSim.playerX, y: 52, text: '🛡️ BLOK! +8 HP / -10 ELMO', col: '#66ff99', life: 0.9 });
          } else {
            api.state.hazard.sq3PlayerMechHp = Math.max(0, api.state.hazard.sq3PlayerMechHp - 18);
            arenaSim.playerX = Math.max(48, arenaSim.playerX - 20);
            arenaSim.shakeT = 0.2;
            spawnArenaSparks(arenaSim.playerX + 12, 92, '#ff5050', 14);
            arenaSim.popups.push({ x: arenaSim.playerX, y: 56, text: '-18 ZÁSAH!', col: '#ff5868', life: 0.85 });
          }
        } else {
          arenaSim.popups.push({ x: arenaSim.playerX, y: 60, text: 'UHNAL JSI!', col: '#ffe866', life: 0.7 });
        }
      } else if (arenaSim.elmoState === 'telegraph_laser' && arenaSim.elmoTimer <= 0) {
        arenaSim.elmoState = 'attack_laser';
        arenaSim.elmoTimer = 0.3;
        api.playSfx('laser');
        if (arenaSim.playerShieldT > 0) {
          api.state.hazard.sq3PlayerMechHp = Math.min(100, api.state.hazard.sq3PlayerMechHp + 8);
          api.state.hazard.sq3ElmoMechHp = Math.max(0, api.state.hazard.sq3ElmoMechHp - 10);
          spawnArenaSparks(arenaSim.playerX + 24, 86, '#66ff99', 14);
          arenaSim.popups.push({ x: arenaSim.playerX, y: 52, text: '🛡️ ODRAZ LASERU!', col: '#66ff99', life: 0.9 });
        } else {
          api.state.hazard.sq3PlayerMechHp = Math.max(0, api.state.hazard.sq3PlayerMechHp - 15);
          arenaSim.shakeT = 0.16;
          spawnArenaSparks(arenaSim.playerX + 10, 86, '#ff4040', 12);
          arenaSim.popups.push({ x: arenaSim.playerX, y: 56, text: '-15 LASER!', col: '#ff5868', life: 0.85 });
        }
      } else if ((arenaSim.elmoState === 'attack_punch' || arenaSim.elmoState === 'attack_laser') && arenaSim.elmoTimer <= 0) {
        arenaSim.elmoState = 'recover';
        arenaSim.elmoTimer = 0.85;
      } else if (arenaSim.elmoState === 'recover' && arenaSim.elmoTimer <= 0) {
        arenaSim.elmoState = 'stalk';
        arenaSim.elmoTimer = 0.9 + Math.random() * 0.6;
      }

      if (api.state.hazard.sq3PlayerMechHp <= 0) {
        arenaSim.finished = true;
        api.die(
          'ROZDRCEN V ARÉNĚ!',
          'Elmo Pug tě zasáhl plnou silou! Jakmile Elmo žlutě zabliká, zapni Štít [C / Shift] nebo ustup dozadu!',
          'Tip: Štít [C] nejen zablokuje útok, ale ještě Elmovi vrátí -10 HP a tebe opraví o +8 HP!'
        );
      }

      // Particles & floating damage popups
      for (let i = arenaSim.sparks.length - 1; i >= 0; i--) {
        const sp = arenaSim.sparks[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 150 * dt;
        sp.life -= dt;
        if (sp.life <= 0) arenaSim.sparks.splice(i, 1);
      }
      for (let i = arenaSim.popups.length - 1; i >= 0; i--) {
        const p = arenaSim.popups[i];
        p.y -= 24 * dt;
        p.life -= dt;
        if (p.life <= 0) arenaSim.popups.splice(i, 1);
      }
    },
    renderBg: (ctx, state, time) => {
      ctx.save();
      if (arenaSim.shakeT > 0) {
        ctx.translate((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4);
      }
      if (!drawSceneImage(ctx, 'sq3_scumsoft_arena')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 134, [
          [0, '#0a0e1a'],
          [0.5, '#182238'],
          [1, '#281c30'],
        ]);
        drawMetalFloor(ctx, 126, '#363c4c', '#181c26');
      }

      // Elmo attack telegraph warning glow!
      const isTelegraph = arenaSim.elmoState === 'telegraph_punch' || arenaSim.elmoState === 'telegraph_laser';
      if (isTelegraph) {
        const pulse = 0.55 + Math.sin(time * 24) * 0.45;
        vgaRadialGlow(ctx, arenaSim.elmoX, 92, 6, 44, `rgba(255, 210, 40, ${pulse * 0.65})`);
      }

      // Draw BOTH Giant Combat Mechs at their live moving positions!
      drawCombatMech(ctx, arenaSim.playerX, 128, true, time, arenaSim.playerPunchT > 0);
      drawCombatMech(ctx, arenaSim.elmoX, 128, false, time, arenaSim.elmoState === 'attack_punch');

      // Roger's glowing cyan laser beam!
      if (arenaSim.playerLaserT > 0) {
        line(ctx, arenaSim.playerX + 20, 84, arenaSim.elmoX - 10, 84, '#28b8ff', 6);
        line(ctx, arenaSim.playerX + 20, 84, arenaSim.elmoX - 10, 84, '#ffffff', 2);
      }
      // Elmo's crimson laser beam!
      if (arenaSim.elmoState === 'attack_laser') {
        const endX = arenaSim.playerShieldT > 0 ? arenaSim.playerX + 26 : arenaSim.playerX;
        line(ctx, arenaSim.elmoX - 20, 84, endX, 84, '#ff2838', 6);
        line(ctx, arenaSim.elmoX - 20, 84, endX, 84, '#ffe888', 2);
      }
      // Roger's shimmering Energy Shield Dome!
      if (arenaSim.playerShieldT > 0) {
        vgaRadialGlow(ctx, arenaSim.playerX, 94, 18, 38, 'rgba(80, 255, 180, 0.35)');
        ctx.strokeStyle = '#66ffcc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(arenaSim.playerX, 96, 34, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Sparks & floating combat numbers
      for (const sp of arenaSim.sparks) {
        rect(ctx, sp.x, sp.y, 2, 2, sp.col);
      }
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = 'bold 7px monospace';
      for (const p of arenaSim.popups) {
        ctx.fillStyle = '#000000';
        ctx.fillText(p.text, p.x + 1, p.y + 1);
        ctx.fillStyle = p.col;
        ctx.fillText(p.text, p.x, p.y);
      }
      if (isTelegraph) {
        ctx.fillStyle = '#ffe850';
        ctx.fillText(arenaSim.elmoState === 'telegraph_laser' ? '⚠️ POZOR: ELMO NABÍJÍ LASER! [ŠTÍT C]' : '⚠️ POZOR: ELMO ÚTOČÍ! [ŠTÍT C / UHNI]', 160, 36);
      }
      ctx.restore();
      ctx.restore();

      // Top HP bars
      orect(ctx, 12, 8, 124, 14, 'rgba(14,22,36,0.92)');
      rect(ctx, 14, 10, Math.max(0, (state.hazard.sq3PlayerMechHp / 100) * 120), 10, '#38a8ff');
      orect(ctx, 184, 8, 124, 14, 'rgba(14,22,36,0.92)');
      rect(ctx, 186, 10, Math.max(0, (state.hazard.sq3ElmoMechHp / 100) * 120), 10, '#ff3848');

      // Sleek 5-button real-time arcade action bar along bottom (y: 148..176)
      orect(ctx, 8, 148, 44, 26, 'rgba(30, 44, 68, 0.92)');
      orect(ctx, 56, 148, 44, 26, 'rgba(30, 44, 68, 0.92)');
      orect(ctx, 104, 148, 68, 26, 'rgba(34, 82, 164, 0.94)');
      orect(ctx, 176, 148, 68, 26, arenaSim.playerLaserCd > 0 ? 'rgba(72, 34, 42, 0.85)' : 'rgba(188, 42, 48, 0.94)');
      orect(ctx, 248, 148, 64, 26, arenaSim.playerShieldCd > 0 ? 'rgba(30, 62, 48, 0.85)' : 'rgba(32, 128, 78, 0.94)');

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 6.5px monospace';
      ctx.fillText(`ROGER: ${state.hazard.sq3PlayerMechHp}%`, 74, 15);
      ctx.fillText(`ELMO: ${state.hazard.sq3ElmoMechHp}%`, 246, 15);

      ctx.font = 'bold 6px monospace';
      ctx.fillText('◄ [A]', 30, 161);
      ctx.fillText('[D] ►', 78, 161);
      ctx.fillText('🥊 PĚST [SPC]', 138, 161);
      ctx.fillText(arenaSim.playerLaserCd > 0 ? `⚡ ${arenaSim.playerLaserCd.toFixed(1)}s` : '⚡ LASER [X]', 210, 161);
      ctx.fillText(arenaSim.playerShieldCd > 0 ? `🛡️ ${arenaSim.playerShieldCd.toFixed(1)}s` : '🛡️ ŠTÍT [C]', 280, 161);
      ctx.restore();
    },
    hotspots: [],
    hint: () => 'Hýbej se šipkami ←/→, udeř zblízka Mezerníkem, pal laserem [X] a když Elmo žlutě zabliká, zapni Štít [C]!',
  },

  // 25. SPACE BATTLE ESCAPING PESTULON (REAL-TIME AIMED LASER TURRET SHOOTER!)
  {
    id: 'sq3_space_battle',
    game: 'sq3',
    act: 3,
    title: 'Vesmírná bitva u Pestulonu!',
    subtitle: 'Zamiř myší (nebo šipkami) a sestřel 6 stíhaček ScumSoftu!',
    music: 'escape',
    walkBounds: { minX: 120, maxX: 200, minY: 146, maxY: 170, scaleMin: 0.9, scaleMax: 1.0 },
    defaultSpawn: { x: 160, y: 158 },
    hideRoger: true,
    isMinigame: true,
    onEnter: (api) => {
      api.state.hazard.sq3FightersLeft = 6;
      api.state.hazard.sq3ShipShields = 100;
      resetSpaceSim();
      api.say(
        'Aluminum Mallard uniká z Pestulonu, ale pronásleduje vás 6 stíhaček ScumSoftu!\n\nUsedl jsi do zadní laserové věže:\n• Namiř zelený zaměřovač MYŠÍ (nebo šipkami) přímo na letící stíhačku!\n• LEVÝM KLIKEM nebo MEZERNÍKEM vypal dvojitý plazmový laser!\n\nSestřel stíhačky dřív, než ti rozbijí štíty!',
        'Mark & Scott (Interkom)',
        'andromeda'
      );
    },
    onPointerMove: (_api, x, y) => {
      spaceSim.aimX = Math.max(20, Math.min(300, x));
      spaceSim.aimY = Math.max(24, Math.min(164, y));
    },
    onPointerDown: (api, x, y, button) => {
      if (button !== 0 || spaceSim.finished) return false;
      spaceSim.aimX = Math.max(20, Math.min(300, x));
      spaceSim.aimY = Math.max(24, Math.min(164, y));
      SQ3_ACT3_ROOMS[6].onKeyDown?.(api, ' ');
      return true;
    },
    onKeyDown: (api, key) => {
      if (key !== ' ' || spaceSim.finished || spaceSim.fireCd > 0) return false;
      spaceSim.fireCd = 0.16;
      api.playSfx('laser');
      // Twin green turret laser bolts converging directly onto the crosshair!
      spaceSim.bolts.push(
        { x1: 24, y1: 180, x2: spaceSim.aimX, y2: spaceSim.aimY, col: '#55ff88', life: 0.14 },
        { x1: 296, y1: 180, x2: spaceSim.aimX, y2: spaceSim.aimY, col: '#55ff88', life: 0.14 }
      );
      // Check direct hit against active fighters!
      for (let i = spaceSim.fighters.length - 1; i >= 0; i--) {
        const f = spaceSim.fighters[i];
        const hitR = 24 * f.depth + 8;
        if (Math.hypot(f.x - spaceSim.aimX, f.y - spaceSim.aimY) <= hitR) {
          spaceSim.explosions.push({ x: f.x, y: f.y, r: 8, life: 0.45 });
          spaceSim.fighters.splice(i, 1);
          api.state.hazard.sq3FightersLeft = Math.max(0, api.state.hazard.sq3FightersLeft - 1);
          api.playSfx('explosion');
          if (spaceSim.spawnRemaining > 0) {
            spaceSim.spawnRemaining--;
            spaceSim.fighters.push(spawnSpaceFighter());
          }
          if (api.state.hazard.sq3FightersLeft <= 0 && !spaceSim.finished) {
            spaceSim.finished = true;
            spaceSim.hyperjumpT = 1.0;
            api.state.flags.sq3SpaceBattleWon = true;
            api.addScore('sq3_win_space_battle', 35, 'Sestřelil jsi všechny stíhačky ScumSoftu! (+35 bodů)');
            api.say(
              'BOOOOOM!! Poslední stíhačka ScumSoftu vybuchla v zářivou ohnivou kouli!\n\nMark a Scott zapínají hyperpohon a Aluminum Mallard skáče vesmírem přímo k planetě Zemi!',
              'Mark & Scott',
              'andromeda',
              () => api.goToRoom('sq3_ending_earth', { x: 160, y: 156 })
            );
          }
          break;
        }
      }
      return true;
    },
    onUpdate: (api, dt) => {
      if (spaceSim.finished) return;
      spaceSim.fireCd = Math.max(0, spaceSim.fireCd - dt);
      spaceSim.hitFlash = Math.max(0, spaceSim.hitFlash - dt);

      // Optional keyboard crosshair aiming
      if (api.isKeyDown('arrowleft') || api.isKeyDown('a')) spaceSim.aimX = Math.max(20, spaceSim.aimX - 165 * dt);
      if (api.isKeyDown('arrowright') || api.isKeyDown('d')) spaceSim.aimX = Math.min(300, spaceSim.aimX + 165 * dt);
      if (api.isKeyDown('arrowup') || api.isKeyDown('w')) spaceSim.aimY = Math.max(24, spaceSim.aimY - 140 * dt);
      if (api.isKeyDown('arrowdown') || api.isKeyDown('s')) spaceSim.aimY = Math.min(164, spaceSim.aimY + 140 * dt);

      // Update swooping 3D-scaled ScumSoft interceptors
      for (const f of spaceSim.fighters) {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.depth = Math.min(1.15, f.depth + 0.12 * dt);
        f.flashT = Math.max(0, f.flashT - dt);

        if (f.x < 34) { f.x = 34; f.vx = Math.abs(f.vx); }
        if (f.x > 286) { f.x = 286; f.vx = -Math.abs(f.vx); }
        if (f.y < 32) { f.y = 32; f.vy = Math.abs(f.vy); }
        if (f.y > 134) { f.y = 134; f.vy = -Math.abs(f.vy); }

        f.fireTimer -= dt;
        if (f.fireTimer <= 0) {
          f.fireTimer = 2.4 + Math.random() * 1.4;
          f.flashT = 0.25;
          spaceSim.hitFlash = 0.22;
          spaceSim.bolts.push({ x1: f.x, y1: f.y, x2: 160, y2: 182, col: '#ff3848', life: 0.22 });
          api.playSfx('laser');
          api.state.hazard.sq3ShipShields = Math.max(0, api.state.hazard.sq3ShipShields - 12);
          if (api.state.hazard.sq3ShipShields <= 0) {
            spaceSim.finished = true;
            api.die(
              'ALUMINUM MALLARD SESTŘELEN!',
              'Stíhačky ScumSoftu prorazily štíty lodi! Zamiř rychleji myší přímo na blížící se stíhačky a sestřel je dřív, než vypálí.',
              'Tip: Zaměřuj přímo myší a klikej levým tlačítkem — dvojitý laser má rychlou kadenci!'
            );
            return;
          }
        }
      }

      for (let i = spaceSim.bolts.length - 1; i >= 0; i--) {
        spaceSim.bolts[i].life -= dt;
        if (spaceSim.bolts[i].life <= 0) spaceSim.bolts.splice(i, 1);
      }
      for (let i = spaceSim.explosions.length - 1; i >= 0; i--) {
        const ex = spaceSim.explosions[i];
        ex.r += 54 * dt;
        ex.life -= dt;
        if (ex.life <= 0) spaceSim.explosions.splice(i, 1);
      }
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_space_battle')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, VIEW_H, [
          [0, '#040612'],
          [0.5, '#120c28'],
          [1, '#081828'],
        ]);
        vgaStars(ctx, 999, 95, VIEW_H, time);
      }

      // Draw active 3D-scaled ScumSoft interceptors!
      for (const f of spaceSim.fighters) {
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.scale(f.depth, f.depth);
        drawScumSoftFighter(ctx, 0, 0, time);
        if (f.flashT > 0) {
          vgaRadialGlow(ctx, 0, 0, 2, 24, 'rgba(255, 60, 60, 0.75)');
        }
        ctx.restore();
      }

      // Laser bolts (player green twin cannons + enemy crimson shots)
      for (const b of spaceSim.bolts) {
        line(ctx, b.x1, b.y1, b.x2, b.y2, b.col, 4);
        line(ctx, b.x1, b.y1, b.x2, b.y2, '#ffffff', 1.4);
      }

      // Multi-ring VGA fireball explosions!
      for (const ex of spaceSim.explosions) {
        vgaRadialGlow(ctx, ex.x, ex.y, 2, ex.r * 1.4, `rgba(255, 160, 40, ${ex.life * 1.8})`);
        circle(ctx, ex.x, ex.y, ex.r * 0.55, `rgba(255, 240, 140, ${ex.life * 2})`);
      }

      // Red shield impact flash vignette
      if (spaceSim.hitFlash > 0) {
        rect(ctx, 0, 0, VIEW_W, VIEW_H, `rgba(255, 30, 50, ${spaceSim.hitFlash * 0.85})`);
      }

      // Live mouse/keyboard targeting reticle!
      const ax = Math.round(spaceSim.aimX);
      const ay = Math.round(spaceSim.aimY);
      const locked = spaceSim.fighters.some((f) => Math.hypot(f.x - ax, f.y - ay) <= 24 * f.depth + 8);
      const retCol = locked ? '#ff4858' : '#55ff88';
      ctx.strokeStyle = retCol;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(ax, ay, 11, 0, Math.PI * 2);
      ctx.stroke();
      line(ctx, ax - 16, ay, ax - 6, ay, retCol, 1.2);
      line(ctx, ax + 6, ay, ax + 16, ay, retCol, 1.2);
      line(ctx, ax, ay - 16, ax, ay - 6, retCol, 1.2);
      line(ctx, ax, ay + 6, ax, ay + 16, retCol, 1.2);
      rect(ctx, ax - 1, ay - 1, 2, 2, '#ffffff');

      // Sleek top gunner HUD + shield bar
      orect(ctx, 14, 8, 122, 15, 'rgba(10, 18, 30, 0.88)');
      orect(ctx, 174, 8, 132, 15, 'rgba(10, 18, 30, 0.88)');
      rect(ctx, 176, 10, Math.max(0, (state.hazard.sq3ShipShields / 100) * 128), 11, state.hazard.sq3ShipShields > 35 ? '#28a868' : '#d83038');

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 6.5px monospace';
      ctx.fillStyle = '#55ffff';
      ctx.fillText(`ZBÝVÁ STÍHAČEK: ${state.hazard.sq3FightersLeft}`, 75, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`ŠTÍTY: ${state.hazard.sq3ShipShields}%`, 240, 16);
      ctx.font = 'bold 6px monospace';
      ctx.fillStyle = locked ? '#ff7078' : '#b8f0ff';
      ctx.fillText(locked ? '🎯 CÍL ZAMĚŘEN — PAL! [KLIK / SPACE]' : 'ZAMIŘ MYŠÍ NA STÍHAČKU A KLIKNI!', 160, 174);
      ctx.restore();
    },
    hotspots: [],
    hint: () => 'Zamiř zeleným křížem myši (nebo šipkami) přímo na letící stíhačku ScumSoftu a levým klikem nebo Mezerníkem ji sestřel!',
  },

  // 26. FINALE - EARTH / SIERRA ON-LINE!
  {
    id: 'sq3_ending_earth',
    game: 'sq3',
    act: 3,
    title: 'Finále – Přistání na Zemi (Sierra On-Line)',
    subtitle: 'Dva chlapíci z Andromedy jsou zpět doma!',
    music: 'victory',
    walkBounds: { minX: 40, maxX: 280, minY: 138, maxY: 174, scaleMin: 0.88, scaleMax: 1.05 },
    defaultSpawn: { x: 164, y: 156 },
    onEnter: (api) => {
      if (!api.state.flags.sq3GameWon) {
        api.state.flags.sq3GameWon = true;
        api.addScore('sq3_victory', 25, 'Dokončil jsi Space Quest III! (+25 bodů)');
        api.say(
          'Zlatý západ slunce nad zeleným kalifornským údolím! Aluminum Mallard hladce přistál před studiem Sierra On-Line!\n\nMark Crowe a Scott Murphy ti děkují za záchranu před zlým ScumSoftem a slibují, že o tobě napíšou další legendární díl! Klikni na oslavu nebo na loď pro závěrečné vyhodnocení!',
          'Dva chlapíci z Andromedy',
          'andromeda'
        );
      }
    },
    renderBg: (ctx, _state, time) => {
      if (!drawSceneImage(ctx, 'sq3_ending_earth')) {
        // Warm California golden-hour sunset!
        vgaGradRect(ctx, 0, 0, VIEW_W, 120, [
          [0, '#2a3878'],
          [0.45, '#c86848'],
          [1, '#f8c858'],
        ]);
        circle(ctx, 240, 88, 22, '#fff098');
        // Lush pine mountains
        poly(ctx, [[0, 124], [64, 72], [134, 112], [200, 68], [278, 108], [320, 124]], '#285840');
        // Sunny green meadow
        vgaGradRect(ctx, 0, 120, VIEW_W, VIEW_H - 120, [
          [0, '#488838'],
          [1, '#245020'],
        ]);
        // Classic timber-and-glass Sierra Studio Lodge on right
        orect(ctx, 206, 76, 86, 48, '#6a4830');
        poly(ctx, [[198, 78], [249, 52], [300, 78]], '#382820');
        rect(ctx, 216, 88, 26, 20, '#ffe888');
        rect(ctx, 252, 88, 26, 20, '#ffe888');
      }
      drawAluminumMallard(ctx, 96, 114, 1.05, true);
      drawTwoGuysCelebration(ctx, 214, 148, time);
      // Celebratory fireworks/sparkles
      if (Math.sin(time * 5) > 0) {
        circle(ctx, 160 + Math.sin(time * 3) * 40, 42, 3, '#ffff60');
        circle(ctx, 154 + Math.sin(time * 3) * 40, 48, 2, '#55ffff');
      }
    },
    hotspots: [
      {
        id: 'celebrate_click',
        name: '🏆 Zobrazit vítěznou tabulku Space Quest III!',
        aliases: ['oslava', 'konec', 'vitezstvi', 'vítězství', 'sierra', 'tabulka'],
        rect: { x: 20, y: 20, w: 280, h: 150 },
        doLabel: '🏆 Zobrazit závěrečné skóre!',
        onDo: (api) => api.triggerVictory(),
        onLook: (api) => api.triggerVictory(),
      },
    ],
    hint: () => 'Klikni kamkoliv do scény pro zobrazení závěrečné vítězné tabulky Space Quest III!',
  },
];
