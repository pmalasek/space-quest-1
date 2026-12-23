// Handcrafted pixel-art sprite library with muted, rich Sierra SCI shading & dark outlines
// Designed to blend naturally with the detailed 1989 Space Quest III pixel-art backgrounds!

import { Direction, RogerOutfit } from '../types';

type Palette = Record<string, string>;

const spriteCache = new Map<string, HTMLCanvasElement>();

function bakeSprite(key: string, rows: string[], palette: Palette, flipX = false): HTMLCanvasElement {
  const fullKey = `${key}:${flipX ? 'L' : 'R'}`;
  const cached = spriteCache.get(fullKey);
  if (cached) return cached;

  const h = rows.length;
  const w = rows.reduce((m, r) => Math.max(m, r.length), 0);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const col = palette[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      const dx = flipX ? w - 1 - x : x;
      ctx.fillRect(dx, y, 1, 1);
    }
  }
  spriteCache.set(fullKey, c);
  return c;
}

// =========================================================================
// ROGER WILCO – JANITOR JUMPSUIT (22x44 crisp shaded Sierra SCI sprite!)
// =========================================================================
const ROGER_JANITOR_PAL: Palette = {
  o: '#151822', // deep ink outline
  H: '#ebd068', // blonde hair highlight
  h: '#cca43a', // blonde hair mid
  d: '#8c661c', // blonde hair shadow
  S: '#f2c8a4', // skin highlight
  s: '#d8a27c', // skin mid
  k: '#a66e4c', // skin shadow
  e: '#182030', // eyes
  w: '#f4f7ff', // eye white / specular
  R: '#d84242', // janitor red collar bright
  r: '#9e262c', // janitor red collar dark
  J: '#a8b6c8', // jumpsuit light grey-blue
  j: '#7c8b9e', // jumpsuit mid
  g: '#525e70', // jumpsuit shadow
  b: '#28303e', // belt & boots dark
  B: '#465266', // boot highlight
  y: '#e8c444', // belt buckle gold
};

// Front-facing Roger (idle)
const ROGER_JANITOR_FRONT: string[] = [
  '.......oooooooo.......',
  '......oHHHHHHHHo......',
  '.....oHHhhhhhhHHo.....',
  '.....oHhhdhhdhhHo.....',
  '.....ohdoSSSSodho.....',
  '.....oddoSSSSoddo.....',
  '......ooSeSSSeo.......',
  '......oSSsSSsSo.......',
  '......oSSskksSo.......',
  '.......oSssssSo.......',
  '........okkkko........',
  '.....oooRRRRRRooo.....',
  '....oJJRrrrrrrRJJo....',
  '...oJJjJJRrrRJJjJJo...',
  '...oJJjjJJJJJJjjJJo...',
  '..oJJjgJjjJJjjJgjJJo..',
  '..oJJjgJjjjjjjJgjJJo..',
  '..oJjjgJjjjjjjJgjJJo..',
  '..oJjjgJggjjggJgjJJo..',
  '..oJjjgoJggggJgojJJo..',
  '..oSskoobbbbybbboSko..',
  '..oSskoobbbbbbbboSko..',
  '...ooo.oJJjjjjJJo.oo..',
  '.......oJJjjjjJJo.....',
  '.......oJjjjjjjJo.....',
  '.......oJjgogjjJo.....',
  '.......oJjg.ogjJo.....',
  '.......oJjg.ogjJo.....',
  '.......oJjg.ogjJo.....',
  '.......oJjg.ogjJo.....',
  '.......ojjg.oggjo.....',
  '.......ojjg.oggjo.....',
  '.......oggo.ogggo.....',
  '......oBBbo.obBBo.....',
  '......oBBbo.obBBo.....',
  '.....oBBBBooobBBBo....',
  '.....ooooooo.ooooo....',
];

// Back-facing Roger
const ROGER_JANITOR_BACK: string[] = [
  '.......oooooooo.......',
  '......oHHHHHHHHo......',
  '.....oHHhhhhhhHHo.....',
  '.....oHhhhhhhhhHo.....',
  '.....ohhhdhhdhhho.....',
  '.....ohdddhhdddho.....',
  '......oddddddddo......',
  '......oddddddddo......',
  '.......oddddddo.......',
  '........okkkko........',
  '.....oooRRRRRRooo.....',
  '....oJJrrrrrrrrJJo....',
  '...oJJjjrrrrrrjjJJo...',
  '...oJJjjjJJJJjjjJJo...',
  '..oJJjgjJjjjjJjgJJo...',
  '..oJJjgjJjjjjJjgJJo...',
  '..oJjjgjJjjjjJjgJJo...',
  '..oJjjgjJggggJjgJJo...',
  '..oJjjgoJggggJgojJo...',
  '..oSskoobbbbbbbboSo...',
  '..oSskoobbbbbbbboSo...',
  '...ooo.oJJjjjjJJo.o...',
  '.......oJJjjjjJJo.....',
  '.......oJjjjjjjJo.....',
  '.......oJjgogjjJo.....',
  '.......oJjg.ogjJo.....',
  '.......oJjg.ogjJo.....',
  '.......oJjg.ogjJo.....',
  '.......oJjg.ogjJo.....',
  '.......ojjg.oggjo.....',
  '.......ojjg.oggjo.....',
  '.......oggo.ogggo.....',
  '......oBBbo.obBBo.....',
  '......oBBbo.obBBo.....',
  '.....oBBBBooobBBBo....',
  '.....ooooooo.ooooo....',
];

// Side-facing Roger (facing RIGHT, flipX for LEFT) – idle & 2 walk stride frames!
const ROGER_JANITOR_SIDE_0: string[] = [
  '.......oooooooo.......',
  '......oHHHHHHHHo......',
  '.....oHHhhhhhhHdo.....',
  '.....oHhhdhhhhHdo.....',
  '.....ohddoSSSSSo......',
  '.....ohddoSSSeSo......',
  '......oddoSSSsSo......',
  '......oddoSSssSo......',
  '.......oooSskkSo......',
  '........oSssssSo......',
  '........okkkko........',
  '......ooRRRRRRoo......',
  '.....oJJRrrrrRJo......',
  '.....oJJJJRrRJJo......',
  '.....oJJjJJJJJJo......',
  '.....oJJjJjjjJJo......',
  '.....oJjjJjjjJJo......',
  '.....oJjjJjjjJJo......',
  '.....oJjjgjjgJJo......',
  '.....oJjjggjgJJo......',
  '......oSskbbbbyo......',
  '......oSskbbbbbo......',
  '.......ooJJjjJJo......',
  '.......oJJjjjJJo......',
  '.......oJjjjjJJo......',
  '.......oJjjggJJo......',
  '.......oJjjggJJo......',
  '.......oJjgogjJo......',
  '.......oJjgogjJo......',
  '.......ojjgoggjo......',
  '.......ojjgoggjo......',
  '.......oggo.oggo......',
  '.......oBBo.oBBo......',
  '.......oBBbooBBbo.....',
  '.......oBBBBBBBBbo....',
  '.......ooooooooooo....',
];

const ROGER_JANITOR_SIDE_1: string[] = [
  '.......oooooooo.......',
  '......oHHHHHHHHo......',
  '.....oHHhhhhhhHdo.....',
  '.....oHhhdhhhhHdo.....',
  '.....ohddoSSSSSo......',
  '.....ohddoSSSeSo......',
  '......oddoSSSsSo......',
  '......oddoSSssSo......',
  '.......oooSskkSo......',
  '........oSssssSo......',
  '........okkkko........',
  '......ooRRRRRRoo......',
  '.....oJJRrrrrRJo......',
  '....oJJJJJRrRJJJo.....',
  '....oJJjjJJJJjjJo.....',
  '...oJJjgoJjjjJgjJo....',
  '...oJjjgoJjjjJgjJo....',
  '...oSsko.oJjjJgjJo....',
  '....ooo..oJggJoSko....',
  '.........obbbbyoo.....',
  '........obbbbbbo......',
  '.......oJJjjjjJJo.....',
  '......oJJjjjjjjJJo....',
  '.....oJJjjo.ojjjJJo...',
  '....oJJjjo...ojjjJJo..',
  '....oJjgo.....ogjjJo..',
  '...oJjgo.......ogjJo..',
  '...ojggo.......oggjo..',
  '..oBBbo.........obBBo.',
  '..oBBBbo........obBBbo',
  '..oooooo........oooooo',
];

