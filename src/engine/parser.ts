import { ITEMS } from '../data/items';
import { GameAPI, Hotspot, ItemId, RoomDef } from '../types';

const CZECH_STOPWORDS = new Set([
  'se', 'si', 'na', 'do', 've', 'v', 's', 'z', 'ze', 'k', 'ke', 'o', 'u',
  'od', 'po', 'pod', 'nad', 'pred', 'za', 'pro', 'pri', 'bez', 'pres',
  'ten', 'ta', 'to', 'toho', 'tu', 'tim', 'tou', 'ty', 'ti', 'tohle',
  'a', 'i', 'at', 'the', 'to', 'at', 'on', 'in', 'with', 'of', 'my',
]);

function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Lightweight Czech declension stemmer (handles all 7 cases + fleeting -e- like vědec/vědce!)
function czechStem(word: string): string {
  if (word.length <= 3) return word;
  let w = word;

  // Strip longest matching Czech inflectional suffixes
  const suffixes = [
    'ovymi', 'ovych', 'oveho', 'ovemu', 'ovym', 'ovou', 'ove', 'ovi', 'ova', 'ovy',
    'iho', 'imu', 'imi', 'ich', 'eho', 'emu', 'emi', 'ech', 'ami', 'ama', 'ata',
    'ho', 'mu', 'mi', 'ou', 'em', 'am', 'um', 'ym', 'im', 'om',
    'a', 'e', 'i', 'o', 'u', 'y',
  ];
  for (const suf of suffixes) {
    if (w.length - suf.length >= 3 && w.endsWith(suf)) {
      w = w.slice(0, -suf.length);
      break;
    }
  }

  // Handle Czech fleeting 'e' before final consonant (vedec -> vedc, kousek -> kousk)
  if (w.length >= 4 && /[^aeiouy]e[cklnrt]$/.test(w)) {
    w = w.slice(0, -2) + w.slice(-1);
  }
  return w;
}

function tokenizeContent(text: string): string[] {
  return normalize(text)
    .split(' ')
    .filter((w) => w.length > 0 && !CZECH_STOPWORDS.has(w));
}

function wordsMatch(a: string, b: string): boolean {
  if (a === b) return true;
  const sa = czechStem(a);
  const sb = czechStem(b);
  if (sa === sb) return true;
  // Prefix match for longer roots (e.g. "hlavniho" vs "hlavni", "zranenym" vs "zraneny")
  if (sa.length >= 4 && sb.length >= 4 && (sa.startsWith(sb) || sb.startsWith(sa))) {
    return true;
  }
  // Allow 1-character typo / consonant alternation (k/c, h/z, r/r, etc.) for words >= 5 chars
  if (sa.length >= 4 && sb.length >= 4 && Math.abs(sa.length - sb.length) <= 1) {
    let diff = 0;
    const minLen = Math.min(sa.length, sb.length);
    for (let i = 0; i < minLen; i++) {
      if (sa[i] !== sb[i]) diff++;
    }
    diff += Math.abs(sa.length - sb.length);
    if (diff <= 1) return true;
  }
  return false;
}

function scoreCandidate(queryTokens: string[], rawQuery: string, candidates: string[]): number {
  const normQuery = normalize(rawQuery);
  let best = 0;

  for (const cand of candidates) {
    const normCand = normalize(cand);
    if (!normCand) continue;
    if (normQuery === normCand) return 100;
    if (normQuery.includes(normCand) && normCand.length >= 3) {
      best = Math.max(best, 50 + normCand.length);
    }

    const candTokens = tokenizeContent(normCand);
    if (candTokens.length === 0) continue;

    let matched = 0;
    for (const qt of queryTokens) {
      if (candTokens.some((ct) => wordsMatch(qt, ct))) {
        matched++;
      }
    }
    if (matched > 0) {
      const score = matched * 20 + (matched === candTokens.length ? 10 : 0);
      best = Math.max(best, score);
    }
  }
  return best;
}

function findMatchingItem(text: string, inventory: ItemId[]): ItemId | null {
  const qTokens = tokenizeContent(text);
  if (qTokens.length === 0) return null;
  let bestId: ItemId | null = null;
  let bestScore = 0;

  for (const id of inventory) {
    const def = ITEMS[id];
    const score = scoreCandidate(qTokens, text, [def.name, ...def.aliases]);
    if (score > bestScore) {
      bestScore = score;
      bestId = id;
    }
  }
  return bestScore > 0 ? bestId : null;
}

