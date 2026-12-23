import { ItemDef, ItemId } from '../types';

export const ITEMS: Record<ItemId, ItemDef> = {
  mop: {
    id: 'mop',
    name: 'Služební mop',
    aliases: ['mop', 'kostě', 'koste', 'smetak', 'smeták', 'broom'],
    description: 'Tvůj věrný xenónský mop třídy 2. Připomíná ti tvé slavné poslání údržbáře na vědecké lodi Arcada.',
    smell: 'Vůně levného dezinfekčního prostředku s jemným nádechem vesmírné plísně.',
    taste: 'Olíznout pracovní mop? Roger má sice nízké standardy, ale až takhle ne.',
  },
  keycard: {
    id: 'keycard',
    name: 'Karta přístupu',
    aliases: ['karta', 'kartu', 'keycard', 'pristupova karta', 'čipová karta', 'cipova karta', 'card'],
    description: 'Bezpečnostní přístupová karta zesnulého vědce. Otevírá hangar únikových modulů.',
    smell: 'Voní jako magnetický proužek a nečekaně ukončená kariéra.',
    taste: 'Tvrdý plast s lehkou příchutí korporátní byrokracie.',
  },
  cartridge: {
    id: 'cartridge',
    name: 'Datová kazeta',
    aliases: ['kazeta', 'kazetu', 'datova kazeta', 'cartridge', 'data', 'disk', 'generator'],
    description: 'Datová kazeta s označením „HVĚZDNÝ GENERÁTOR – PŘÍSNĚ TAJNÉ“. Obsahuje technickou dokumentaci a nouzový kód.',
    smell: 'Voní po čistém křemíku a utajených informacích.',
    taste: 'Zuby na kazetě nenechaly ani škrábanec. Zato tvůj zubař bude nadšený.',
  },
  spacesuit: {
    id: 'spacesuit',
    name: 'Skafandr',
    aliases: ['skafandr', 'oblek', 'spacesuit', 'suit', 'eva'],
    description: 'Standardní EVA vesmírný skafandr s helmou. Udrží tě naživu ve vakuu i v nouzi.',
    smell: 'Uvnitř helmy je cítit starý pot předchozích sedmi uklízečů.',
    taste: 'Kevlar a těsnící guma. Žádná lahůdka.',
  },
  survival_kit: {
    id: 'survival_kit',
    name: 'Sada přežití',
    aliases: ['sada', 'sadu', 'kit', 'survival kit', 'balicek', 'balíček', 'preziti'],
    description: 'Nouzová sada z únikového modulu. Vybalil jsi z ní polní čutoru s vodou, kapsli dehydratované vody a nůž.',
    smell: 'Cítíš sterilní obvazy a nouzové sušenky z roku 2314.',
    taste: 'Plastová krabička chutná lépe než samotné sušenky uvnitř.',
  },
  canteen: {
    id: 'canteen',
    name: 'Polní čutora s vodou',
    aliases: ['cutora', 'čutora', 'lahev', 'láhev', 'piti', 'pití', 'canteen', 'drink'],
    description: 'Osobní polní láhev se zásobou pitné vody pro přežití v poušti. Klikni na ni v batohu a použij ji, až budeš mít v poušti žízeň!',
    smell: 'Čistá destilovaná voda s jemnou stopou plastu.',
    taste: 'Osvěžující! V rozpálené poušti Kerony má cenu zlata.',
  },
  water_capsule: {
    id: 'water_capsule',
    name: 'Dehydratovaná voda',
    aliases: ['voda', 'vodu', 'kapsle', 'dehydratovana voda', 'water', 'canister'],
    description: '„Stačí přidat sliny nebo kapku vlhkosti a okamžitě expanduje v 500 litrů vody!“ Výrobek Galaktických laboratoří.',
    smell: 'Kovová kapsle bez zápachu. Při zatřepání podivně syčí.',
    taste: 'Raději to neolizuj! Kdyby ti to prasklo v puse, udělá to z tebe lidský vodní balónek.',
  },
  knife: {
    id: 'knife',
    name: 'Xenónský armádní nůž',
    aliases: ['nuz', 'nůž', 'nozik', 'nožík', 'knife', 'cepel'],
    description: 'Víceúčelový kapesní nůž s čepelí, šroubovákem a otvírákem na vesmírné konzervy.',
    smell: 'Strojní olej a dobrodružství.',
    taste: 'Kovová pachuť. A málem sis řízl do jazyka, šikulo.',
  },
  glass: {
    id: 'glass',
    name: 'Střep skla',
    aliases: ['sklo', 'strep', 'střep', 'glass', 'zrcadlo', 'zrcatko'],
    description: 'Velký, dokonale reflexní střep z čelního skla únikového modulu. Skvěle odráží světlo i laserové paprsky.',
    smell: 'Spálená atmosféra planety Kerona.',
    taste: 'Opravdu nechceš olizovat ostrý kus rozbitého skla.',
  },
  magnet: {
    id: 'magnet',
    name: 'Silný magnet',
    aliases: ['magnet', 'elektromagnet', 'civka', 'cívka'],
    description: 'Průmyslový neodymový magnet vymontovaný z trosek droida. Dokáže pořádně rozhodit elektroniku i hrací automaty.',
    smell: 'Páchne ozónem a pouštním pískem.',
    taste: 'Přicvakl se ti k plombě v zubu! Au!',
  },
  orat_tooth: {
    id: 'orat_tooth',
    name: 'Oratův zub',
    aliases: ['zub', 'orat', 'oratuv zub', 'tooth', 'trofej'],
    description: 'Obrovský zahnutý tesák legendární příšery Orat. Nezapomenutelný důkaz tvého hrdinství.',
    smell: 'Smrdí jako týden starý živočišný odpad z jeskyně.',
    taste: 'Fuj! Slizký, slaný a trochu kyselý. Proč jsi to vůbec dělal?!',
  },
  skimmer_key: {
    id: 'skimmer_key',
    name: 'Klíč od vznášedla',
    aliases: ['klic', 'klíč', 'klicky', 'klíčky', 'skimmer', 'vznasedlo', 'vznášedlo', 'key'],
    description: 'Startovací klíč ke keronianskému vznášedlu. V Ulence Flats by za něj někdo mohl dobře zaplatit.',
    smell: 'Spálený antigravitační olej.',
    taste: 'Chutná po zoxidované mosazi.',
  },
  jetpack: {
    id: 'jetpack',
    name: 'Tryskový batoh (Jetpack)',
    aliases: ['jetpack', 'batoh', 'trysky', 'tryskovy batoh', 'pack'],
    description: 'Osobní vesmírný jetpack. Nevyhnutelný pro pohyb ve volném vesmíru kolem nepřátelské lodi.',
    smell: 'Nespálený hydrazin. V žádném případě u něj neškrtej sirkou.',
    taste: 'Hořké raketové palivo.',
  },
  nav_droid: {
    id: 'nav_droid',
    name: 'Navigační droid NAV-201',
    aliases: ['droid', 'robot', 'navigacni droid', 'nav', 'nav-201'],
    description: 'Kompaktní navigační droid z bazaru Droids-B-Us. Zná souřadnice křižníku Deltaur a dokáže pilotovat.',
    smell: 'Přepálené kondenzátory a levné mazivo.',
    taste: 'Droid ti pípnutím důrazně sdělil, abys ho přestal olizovat.',
  },
  sarien_uniform: {
    id: 'sarien_uniform',
    name: 'Sárienská uniforma',
    aliases: ['uniforma', 'uniformu', 'prevlek', 'převlek', 'zbroj', 'disguise', 'sarien'],
    description: 'Červeno-šedá uniforma sárienského vojáka i s neprůhlednou helmou. Perfektní přestrojení!',
    smell: 'Čerstvě vypraná v sárienské prádelně s příchutí síry.',
    taste: 'Syntetická tkanina s vysokou odolností proti žvýkání.',
  },
  sarien_id: {
    id: 'sarien_id',
    name: 'Sárienská ID karta',
    aliases: ['id', 'id karta', 'prukaz', 'průkaz', 'identifikace', 'badge'],
    description: 'Vojenský identifikační čip četaře K’Zarka. Opravňuje k vyzvednutí zbraní ve zbrojnici.',
    smell: 'Voní po disciplíně a zlé galaktické tyranii.',
    taste: 'Chutná přesně jako porušení Ženevské galaktické konvence.',
  },
  pulseray: {
    id: 'pulseray',
    name: 'Pulzní blaster',
    aliases: ['blaster', 'zbran', 'zbraň', 'pistole', 'laser', 'pulseray', 'gun'],
    description: 'Standardní sárienská plazmová pistole. Nastaveno na „dezintegrace“.',
    smell: 'Horký ozón a spálené plazma.',
    taste: 'Strkat si hlaveň plazmové pistole do pusy se silně nedoporučuje.',
  },
  grenade: {
    id: 'grenade',
    name: 'Plazmový granát',
    aliases: ['granat', 'granát', 'bomba', 'grenade', 'thermal'],
    description: 'Kompaktní sárienský termální granát. Ideální k destrukci těžkých překážek a relé.',
    smell: 'Lehký zápach nestabilní antihmoty.',
    taste: 'Raději drž pojistku pevně na svém místě a jazyk daleko.',
  },
  remote_control: {
    id: 'remote_control',
    name: 'Dálkový ovladač štítu',
    aliases: ['ovladac', 'ovladač', 'dalkovy', 'dálkový', 'remote', 'control', 'vypinac'],
    description: 'Sárienský dálkový deaktivátor silového pole Hvězdného generátoru. Vypne štít čistě a bez hluku!',
    smell: 'Horká elektronika a sárienská technologie.',
    taste: 'Mačkat tlačítka jazykem není doporučený postup.',
  },
};