const ROGER_JANITOR_SIDE_2: string[] = [
  '.......oooooooo.......',
  '......oHHHHHHHHo......',
  '.....oHHhhhhhhHdo.....',
  '.....oHhhdhhhhHdo.....',
  '.....ohddoSSSSSo......',
  '.....ohddoSSSeSo......',
  '......oddoSSSsSo......',
  '......oddoSSssSo......',
  '.......oooSskkSo......',
  '........oSssssSo......',
  '........okkkko........',
  '......ooRRRRRRoo......',
  '.....oJJRrrrrRJo......',
  '.....oJJJJRrRJJo......',
  '.....oJJjJJJJJJo......',
  '.....oJJjJjjjJJo......',
  '.....oJjjJjjjJJo......',
  '.....oJjjJjjjJJo......',
  '......oJjjggjJJo......',
  '......oSskbbbbyo......',
  '.......ooobbbbbo......',
  '.......oJJjjjJJo......',
  '......oJJjjjjJJo......',
  '......oJjjjgjJJo......',
  '......oJjjgogjJo......',
  '.....oJjjgo.ogjJo.....',
  '.....oJjgo...ogjJo....',
  '.....ojggo...oggjo....',
  '.....oBBbo...obBBo....',
  '....oBBBbo...obBBbo...',
  '....oooooo...oooooo...',
];

// =========================================================================
// ROGER WILCO – EVA SPACESUIT (24x39 richly shaded astronaut suit!)
// =========================================================================
const ROGER_SUIT_PAL: Palette = {
  o: '#141822',
  W: '#eef4fc', // white suit bright
  w: '#c4d0e0', // suit mid
  g: '#8896aa', // suit shadow
  d: '#4c586c', // dark grey trim / boots
  V: '#74d0f8', // visor specular
  v: '#2a6cb8', // visor mid blue
  b: '#143468', // visor dark
  R: '#d83a3a', // indicator red
  G: '#40d878', // indicator green
  c: '#344054', // chest pack
  F: '#ff9030', // jetpack flame outer
  f: '#fff070', // jetpack flame core
};

const ROGER_SUIT_FRONT: string[] = [
  '.......oooooooooo.......',
  '......oWWWWWWWWWWo......',
  '.....oWWwwwwwwwwWWo.....',
  '.....oWwoVVvvvvoWWo.....',
  '.....oWwoVvvvvboWWo.....',
  '.....oWwoovvvbooWWo.....',
  '.....oWwoobbbbooWWo.....',
  '......oWwwwwwwwwWo......',
  '.......ooddddddoo.......',
  '....oooWWWWWWWWWWooo....',
  '...oWWWwwwwwwwwwwWWWo...',
  '..oWWwwWoccccccWwwWWo...',
  '..oWWwwWocRccGcWwwWWo...',
  '..oWWwwWoccccccWwwWWo...',
  '..oWwwwWooooooooWwwwWo..',
  '..oWwwwWWwwwwwwWWwwwWo..',
  '..oWwwwWWwwwwwwWWwwwWo..',
  '..oWggwWWggggggWWwggWo..',
  '..odddoWWddddddWWodddo..',
  '..odddoWWwwwwwwWWodddo..',
  '...ooo.oWWwwwwWWo.ooo...',
  '.......oWWwwwwWWo.......',
  '.......oWwwwgwwwWo......',
  '.......oWwwgoowwWo......',
  '.......oWwwg.ogwWo......',
  '.......oWwwg.ogwWo......',
  '.......oWwwg.ogwWo......',
  '.......owwgg.oggwo......',
  '.......ogggo.ogggo......',
  '......oddddo.oddddo.....',
  '.....odddddo.odddddo....',
  '.....ooooooo.ooooooo....',
];

const ROGER_SUIT_SIDE: string[] = [
  '.......oooooooooo.......',
  '......oWWWWWWWWWWo......',
  '.....oWWwwwwwwwwWWo.....',
  '.....oWWwwwwoVVvvo......',
  '.....oWWwwwwoVvvbo......',
  '.....oWWwwwwoovbbo......',
  '.....oWWwwwwwoobbo......',
  '......oWWwwwwwwwWo......',
  '.......ooddddddoo.......',
  '....ooooWWWWWWWWoo......',
  '...odddoWWWWwwwwWWo.....',
  '...odggoWWWwwwwWWWo.....',
  '...odggoWWwwwwwwWWo.....',
  '...odggoWWwwcRccWWo.....',
  '...odggoWWwwccccWWo.....',
  '...odggoWwwwwwwwWWo.....',
  '...odddoWwwwwwwwWWo.....',
  '....ooooWgggggggWWo.....',
  '.......oWdddddddWWo.....',
  '.......oWWwwwwwwWWo.....',
  '.......oWWwwwwwWWo......',
  '.......oWwwwgwwwWo......',
  '......oWwwwg.ogwwWo.....',
  '......oWwwg...ogwWo.....',
  '......oWwwg...ogwWo.....',
  '......owwgg...oggwo.....',
  '.....oddddo...oddddo....',
  '.....odddddo..odddddo...',
  '.....ooooooo..ooooooo...',
];

// =========================================================================
// SARIEN SOLDIER / DISGUISE (24x38 menacing crimson-and-gunmetal armor!)
// =========================================================================
const SARIEN_PAL: Palette = {
  o: '#121218',
  R: '#d4363c', // crimson armor highlight
  r: '#981e26', // crimson armor mid
  d: '#581018', // crimson armor shadow
  A: '#8e98aa', // gunmetal light
  a: '#626a7c', // gunmetal mid
  g: '#3a404e', // gunmetal dark
  b: '#1c1e28', // black visor/boots
  V: '#ff4848', // glowing red visor slit
  G: '#68b858', // green alien Sarien jaw
  c: '#408236', // green jaw shadow
  P: '#b8c4d8', // pulseray steel
  p: '#586478', // pulseray dark
  L: '#ff5858', // laser emitter tip
};

const SARIEN_FRONT: string[] = [
  '.......oooooooooo.......',
  '......oRRRRRRRRRRo......',
  '.....oRRrrrrrrrrRRo.....',
  '.....oRrrddddddrrRo.....',
  '....oRRrobbbbbborRRo....',
  '....oRrdobVVVVbodrRo....',
  '.....oRrobbbbbborRo.....',
  '......oRrooGGoorRo......',
  '.......ooodccdooo.......',
  '....oooAAAAAAAAAAooo....',
  '...oAAAaaRRRRRRaaAAAo...',
  '..oAAaaAArrRRrrAAaaAAo..',
  '..oAAaaAArrrrrrAAaaAAo..',
  '..oAaaaAArrddrrAAaaaAo..',
  '..oAaggAAddddddAAggaAo..',
  '..oAaggAAaaaaaaAAggaAo..',
  '..oAgggAAggggggAAgggAo..',
  '..oaggaoobbbbbbooagga...',
  '..obbbboobbbbbboobbbo...',
  '...oooo.oAAaaAAo.ooo....',
  '.......oAAaaaaAAo.......',
  '.......oAaaagaaaAo......',
  '.......oAaagoogaAo......',
  '.......oAaag.ogaAo......',
  '.......oAaag.ogaAo......',
  '.......oAagg.oggaAo.....',
  '.......oaagg.oggao......',
  '.......ogggo.ogggo......',
  '......obbbbo.obbbbo.....',
  '.....obbbbbo.obbbbbo....',
  '.....ooooooo.ooooooo....',
];

const SARIEN_GUARD_AIM: string[] = [
  '.............oooooooooo.....',
  '............oRRRRRRRRRRo....',
  '...........oRRrrrrrrrrRRo...',
  '...........oRrrddddddrrRo...',
  '..........obbbbbboorrrRRo...',
  '..........obVVVVboodrrRRo...',
  '..........obbbbbboorrrRRo...',
  '...........ooGGoorrrrRRo....',
  '............odccdoooooo.....',
  '.........oooAAAAAAAAAoo.....',
  '........oAAAaRRRRRRaaAAo....',
  '.ooo....oAAaaRRrrRRaaAAo....',
  'oLLPPPPPAAaaaRRrrRRaaaAo....',
  'oLLpppppAAaaarrddrrAaaAo....',
  '.ooo..ooAaggaddddddAggAo....',
  '.......ooAggaaaaaaaAggAo....',
  '.........oAggggggggAggAo....',
  '.........obbbbbbbbbbbbbo....',
  '..........oAAaaaaaaaAAo.....',
  '..........oAAaaaagaaAAo.....',
  '.........oAAaaag..ogaaAo....',
  '.........oAaaag....ogaAo....',
  '........oAaaag......ogaAo...',
  '........oaagg........ggao...',
  '.......obbbbo........obbbo..',
  '......obbbbbo........obbbbo.',
  '......ooooooo........oooooo.',
];

// =========================================================================
// DEAD ARCADA CREWMAN (34x15 detailed fallen scientist!)
// =========================================================================
const CREWMAN_PAL: Palette = {
  o: '#14161e',
  B: '#4e78b8', // science uniform blue light
  b: '#305088', // blue mid
  d: '#1c2e54', // blue shadow
  S: '#ecc098', // skin
  s: '#c48e68', // skin shadow
  h: '#68442c', // brown hair
  k: '#282c38', // boots
  K: '#485064', // boot highlight
  Y: '#f0cf48', // glinting gold keycard edge!
  R: '#c83438', // scorch mark / blood
};

