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
  // === SPACE QUEST II ITEMS ===
  sq2_mop: {
    id: 'sq2_mop',
    name: 'Zlatý služební mop',
    aliases: ['mop', 'zlaty mop', 'zlatý mop', 'koste', 'koště', 'smetak', 'broom'],
    description: 'Tvůj slavný Zlatý mop za záchranu Xenonu! Připomíná ti, že z tebe udělali hlavního údržbáře na Stanici 4.',
    smell: 'Voní po prestiži, mosazném leštidle a minimální mzdě.',
    taste: 'Trochu kovová příchuť slávy, ale jinak obyčejný hadr.',
  },
  sq2_paperclip: {
    id: 'sq2_paperclip',
    name: 'Ocelová sponka na papír',
    aliases: ['sponka', 'sponku', 'kancelarska sponka', 'kancelářská sponka', 'dratek', 'drátek', 'paperclip', 'clip'],
    description: 'Pevná kancelářská sponka ze šéfova stolu. Každý správný vesmírný MacGyver ví, že se s ní dá vypáčit kryt nebo šroubek!',
    smell: 'Kancelářská byrokracie a chladná ocel.',
    taste: 'Kovová pachuť. Raději ji nepolykej.',
  },
  sq2_order_form: {
    id: 'sq2_order_form',
    name: 'Objednávka píšťalky',
    aliases: ['objednavka', 'objednávka', 'formular', 'formulář', 'listek', 'lístek', 'kupon', 'order', 'form'],
    description: 'Kupón z časopisu „Galaktický zálesák“ na okamžité zaslání Vábničky na Labionskou teror-bestii. Stačí poslat Galaktickou poštou!',
    smell: 'Levný recyklovaný papír a trocha naděje.',
    taste: 'Chutná po tiskařské černi. Raději to pošli poštou než žaludkem.',
  },
  sq2_whistle: {
    id: 'sq2_whistle',
    name: 'Vábnička na Teror-bestii',
    aliases: ['vabnicka', 'vábnička', 'pistalka', 'píšťalka', 'whistle', 'bestie', 'terror'],
    description: 'Oficiální píšťalka napodobující milostné volání Labionské teror-bestie. Zásilka Galaktického expresu!',
    smell: 'Nový plast s lehkou stopou lesního pižma.',
    taste: 'Když do ní foukneš, vyloudí neodolatelně romantické zavytí.',
  },
  sq2_jockstrap: {
    id: 'sq2_jockstrap',
    name: 'Atletický suspenzor',
    aliases: ['suspenzor', 'jockstrap', 'pradlo', 'prádlo', 'guma', 'atleticky', 'atletický'],
    description: 'Tři roky nepraný atletický suspenzor ze dna tvé skříňky. Jeho aroma by dokázalo omráčit i masožravou rostlinu!',
    smell: 'AU!! Tvůj nos právě podal výpověď. Tohle je biologická zbraň kategorie Omega.',
    taste: 'Ani za milion Buckazoidů! Hra ti z čisté lidskosti zakazuje to ochutnat.',
  },
  sq2_rubiks_cube: {
    id: 'sq2_rubiks_cube',
    name: 'Rubikova krychle',
    aliases: ['krychle', 'kostka', 'rubik', 'rubikova', 'cube', 'hlavolam'],
    description: 'Klasický barevný hlavolam ze 20. století. Dokáže na celé hodiny posednout jakýkoliv logický počítač či droida!',
    smell: 'Starý plast a frustrace generací.',
    taste: 'Všechny barvy chutnají úplně stejně — po PVC.',
  },
  sq2_rope: {
    id: 'sq2_rope',
    name: 'Pevné lano z padáku',
    aliases: ['lano', 'provaz', 'kabel', 'padak', 'padák', 'rope', 'liana'],
    description: 'Odolné nylonové lano vyříznuté z brzdného padáku vězeňského transportéru. Ideální k přehoupnutí přes propast!',
    smell: 'Spálený vstup do atmosféry a džunglová vlhkost.',
    taste: 'Nylon se moc dobře nežvýká.',
  },
  sq2_berries: {
    id: 'sq2_berries',
    name: 'Smradlavé modré bobule',
    aliases: ['bobule', 'ovoce', 'plody', 'berries', 'modre bobule', 'modré bobule'],
    description: 'Šťavnaté modré bobule z džungle Labionu. Zapáchají tak příšerně, že když se jimi potřeš, odradíš i hladovou bažinnou příšeru!',
    smell: 'Směs zkažených vajec, síry a bažinného tlení. Bažinné bestie to nesnáší!',
    taste: 'NEJEZ JE! Jsou příšerně hořké — patří na kůži jako repelent, ne do žaludku!',
  },
  sq2_resin: {
    id: 'sq2_resin',
    name: 'Lepivá džunglová pryskyřice',
    aliases: ['pryskyrice', 'pryskyřice', 'miza', 'míza', 'lepidlo', 'smola', 'resin', 'sap'],
    description: 'Extrémně hustá, žáruvzdorná mimozemská pryskyřice z Údolí hub. Dokonale zalepí jakoukoliv díru či prasklé parní potrubí!',
    smell: 'Sladká borovice smíchaná s průmyslovým epoxidem.',
    taste: 'Málem sis slepil horní a dolní čelist dohromady!',
  },
  sq2_flint: {
    id: 'sq2_flint',
    name: 'Ostrý vulkanický pazourek',
    aliases: ['pazourek', 'kamen', 'kámen', 'ostry kamen', 'ostrý kámen', 'flint', 'stone'],
    description: 'Břitce ostrý úlomek sopečného skla z Údolí hub. Přeřízne silná lana a sítě jako máslo!',
    smell: 'Vlhký mech a sopečný prach.',
    taste: 'Velmi tvrdé a velmi ostré. Au!',
  },
  sq2_machete: {
    id: 'sq2_machete',
    name: 'Lovecká mačeta',
    aliases: ['maceta', 'mačeta', 'nuz', 'nůž', 'sekyra', 'cepel', 'machete', 'blade', 'knife'],
    description: 'Těžká mimozemská lovecká mačeta ukořistěná z tábora domorodého lovce. Přesekne i ty nejhouževnatější živé kořeny!',
    smell: 'Pryskyřice, železo a divoká džungle.',
    taste: 'Olizovat ostří mačety je skvělý způsob, jak zkrátit jazyk o polovinu.',
  },
  sq2_reed: {
    id: 'sq2_reed',
    name: 'Duté rákosové stéblo',
    aliases: ['steblo', 'stéblo', 'rakos', 'rákos', 'trubicka', 'trubička', 'snorchl', 'šnorchl', 'reed'],
    description: 'Dlouhé duté stéblo z bažiny Labionu. Skvěle poslouží jako přírodní šnorchl pro potápění pod hladinu!',
    smell: 'Mokré bahno a svěží chlorofyl.',
    taste: 'Chutná jako zeleninový salát z velmi pochybné restaurace.',
  },
  sq2_glow_gem: {
    id: 'sq2_glow_gem',
    name: 'Zářící krystal Labionitu',
    aliases: ['krystal', 'drahokam', 'kamen', 'kámen', 'svetlo', 'světlo', 'gem', 'crystal', 'glow'],
    description: 'Nádherný luminiscenční krystal vylovený ze dna bažiny. Vyzařuje jasné tyrkysové světlo — ideální do temných jeskyní!',
    smell: 'Čistý ozón a minerální pramen.',
    taste: 'Chladný a hladký jako ledová kostka.',
  },
  sq2_vohaul_card: {
    id: 'sq2_vohaul_card',
    name: 'Vohaulova čipová karta',
    aliases: ['karta', 'kartu', 'vohaulova karta', 'cipova karta', 'čipová karta', 'keycard', 'card'],
    description: 'Šifrovaná přístupová karta Sludga Vohaula. Otevírá jeho orbitální raketoplány i bezpečnostní přepážky na asteroidu!',
    smell: 'Jemný zápach temné tyranie a magnetické pásky.',
    taste: 'Chutná po padoušském egocentrismu.',
  },
  sq2_fuse: {
    id: 'sq2_fuse',
    name: 'Plazmová pojistka',
    aliases: ['pojistka', 'pojistku', 'plazmova pojistka', 'plazmová pojistka', 'trubice', 'fuse', 'cell'],
    description: 'Vysokonapěťová pojistka s modrým plazmovým jádrem z podzemí Labionu. Dokáže oživit vypnutý bezpečnostní terminál!',
    smell: 'Jemný pach ozónu a nabitých iontů.',
    taste: 'BZZZT! Mravenčení na jazyku potvrzuje, že je plně nabitá.',
  },
  sq2_plunger: {
    id: 'sq2_plunger',
    name: 'Zvon na záchod (Plunžr)',
    aliases: ['zvon', 'plunzr', 'plunžr', 'zachod', 'záchod', 'prisavka', 'přísavka', 'plunger'],
    description: 'Legendární gumový zvon na odpady! Má tak neuvěřitelný podtlak, že tě udrží na hladké skleněné stěně i ve vesmírném vakuu!',
    smell: 'Raději ses moc zhluboka nenadechoval.',
    taste: 'PROBOHA, ROGERE! To je záchodový zvon! Ne!',
  },
  sq2_oxygen_mask: {
    id: 'sq2_oxygen_mask',
    name: 'Kyslíková maska',
    aliases: ['maska', 'masku', 'kyslik', 'kyslík', 'kyslikova maska', 'kyslíková maska', 'mask', 'oxygen'],
    description: 'Nouzová dýchací maska se zásobou čistého kyslíku. Ochrání tě před jedovatým kouřem a únikem plynů.',
    smell: 'Svěží horský vzduch a sterilní silikon.',
    taste: 'Gumový náustek bez příchuti.',
  },
  sq2_manual: {
    id: 'sq2_manual',
    name: 'Tajný manuál Zmenšovače',
    aliases: ['manual', 'manuál', 'navod', 'návod', 'kniha', 'papir', 'papír', 'kod', 'kód', 'enlarge'],
    description: 'Technický manuál Vohaulova zmenšovacího paprsku! Píše se tu: „Pro návrat objektu do původní velikosti zadejte na terminálu heslo: ENLARGE.“',
    smell: 'Horký toner z padoušské kopírky.',
    taste: 'Suchá technická dokumentace — doslova.',
  },
  // === SPACE QUEST III ITEMS ===
  sq3_glowing_gem: {
    id: 'sq3_glowing_gem',
    name: 'Zářící drahokam Orrium',
    aliases: ['drahokam', 'kamen', 'kámen', 'orrium', 'gem', 'krystal', 'sperk'],
    description: 'Vzácný, fialově zářící kus čistého Orria nalezený v hromadě vesmírného šrotu. Sběratel nebo obchodník by za něj zaplatil celý majlant!',
    smell: 'Lehký nádech kosmického ozónu a velké finanční příležitosti.',
    taste: 'Tvrdé, chladné a pravděpodobně mírně radioaktivní. Nejez to.',
  },
  sq3_metal_wire: {
    id: 'sq3_metal_wire',
    name: 'Ocelový drát s hákem',
    aliases: ['drat', 'drát', 'hak', 'hák', 'wire', 'kabel', 'tyc'],
    description: 'Pevný kus ohnutého ocelového drátu ze smetiště. Skvěle poslouží k přitažení předmětů nebo k zaseknutí mechanismu.',
    smell: 'Rez, strojní olej a zoufalá improvizace.',
    taste: 'Chutná po tetanu. Raději ne.',
  },
  sq3_reactor: {
    id: 'sq3_reactor',
    name: 'Přenosný jaderný reaktor',
    aliases: ['reaktor', 'jadro', 'jádro', 'reactor', 'motor', 'baterie', 'clanek'],
    description: 'Kompaktní fúzní reaktor z nákladní lodi. Přesně ten typ zdroje energie, který potřebuje stará dobrá Aluminum Mallard!',
    smell: 'Horký kov a jemné brnění v nosních dírkách.',
    taste: 'Tvoje chuťové pohárky by se okamžitě proměnily v plazma.',
  },
  sq3_motivator: {
    id: 'sq3_motivator',
    name: 'Warpový motivátor',
    aliases: ['motivator', 'motivátor', 'warp', 'pohon', 'jednotka', 'modul'],
    description: 'Těžký warpový motivátor vytažený magnetickým jeřábem ze smetiště. Bez něj Aluminum Mallard neopustí hangár.',
    smell: 'Spálená izolace a nadsvětelná rychlost.',
    taste: 'Kovová pachuť hyperprostoru.',
  },
  sq3_monolith_meal: {
    id: 'sq3_monolith_meal',
    name: 'Monolith Fun Meal',
    aliases: ['jidlo', 'jídlo', 'burger', 'meal', 'monolith', 'menu', 'krabicka', 'svacina'],
    description: 'Galakticky proslulé menu Monolith Burgeru: syntetický burger, slané hranolky a tajemné překvapení uvnitř krabičky! Prozkoumej nebo sněz ho!',
    smell: 'Mastnota z roku 2412 a lákavé umělé aroma.',
    taste: 'Křupavé, podezřele žvýkavé... ale v krabičce něco cinká!',
  },
  sq3_decoder_ring: {
    id: 'sq3_decoder_ring',
    name: 'Tajný dekodérový prsten',
    aliases: ['prsten', 'dekoder', 'dekodér', 'ring', 'decoder', 'krouzek'],
    description: 'Plastový dekodérový prsten z Monolith Fun Mealu! Dokáže rozluštit zašifrované zprávy v automatu Astro Chicken.',
    smell: 'Voní po hranolkách a tajných šifrách.',
    taste: 'Levný plast s příchutí kečupu.',
  },
  sq3_chicken_hat: {
    id: 'sq3_chicken_hat',
    name: 'Klobouk Astro Chicken',
    aliases: ['klobouk', 'cepice', 'čepice', 'hat', 'chicken', 'kure', 'kuře'],
    description: 'Neuvěřitelně trapný plyšový klobouk ve tvaru vesmírného kuřete z obchodu World o\' Wonders. Suvenýr k nezaplacení!',
    smell: 'Nový polyester a ztracená důstojnost.',
    taste: 'Syntetické peří lechtá na jazyku.',
  },
  sq3_orat_stick: {
    id: 'sq3_orat_stick',
    name: 'Orat na špejli (Orat-on-a-Stick)',
    aliases: ['orat', 'spejle', 'špejle', 'stick', 'tycka', 'hracka', 'pamlsek'],
    description: 'Oblíbený suvenýr z World o\' Wonders — sušená miniatura příšery Orat na tyčce. Voní (nebo spíš páchne) přesně tak, jak to mají rádi tvorové v temnotě.',
    smell: 'Intenzivní odér pouštní bestie a levného grilovacího koření.',
    taste: 'Raději to nenechávej přiblížit ke svým ústům.',
  },
  sq3_thermoweave: {
    id: 'sq3_thermoweave',
    name: 'Termální prádlo ThermoWeave',
    aliases: ['pradlo', 'prádlo', 'thermoweave', 'termalni', 'termální', 'oblek', 'underwear', 'suit'],
    description: 'Špičkové stříbrné termoregulační spodní prádlo ThermoWeave™. Udrží tě v pohodě i na rozpálené sopečné planetě Ortega!',
    smell: 'Čerstvá kosmická bavlna s nádechem tekutého dusíku.',
    taste: 'Chladivé a hebké, ale opravdu to nemusíš žvýkat.',
  },
  sq3_invis_belt: {
    id: 'sq3_invis_belt',
    name: 'Terminátorův neviditelný pás',
    aliases: ['pas', 'pás', 'opasek', 'belt', 'neviditelny', 'neviditelný', 'maskovani'],
    description: 'Špičkový optický maskovací pás ukořistěný z poraženého Terminátora Arnoida! Po aktivaci tě skryje před bezpečnostními skenery.',
    smell: 'Spálená kybernetika a neviditelný ozón.',
    taste: 'Nechutná po ničem — skoro jako by tam ani nebyl.',
  },
  sq3_thermal_detonator: {
    id: 'sq3_thermal_detonator',
    name: 'Termální detonátor',
    aliases: ['detonator', 'detonátor', 'bomba', 'granat', 'granát', 'naloz', 'nálož', 'explosive'],
    description: 'Vojenský termální detonátor z tábora ScumSoftu na Orteze. Jediný kus dokáže zničit celý generátor silového pole!',
    smell: 'Nebezpečně nestabilní plazma.',
    taste: 'V žádném případě na to nesahej jazykem, Rogere!',
  },
  sq3_ladder: {
    id: 'sq3_ladder',
    name: 'Skládací hliníkový žebřík',
    aliases: ['zebrik', 'žebřík', 'ladder', 'stupatko', 'schudky'],
    description: 'Lehký teleskopický žebřík z tábora na Orteze. Pomůže ti překonat hluboké trhliny nebo dosáhnout vysoko.',
    smell: 'Sopečný prach a eloxovaný hliník.',
    taste: 'Chutná jako kovová trubka.',
  },
  sq3_scumsoft_coverall: {
    id: 'sq3_scumsoft_coverall',
    name: 'Údržbářská kombinéza ScumSoftu',
    aliases: ['kombineza', 'kombinéza', 'uniforma', 'oblek', 'prevlek', 'převlek', 'coverall'],
    description: 'Šedá pracovní kombinéza údržbáře korporace ScumSoft. V tomhle tě v kancelářských kójích nikdo nezastaví!',
    smell: 'Pot vyčerpaných programátorů a levný prací prášek.',
    taste: 'Kousavá korporátní bavlna.',
  },
  sq3_keycard: {
    id: 'sq3_keycard',
    name: 'Bezpečnostní karta ScumSoftu',
    aliases: ['karta', 'kartu', 'keycard', 'pristup', 'čip', 'cip'],
    description: 'Magnetická vstupní karta do výkonného patra korporace ScumSoft.',
    smell: 'Nový plast a korporátní arogance.',
    taste: 'Křupavé PVC.',
  },
  sq3_elmo_photo: {
    id: 'sq3_elmo_photo',
    name: 'Portrét CEO Elma Puga',
    aliases: ['fotka', 'foto', 'portret', 'portrét', 'obraz', 'elmo', 'photo', 'picture'],
    description: 'Samolibý portrét ředitele ScumSoftu Elma Puga. Na fotokopírce z něj můžeš vyrobit perfektní průkaz pro skener obličeje!',
    smell: 'Olejová barva a obří ego.',
    taste: 'Chutná po zlém korporátním šéfovi.',
  },
  sq3_copy_pass: {
    id: 'sq3_copy_pass',
    name: 'Kopie obličeje Elma Puga',
    aliases: ['kopie', 'prukaz', 'průkaz', 'maska', 'sken', 'pass', 'copy'],
    description: 'Dokonalá xeroxová kopie obličeje Elma Puga v měřítku 1:1. Oklame biometrický skener u žaláře Dvou chlapíků z Andromedy!',
    smell: 'Horký toner ze scumsotfské kopírky.',
    taste: 'Papír a práškový uhlík.',
  },
  sq3_vaporizer: {
    id: 'sq3_vaporizer',
    name: 'Jello-Vaporizér (Rozpouštěč želé)',
    aliases: ['vaporizer', 'vaporizér', 'rozpoustec', 'rozpouštěč', 'zbran', 'zbraň', 'laser', 'jello'],
    description: 'Speciální experimentální zařízení ScumSoftu určené k okamžitému rozpuštění stázového želé!',
    smell: 'Sladký závan limetkového želé a vysokého napětí.',
    taste: 'Neochutnávej hlaveň experimentálního vaporizéru!',
  },
  sq3_pole: {
    id: 'sq3_pole',
    name: 'Kovová tyč',
    aliases: ['tyc', 'tyč', 'pole', 'trubka', 'paka', 'páka'],
    description: 'Pevná kovová tyč ze skládky. Dobrá na páčení zrezivělých mechanismů.',
    smell: 'Starý kov.',
    taste: 'Železitá příchuť.',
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
    // === SPACE QUEST II ICONS ===
    case 'sq2_mop':
      px(7, 1, 2, 10, '#f0c830');
      px(5, 10, 6, 2, '#d89820');
      px(3, 12, 10, 3, '#fff0a0');
      px(4, 14, 2, 2, '#e8c040');
      px(8, 14, 2, 2, '#e8c040');
      px(11, 14, 2, 2, '#e8c040');
      break;
    case 'sq2_paperclip':
      px(5, 2, 6, 2, '#c8d4e4');
      px(4, 3, 2, 10, '#98a8bc');
      px(10, 3, 2, 8, '#c8d4e4');
      px(5, 12, 5, 2, '#c8d4e4');
      px(7, 5, 2, 6, '#e8f4ff');
      break;
    case 'sq2_order_form':
      px(3, 2, 10, 12, '#f0ecd8');
      px(4, 4, 8, 1, '#3050a8');
      px(4, 6, 6, 1, '#606878');
      px(4, 8, 8, 1, '#606878');
      px(4, 10, 5, 2, '#d83838');
      px(10, 10, 2, 2, '#f0c030');
      break;
    case 'sq2_whistle':
      px(3, 6, 7, 5, '#e8c838');
      px(9, 7, 4, 3, '#c89820');
      px(4, 7, 3, 2, '#fff4a0');
      px(5, 4, 2, 2, '#a0b0c0');
      px(13, 6, 2, 1, '#55ffff');
      px(13, 10, 2, 1, '#55ffff');
      break;
    case 'sq2_jockstrap':
      px(2, 4, 12, 2, '#e8e8f0');
      px(3, 6, 10, 2, '#d84040');
      px(5, 8, 6, 4, '#d8d4c4');
      px(6, 12, 4, 2, '#b8b4a0');
      px(4, 2, 1, 2, '#55ff55');
      px(11, 2, 1, 2, '#55ff55');
      break;
    case 'sq2_rubiks_cube':
      px(3, 3, 10, 10, '#141820');
      px(4, 4, 2, 2, '#e83838');
      px(7, 4, 2, 2, '#f0d030');
      px(10, 4, 2, 2, '#3878e8');
      px(4, 7, 2, 2, '#40d060');
      px(7, 7, 2, 2, '#ffffff');
      px(10, 7, 2, 2, '#f08020');
      px(4, 10, 2, 2, '#3878e8');
      px(7, 10, 2, 2, '#e83838');
      px(10, 10, 2, 2, '#40d060');
      break;
    case 'sq2_rope':
      px(4, 3, 8, 10, '#c89850');
      px(5, 4, 6, 8, '#1a2030');
      px(6, 5, 4, 6, '#e0b870');
      px(7, 6, 2, 4, '#1a2030');
      px(3, 6, 2, 4, '#e0b870');
      px(11, 6, 2, 4, '#a87838');
      break;
    case 'sq2_berries':
      px(6, 2, 4, 2, '#30a848');
      px(4, 5, 4, 4, '#3858e8');
      px(8, 6, 4, 4, '#5078ff');
      px(6, 9, 4, 4, '#2840b8');
      px(5, 6, 1, 1, '#a0d0ff');
      px(9, 7, 1, 1, '#a0d0ff');
      break;
    case 'sq2_resin':
      px(6, 2, 4, 3, '#f8d448');
      px(4, 5, 8, 5, '#d89820');
      px(3, 8, 10, 5, '#b87014');
      px(5, 13, 6, 2, '#884c0c');
      px(6, 6, 2, 3, '#fff4a0');
      break;
    case 'sq2_flint':
      px(7, 2, 3, 3, '#98a8bc');
      px(5, 5, 6, 4, '#607084');
      px(4, 9, 8, 4, '#384454');
      px(6, 13, 4, 2, '#202834');
      px(8, 4, 2, 5, '#e8f4ff');
      break;
    case 'sq2_machete':
      px(2, 10, 4, 4, '#7a4820');
      px(4, 9, 2, 2, '#d89820');
      px(6, 7, 4, 3, '#a0b0c4');
      px(9, 4, 5, 4, '#d8e6f4');
      px(12, 2, 3, 3, '#ffffff');
      break;
    case 'sq2_reed':
      px(7, 1, 2, 14, '#58b848');
      px(8, 2, 1, 12, '#88e868');
      px(6, 5, 4, 1, '#387830');
      px(6, 10, 4, 1, '#387830');
      break;
    case 'sq2_glow_gem':
      px(7, 1, 2, 2, '#ffffff');
      px(5, 3, 6, 3, '#55ffff');
      px(3, 6, 10, 4, '#28c8e8');
      px(5, 10, 6, 3, '#1888b8');
      px(7, 13, 2, 2, '#085080');
      px(6, 5, 2, 4, '#ffffff');
      break;
    case 'sq2_vohaul_card':
      px(2, 4, 12, 8, '#282038');
      px(3, 5, 10, 6, '#9020a8');
      px(4, 6, 3, 4, '#55ff55');
      px(8, 6, 4, 1, '#f0d040');
      px(8, 8, 4, 1, '#ffffff');
      break;
    case 'sq2_fuse':
      px(5, 2, 6, 2, '#c8d4e4');
      px(6, 4, 4, 8, '#2898e8');
      px(7, 5, 2, 6, '#98f4ff');
      px(5, 12, 6, 2, '#c8d4e4');
      break;
    case 'sq2_plunger':
      px(7, 1, 2, 9, '#d89850');
      px(5, 9, 6, 2, '#c82828');
      px(3, 11, 10, 3, '#e83838');
      px(2, 13, 12, 2, '#901818');
      break;
    case 'sq2_oxygen_mask':
      px(5, 2, 6, 2, '#708090');
      px(4, 4, 8, 6, '#88e0ff');
      px(5, 5, 6, 4, '#d8f8ff');
      px(6, 10, 4, 3, '#485868');
      px(9, 11, 4, 2, '#f0c030');
      break;
    case 'sq2_manual':
      px(3, 2, 10, 12, '#a82838');
      px(4, 3, 8, 10, '#d83848');
      px(5, 5, 6, 2, '#ffff55');
      px(5, 8, 6, 1, '#ffffff');
      px(5, 10, 4, 1, '#ffffff');
      break;
    // === SPACE QUEST III ICONS ===
    case 'sq3_glowing_gem':
      px(6, 1, 4, 2, '#ff88ff');
      px(4, 3, 8, 4, '#cc44ff');
      px(3, 7, 10, 4, '#8822dd');
      px(5, 11, 6, 3, '#551199');
      px(6, 4, 2, 4, '#ffffff');
      break;
    case 'sq3_metal_wire':
      px(3, 11, 10, 2, '#a8b8c8');
      px(11, 5, 2, 7, '#c8d8e8');
      px(7, 3, 5, 2, '#e8f4ff');
      px(7, 4, 2, 3, '#98a8b8');
      break;
    case 'sq3_reactor':
      px(4, 2, 8, 12, '#405064');
      px(5, 3, 6, 10, '#203040');
      px(6, 4, 4, 8, '#38f098');
      px(7, 5, 2, 6, '#b8ffd8');
      px(3, 2, 10, 2, '#98a8b8');
      px(3, 12, 10, 2, '#98a8b8');
      break;
    case 'sq3_motivator':
      px(3, 3, 10, 10, '#606c7c');
      px(4, 4, 8, 8, '#384454');
      px(5, 5, 6, 6, '#ff8828');
      px(6, 6, 4, 4, '#ffe060');
      px(2, 6, 2, 4, '#c0ccd8');
      px(12, 6, 2, 4, '#c0ccd8');
      break;
    case 'sq3_monolith_meal':
      px(3, 4, 10, 9, '#d83048');
      px(4, 2, 8, 3, '#f0c030');
      px(5, 6, 6, 4, '#ffe868');
      px(6, 7, 4, 2, '#a83020');
      break;
    case 'sq3_decoder_ring':
      px(4, 4, 8, 8, '#f0c830');
      px(6, 6, 4, 4, '#182030');
      px(5, 2, 6, 3, '#40c8ff');
      px(7, 3, 2, 1, '#ffffff');
      break;
    case 'sq3_chicken_hat':
      px(4, 6, 8, 6, '#f8e048');
      px(6, 3, 4, 3, '#f03030');
      px(11, 8, 3, 2, '#ff8820');
      px(6, 8, 2, 2, '#101018');
      px(3, 12, 10, 2, '#d8b020');
      break;
    case 'sq3_orat_stick':
      px(7, 8, 2, 7, '#c89854');
      px(4, 2, 8, 6, '#589848');
      px(5, 3, 2, 2, '#ff4040');
      px(9, 3, 2, 2, '#ff4040');
      px(5, 6, 6, 2, '#ffffff');
      break;
    case 'sq3_thermoweave':
      px(4, 2, 8, 6, '#c8d8e8');
      px(2, 3, 3, 4, '#98b4d0');
      px(11, 3, 3, 4, '#98b4d0');
      px(5, 8, 3, 6, '#b0c8e0');
      px(8, 8, 3, 6, '#b0c8e0');
      px(6, 4, 4, 2, '#55ffff');
      break;
    case 'sq3_invis_belt':
      px(2, 6, 12, 4, '#405068');
      px(6, 5, 4, 6, '#55ffff');
      px(7, 6, 2, 4, '#ffffff');
      px(3, 7, 2, 2, '#ff4080');
      px(11, 7, 2, 2, '#ff4080');
      break;
    case 'sq3_thermal_detonator':
      px(4, 3, 8, 10, '#707c8c');
      px(3, 5, 10, 6, '#909cac');
      px(6, 6, 4, 4, '#ff3030');
      px(7, 7, 2, 2, '#ffff60');
      break;
    case 'sq3_ladder':
      px(4, 1, 2, 14, '#c0d0e0');
      px(10, 1, 2, 14, '#c0d0e0');
      px(5, 3, 6, 1, '#e8f4ff');
      px(5, 6, 6, 1, '#e8f4ff');
      px(5, 9, 6, 1, '#e8f4ff');
      px(5, 12, 6, 1, '#e8f4ff');
      break;
    case 'sq3_scumsoft_coverall':
      px(4, 2, 8, 7, '#687488');
      px(2, 3, 2, 5, '#505c6e');
      px(12, 3, 2, 5, '#505c6e');
      px(5, 9, 3, 6, '#505c6e');
      px(8, 9, 3, 6, '#505c6e');
      px(6, 4, 4, 2, '#d83838');
      break;
    case 'sq3_keycard':
      px(2, 4, 12, 8, '#303848');
      px(3, 5, 10, 2, '#ff4040');
      px(4, 8, 4, 3, '#55ff88');
      px(9, 8, 3, 2, '#f0d040');
      break;
    case 'sq3_elmo_photo':
      px(3, 2, 10, 12, '#d8a838');
      px(4, 3, 8, 10, '#283850');
      px(6, 4, 4, 4, '#f0c098');
      px(6, 4, 4, 1, '#302018');
      px(5, 8, 6, 4, '#882030');
      break;
    case 'sq3_copy_pass':
      px(3, 2, 10, 12, '#e8edf4');
      px(5, 4, 6, 5, '#9098a8');
      px(6, 5, 1, 1, '#182028');
      px(9, 5, 1, 1, '#182028');
      px(6, 7, 4, 1, '#182028');
      px(4, 10, 8, 2, '#404858');
      break;
    case 'sq3_vaporizer':
      px(2, 5, 10, 4, '#386858');
      px(10, 4, 4, 6, '#55ff88');
      px(12, 6, 2, 2, '#ffffff');
      px(4, 9, 3, 5, '#283848');
      px(6, 6, 3, 2, '#ffff55');
      break;
    case 'sq3_pole':
      px(7, 1, 2, 14, '#9aa8b8');
      px(8, 2, 1, 12, '#d8e6f4');
      break;
  }
}
