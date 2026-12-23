import { ITEMS } from '../data/items';
import { GameAPI, Hotspot, ItemId, RoomDef } from '../types';

function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function findMatchingItem(text: string, inventory: ItemId[]): ItemId | null {
  const norm = normalize(text);
  for (const id of inventory) {
    const def = ITEMS[id];
    const candidates = [def.name, ...def.aliases].map(normalize);
    if (candidates.some((c) => c && norm.includes(c))) {
      return id;
    }
  }
  return null;
}

function findMatchingHotspot(text: string, room: RoomDef, api: GameAPI): Hotspot | null {
  const norm = normalize(text);
  const visibleHotspots = room.hotspots.filter((h) => !h.visible || h.visible(api.state));
  for (const h of visibleHotspots) {
    const candidates = [h.name, ...h.aliases].map(normalize);
    if (candidates.some((c) => c && norm.includes(c))) {
      return h;
    }
  }
  // Also allow matching hidden non-clickable parser hints (like spider droid)
  for (const h of room.hotspots) {
    if (h.rect.w === 0 && h.rect.h === 0) {
      const candidates = [h.name, ...h.aliases].map(normalize);
      if (candidates.some((c) => c && norm.includes(c))) {
        return h;
      }
    }
  }
  return null;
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
      api.hasItem('mop')
        ? 'Profesionální deformace! S nadšením jsi přejel podlahu mopem. Teď se leskne... aspoň do výbuchu lodi.'
        : 'Nemáš u sebe ani mop, natož kbelík!'
    );
    return;
  }

  // Meta commands
  if (norm === 'help' || norm === 'pomoc' || norm === 'prikazy' || norm === 'napoveda' || norm === 'hint') {
    uiCallbacks.openHint();
    return;
  }
  if (norm === 'inv' || norm === 'i' || norm.startsWith('inventar') || norm === 'inventory') {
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
  if ((verb === 'look' || verb === 'rozhledni' || verb === 'koukni' || verb === 'prozkoumej') && (!rest || rest === 'se' || rest === 'kolem' || rest === 'around')) {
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

  // Shoot / Throw shortcut commands!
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
    verb === 'pouzij' ||
    verb === 'use' ||
    verb === 'hod' ||
    verb === 'throw' ||
    verb === 'dej' ||
    verb === 'give' ||
    verb === 'ukaz' ||
    verb === 'show' ||
    verb === 'vloz' ||
    verb === 'insert'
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
      api.say('Zhluboka ses napil osvěžující vody z Polní čutory! Žízeň je pryč.');
      return;
    }
    if (item && !target) {
      api.say(`Na co chceš použít „${ITEMS[item].name}“? Napiš např. „pouzij ${ITEMS[item].aliases[0]} na ...“.`);
      return;
    }
    if (item && target) {
      api.say(`Použít „${ITEMS[item].name}“ na „${target.name}“ nedává moc smysl.`);
      return;
    }
  }

  // Look at item or hotspot
  if (verb === 'look' || verb === 'prozkoumej' || verb === 'prohledni' || verb === 'podivej' || verb === 'examine' || verb === 'l') {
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
  if (verb === 'mluv' || verb === 'promluv' || verb === 'talk' || verb === 'speak' || verb === 'zeptej' || verb === 'ask') {
    const target = findMatchingHotspot(rest, room, api);
    if (target) {
      if (target.onTalk) target.onTalk(api);
      else api.say(`„${target.name}“ ti neodpovídá.`);
      return;
    }
  }

  // Smell / Taste
  if (verb === 'cichej' || verb === 'pricichni' || verb === 'smell') {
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
  if (verb === 'jdi' || verb === 'go' || verb === 'walk' || verb === 'vstup' || verb === 'enter' || verb === 'odejdi') {
    const target = findMatchingHotspot(rest, room, api);
    if (target) {
      if (target.onWalk) target.onWalk(api);
      else if (target.onDo) target.onDo(api);
      return;
    }
  }

  // Take / Open / Push / Wear / Search / Buy -> maps to onDo!
  if (
    ['vezmi', 'seber', 'vem', 'get', 'take', 'otevri', 'open', 'zmackni', 'stiskni', 'push', 'press', 'prohledej', 'search', 'oblekni', 'wear', 'kup', 'buy', 'prodej', 'sell', 'nastup', 'nasedni', 'board', 'hraj', 'play'].includes(
      verb
    )
  ) {
    const target = findMatchingHotspot(rest, room, api);
    if (target) {
      if (target.onDo) target.onDo(api);
      else if (target.onWalk) target.onWalk(api);
      else api.say(`S „${target.name}“ teď nic neuděláš.`);
      return;
    }
  }

  // Fallback: maybe user just typed a hotspot name directly?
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