const DEAD_CREWMAN: string[] = [
  '......................oooooo......',
  '........oooooooooooo.oSSSShho.....',
  '....ooooBBBBBBBBbbbboSSsSShhho....',
  '..ooKKkkBBbBBBBYbbBBoSSsssShho....',
  '.oKKkkkkBbBBbbYYbbBBoSSsssshho....',
  '.oKkkkkkbbRRRRbbbbbboosssssho.....',
  '..ooookkddddddddddddooohhhho......',
  '......oooooooooooooooo.oooo.......',
];

// =========================================================================
// SPIDER HUNTER DROID (28x19 detailed mechanical Kerona spider!)
// =========================================================================
const SPIDER_PAL: Palette = {
  o: '#14161c',
  M: '#c8d4e4', // steel highlight
  m: '#8896aa', // steel mid
  d: '#4c5668', // steel dark
  R: '#ff3840', // glowing red eye
  r: '#9e1820', // dark red eye
  b: '#181c24', // visor slit
};

const SPIDER_DROID_0: string[] = [
  '.........oooooooooo.........',
  '.......ooMMMMMMMMMMoo.......',
  '......oMMmmmmmmmmmmMMo......',
  '.....oMmmmddddddddmmmMo.....',
  '.....oMmobbbRrrbbbomMMo.....',
  '....ooMdobbRRRrbbbboMdoo....',
  '...oMmoooddddddddddooomMo...',
  '..oMmo..oooooooooooo..omMo..',
  '.oMdo..oMdo......odMo..odMo.',
  'oMdo..oMdo........odMo..odMo',
  'ooo...ooo..........ooo...ooo',
];

const SPIDER_DROID_1: string[] = [
  '.........oooooooooo.........',
  '.......ooMMMMMMMMMMoo.......',
  '......oMMmmmmmmmmmmMMo......',
  '.....oMmmmddddddddmmmMo.....',
  '.....oMmobbbbrRRbbomMMo.....',
  '....ooMdobbbrRRRbbboMdoo....',
  '..oMmooooddddddddddooomMo...',
  '.oMdo...oooooooooooo...odMo.',
  'oMdo...oMdo......odMo...odMo',
  'ooo...oMdo........odMo...ooo',
  '......ooo..........ooo......',
];

// =========================================================================
// ORAT MONSTER (40x34 terrifying shaded reptilian Kerona beast!)
// =========================================================================
const ORAT_PAL: Palette = {
  o: '#121610',
  G: '#84b054', // scales highlight
  g: '#588234', // scales mid
  d: '#345020', // scales dark
  Y: '#f0dc58', // spine & eye yellow
  y: '#b4942c', // spine shadow
  R: '#a82834', // inner mouth red
  r: '#68141c', // deep throat dark red
  W: '#f4ecd8', // fangs white
  S: '#9ef068', // glowing drool
};

const ORAT_ALIVE: string[] = [
  '................ooooo...................',
  '.............oooGGGGGooo................',
  '...........ooGGGGggggGGGoo.oo...........',
  '.........ooGGgggggggggggGGoYYo..........',
  '........oGGgYoGggggYoGgggGGyYo..........',
  '.......oGGgYooGgggYooGggggGGoo.oo.......',
  '......oGGgggGGgggggGGggggggGGooYYo......',
  '.....oGGggggggggggggggggggggGGGyYo......',
  '....oGooooGggggggggggggggggggGGooo......',
  '...oGoWrrWogggggggggggggggggggGGoo.oo...',
  '..oGoWRRRRWogggggggggggggggggggGGooYYo..',
  '..oGoWRrrrWoggggggggggggggggggggGGGyYo..',
  '..oGoRRRRRRoGggggggggggggggggggggGGooo..',
  '..oGoWRRRRWogggggggggggggggddgggggGGo...',
  '...oGoWrrWoggggggggggggggddddggggggGo...',
  '....oGooooSgggggggggggggddddddgggggGo...',
  '.....oGGGgSggggggggggggdddddddggggGo....',
  '......oGGgSgggggggggggddddddddggggGo....',
  '.......oGgggggggggggggddddddddgggGo.....',
  '.......oGggggggdddddddddddddddgggGo.....',
  '......oGGgggddddddddddddddddddgggGGo....',
  '.....oGGggddddoo..........ooddddggGGo...',
  '....oGGggddddo..............oddddggGGo..',
  '...oWWggddddo................oddddggWWo.',
  '...ooooooooo..................ooooooooo.',
];

// =========================================================================
// ALIEN BARTENDER (22x26 shaded 3-eyed spaceport bartender!)
// =========================================================================
const BARMAN_PAL: Palette = {
  o: '#14121c',
  G: '#78c468', // green alien skin highlight
  g: '#4c9442', // skin mid
  d: '#2c6028', // skin shadow
  Y: '#f8e458', // 3 alien eyes
  W: '#e8e2d8', // white apron
  w: '#b8b0a4', // apron shade
  P: '#783460', // vest purple
  C: '#78e0f8', // glass cyan
};

const ALIEN_BARMAN: string[] = [
  '.......oooooooo.......',
  '.....ooGGGGGGGGoo.....',
  '....oGGGggYYggGGGo....',
  '....oGGYYgGGgYYGGo....',
  '....oGGggggggggGGo....',
  '....oGgggdggdgggGo....',
  '.....oGgddddddgGo.....',
  '......ooGGGGGGoo......',
  '....oooPWWWWWWPooo....',
  '...oPPPWWwwwwWWPPPo...',
  '..oGGPPWWwwwwWWPPGGoo.',
  '..oGgPPWWwwwwWWPPgGCo.',
  '..oGgPPWWwwwwWWPPgGCo.',
  '...ooPPWWwwwwWWPPooo..',
  '.....oPWWwwwwWWPo.....',
];

// =========================================================================
// TINY SALESMAN (24x36 loud plaid-jacket used spaceship salesman!)
// =========================================================================
const TINY_PAL: Palette = {
  o: '#14141c',
  G: '#7ad0a0', // teal alien skin
  g: '#4a9e74', // skin shadow
  Y: '#f0d448', // plaid yellow & antennae glow
  P: '#c83c7c', // loud magenta jacket
  p: '#8c2254', // jacket shadow
  W: '#f8f8ff', // sleazy huge toothy grin
  T: '#b86428', // orange-brown pants
  t: '#7c3e16', // pants shadow
  b: '#242028', // shoes
};

const TINY_SALESMAN: string[] = [
  '.....oYo........oYo.....',
  '......oGo......oGo......',
  '.......oGooooooGo.......',
  '......oGGGGGGGGGGoo.....',
  '.....oGGgoGGGGogGGo.....',
  '.....oGGGgGGGGgGGGo.....',
  '.....oGGgoWWWWogGGo.....',
  '......oGGgWWWWgGGo......',
  '.......ooggggggoo.......',
  '....oooPPYPPPPYPPooo....',
  '...oPPYPPYPPPPYPPYPPo...',
  '..oPPpYYYYYYYYYYYYpPPo..',
  '..oPPpPPYPPPPPPYPPpPPo..',
  '..oGgpPPYPPPPPPYPPpGGo..',
  '...oo.oPpYYYYYYpPo.oo...',
  '......oPpPPYPPYpPo......',
  '......oPpPPYPPYpPo......',
  '.......oTTttttTTo.......',
  '.......oTTtootTTo.......',
  '.......oTTt..otTo.......',
  '.......oTTt..otTo.......',
  '.......oTtt..ottTo......',
  '......obbbo..obbbo......',
  '......ooooo..ooooo......',
];

// =========================================================================
// SHADY TRADER (20x36 mysterious trenchcoat alien on Ulence street!)
// =========================================================================
const TRADER_PAL: Palette = {
  o: '#121018',
  H: '#3c344c', // hat & coat mid
  h: '#262032', // hat & coat dark
  L: '#5c5272', // coat highlight
  G: '#88b868', // alien face
  g: '#588240', // face shade
  Y: '#e8c448', // shifty eyes / clasp
};

const SHADY_TRADER: string[] = [
  '......oooooooo......',
  '.....oHHHHHHHHo.....',
  '...ooHHHHHHHHHHoo...',
  '..ohhhhhhhhhhhhhho..',
  '....ooGGYGGYGGoo....',
  '.....oGGggggGGo.....',
  '......ooggggoo......',
  '....ooLLLLLLLLoo....',
  '...oLLHHHHHHHHLLo...',
  '..oLLHHhHHHHhHHLLo..',
  '..oLHHHhHHYHhhHLLo..',
  '..oLHHHhHHHHhhHLLo..',
  '..oLHHHhHHHHhhHLLo..',
  '..oLHHHhHHHHhhHLLo..',
  '..oLHHHhHHHHhhHLLo..',
  '..oLHHHhHHHHhhHLLo..',
  '...oHHHhHHHHhhHHo...',
  '...oHHHhHHHHhhHHo...',
  '...ohhhhohhhohhhho..',
  '....oooo.ooo.oooo...',
];