function findMatchingHotspot(text: string, room: RoomDef, api: GameAPI): Hotspot | null {
  const qTokens = tokenizeContent(text);
  if (qTokens.length === 0) return null;

  const pool = room.hotspots.filter((h) => !h.visible || h.visible(api.state) || (h.rect.w === 0 && h.rect.h === 0));
  let bestHs: Hotspot | null = null;
  let bestScore = 0;

  for (const h of pool) {
    const score = scoreCandidate(qTokens, text, [h.name, ...h.aliases]);
    if (score > bestScore) {
      bestScore = score;
      bestHs = h;
    }
  }
  return bestScore > 0 ? bestHs : null;
}

export function executeParserCommand(
  rawInput: string,
  room: RoomDef,
  api: GameAPI,
  uiCallbacks: { openInventory: () => void; openSaveLoad: () => void; openHint: () => void }
): void {
  const norm = normalize(rawInput);
  if (!norm) return;

  // Classic Sierra Easter eggs!
  if (norm === 'xyzzy') {
    api.say('Tady nejsi v Colossal Cave, Rogere! Ale oceňuji klasické vzdělání.');
    return;
  }
  if (norm.startsWith('tancuj') || norm === 'dance') {
    api.say('Roger předvedl krátký vesmírný moonwalk. Galaxie na okamžik oněměla úžasem (nebo trapností).');
    return;
  }
  if (norm.includes('sierra')) {
    api.say('„Děkujeme, že hrajete Space Quest! Pozdravují Ken, Roberta, Scott a Mark!“');
    return;
  }
  if (norm.includes('kurva') || norm.includes('prdel') || norm.includes('fuck') || norm.includes('shit')) {
    api.say('Ale ale, Rogere! Tuhle hru mohou hrát i slušní vesmírní kadeti. Sáhni raději po mopu než po sprostých slovech.');
    return;
  }
  if (norm === 'uklid' || norm === 'zamet' || norm === 'clean') {
    api.say(
      api.hasItem('mop') || api.hasItem('sq2_mop')
        ? 'Profesionální deformace! S nadšením jsi přejel podlahu mopem. Teď se leskne!'
        : 'Nemáš u sebe ani mop, natož kbelík!'
    );
    return;
  }

  // Meta commands
  if (norm === 'help' || norm === 'pomoc' || norm === 'prikazy' || norm === 'napoveda' || norm === 'hint') {
    uiCallbacks.openHint();
    return;
  }
  if (norm === 'inv' || norm === 'i' || norm.startsWith('inventar') || norm.startsWith('batoh') || norm === 'inventory') {
    uiCallbacks.openInventory();
    return;
  }
  if (norm === 'save' || norm === 'uloz' || norm === 'ulozit' || norm === 'load' || norm === 'nacti' || norm === 'nacist') {
    uiCallbacks.openSaveLoad();
    return;
  }
  if (norm === 'skore' || norm === 'score' || norm === 'body') {
    api.say(
      `Aktuální skóre: ${api.state.score} z ${api.state.maxScore} bodů.\nBuckazoidy: ${api.state.buckazoids} BZ.\nPočet smrtí: ${api.state.deaths}.`
    );
    return;
  }

  const words = norm.split(' ');
  const verb = words[0];
  const rest = words.slice(1).join(' ');

  // Bare "look" / "rozhledni se"
  if (
    (verb === 'look' || verb === 'rozhledni' || verb === 'koukni' || verb === 'prozkoumej') &&
    (!rest || rest === 'se' || rest === 'kolem' || rest === 'around')
  ) {
    const visibleNames = room.hotspots
      .filter((h) => (!h.visible || h.visible(api.state)) && h.rect.w > 0)
      .map((h) => `• ${h.name}`)
      .join('\n');
    api.say(`Jsi v lokaci: ${room.title}.\n\nVidíš kolem sebe:\n${visibleNames}`);
    return;
  }

  // Drink canteen water shortcut
  if (verb === 'pij' || verb === 'napij' || verb === 'vypij' || verb === 'drink') {
    if (api.hasItem('canteen')) {
      api.state.flags.drankWater = true;
      api.state.desertThirst = 0;
      api.playSfx('pickup');
      api.addScore('drink_water', 5, 'Zahnal jsi žízeň v poušti (+5 bodů)');
      api.say('Zhluboka ses napil vody z Polní čutory! Žízeň je pryč.');
    } else {
      api.say('Nemáš u sebe pitnou vodu! (Kapsle dehydratované vody se rozhodně pít nemá!)');
    }
    return;
  }

  // Rub berries on self (SQ2)
  if (verb === 'potri' || verb === 'namaz' || verb === 'natri' || verb === 'rub') {
    if (api.hasItem('sq2_berries')) {
      api.state.flags.sq2BerriesRubbed = true;
      api.removeItem('sq2_berries');
      api.playSfx('acid');
      api.addScore('sq2_rub_berries', 10, 'Potřel ses smradlavými bobulemi (+10 bodů)');
      api.say('Rozmačkal jsi modré bobule a potřel se jimi od hlavy k patě! Žádná bažinná příšera se k tobě nepřiblíží!');
    } else {
      api.say('Nemáš u sebe žádné modré bobule.');
    }
    return;
  }

  // Blow Terror Beast Whistle (SQ2)
  if (verb === 'zapiskej' || verb === 'piskni' || verb === 'foukni' || verb === 'blow' || verb === 'whistle') {
    if (!api.hasItem('sq2_whistle')) {
      api.say('Nemáš u sebe žádnou píšťalku!');
      return;
    }
    if (room.id === 'sq2_labion_clearing' && !api.state.flags.sq2BeastDistracted) {
      api.playSfx('beep');
      api.state.flags.sq2BeastDistracted = true;
      api.addScore('sq2_distract_beast', 15, 'Odlákal jsi Teror-bestii vábničkou (+15 bodů)');
      api.say('*FÍÍÍ-VŮŮŮŮ!* Zapískal jsi na Vábničku! Teror-bestie se zamilovala do kvetoucí kapradiny a odhopkala stranou!');
    } else {
      api.playSfx('beep');
      api.say('*FÍÍÍ-VŮŮŮŮ!* Zapískal jsi na Vábničku na Teror-bestii. Tady zrovna žádná bestie není.');
    }
    return;
  }

  // Shoot / Throw shortcut commands
  if (verb === 'strel' || verb === 'zastrel' || verb === 'vystrel' || verb === 'shoot' || verb === 'kill' || verb === 'zabij') {
    const target = findMatchingHotspot(rest || norm, room, api);
    if (!api.hasItem('pulseray')) {
      api.say('Nemáš u sebe žádnou střelnou zbraň!');
      return;
    }
    if (target && target.onUseItem && target.onUseItem(api, 'pulseray')) {
      return;
    }
    api.say('Na co chceš střílet? Zkus například „strel hlidku“ nebo klikni blasterem na cíl.');
    return;
  }

  // Use <item> on <target> / Hod <item> na <target>
  if (
    ['pouzij', 'use', 'hod', 'throw', 'dej', 'give', 'ukaz', 'show', 'vloz', 'insert', 'strc', 'priloz'].includes(verb)
  ) {
    const item = findMatchingItem(rest, api.state.inventory);
    const target = findMatchingHotspot(rest, room, api);
    if (item && target && target.onUseItem) {
      const handled = target.onUseItem(api, item);
      if (handled !== false) return;
    }
    if (target && !item && target.onDo) {
      target.onDo(api);
      return;
    }
    if (item === 'canteen' && !target) {
      api.state.flags.drankWater = true;
      api.state.desertThirst = 0;
      api.playSfx('pickup');
      api.addScore('drink_water', 5, 'Zahnal jsi žízeň v poušti (+5 bodů)');
      api.say('Zhluboka ses napil vody z Polní čutory! Žízeň je pryč.');
      return;
    }
    if (item === 'sq2_berries' && !target) {
      api.state.flags.sq2BerriesRubbed = true;
      api.removeItem('sq2_berries');
      api.playSfx('acid');
      api.addScore('sq2_rub_berries', 10, 'Potřel ses smradlavými bobulemi (+10 bodů)');
      api.say('Potřel ses rozmačkanými modrými bobulemi! Smrdíš příšerně — bažinná příšera se k tobě ani nepřiblíží!');
      return;
    }
    if (item === 'sq2_whistle' && !target) {
      if (room.id === 'sq2_labion_clearing' && !api.state.flags.sq2BeastDistracted) {
        api.playSfx('beep');
        api.state.flags.sq2BeastDistracted = true;
        api.addScore('sq2_distract_beast', 15, 'Odlákal jsi Teror-bestii vábničkou (+15 bodů)');
        api.say('*FÍÍÍ-VŮŮŮŮ!* Zapískal jsi na Vábničku! Teror-bestie se zamilovala do kapradiny a uvolnila cestu!');
      } else {
        api.playSfx('beep');
        api.say('*FÍÍÍ-VŮŮŮŮ!* Zapískal jsi na Vábničku. Tady zrovna žádná Teror-bestie není.');
      }
      return;
    }
    if (item && !target) {
      api.say(`Na co chceš použít „${ITEMS[item].name}“? Napiš např. „pouzij ${ITEMS[item].aliases[0]} na ...“.`);
      return;
    }
    if (item && target) {
      api.say(`Použít „${ITEMS[item].name}“ na „${target.name}“ nijak nepomohlo.`);
      return;
    }
  }

  // Look at item or hotspot
  if (
    ['look', 'prozkoumej', 'prohledni', 'podivej', 'examine', 'l', 'mrkni', 'koukni', 'zkontroluj'].includes(verb)
  ) {
    const target = findMatchingHotspot(rest, room, api);
    if (target) {
      if (target.onLook) target.onLook(api);
      else api.say(`Vidíš: ${target.name}.`);
      return;
    }
    const item = findMatchingItem(rest, api.state.inventory);
    if (item) {
      api.say(ITEMS[item].description, ITEMS[item].name);
      return;
    }
  }

  // Talk to hotspot
  if (['mluv', 'promluv', 'talk', 'speak', 'zeptej', 'ask', 'rekni', 'pozdrav', 'zavolej'].includes(verb)) {
    const target = findMatchingHotspot(rest, room, api);
    if (target) {
      if (target.onTalk) target.onTalk(api);
      else api.say(`„${target.name}“ ti neodpovídá.`);
      return;
    }
  }

  // Smell / Taste
  if (verb === 'cichej' || verb === 'pricichni' || verb === 'ocichej' || verb === 'smell') {
    const target = findMatchingHotspot(rest, room, api);
    if (target?.onSmell) {
      target.onSmell(api);
      return;
    }
    const item = findMatchingItem(rest, api.state.inventory);
    if (item) {
      api.say(ITEMS[item].smell);
      return;
    }
    api.say('Přičichl jsi ke vzduchu. Cítíš typickou směs kosmického ozónu a lehké paniky.');
    return;
  }

  if (verb === 'ochutnej' || verb === 'olizni' || verb === 'taste' || verb === 'lick') {
    const target = findMatchingHotspot(rest, room, api);
    if (target?.onTaste) {
      target.onTaste(api);
      return;
    }
    const item = findMatchingItem(rest, api.state.inventory);
    if (item) {
      api.say(ITEMS[item].taste);
      return;
    }
    api.say('Zkus neolizovat všechno, co potkáš ve vesmíru. Galaktická hygiena varuje!');
    return;
  }

  // Walk / Go
  if (
    ['jdi', 'go', 'walk', 'vstup', 'enter', 'odejdi', 'projdi', 'vejdi', 'vyjdi', 'sjed', 'vyjed', 'vlet'].includes(verb)
  ) {
    const target = findMatchingHotspot(rest, room, api);
    if (target) {
      if (target.onWalk) target.onWalk(api);
      else if (target.onDo) target.onDo(api);
      return;
    }
  }

  // Take / Open / Push / Wear / Search / Buy / Drop boulder -> maps to onDo!
  if (
    [
      'vezmi', 'seber', 'vem', 'get', 'take', 'otevri', 'open', 'zmackni', 'stiskni', 'push', 'press',
      'prohledej', 'search', 'oblekni', 'wear', 'kup', 'buy', 'prodej', 'sell', 'nastup', 'nasedni',
      'board', 'hraj', 'play', 'shod', 'strc', 'zatlac', 'vlez', 'schovej', 'pomoz', 'vylom', 'vymontuj',
    ].includes(verb)
  ) {
    const target = findMatchingHotspot(rest, room, api);
    if (target) {
      if (target.onDo) target.onDo(api);
      else if (target.onWalk) target.onWalk(api);
      else api.say(`S „${target.name}“ teď nic neuděláš.`);
      return;
    }
  }

  // Fallback: maybe user typed a hotspot name directly?
  const direct = findMatchingHotspot(norm, room, api);
  if (direct) {
    if (direct.onDo) direct.onDo(api);
    else if (direct.onLook) direct.onLook(api);
    return;
  }

  api.say(
    `Nerozumím příkazu „${rawInput}“.\nZkus např.: „rozhledni se“, „prozkoumej [objekt]“, „vezmi [věc]“, „otevri [dveře]“, „pouzij [věc] na [cíl]“, „mluv s [postava]“ nebo „napoveda“.`
  );
}