export function drawItemIcon(ctx: CanvasRenderingContext2D, id: ItemId, size = 32): void {
  ctx.clearRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = false;
  const s = size / 16;
  const px = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x * s), Math.floor(y * s), Math.ceil(w * s), Math.ceil(h * s));
  };

  switch (id) {
    case 'mop':
      px(7, 1, 2, 10, '#c89b54');
      px(5, 10, 6, 2, '#7a7a8a');
      px(3, 12, 10, 3, '#d8d4b8');
      px(4, 14, 2, 2, '#b8b090');
      px(8, 14, 2, 2, '#b8b090');
      px(11, 14, 2, 2, '#b8b090');
      break;
    case 'keycard':
      px(2, 4, 12, 8, '#e8eef8');
      px(2, 5, 12, 2, '#2848a8');
      px(4, 9, 4, 2, '#e8b828');
      px(10, 8, 2, 3, '#c83838');
      break;
    case 'cartridge':
      px(3, 2, 10, 12, '#3a4a68');
      px(4, 3, 8, 5, '#48d8f0');
      px(5, 4, 6, 1, '#ffffff');
      px(5, 6, 4, 1, '#102030');
      px(4, 10, 8, 3, '#d8a828');
      break;
    case 'spacesuit':
      px(5, 1, 6, 5, '#f0f4ff');
      px(6, 2, 4, 3, '#3088d8');
      px(4, 6, 8, 6, '#e0e6f0');
      px(2, 7, 2, 4, '#c0cad8');
      px(12, 7, 2, 4, '#c0cad8');
      px(5, 12, 2, 4, '#c0cad8');
      px(9, 12, 2, 4, '#c0cad8');
      px(6, 8, 4, 2, '#d84040');
      break;
    case 'survival_kit':
      px(2, 4, 12, 9, '#d83838');
      px(5, 2, 6, 2, '#902020');
      px(7, 6, 2, 5, '#ffffff');
      px(5, 8, 6, 1, '#ffffff');
      break;
    case 'canteen':
      px(6, 2, 4, 2, '#9aa8b8');
      px(4, 4, 8, 9, '#3880c8');
      px(5, 5, 3, 6, '#78c8ff');
      px(4, 11, 8, 2, '#245890');
      break;
    case 'water_capsule':
      px(5, 2, 6, 12, '#2898e8');
      px(6, 1, 4, 2, '#a0b0c0');
      px(6, 4, 2, 6, '#80e0ff');
      px(5, 12, 6, 2, '#a0b0c0');
      break;
    case 'knife':
      px(2, 9, 6, 4, '#c82828');
      px(4, 10, 2, 2, '#ffffff');
      px(8, 7, 6, 3, '#d0dce8');
      px(12, 6, 2, 2, '#ffffff');
      break;
    case 'glass':
      px(4, 2, 6, 3, '#98e8ff');
      px(3, 5, 9, 4, '#68c8f0');
      px(5, 9, 6, 4, '#b8f4ff');
      px(6, 4, 2, 5, '#ffffff');
      break;
    case 'magnet':
      px(3, 2, 3, 10, '#d82828');
      px(10, 2, 3, 10, '#d82828');
      px(3, 10, 10, 4, '#d82828');
      px(3, 2, 3, 3, '#d0d8e0');
      px(10, 2, 3, 3, '#d0d8e0');
      break;
    case 'orat_tooth':
      px(5, 2, 5, 4, '#f0e8c8');
      px(6, 6, 4, 4, '#e0d4a8');
      px(8, 10, 3, 3, '#c8b888');
      px(9, 13, 2, 2, '#a89868');
      break;
    case 'skimmer_key':
      px(3, 4, 5, 5, '#f0c830');
      px(4, 5, 3, 3, '#202838');
      px(8, 6, 6, 2, '#f0c830');
      px(10, 8, 1, 2, '#f0c830');
      px(12, 8, 2, 2, '#f0c830');
      break;
    case 'jetpack':
      px(3, 3, 4, 9, '#98a8b8');
      px(9, 3, 4, 9, '#98a8b8');
      px(7, 5, 2, 5, '#506070');
      px(4, 12, 2, 3, '#ff8020');
      px(10, 12, 2, 3, '#ff8020');
      px(4, 13, 2, 2, '#ffe040');
      px(10, 13, 2, 2, '#ffe040');
      break;
    case 'nav_droid':
      px(4, 2, 8, 5, '#70b8d8');
      px(6, 4, 4, 2, '#ff3030');
      px(3, 7, 10, 6, '#507090');
      px(5, 9, 6, 2, '#40f080');
      px(4, 13, 3, 2, '#304050');
      px(9, 13, 3, 2, '#304050');
      break;
    case 'sarien_uniform':
      px(5, 1, 6, 5, '#c82828');
      px(6, 3, 4, 2, '#181820');
      px(3, 6, 10, 6, '#808898');
      px(6, 7, 4, 3, '#c82828');
      px(4, 12, 3, 3, '#505868');
      px(9, 12, 3, 3, '#505868');
      break;
    case 'sarien_id':
      px(2, 3, 12, 10, '#383040');
      px(3, 4, 10, 8, '#c83030');
      px(4, 5, 3, 4, '#202028');
      px(8, 5, 4, 1, '#f0d040');
      px(8, 7, 4, 1, '#ffffff');
      px(8, 9, 3, 1, '#ffffff');
      break;
    case 'pulseray':
      px(2, 5, 11, 3, '#788898');
      px(11, 4, 3, 5, '#e83030');
      px(4, 8, 3, 5, '#404858');
      px(7, 8, 2, 2, '#f0d040');
      break;
    case 'grenade':
      px(6, 2, 4, 2, '#c0c8d0');
      px(4, 4, 8, 9, '#385848');
      px(5, 6, 6, 2, '#e83838');
      px(6, 9, 4, 2, '#f0c030');
      break;
    case 'remote_control':
      px(4, 2, 8, 12, '#404a5e');
      px(5, 3, 6, 10, '#606c84');
      px(7, 1, 2, 2, '#ff4040');
      px(6, 5, 4, 2, '#55ffff');
      px(6, 8, 2, 2, '#ff4848');
      px(9, 8, 2, 2, '#55ff55');
      px(6, 11, 5, 1, '#ffe048');
      break;
  }
}