// =========================================================================
// PUBLIC HIGH-RES SPRITE RENDERERS (called in 320x184 logical coordinates!)
// Because our canvas is 640x368 (2x pixel density), each sprite pixel = 0.5
// logical unit, matching the crisp detail of the generated SQ3 backgrounds!
// =========================================================================

function drawSpriteAnchored(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  footX: number,
  footY: number,
  scale: number,
  pixelSize = 0.68
): void {
  const w = sprite.width * pixelSize * scale;
  const h = sprite.height * pixelSize * scale;
  ctx.imageSmoothingEnabled = false;
  // Snap to 0.5 logical px (= 1 crisp physical pixel on the 640x368 stage!)
  const dx = Math.round((footX - w / 2) * 2) / 2;
  const dy = Math.round((footY - h) * 2) / 2;
  const dw = Math.round(w * 2) / 2;
  const dh = Math.round(h * 2) / 2;
  ctx.drawImage(sprite, dx, dy, dw, dh);
}

export function drawRogerSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  dir: Direction,
  walkFrame: number,
  outfit: RogerOutfit,
  hasJetpack = false
): void {
  // Soft realistic grounded contact shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(x, y + 0.5, 9 * scale, 2.8 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  const isWalking = walkFrame > 0.05;
  const stepPhase = Math.floor(walkFrame * 1.6) % 4;

  let sprite: HTMLCanvasElement;

  if (outfit === 'janitor' || outfit === 'thermoweave' || outfit === 'scumsoft') {
    const pal: Palette =
      outfit === 'thermoweave'
        ? {
            ...ROGER_JANITOR_PAL,
            R: '#55ffff',
            r: '#20a8d8',
            J: '#dce8f8',
            j: '#a8c4e0',
            g: '#7090b8',
          }
        : outfit === 'scumsoft'
          ? {
              ...ROGER_JANITOR_PAL,
              R: '#d83040',
              r: '#881828',
              J: '#687488',
              j: '#4c5668',
              g: '#343c4c',
            }
          : ROGER_JANITOR_PAL;
    const prefix = outfit === 'janitor' ? 'roger_j' : outfit === 'thermoweave' ? 'roger_tw' : 'roger_ss';
    if (dir === 'down') {
      sprite = bakeSprite(`${prefix}_front`, ROGER_JANITOR_FRONT, pal);
    } else if (dir === 'up') {
      sprite = bakeSprite(`${prefix}_back`, ROGER_JANITOR_BACK, pal);
    } else {
      const flip = dir === 'left';
      if (!isWalking) {
        sprite = bakeSprite(`${prefix}_s0`, ROGER_JANITOR_SIDE_0, pal, flip);
      } else if (stepPhase === 0 || stepPhase === 2) {
        sprite = bakeSprite(`${prefix}_s1`, ROGER_JANITOR_SIDE_1, pal, flip);
      } else {
        sprite = bakeSprite(`${prefix}_s2`, ROGER_JANITOR_SIDE_2, pal, flip);
      }
    }
  } else if (outfit === 'spacesuit') {
    if (dir === 'down' || dir === 'up') {
      sprite = bakeSprite('roger_s_front', ROGER_SUIT_FRONT, ROGER_SUIT_PAL);
    } else {
      sprite = bakeSprite('roger_s_side', ROGER_SUIT_SIDE, ROGER_SUIT_PAL, dir === 'left');
    }
    if (hasJetpack) {
      // Animated glowing thruster flame under jetpack
      const flame = 2 + Math.sin(performance.now() * 0.03) * 1.5;
      ctx.fillStyle = '#ff9030';
      ctx.fillRect(Math.round(x - 6 * scale), Math.round(y - 11 * scale), Math.round(3 * scale), Math.round(flame * scale));
      ctx.fillStyle = '#fff078';
      ctx.fillRect(Math.round(x - 5.5 * scale), Math.round(y - 11 * scale), Math.round(2 * scale), Math.round(flame * 0.6 * scale));
    }
  } else {
    // Sarien uniform disguise
    sprite = bakeSprite('sarien_front', SARIEN_FRONT, SARIEN_PAL, dir === 'left');
  }

  // Subtle vertical walk bob for organic motion!
  const bob = isWalking ? Math.abs(Math.sin(walkFrame * 2.2)) * 1.1 : 0;
  drawSpriteAnchored(ctx, sprite, x, y - bob, scale, 0.92);
}

export function drawSarienGuardSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  facingLeft: boolean,
  walkFrame: number,
  aiming = false
): void {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(x, y + 0.5, 10 * scale, 3 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  const sprite = aiming
    ? bakeSprite('sarien_aim', SARIEN_GUARD_AIM, SARIEN_PAL, !facingLeft)
    : bakeSprite('sarien_front', SARIEN_FRONT, SARIEN_PAL, facingLeft);

  const bob = Math.abs(Math.sin(walkFrame * 1.5)) * 0.8;
  drawSpriteAnchored(ctx, sprite, x, y - bob, scale, 0.96);
}

export function drawDeadCrewmanSprite(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 17, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  const sprite = bakeSprite('dead_crewman', DEAD_CREWMAN, CREWMAN_PAL);
  drawSpriteAnchored(ctx, sprite, x, y + 2, 1.0, 1.05);
}

export function drawSpiderDroidSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 13, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  const frame = Math.floor(time * 9) % 2;
  const sprite = bakeSprite(
    frame === 0 ? 'spider_0' : 'spider_1',
    frame === 0 ? SPIDER_DROID_0 : SPIDER_DROID_1,
    SPIDER_PAL
  );
  drawSpriteAnchored(ctx, sprite, x, y + 1, 1.0, 0.92);
}

