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
  drawTwoGuysInJello,
  vgaGradRect,
  vgaLightShaft,
  vgaRadialGlow,
  vgaStars,
} from '../engine/sq3_art';

export const SQ3_ACT3_ROOMS: RoomDef[] = [
  // 19. PESTULON - SCUMSOFT FORTRESS GATE
  {
    id: 'sq3_pestulon_landing',
    game: 'sq3',
    act: 3,
    title: 'Měsíc Pestulon – Brána ScumSoftu',
    subtitle: 'Přísně střežené sídlo zlé herní korporace',
    music: 'pestulon',
    walkBounds: { minX: 26, maxX: 294, minY: 134, maxY: 174, scaleMin: 0.85, scaleMax: 1.08 },
    defaultSpawn: { x: 64, y: 158 },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_pestulon_landing')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 126, [
          [0, '#040810'],
          [0.6, '#0c1c26'],
          [1, '#162c34'],
        ]);
        vgaStars(ctx, 515, 65, 96, time);
        // Giant ringed gas planet on horizon
        circle(ctx, 74, 48, 22, '#3a6078');
        ellipse(ctx, 74, 48, 38, 6, 'rgba(130, 210, 240, 0.45)');
        // Bleak lunar surface
        vgaGradRect(ctx, 0, 124, VIEW_W, VIEW_H - 124, [
          [0, '#2c424a'],
          [1, '#142026'],
        ]);
        // Imposing brutalist ScumSoft fortress on right
        orect(ctx, 166, 30, 146, 98, '#283240');
        rect(ctx, 174, 38, 130, 14, '#881828'); // crimson corporate banner
        orect(ctx, 218, 72, 46, 56, '#141c28'); // fortified gate
        // Sweeping red security scanner laser beam!
        const beamX = 218 + Math.sin(time * 2.5) * 26;
        line(ctx, 240, 68, beamX, 134, 'rgba(255, 40, 60, 0.75)', 2);
        drawAlertLight(ctx, 240, 64, time, !state.flags.sq3BeltActive);
      }
      drawAluminumMallard(ctx, 64, 120, 0.88, true);
    },
    hotspots: [
      {
        id: 'scumsoft_gate',
        name: 'Hlavní bezpečnostní brána ScumSoftu →',
        aliases: ['brana', 'brána', 'vchod', 'dvere', 'dveře', 'scumsoft', 'zakladna', 'gate'],
        rect: { x: 204, y: 66, w: 72, h: 68 },
        walkTo: { x: 240, y: 142 },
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
        rect: { x: 18, y: 96, w: 94, h: 52 },
        walkTo: { x: 64, y: 148 },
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
    },
    hotspots: [
      {
        id: 'janitor_alcove',
        name: 'Údržbářská skříňka s kombinézou ScumSoftu',
        aliases: ['skrinka', 'skříňka', 'kombineza', 'kombinéza', 'oblek', 'uniforma', 'prevlek'],
        rect: { x: 52, y: 64, w: 58, h: 68 },
        walkTo: { x: 80, y: 142 },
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
        rect: { x: 250, y: 54, w: 58, h: 82 },
        walkTo: { x: 274, y: 144 },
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
    },
    hotspots: [
      {
        id: 'photocopier',
        name: 'Korporátní fotokopírka ScumSoftu',
        aliases: ['kopirka', 'kopírka', 'xerox', 'stroj', 'copier', 'fotka'],
        rect: { x: 32, y: 74, w: 58, h: 58 },
        walkTo: { x: 64, y: 142 },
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
        rect: { x: 232, y: 86, w: 44, h: 46 },
        walkTo: { x: 248, y: 144 },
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
        rect: { x: 274, y: 54, w: 46, h: 86 },
        walkTo: { x: 286, y: 146 },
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
    },
    hotspots: [
      {
        id: 'elmo_portrait',
        name: 'Portrét CEO Elma Puga',
        aliases: ['portret', 'portrét', 'obraz', 'fotka', 'elmo', 'picture'],
        rect: { x: 176, y: 22, w: 48, h: 56 },
        walkTo: { x: 200, y: 138 },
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
        rect: { x: 234, y: 54, w: 74, h: 82 },
        walkTo: { x: 256, y: 144 },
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
      drawTwoGuysInJello(ctx, 178, 86, time, state.flags.sq3GuysRescued);
      if (state.flags.sq3GuysRescued) {
        drawElmoPugSprite(ctx, 260, 154, time);
      }
    },
    hotspots: [
      {
        id: 'jello_tank',
        name: 'Nádrž se stázovým želé (Dva chlapíci z Andromedy)',
        aliases: ['nadrz', 'nádrž', 'zele', 'želé', 'chlapici', 'chlapíci', 'andromeda', 'mark', 'scott', 'jello'],
        rect: { x: 138, y: 50, w: 80, h: 78 },
        walkTo: { x: 164, y: 146 },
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

  // 24. SCUMSOFT - NUKEM DUKEM MECH ARENA (PLAYABLE BOSS BATTLE!)
  {
    id: 'sq3_scumsoft_arena',
    game: 'sq3',
    act: 3,
    title: 'Aréna bojových mechů (Nukem Dukem)',
    subtitle: 'Finální souboj obřích robotů proti CEO Elmu Pugovi!',
    music: 'arena',
    walkBounds: { minX: 120, maxX: 200, minY: 146, maxY: 170, scaleMin: 0.9, scaleMax: 1.0 },
    defaultSpawn: { x: 160, y: 158 },
    hideRoger: true,
    isMinigame: true,
    onEnter: (api) => {
      api.state.hazard.sq3PlayerMechHp = 100;
      api.state.hazard.sq3ElmoMechHp = 100;
      api.state.hazard.sq3MechCooldown = 0;
      api.say(
        'Vítej v ARÉNĚ NUKEM DUKEM ROBOTS! Ovládáš modrého bojového mecha proti rudému obrovi CEO Elma Puga!\n\nPoužívej akční tlačítka na spodním panelu (ÚDER PĚSTÍ, PLAZMOVÝ LASER nebo ŠTÍT & OPRAVA) a rozmlať Elmova robota na šrot!',
        'Komentátor Arény',
        'boss'
      );
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_scumsoft_arena')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, 134, [
          [0, '#0a0e1a'],
          [0.5, '#182238'],
          [1, '#281c30'],
        ]);
        vgaLightShaft(ctx, 96, 0, 108, 144, 30, 96, 'rgba(90, 200, 255, 0.14)');
        vgaLightShaft(ctx, 224, 0, 212, 144, 30, 96, 'rgba(255, 80, 100, 0.14)');
        drawMetalFloor(ctx, 126, '#363c4c', '#181c26');
      }

      // Draw BOTH Giant Combat Mechs battling in the arena!
      const punching = state.hazard.sq3MechCooldown > 0;
      drawCombatMech(ctx, 106, 132, true, time, punching);
      drawCombatMech(ctx, 214, 132, false, time, !punching && Math.sin(time * 5) > 0.7);

      // HP bars at top of screen!
      orect(ctx, 14, 10, 118, 14, '#141c28');
      rect(ctx, 16, 12, Math.max(0, (state.hazard.sq3PlayerMechHp / 100) * 114), 10, '#38a8ff');
      orect(ctx, 188, 10, 118, 14, '#141c28');
      rect(ctx, 190, 12, Math.max(0, (state.hazard.sq3ElmoMechHp / 100) * 114), 10, '#ff3848');

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 8px monospace';
      ctx.fillText(`ROGER MECH: ${state.hazard.sq3PlayerMechHp}%`, 20, 20);
      ctx.fillText(`ELMO MECH: ${state.hazard.sq3ElmoMechHp}%`, 196, 20);

      // Combat Action Buttons along bottom
      orect(ctx, 14, 144, 92, 30, '#2858a8');
      orect(ctx, 114, 144, 92, 30, '#c83838');
      orect(ctx, 214, 144, 92, 30, '#2c7850');
      ctx.fillStyle = '#ffffff';
      ctx.fillText('🥊 ÚDER PĚSTÍ', 24, 162);
      ctx.fillText('⚡ LASEROVÝ PAPRSEK', 118, 162);
      ctx.fillText('🛡️ ŠTÍT + OPRAVA', 222, 162);
    },
    hotspots: [
      {
        id: 'mech_punch',
        name: '🥊 Mega úder pěstí (-25 HP Elmovi)',
        aliases: ['uder', 'úder', 'pest', 'pěst', 'punch', 'utok'],
        rect: { x: 12, y: 142, w: 96, h: 34 },
        doLabel: 'Zasadit Mega úder!',
        onDo: (api) => {
          api.state.hazard.sq3MechCooldown = 1;
          window.setTimeout(() => (api.state.hazard.sq3MechCooldown = 0), 350);
          api.playSfx('explosion');
          api.state.hazard.sq3ElmoMechHp = Math.max(0, api.state.hazard.sq3ElmoMechHp - 25);
          if (api.state.hazard.sq3ElmoMechHp <= 0) {
            api.state.flags.sq3ArenaWon = true;
            api.addScore('sq3_win_arena', 40, 'Rozdrtil jsi Elma Puga v Aréně mechů! (+40 bodů)');
            api.say(
              'K.O.!! Tvůj modrý bojový mech poslal Elma Puga jedním drtivým hákem k zemi!\n\nMark a Scott už nastartovali Aluminum Mallard — rychle na palubu, stíhačky ScumSoftu startují!',
              'Vítězství v Aréně!',
              'andromeda',
              () => {
                api.state.hazard.sq3FightersLeft = 4;
                api.state.hazard.sq3ShipShields = 100;
                api.goToRoom('sq3_space_battle', { x: 160, y: 158 });
              }
            );
            return;
          }
          // Elmo counter-attacks
          const dmg = 12 + Math.floor(Math.random() * 8);
          api.state.hazard.sq3PlayerMechHp = Math.max(0, api.state.hazard.sq3PlayerMechHp - dmg);
          api.showToast(`🥊 Zásah -25 HP! Elmo vrátil úder (-${dmg} HP)`);
          if (api.state.hazard.sq3PlayerMechHp <= 0) {
            api.die('ROZDRCEN V ARÉNĚ!', 'Elmo Pug tě vyřadil z provozu! Příště použij včas Štít a Opravu!', 'Tip: Kombinuj Laser a Štít + Oprava.');
          }
        },
      },
      {
        id: 'mech_laser',
        name: '⚡ Plazmový laser (-30 HP Elmovi)',
        aliases: ['laser', 'paprsek', 'strelba', 'střelba', 'shoot'],
        rect: { x: 112, y: 142, w: 96, h: 34 },
        doLabel: 'Vystřelit plazmový laser!',
        onDo: (api) => {
          api.state.hazard.sq3MechCooldown = 1;
          window.setTimeout(() => (api.state.hazard.sq3MechCooldown = 0), 350);
          api.playSfx('laser');
          api.state.hazard.sq3ElmoMechHp = Math.max(0, api.state.hazard.sq3ElmoMechHp - 30);
          if (api.state.hazard.sq3ElmoMechHp <= 0) {
            api.state.flags.sq3ArenaWon = true;
            api.addScore('sq3_win_arena', 40, 'Rozdrtil jsi Elma Puga v Aréně mechů! (+40 bodů)');
            api.say(
              'PLAZMOVÝ ZÁSAH! Elmův mech se s jiskřením zhroutil na podlahu arény! Rychle naskakuješ s Dvěma chlapíky do Aluminum Mallardu!',
              'Vítězství v Aréně!',
              'andromeda',
              () => {
                api.state.hazard.sq3FightersLeft = 4;
                api.state.hazard.sq3ShipShields = 100;
                api.goToRoom('sq3_space_battle', { x: 160, y: 158 });
              }
            );
            return;
          }
          const dmg = 16 + Math.floor(Math.random() * 8);
          api.state.hazard.sq3PlayerMechHp = Math.max(0, api.state.hazard.sq3PlayerMechHp - dmg);
          api.showToast(`⚡ Přímý laser -30 HP! Elmo pálí zpět (-${dmg} HP)`);
          if (api.state.hazard.sq3PlayerMechHp <= 0) {
            api.die('ROZSTŘÍLEN V ARÉNĚ!', 'Elmo Pug tě zasáhl raketou! Nezapomeň občas použít Štít + Opravu.');
          }
        },
      },
      {
        id: 'mech_shield',
        name: '🛡️ Energetický štít & Oprava (+25 HP)',
        aliases: ['stit', 'štít', 'oprava', 'obrana', 'shield', 'heal'],
        rect: { x: 212, y: 142, w: 96, h: 34 },
        doLabel: 'Aktivovat Štít & Opravu',
        onDo: (api) => {
          api.playSfx('beep');
          api.state.hazard.sq3PlayerMechHp = Math.min(100, api.state.hazard.sq3PlayerMechHp + 25);
          api.showToast('🛡️ Štít odrazil Elmův útok a opravil tvého mecha (+25 HP)!');
        },
      },
    ],
    hint: () => 'Klikej na 🥊 ÚDER PĚSTÍ nebo ⚡ LASEROVÝ PAPRSEK, a když ti klesne energie pod 40 %, klikni na 🛡️ ŠTÍT + OPRAVA!',
  },

  // 25. SPACE BATTLE ESCAPING PESTULON (PLAYABLE TURRET SHOOTER!)
  {
    id: 'sq3_space_battle',
    game: 'sq3',
    act: 3,
    title: 'Vesmírná bitva u Pestulonu!',
    subtitle: 'Sestřel stíhačky ScumSoftu ze zadní věže Aluminum Mallardu',
    music: 'escape',
    walkBounds: { minX: 120, maxX: 200, minY: 146, maxY: 170, scaleMin: 0.9, scaleMax: 1.0 },
    defaultSpawn: { x: 160, y: 158 },
    hideRoger: true,
    isMinigame: true,
    onEnter: (api) => {
      api.state.hazard.sq3FightersLeft = 4;
      api.state.hazard.sq3ShipShields = 100;
      api.state.hazard.sq3FighterX = 160;
      api.state.hazard.sq3FighterY = 74;
      api.say(
        'Aluminum Mallard opustil Měsíc Pestulon — ale pronásledují vás 4 stíhačky ScumSoftu!\n\nUsedl jsi do zadní laserové věže! Klikej na tlačítko 🔥 PAL! (nebo přímo na nepřátelskou stíhačku) a sestřel všechny 4 stíhačky, abychom mohli skočit hyperprostorem na Zemi!',
        'Mark & Scott (Interkom)',
        'andromeda'
      );
    },
    onUpdate: (api, _dt, elapsed) => {
      api.state.hazard.sq3FighterX = 160 + Math.sin(elapsed * 2.1) * 95;
      api.state.hazard.sq3FighterY = 72 + Math.cos(elapsed * 2.9) * 24;
    },
    renderBg: (ctx, state, time) => {
      if (!drawSceneImage(ctx, 'sq3_space_battle')) {
        vgaGradRect(ctx, 0, 0, VIEW_W, VIEW_H, [
          [0, '#040612'],
          [0.5, '#120c28'],
          [1, '#081828'],
        ]);
        vgaStars(ctx, 999, 95, VIEW_H, time);
        vgaRadialGlow(ctx, 96, 68, 8, 72, 'rgba(150, 50, 255, 0.28)');
        vgaRadialGlow(ctx, 224, 62, 8, 68, 'rgba(40, 210, 255, 0.22)');
      }

      // Draw moving ScumSoft Enemy Fighter + targeting reticle!
      if (state.hazard.sq3FightersLeft > 0) {
        const fx = state.hazard.sq3FighterX;
        const fy = state.hazard.sq3FighterY;
        poly(ctx, [[fx - 20, fy + 4], [fx, fy - 10], [fx + 20, fy + 4], [fx, fy + 8]], '#8894a8');
        circle(ctx, fx, fy, 5, '#ff3848');
        // Targeting crosshair
        ctx.strokeStyle = '#55ff88';
        ctx.lineWidth = 1;
        ctx.strokeRect(fx - 24, fy - 14, 48, 28);
        line(ctx, fx - 28, fy, fx - 18, fy, '#55ff88', 1);
        line(ctx, fx + 18, fy, fx + 28, fy, '#55ff88', 1);
      }

      // Turret HUD
      orect(ctx, 12, 10, 146, 16, '#101824');
      orect(ctx, 168, 10, 140, 16, '#101824');
      ctx.fillStyle = '#55ffff';
      ctx.font = 'bold 8px monospace';
      ctx.fillText(`STÍHAČKY SCUMSOFTU: ${state.hazard.sq3FightersLeft}`, 18, 21);
      ctx.fillStyle = '#55ff88';
      ctx.fillText(`ŠTÍTY MALLARDU: ${state.hazard.sq3ShipShields}%`, 176, 21);

      // Fire & Hyperjump Console
      orect(ctx, 64, 144, 192, 30, '#c82838');
      ctx.fillStyle = '#ffffff';
      ctx.fillText('🔥 ZAMĚŘIT A VYSTŘELIT LASER!', 84, 162);
    },
    hotspots: [
      {
        id: 'fire_turret',
        name: '🔥 Vystřelit z laserové věže!',
        aliases: ['pal', 'strel', 'střel', 'laser', 'stihacka', 'stíhačka', 'fire', 'shoot'],
        rect: { x: 20, y: 34, w: 280, h: 144 },
        doLabel: '🔥 PAL! Sestřelit stíhačku',
        onDo: (api) => {
          api.playSfx('laser');
          api.state.hazard.sq3FightersLeft = Math.max(0, api.state.hazard.sq3FightersLeft - 1);
          api.playSfx('explosion');
          if (api.state.hazard.sq3FightersLeft <= 0) {
            api.state.flags.sq3SpaceBattleWon = true;
            api.addScore('sq3_win_space_battle', 35, 'Sestřelil jsi všechny stíhačky ScumSoftu! (+35 bodů)');
            api.say(
              'BOOOOOM!! Poslední stíhačka ScumSoftu se rozletěla na kosmický prach!\n\nMark a Scott zadali souřadnice planety ZEMĚ a Aluminum Mallard skočil hyperprostorem domů!',
              'Mark & Scott',
              'andromeda',
              () => api.goToRoom('sq3_ending_earth', { x: 160, y: 156 })
            );
          } else {
            api.state.hazard.sq3ShipShields = Math.max(20, api.state.hazard.sq3ShipShields - 15);
            api.showToast(`💥 ZÁSAH! Zbývají ještě ${api.state.hazard.sq3FightersLeft} stíhačky ScumSoftu!`);
          }
        },
      },
    ],
    hint: () => 'Klikej na obrazovku (nebo na tlačítko 🔥 ZAMĚŘIT A VYSTŘELIT LASER!), dokud nesestřelíš všechny 4 stíhačky ScumSoftu!',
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
      drawAluminumMallard(ctx, 94, 124, 1.05, true);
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