export function drawOratSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, dead: boolean): void {
  if (dead) {
    ctx.fillStyle = 'rgba(18, 22, 16, 0.7)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 28, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a8032';
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7ec452';
    ctx.beginPath();
    ctx.ellipse(x - 6, y, 11, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.beginPath();
  ctx.ellipse(x, y + 3, 28, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  const breathe = Math.sin(time * 4) * 1.2;
  const sprite = bakeSprite('orat_alive', ORAT_ALIVE, ORAT_PAL);
  drawSpriteAnchored(ctx, sprite, x, y + 4 + breathe, 1.0, 1.35);
}

export function drawBarmanSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const sway = Math.sin(time * 3) * 1.2;
  const sprite = bakeSprite('alien_barman', ALIEN_BARMAN, BARMAN_PAL);
  drawSpriteAnchored(ctx, sprite, x + sway, y + 2, 1.0, 1.05);
}

export function drawTinySprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(x, y + 0.5, 10, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  const bob = Math.abs(Math.sin(time * 3.5)) * 0.7;
  const sprite = bakeSprite('tiny_salesman', TINY_SALESMAN, TINY_PAL);
  drawSpriteAnchored(ctx, sprite, x, y - bob, 1.0, 1.05);
}

export function drawShadyTraderSprite(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(x, y + 0.5, 9, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  const sprite = bakeSprite('shady_trader', SHADY_TRADER, TRADER_PAL);
  drawSpriteAnchored(ctx, sprite, x, y, 1.0, 1.15);
}

// =========================================================================
// ALIEN CANTINA BAND (Two detailed shaded retro sci-fi musicians!)
// =========================================================================
const BAND_SAX_PAL: Palette = {
  o: '#12101a', // ink outline
  C: '#78b8e8', // alien cyan-blue highlight
  c: '#4a84b8', // alien mid
  d: '#2c5480', // alien shadow
  G: '#141824', // cool sunglasses lens
  w: '#a8e4ff', // sunglasses glint
  J: '#3e4662', // dark suit jacket highlight
  j: '#262c42', // jacket mid
  k: '#161a28', // jacket shadow / boots
  W: '#dce4f4', // shirt collar
  R: '#c83c58', // retro tie
  Y: '#f2d054', // brass saxophone bright
  y: '#c49428', // brass mid
  b: '#7c5614', // brass shadow
};

const ALIEN_SAXOPHONIST: string[] = [
  '.......oooooooo.......',
  '.....ooCCCCCCCCoo.....',
  '....oCCccccccccCCo....',
  '....oCccddddddccCo....',
  '...oCCoGGwGGwGGoCCo...',
  '...oCcoGGGGGGGGocCo...',
  '....oCccddddddccCo....',
  '.....oCccdoodccCo.....',
  '......oocdddddcoo.....',
  '....oooJJWRRWJJooo....',
  '...oJJJjjWRRWjjJJJo...',
  '..oJJjjJjjRRjjJjjJJo..',
  '..oJjjjJjjjjjjJjjjJo..',
  '..oJjjjJjjjjjjJjjyYo..',
  '..oJjjkoJjjjjJoCcyYo..',
  '...oCckoJkkkkJoocyYo..',
  '....ooo.oJJJJo.oyYYo..',
  '........oJjjJooYYbYo..',
  '........oJjjJooYYYYo..',
  '........oJjjJo.oyyyo..',
  '........oJjkJo..ooo...',
  '........oJkoJo........',
  '........ojkojo........',
  '........okkokko.......',
  '.......okkkokko.......',
  '.......oooo.ooo.......',
];

const BAND_KEY_PAL: Palette = {
  o: '#12101a',
  P: '#e474b4', // pink-magenta alien highlight
  p: '#b44884', // alien mid
  d: '#762856', // alien shadow
  V: '#64f0ff', // glowing cyber-visor cyan
  v: '#2898c8', // visor mid
  M: '#6e3474', // stage vest highlight
  m: '#482050', // vest mid
  k: '#181422', // boots / stand dark
  S: '#8894b0', // synth metal frame
  s: '#4e5872', // synth shadow
  W: '#eef2ff', // keyboard keys white
  Y: '#f8d850', // glowing synth LED
};

const ALIEN_KEYBOARDIST: string[] = [
  '.....oPo......oPo.....',
  '......oPo....oPo......',
  '......ooPPPPPPoo......',
  '.....oPPppppppPPo.....',
  '....oPPpoVVVVopPPo....',
  '....oPppovVVvoppPo....',
  '.....oPppddddppPo.....',
  '......ooPddddPoo......',
  '....oooMMMMMMMMooo....',
  '...oMMMmmmmmmmmMMMo...',
  '..oMMmmMMmmmmMMmmMMo..',
  '..oMmmmMMmmmmMMmmmMo..',
  '..oPpmmMMmmmmMMmmPPo..',
  '.ooSSSSSSSSSSSSSSSSoo.',
  'oSSYWWkWWkWWkWWkWWYSSo',
  'oSSWWWWWWWWWWWWWWWWSSo',
  '.oossssssssssssssssoo.',
  '....oSSo.oMMo.oSSo....',
  '....oSso.ommo.osSo....',
  '....oSso.omko.osSo....',
  '....oSso.okko.osSo....',
  '....oSso.okko.osSo....',
  '....okko.okko.okko....',
  '....oooo.oooo.oooo....',
];

export function drawAlienBandSprites(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const bob1 = Math.abs(Math.sin(time * 7.5)) * 1.1;
  const bob2 = Math.abs(Math.cos(time * 7.5)) * 1.0;

  // Stage contact shadows
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(x - 14, y + 0.5, 9, 2.6, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 14, y + 0.5, 11, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();

  const sax = bakeSprite('band_sax', ALIEN_SAXOPHONIST, BAND_SAX_PAL);
  const key = bakeSprite('band_key', ALIEN_KEYBOARDIST, BAND_KEY_PAL);
  drawSpriteAnchored(ctx, sax, x - 14, y - bob1, 1.0, 0.92);
  drawSpriteAnchored(ctx, key, x + 14, y - bob2, 1.0, 0.92);

  // Tiny animated floating musical notes!
  const noteY1 = y - 26 - ((time * 9) % 10);
  const noteY2 = y - 24 - ((time * 9 + 5) % 10);
  ctx.fillStyle = '#55ffff';
  ctx.fillRect(Math.round(x - 4), Math.round(noteY1), 1, 3);
  ctx.fillRect(Math.round(x - 5), Math.round(noteY1 + 2), 2, 1);
  ctx.fillStyle = '#ff70d8';
  ctx.fillRect(Math.round(x + 4), Math.round(noteY2), 1, 3);
  ctx.fillRect(Math.round(x + 3), Math.round(noteY2 + 2), 2, 1);
}

// =========================================================================
// KERONIAN ELDER HOLOGRAM (Detailed glowing ancient alien sage bust!)
// =========================================================================
const ELDER_PAL: Palette = {
  o: '#0c3a54',
  C: '#c8fbff', // brightest holo glow
  c: '#5ee8ff', // holo mid cyan
  b: '#2298c4', // holo shadow blue
  W: '#ffffff', // radiant eyes
};

const ELDER_HOLOGRAM: string[] = [
  '........oooooo........',
  '......ooCCCCCCoo......',
  '.....oCCccccccCCo.....',
  '....oCCccbbbbccCCo....',
  '...oCCcbccccccbcCCo...',
  '...oCcbccbbbbccbCCo...',
  '...oCcbWWcbbWWcbCCo...',
  '...oCcbccbccbccbCCo...',
  '....oCcbbbccbbbcCo....',
  '....oCcbccccccbcCo....',
  '.....oCcboooobcCo.....',
  '.....oCccbbbbccCo.....',
  '......oCCccccCCo......',
  '.....ooCbbbbbbCoo.....',
  '....oCCcbccccbcCCo....',
  '....oCccbbbbbbccCo....',
  '.....ooCCCCCCCCoo.....',
  '.......oooooooo.......',
];

export function drawElderHologramSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const flicker = 0.78 + Math.sin(time * 16) * 0.14;
  ctx.save();
  ctx.globalAlpha = flicker * 0.24;
  ctx.fillStyle = '#5ee8ff';
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 1);
  ctx.lineTo(x + 6, y - 1);
  ctx.lineTo(x + 19, y - 42);
  ctx.lineTo(x - 19, y - 42);
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = flicker;
  const bob = Math.sin(time * 2.5) * 1.8;
  const sprite = bakeSprite('elder_holo', ELDER_HOLOGRAM, ELDER_PAL);
  drawSpriteAnchored(ctx, sprite, x, y - 14 + bob, 1.0, 1.2);

  // Holographic scanlines
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#ffffff';
  for (let sy = Math.round(y - 38); sy < Math.round(y - 12); sy += 3) {
    ctx.fillRect(Math.round(x - 13), sy, 26, 1);
  }
  ctx.restore();
}

// =========================================================================
// KERONIAN HOVER SKIMMER (Detailed shaded sci-fi sand-skimmer!)
// =========================================================================
const SKIMMER_PAL: Palette = {
  o: '#141218',
  O: '#e87838', // orange hull highlight
  r: '#b84c20', // hull mid
  d: '#722810', // hull shadow
  Y: '#f0c848', // racing stripe gold
  C: '#88e8ff', // canopy highlight
  c: '#3488c8', // canopy mid
  M: '#909eb4', // engine cowl steel
  m: '#4e5a6e', // engine shadow
  B: '#58f0ff', // antigrav thruster glow
};

const SKIMMER_SIDE: string[] = [
  '.............oooooooooo.............',
  '...........ooCCccccccCCoo...........',
  '.........ooCCCCccccccOOOOoo.........',
  '......oooOOOOOOccccccOOOOOOoo.......',
  '....ooOOrrrrrrrOOOOOOrrrrrrrrOo.....',
  '..ooOOrrrrrrrrrYYYYYYrrrrrrrrrOOo...',
  '.oOOrrrrrrrrYYYYYYYYYYYYrrrrrrrOOo..',
  'oMMmrrrrrrrrrrrrrrrrrrrrrrrrrrrOOOo.',
  'oMMmddddddddddddddddddddddddddddrOo.',
  '.oommBBBmmmmmmmmmmmmmmmmmmBBBmmmoo..',
  '...ooBBBooooooooooooooooooBBBooo....',
];

const SKIMMER_TOPDOWN: string[] = [
  '.........oo.........',
  '........oOOo........',
  '.......oOrrOo.......',
  '......oOOrrOOo......',
  '.....oOOrCCrOOo.....',
  '....oOOrcCCcrOOo....',
  '...oOOrrcCCcrrOOo...',
  '..oOOrrYYccYYrrOOo..',
  '.oOOrrrYYrrYYrrrOOo.',
  '.oOrrrrrrOOrrrrrrOo.',
  'oOrrMMrrrOOrrrMMrrOo',
  'oOrrMmrrddddrrMmrrOo',
  '.ooMmdooooooooDmMoo.',
  '...oBBo......oBBo...',
  '...oBBo......oBBo...',
];

export function drawSkimmerSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  topDown = false
): void {
  if (topDown) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(x + 2, y + 4, 11, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    const sprite = bakeSprite('skimmer_top', SKIMMER_TOPDOWN, SKIMMER_PAL);
    drawSpriteAnchored(ctx, sprite, x, y + 14, 1.0, 1.35);
    return;
  }
  const hover = Math.sin(time * 5) * 1.4;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 24, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  const sprite = bakeSprite('skimmer_side', SKIMMER_SIDE, SKIMMER_PAL);
  drawSpriteAnchored(ctx, sprite, x, y + 2 + hover, 1.0, 1.32);
}

// =========================================================================
// DROIDS-B-US SHOWROOM PARODY ROBOTS (Artie-D2, C-3P-NO, Robby-9000, NAV-201)
// =========================================================================
const ARTIE_PAL: Palette = {
  o: '#141822',
  W: '#eef2fa',
  w: '#bcc8dc',
  g: '#7e8ca4',
  B: '#3668c4',
  b: '#1e3e82',
  R: '#e83842',
  C: '#68e8ff',
};

const ARTIE_D2: string[] = [
  '......oooooooo......',
  '....ooWWWWWWWWoo....',
  '...oWWwwBBBBwwWWo...',
  '..oWWwBBbCCbBBwWWo..',
  '..oWwBBbRbbBbBBwWo..',
  '..oWWwwwwwwwwwwWWo..',
  '..oooooooooooooooo..',
  '.oWoWWwwwwwwwwWWoWo.',
  '.oWoWWwBBBBBBwWWoWo.',
  '.oWoWWwwwwwwwwWWoWo.',
  '.oWoWWwwBBBBwwWWoWo.',
  '.oWoWWwwggggwwWWoWo.',
  '.oWoWWwwwwwwwwWWoWo.',
  '.oWoWWwwggggwwWWoWo.',
  '.oWoggggggggggggoWo.',
  'oWWgo.oooooooo.ogWWo',
  'oWWgo..........ogWWo',
  'ooooo..........ooooo',
];

const C3PNO_PAL: Palette = {
  o: '#181410',
  G: '#f2d254',
  g: '#c89e28',
  d: '#866212',
  W: '#fff8c0',
  b: '#24201c',
};

const C3PNO_SPRITE: string[] = [
  '......oooooo......',
  '.....oGGGGGGoo....',
  '....oGGggggGGGo...',
  '....oGgWggWgGGo...',
  '....oGggggggGGo...',
  '.....oGgdodgGo....',
  '......oogggoo.....',
  '....oooGGGGGooo...',
  '...oGGGgggggGGGo..',
  '..oGGggGGGGGggGGo.',
  '..oGggGggdggGggGo.',
  '..oGggGobbbboGggGo',
  '..oGgdGobbbboGdgGo',
  '...oo.oGGGGGoo.oo.',
  '......oGGgggGo....',
  '......oGgogggo....',
  '......oGgo.ogGo...',
  '......oGgo.ogGo...',
  '......ogdo.odgo...',
  '......ogdo.odgo...',
  '.....oGGdo.odGGo..',
  '.....ooooo.ooooo..',
];

const ROBBY_PAL: Palette = {
  o: '#12141c',
  C: '#8ef0ff',
  c: '#3c9ec4',
  M: '#96a4b8',
  m: '#626e82',
  d: '#384050',
  R: '#ff4c54',
  Y: '#f2d450',
};

const ROBBY_9000: string[] = [
  '.....oooooooo.....',
  '...ooCCccccCCoo...',
  '..oCCccMMMMccCCo..',
  '..oCcMmddddmMcCo..',
  '..oCccmmmmmmccCo..',
  '...ooMMMMMMMMoo...',
  '..oooMmmmmmmmMooo.',
  '.oMMmmMMMMMMmmMMo.',
  '.oMmMmRYYYYRmMmMo.',
  '.oMmMmddddddmMmMo.',
  '.oMdMmmmmmmmmMdMo.',
  '..ooMMmmmmmmMMoo..',
  '....oMmdoodmMo....',
  '....oMmd..dmMo....',
  '....oMmd..dmMo....',
  '...oMMdd..ddMMo...',
  '...ooooo..ooooo...',
];

const NAV201_PAL: Palette = {
  o: '#121620',
  C: '#78cce8',
  c: '#4692b8',
  d: '#285678',
  M: '#8e9eb4',
  m: '#546278',
  R: '#ff4048',
  Y: '#f8e058',
  G: '#4cf088',
};

const NAV201_SPRITE: string[] = [
  '.......oo.......',
  '......oYYo......',
  '.......oo.......',
  '...oooooooooo...',
  '..oCCCCCCCCCCo..',
  '..oCCccccccCCo..',
  '..oCcoRRRRocCo..',
  '..oCcoRYYRocCo..',
  '..oCCddddddCCo..',
  '...ooMMMMMMoo...',
  '..oMMmmmmmmMMo..',
  '..oMmMGGGGMmMo..',
  '..oMmMmmmmMmMo..',
  '..oMMddddddMMo..',
  '...oMMo..oMMo...',
  '...oMmo..omMo...',
  '..oMMmo..omMMo..',
  '..ooooo..ooooo..',
];

export function drawShowroomDroidSprite(
  ctx: CanvasRenderingContext2D,
  kind: 'artie' | 'c3pno' | 'robby' | 'nav201',
  x: number,
  y: number,
  time: number
): void {
  const bob = kind === 'nav201' ? Math.sin(time * 5) * 0.8 : 0;
  let sprite: HTMLCanvasElement;
  if (kind === 'artie') sprite = bakeSprite('droid_artie', ARTIE_D2, ARTIE_PAL);
  else if (kind === 'c3pno') sprite = bakeSprite('droid_c3pno', C3PNO_SPRITE, C3PNO_PAL);
  else if (kind === 'robby') sprite = bakeSprite('droid_robby', ROBBY_9000, ROBBY_PAL);
  else sprite = bakeSprite('droid_nav201', NAV201_SPRITE, NAV201_PAL);

  drawSpriteAnchored(ctx, sprite, x, y + bob, 1.0, 1.35);
}

// =========================================================================
// TINY'S SHINY RED "SCAM" ROCKET & DELTAUR MOBILE LAUNDRY TRUNK
// =========================================================================
const SCAM_SHIP_PAL: Palette = {
  o: '#14141c',
  R: '#e84854',
  r: '#b02430',
  d: '#6c121c',
  W: '#f4f8ff',
  C: '#80e8ff',
  c: '#3088c8',
  M: '#8c98ac',
  m: '#485264',
};

const SCAM_SHIP_SPRITE: string[] = [
  '.............oo.............',
  '............oWWo............',
  '...........oRRRRo...........',
  '..........oRRrrRRo..........',
  '.........oRRrCCrRRo.........',
  '........oRRrcCCcrRRo........',
  '.......oRRrrccccrrRRo.......',
  '......oRRRRrrrrrrRRRRo......',
  '....ooRRrrrWWWWWrrrRRoo....',
  '..ooRRrrrrrRRRRRrrrrrRRoo..',
  '.oRRrrrrdddddddddddrrrrRRo.',
  'oRRrrddoMMmmmmmmmMModdrrRRo',
  'oRdddoo.oMmmmmmmmMo.oodddRo',
  '.ooo.....ooooooooo.....ooo.',
];

export function drawScamShipSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 26, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  const sprite = bakeSprite('scam_ship', SCAM_SHIP_SPRITE, SCAM_SHIP_PAL);
  drawSpriteAnchored(ctx, sprite, x, y + 2, 1.0, 1.75);
  if (Math.sin(time * 8) > 0.35) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(x - 2), Math.round(y - 21), 5, 1);
    ctx.fillRect(Math.round(x), Math.round(y - 23), 1, 5);
  }
}

const TRUNK_PAL: Palette = {
  o: '#14161e',
  M: '#96a4ba',
  m: '#667288',
  d: '#3e4658',
  R: '#c8343c',
  r: '#8a1c24',
  Y: '#e8c448',
  b: '#1e2028',
};

const LAUNDRY_TRUNK_SPRITE: string[] = [
  '..oooooooooooooooooooooooo..',
  '.oMMMMMMMMMMMMMMMMMMMMMMMMo.',
  'oMMmmmmmmmmmmmmmmmmmmmmmmMMo',
  'oMmmmmmmmmmmYYYYmmmmmmmmmmMo',
  'oMmmmmmmmmmmYYYYmmmmmmmmmmMo',
  'oMRRRRRRRRRRRRRRRRRRRRRRRRMo',
  'oMrrrrrrrrrrrrrrrrrrrrrrrrMo',
  'oMmmmmmmmmmmmmmmmmmmmmmmmmMo',
  'oMmmmmmmmmmmmmmmmmmmmmmmmmMo',
  'oMddddddddddddddddddddddddMo',
  '.oooooooooooooooooooooooooo.',
  '...obbbo............obbbo...',
  '...obbbo............obbbo...',
  '....ooo..............ooo....',
];

export function drawLaundryTrunkSprite(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 25, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  const sprite = bakeSprite('laundry_trunk', LAUNDRY_TRUNK_SPRITE, TRUNK_PAL);
  drawSpriteAnchored(ctx, sprite, x, y + 1, 1.0, 1.85);
}


// =========================================================================
// SPACE QUEST II HANDCRAFTED SCI0 PIXEL-ART SPRITES
// =========================================================================

// 1. SLUDGE VOHAUL (Cybernetic Mad Scientist in Life-Support Chair!)
const VOHAUL_PAL: Palette = {
  o: '#101218',
  G: '#78d868', // sickly green skin highlight
  g: '#489840', // green skin mid
  d: '#285824', // green skin shadow
  R: '#ff4848', // evil eyes / alarm LED
  C: '#88f0ff', // glass dome specular
  c: '#3890b0', // glass tint
  M: '#909eb0', // metal chair highlight
  m: '#505c6e', // metal chair mid
  k: '#28303c', // metal dark
  P: '#b840c8', // villain robe highlight
  p: '#781888', // villain robe dark
  Y: '#f0d848', // life support lights
};

const VOHAUL_ALIVE: string[] = [
  '........oooooooo........',
  '......ooCCccccCCoo......',
  '.....oCCcGGGGGGcCCo.....',
  '....oCcGGggggggGGcCo....',
  '....oCcGggdggdggGcCo....',
  '....oCcGRRggggRRGcCo....',
  '....oCcGggggggggGcCo....',
  '....oCcGggddddggGcCo....',
  '.....oCcggddddggcCo.....',
  '.....oMmoooooooMmMo.....',
  '...ooMMmPPPPPPPPmMMoo...',
  '..oMMmmPPppppppPPmmMMo..',
  '..oMmkkPPpYYYYpPPkkMMo..',
  '.oMmkRRpPPppppPPpRRkmMo.',
  '.oMmkkkPPPPPPPPPPkkkmMo.',
  '.oMmkkkmmmmmmmmmmkkkmMo.',
  '..oMmmkMMmmmmmmMMkmmMo..',
  '..oMmmkMMmRRRRmMMkmmMo..',
  '...oMmkMMmmmmmmMMkmMo...',
  '...oMMkMMMMMMMMMMkMMo...',
  '....oooooooooooooooo....',
];

const VOHAUL_DEAD: string[] = [
  '........oooooooo........',
  '......ooCc....cCoo......',
  '.....oCc........cCo.....',
  '....oCc...oooo...cCo....',
  '....oCc..oGGGGoo.cCo....',
  '....oCc.oGggdgGGo.Co....',
  '....oCc.oGgdggdGo.Co....',
  '.....oCc.ogddddgo.o.....',
  '.....oMmoooooooMmMo.....',
  '...ooMMmPPPPPPPPmMMoo...',
  '..oMMmmPPppppppPPmmMMo..',
  '..oMmkkPPpkkkkpPPkkMMo..',
  '.oMmkkkpPPppppPPpkkkmMo.',
  '.oMmkkkPPPPPPPPPPkkkmMo.',
  '.oMmkkkmmmmmmmmmmkkkmMo.',
  '..oMmmkMMmmmmmmMMkmmMo..',
  '...oMmkMMmmmmmmMMkmMo...',
  '...oMMkMMMMMMMMMMkMMo...',
  '....oooooooooooooooo....',
];

export function drawVohaulSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  dead: boolean
): void {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  const sprite = bakeSprite(dead ? 'vohaul_dead' : 'vohaul_alive', dead ? VOHAUL_DEAD : VOHAUL_ALIVE, VOHAUL_PAL);
  const pulse = dead ? 0 : Math.sin(time * 4) * 0.6;
  drawSpriteAnchored(ctx, sprite, x, y + pulse, 1.0, 1.5);
}

// 2. LABION TERROR BEAST
const BEAST_PAL: Palette = {
  o: '#120a18',
  P: '#b848d8', // purple fur highlight
  p: '#7c2498', // purple mid
  d: '#48125c', // purple dark
  G: '#68e860', // toxic stripes
  Y: '#ffff55', // glowing eyes / fangs
  R: '#ff3848', // mouth / tongue
  W: '#f4f4ff', // claws / horns
};

const TERROR_BEAST_FRAMES: string[][] = [
  [
    '...oW............Wo...',
    '..oWWo..oooooo..oWWo..',
    '...oPWooPPPPPPooWPo...',
    '....oPPPPPGGPPPPPo....',
    '...oPPppppGGppppPPo...',
    '..oPPpYYppppppYYpPPo..',
    '..oPPppppppppppppPPo..',
    '..oPPpWRRWRRWRRWpPPo..',
    '...oPpWRRRRRRRRWpPo...',
    '..ooPPpddddddddpPPoo..',
    '.oPPpPPppGGGGppPPpPPo.',
    '.oPppPPPpGGGGpPPPppPo.',
    'oWpp.oPPppppppPPo.ppWo',
    'oWWo.oPPpddddpPPo.oWWo',
    '.oo..oPPdo..odPPo..oo.',
    '.....oPPdo..odPPo.....',
    '....oWWWdo..odWWWo....',
    '....oooooo..oooooo....',
  ],
  [
    '....oW..........Wo....',
    '...oWWo.oooooo.oWWo...',
    '....oPWoPPPPPPoWPo....',
    '...oPPPPPPGGPPPPPPo...',
    '..oPPpppppGGpppppPPo..',
    '..oPPpYYppppppYYpPPo..',
    '..oPPppppppppppppPPo..',
    '..oPPpWWRRRRRRWWpPPo..',
    '...oPpddddddddddpPo...',
    '..ooPPppGGGGGGppPPoo..',
    '.oWPPpPPpGGGGpPPpPPWo.',
    '.oWWooPPppppppPPooWWo.',
    '..oo.oPPpddddpPPo.oo..',
    '.....oPPdo..odPPo.....',
    '....oPPdo....odPPo....',
    '....oWWWo....oWWWo....',
    '....ooooo....ooooo....',
  ],
];

export function drawTerrorBeastSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  distracted: boolean
): void {
  const f = Math.floor(time * (distracted ? 7 : 3)) % 2;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 18, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  const hop = distracted ? Math.abs(Math.sin(time * 8)) * 5 : 0;
  const sprite = bakeSprite(`beast_${f}`, TERROR_BEAST_FRAMES[f], BEAST_PAL);
  drawSpriteAnchored(ctx, sprite, x, y - hop, 1.0, 1.45);
  if (distracted) {
    // Floating love hearts!
    ctx.fillStyle = '#FF55FF';
    const hy = y - 34 - ((time * 16) % 14);
    ctx.fillRect(Math.round(x - 3), Math.round(hy), 2, 2);
    ctx.fillRect(Math.round(x + 1), Math.round(hy), 2, 2);
    ctx.fillRect(Math.round(x - 2), Math.round(hy + 2), 4, 2);
    ctx.fillRect(Math.round(x - 1), Math.round(hy + 4), 2, 1);
  }
}

// 3. GIANT CARNIVOROUS PLANT (CHŇAPAVKA)
const PLANT_PAL: Palette = {
  o: '#101810',
  G: '#48c848', // stem highlight
  g: '#248028', // stem mid
  d: '#144818', // stem dark
  R: '#e83858', // maw bright
  r: '#a01838', // maw dark
  W: '#ffffe0', // teeth
  P: '#c848c8', // spots
  S: '#78ff58', // stink cloud
};

const PLANT_OPEN: string[] = [
  '.....oooooooooo.....',
  '...ooRRRPRRRPRRoo...',
  '..oRRRRRRRRRRRRRRo..',
  '.oRRWWoRRRRRRoWWRRo.',
  '.oRWWWoRRRRRRoWWWRo.',
  '.oRWWooooooooooWWRo.',
  '.oRRorrrrrrrrrroRRo.',
  '..oRorWWorWWorroRo..',
  '...ooRRRRRRRRRRo....',
  '.....ooGGgGoo.......',
  '...ooGGggGgGGoo.....',
  '..oGGgdoGGodgGGo....',
  '...ooo.oGgo.ooo.....',
  '.......oGgo.........',
  '......oGGgGo........',
  '.....oGGdgGGo.......',
  '....oGgd..dgGo......',
  '....oooo..oooo......',
];

const PLANT_WILTED: string[] = [
  '....S........S......',
  '.......S............',
  '....................',
  '....................',
  '....................',
  '....................',
  '......oooo..........',
  '.....oGggGo.........',
  '....oGgdoGgo.ooooo..',
  '....oGgo.oGgoRRRRRo.',
  '....oGgo..oGorrrRRo.',
  '....oGgo...ooRRRRo..',
  '...oGGgo.....oooo...',
  '..oGGdgo............',
  '..oooooo............',
];

export function drawCarnivorousPlantSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  wilted: boolean
): void {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 16, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  const sway = wilted ? 0 : Math.sin(time * 4) * 1.5;
  const sprite = bakeSprite(wilted ? 'plant_wilted' : 'plant_open', wilted ? PLANT_WILTED : PLANT_OPEN, PLANT_PAL);
  drawSpriteAnchored(ctx, sprite, x + sway, y, 1.0, 1.55);
}

// 4. LABION SWAMP MONSTER
export function drawSwampMonsterSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const bob = Math.sin(time * 2.5) * 2;
  ctx.fillStyle = '#0e2c20';
  ctx.beginPath();
  ctx.ellipse(x, y + bob, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e5838';
  ctx.beginPath();
  ctx.ellipse(x, y - 3 + bob, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Glowing yellow eyes
  const blink = Math.sin(time * 1.8) > -0.88;
  if (blink) {
    ctx.fillStyle = '#FFFF55';
    ctx.fillRect(Math.round(x - 5), Math.round(y - 5 + bob), 3, 2);
    ctx.fillRect(Math.round(x + 2), Math.round(y - 5 + bob), 3, 2);
    ctx.fillStyle = '#AA0000';
    ctx.fillRect(Math.round(x - 4), Math.round(y - 5 + bob), 1, 2);
    ctx.fillRect(Math.round(x + 3), Math.round(y - 5 + bob), 1, 2);
  }
  // Ripples
  ctx.fillStyle = 'rgba(85, 255, 255, 0.45)';
  const r = 14 + ((time * 8) % 8);
  ctx.fillRect(Math.round(x - r), Math.round(y + 2), Math.round(r * 2), 1);
}

// 5. VOHAUL SECURITY DROID V-900
const DROID_PAL: Palette = {
  o: '#10141c',
  M: '#c0ccd8', // chrome highlight
  m: '#78889c', // chrome mid
  d: '#404c5e', // chrome shadow
  R: '#ff3848', // visor red
  Y: '#ffff55', // cube / lights
  B: '#3888ff', // cube blue / thruster
  G: '#40e060', // cube green
};

const DROID_IDLE: string[] = [
  '.....oooooo.....',
  '...ooMMMMMMoo...',
  '..oMMmmmmmmMMo..',
  '..oMmRRRRRRmMo..',
  '..oMmmmmmmmmMo..',
  '...ooMMddMMoo...',
  '..ooMMMMMMMMoo..',
  '.oMMmmdMMdmmMMo.',
  '.oMmdmMMMMmdmMo.',
  '.oMmdmMYYMmdmMo.',
  '.oMmdmMMMMmdmMo.',
  '..oommddddmmoo..',
  '....oMMddMMo....',
  '....oMmddmMo....',
  '.....oBBBBoo....',
  '......oBBoo.....',
];

const DROID_RUBIK: string[] = [
  '.....oooooo.....',
  '...ooMMMMMMoo...',
  '..oMMmmmmmmMMo..',
  '..oMmYYYYYYmMo..',
  '..oMmmmmmmmmMo..',
  '...ooMMddMMoo...',
  '..ooMMMMMMMMoo..',
  '.oMMmmdMMdmmMMo.',
  '.oMmdoRBYGomdMo.',
  '.oMmdoGYBRomdMo.',
  '.oMmdoBYRGomdMo.',
  '..oommooooomoo..',
  '....oMMddMMo....',
  '....oMmddmMo....',
  '.....oBBBBoo....',
  '......oBBoo.....',
];

export function drawVohaulDroidSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  distracted = false
): void {
  const hover = Math.sin(time * 5) * 2;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 11, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  const sprite = bakeSprite(distracted ? 'vohaul_droid_rubik' : 'vohaul_droid_idle', distracted ? DROID_RUBIK : DROID_IDLE, DROID_PAL);
  drawSpriteAnchored(ctx, sprite, x, y - 4 + hover, 1.0, 1.45);
}

// 6. CLONED INSURANCE SALESMAN (Plaid Suit!)
const SALESMAN_PAL: Palette = {
  o: '#14141c',
  H: '#4a3018', // slicked hair
  S: '#f2c8a4', // skin
  W: '#ffffff', // toothy grin / shirt
  P: '#e06040', // loud plaid orange-red
  Y: '#f0d848', // loud plaid yellow
  G: '#38a858', // loud plaid green
  B: '#384870', // pants
  K: '#5a3820', // briefcase
};

const SALESMAN_SPRITE: string[] = [
  '....oooooo....',
  '...oHHHHHHo...',
  '...oHSSSSHo...',
  '...oSoSSoSo...',
  '...oSWWWWS....',
  '....oSSSSo....',
  '..ooPYPYPYoo..',
  '.oPYGPWWPGYPo.',
  '.oYPGPWWPGPYo.',
  '.oPYGPYPYGYPo.',
  '.oSsoYPGPoSso.',
  '..oo.oBBBoKKo.',
  '.....oBBBoKKo.',
  '.....oBoBoKKo.',
  '.....oBoBoooo.',
  '....ooBoooB...',
  '....oooo.oooo.',
];

export function drawInsuranceSalesmanSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const bob = Math.sin(time * 4 + x) * 0.8;
  const sprite = bakeSprite('insurance_salesman', SALESMAN_SPRITE, SALESMAN_PAL);
  drawSpriteAnchored(ctx, sprite, x, y + bob, 1.0, 1.35);
}

// 7. MYSTERIOUS CAVE SIREN (Classic SQ2 Alien Parody!)
const SIREN_PAL: Palette = {
  o: '#0c0818',
  M: '#c850e8', // magenta cloak bright
  m: '#7c2098', // magenta cloak mid
  d: '#441058', // cloak dark
  C: '#88f0ff', // glowing eyes / aura
  S: '#d8b0e8', // pale alien skin
  R: '#ff4878', // lips
};

const SIREN_SPRITE: string[] = [
  '....oooooo....',
  '...oMMMMMMo...',
  '..oMMmmmmMMo..',
  '..oMmSSSSmMo..',
  '..oMmCSCSmMo..',
  '..oMmSRRSmmMo.',
  '...oMmSSmMMo..',
  '..ooMMmmMMoo..',
  '.oMMMmmmmMMMo.',
  '.oMMmddddmMMo.',
  '.oMMmddddmMMo.',
  '..oMmddddmMo..',
  '..oMmddddmMo..',
  '..oMmddddmMo..',
  '.oMMmddddmMMo.',
  '.oooooooooooo.',
];

export function drawAlienSirenSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const bob = Math.sin(time * 2.5) * 1.2;
  ctx.fillStyle = 'rgba(200, 80, 232, 0.22)';
  ctx.beginPath();
  ctx.ellipse(x, y - 16 + bob, 13, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  const sprite = bakeSprite('alien_siren', SIREN_SPRITE, SIREN_PAL);
  drawSpriteAnchored(ctx, sprite, x, y + bob, 1.0, 1.35);
}

// 8. LABION ROOT MONSTER (Living Tangled Jungle Roots!)
const ROOT_PAL: Palette = {
  o: '#100c08',
  B: '#9a5c32', // bark highlight
  b: '#6a3c22', // bark mid
  d: '#3c2010', // bark dark
  G: '#64d868', // glowing moss
  R: '#ff4848', // angry eyes
  Y: '#ffff55', // glowing spores
};

const ROOT_MONSTER_ALIVE: string[] = [
  '.....oo......oo.....',
  '....oBbo....obBo....',
  '...oBbbboooobbbBo...',
  '..oBbbGGGGGGGGbbBo..',
  '.oBbdbbbbbbbbbbdbBo.',
  '.oBbdRRbbbbbbRRdbBo.',
  '.oBbdYYbbbbbbYYdbBo.',
  '..oBdbbbddddbbbdbBo.',
  '.ooBbbbdooooodbbbBoo',
  'oBBbdbbbboobbbbdbBBo',
  'oBbdoBbbdbbdbbBodBbo',
  '.oo.oBbd.oo.dbBo.oo.',
  '...oBbd......dbBo...',
  '..oBbdo......odbBo..',
  '..oooo........oooo..',
];

const ROOT_MONSTER_CHOPPED: string[] = [
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....ooo......ooo....',
  '..ooBBbo....obBBoo..',
  '.oBbbddo....oddbbBo.',
  'oBbddo........oddbBo',
  'ooooo..........ooooo',
];

export function drawRootMonsterSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  chopped: boolean
): void {
  const sway = chopped ? 0 : Math.sin(time * 5) * 1.4;
  const sprite = bakeSprite(chopped ? 'root_chopped' : 'root_alive', chopped ? ROOT_MONSTER_CHOPPED : ROOT_MONSTER_ALIVE, ROOT_PAL);
  drawSpriteAnchored(ctx, sprite, x + sway, y, 1.0, 1.65);
}

// 9. VOHAUL SHUTTLE (Top-Down Arcade Minigame Sprite!)
const SHUTTLE_TOP_PAL: Palette = {
  o: '#10141c',
  W: '#e8f0ff', // bright hull
  M: '#909eb4', // mid steel
  d: '#485468', // shadow steel
  R: '#cc343c', // crimson stripe
  C: '#88f4ff', // canopy highlight
  c: '#2880b8', // canopy mid
  F: '#ff8828', // engine flame
  Y: '#ffff55', // flame core
};

const SHUTTLE_TOPDOWN: string[] = [
  '........oo........',
  '.......oWWo.......',
  '......oWMMWo......',
  '.....oWCCCCWo.....',
  '.....oWcCCcWo.....',
  '....oWWccccWWo....',
  '...oWRRMMMMRRWo...',
  '..oWWRRMMMMRRWWo..',
  '.oWMMRRMMMMRRMMWo.',
  'oWMMdRRMMMMRRdMMWo',
  'oWdddRRMMMMRRdddWo',
  '.oooo..oMMo..oooo.',
  '.......oFFo.......',
  '.......oYYo.......',
];

export function drawShuttleTopDownSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const sprite = bakeSprite('shuttle_topdown', SHUTTLE_TOPDOWN, SHUTTLE_TOP_PAL);
  const jitter = Math.sin(time * 24) * 0.6;
  drawSpriteAnchored(ctx, sprite, x, y + 12 + jitter, 1.0, 1.4);
}

