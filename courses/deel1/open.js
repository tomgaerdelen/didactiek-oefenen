/* Open vragen bij deel 1 + trefwoorden (k) en tips bij de open vragen van de cases. */
(() => {
const ch = n => COURSES.deel1.chapters.find(c => c.n === n);
const add = (n, list) => { ch(n).open = (ch(n).open || []).concat(list); };
const keys = {
'h1-case1':[['werkgeheugen|overbelast|cognitieve belasting','Wat raakt er vol als je alles in één keer uitlegt?'],['chunk|opdel|deel .* op|stappen|brok','Hoe verdeel je de procedure?'],['onnodig|minder tekst|irrelevant|afleid|prikkel|overbodig|schrap','Wat haal je weg van de dia of uit de uitleg?'],['voorkennis|relevante|koppel|al weten|al kennen|voorbeeld','Waaraan hang je de nieuwe info op?'],['check|controle|nagaan|herhal|oefen|vraag stel','Hoe weet je of iedereen nog volgt?']],
'h2-case1':[['iedereen|elke leerling|wisbord|poll|quiz|peil','Hoe zie je wat élke leerling denkt?'],['misvatting','Gebruik het begrip: het gaat om meer dan een foutje.'],['bots|voorspel|conflict|tonen wat|laat zien dat','Hoe laat je de foute overtuiging wankelen?'],['herhal|spaced|later terug|opnieuw|volgende les','Foute voorkennis kan terugkomen. Wat plan je?'],['bv|bijvoorbeeld|voorbeeld|zoals|in mijn vak','Maak het concreet voor jouw vak.']],
'h3-case1':[['vloek','Welk begrip beschrijft een expert die vergeet hoe het is om beginner te zijn?'],['beginsituatie|voorkennis','Wat had Samira vooraf moeten nagaan?'],['werkgeheugen|belasting|chunk|stappen|overbelast','Wat gebeurt er bij te veel nieuwe stappen tegelijk?'],['uitgewerkt|hardop|voordoen|model','Hoe maakt ze haar denken zichtbaar?'],['controle|check|nagaan|volgt|begrijp|vragen','Hoe merkt ze tijdens de les dat leerlingen afhaken?']],
'h4-case1':[['aanleren|aangeleerd|aan te leren|vaardighe|geen talent|leerbaar','Is zelfstandig werken een talent of iets anders?'],['expliciet|model|voordoen|hardop','Hoe leer je een strategie aan?'],['haalba|afbouw|steun|ondersteun|scaffold','Hoe maak je de opdracht uitdagend maar doenbaar?'],['autonomie|competentie|verbondenheid|abc','Koppel aan het ABC-model.'],['reflect|metacogn|plannen|monitor|fase|check-in','Welke fasen of gesprekken horen bij ZRL?']],
'h5-case1':[['retrieval|ophaal|ophalen|quiz|flashcard','Hoe laat je leerlingen kennis uit het geheugen halen?'],['spaced|spreid|gespreid|herhal|eerdere|vorige weken','Hoe spreid je over de tijd?'],['interleav|gemengd|door elkaar|afwissel','Hoe meng je types oefeningen?'],['uitgewerkt|hardop|model|dual|schema|tijdlijn|beeld','Voeg een voorbeeld of beeld toe.'],['leerlingen|ze maken|ze krijgen|start','Beschrijf wat de leerlingen letterlijk doen.']],
'h6-case1':[['leerprobleem|geen stoornis|amotivatie','Is dit een stoornis?'],['autonomie|competentie|zinvol|relevan|keuze|waarom|betekenis','Wat heeft Sam nodig om gemotiveerd te raken?'],['debat|werkvorm|actieve|groepsopdracht|hele klas|iedereen','Welke aanpak helpt meteen de hele klas?'],['udl|fase 0|brede basiszorg|zorgcontinuum','Welk kader uit hoofdstuk 6 past?'],['verwachting|zelfde doel|niet verlagen|lat|uitdaging|doel blijft','Wat doe je met het niveau?']],
'h7-case1':[['voorkennis|misvatting','Waar start je?'],['chunk|belasting|stappen|minder tekst','Hoe spaar je het werkgeheugen?'],['uitgewerkt|hardop|model|dual|voordoen','Hoe toon je hoe het moet?'],['autonomie|competentie|verbondenheid|abc|motivatie','Wat doe je voor de motivatie?'],['retrieval|spaced|ophaal|herhal|gespreid','Hoe zorg je dat het blijft hangen?'],['differentie|convergent|expliciete|stappenplan|extra steun','Wat met verschillen in de klas?']],
'h7-case3':[['self-fulfilling|prophecy|verwachting|referentiekader|blinde vlek','Wat doet Eline’s verwachting met haar leerlingen?'],['aanleren|aangeleerd|expliciet|model|voordoen','Komt zelfstandigheid vanzelf?'],['haalba|afbouw|steun|ondersteun','Hoe bouw je steun op en af?'],['autonomie|competentie|verbondenheid|abc|motivatie','Koppel aan motivatie.'],['formatie|magere|rijke|zelfde opdracht|zelfde doel|check|informatie','Waarop baseer je wie welke steun krijgt?']]
};
COURSES.deel1.chapters.forEach(c => (c.cases || []).forEach(cs => {
  const k = cs.open && Object.entries(keys).find(([id]) => id === cs.id);
  if (k) cs.open.criteria = cs.open.criteria.map((t, i) => typeof t === 'string' ? { t, k: k[1][i][0], tip: k[1][i][1] } : t);
}));
add(1, [
{id:"h1-o1",prompt:"Leg uit hoe werkgeheugen en langetermijngeheugen samenwerken, en wat dat betekent voor je uitleg.",model:"Nieuwe informatie komt binnen in het <b>werkgeheugen</b>. Dat heeft een <b>beperkte</b> capaciteit en houdt info maar kort vast. Door te verwerken en te <b>koppelen aan voorkennis</b> gaat informatie naar het <b>langetermijngeheugen</b>, dat zeer veel kan bewaren. Daarom geef ik uitleg in <b>kleine stappen</b> en laat ik leerlingen tussendoor <b>oefenen en herhalen</b>.",criteria:[
{t:"Werkgeheugen is beperkt",k:"werkgeheugen && beperkt|klein|weinig|vol|kort|overbelast",tip:"Hoeveel kan het werkgeheugen aan?"},
{t:"Langetermijngeheugen bewaart veel, langdurig",k:"langetermijn|lange termijn|ltg|ltm",tip:"Waar wordt kennis blijvend bewaard?"},
{t:"Verwerken of koppelen aan voorkennis",k:"verwerk|koppel|voorkennis|verbind|schema",tip:"Hoe geraakt info van het ene naar het andere geheugen?"},
{t:"Gevolg voor de les",k:"stap|chunk|oefen|herhal|minder|pauze|opdel",tip:"Wat doe je anders in je uitleg?"}],ref:"H1"}]);
add(2, [
{id:"h2-o1",prompt:"Waarom is voorkennis zo belangrijk voor leren? Geef twee manieren om ze te activeren of te peilen.",model:"Nieuwe kennis moet je <b>koppelen</b> aan wat al in het geheugen zit. Zonder voorkennis blijft informatie los en is ze snel vergeten; <b>foute voorkennis</b> (misvattingen) kan het leren zelfs hinderen. Ik kan peilen met een <b>korte quiz</b> op wisbordjes of leerlingen een <b>mindmap</b> laten maken van wat ze al weten.",criteria:[
{t:"Nieuwe kennis bouwt voort op bestaande kennis",k:"koppel|bouw|aanhaak|aanknop|verbind|kapstok|link",tip:"Waaraan hangt nieuwe informatie vast?"},
{t:"Foute of ontbrekende voorkennis hindert",k:"misvatting|foute|verkeerde|ontbre|zonder voorkennis|hinder",tip:"Wat als voorkennis niet klopt?"},
{t:"Eerste manier om te peilen of activeren",k:"quiz|vraag|vragen|wisbord|toets|test",tip:"Hoe kom je snel te weten wat ze weten?"},
{t:"Tweede manier",k:"mindmap|gesprek|brainstorm|woordweb|schema|opschrijven|ophaal|kwl|voorspel|exit",tip:"Noem nog een andere werkwijze."}],ref:"H2"}]);
add(3, [
{id:"h3-o1",prompt:"Wat is het verschil tussen hoe een expert en een beginner een opgave aanpakken? Wat betekent dat voor je instructie?",model:"Een <b>expert</b> heeft veel <b>georganiseerde kennis</b> en herkent snel patronen. Een <b>beginner</b> mist die schema’s, ziet losse details en raakt snel overbelast. Daarom hebben beginners <b>expliciete instructie</b>, <b>uitgewerkte voorbeelden</b> en stap-voor-stapbegeleiding nodig. Ik let op de <b>vloek van de kennis</b>: wat voor mij vanzelf spreekt, is dat voor hen niet.",criteria:[
{t:"Expert: veel, georganiseerde kennis of patronen",k:"expert && schema|patroon|patronen|georganiseerd|ervaring|veel kennis|automatisch|hoofdzaken",tip:"Wat ziet een expert meteen?"},
{t:"Beginner: details, geen schema’s, snel overbelast",k:"beginner|novice && detail|mist|overbelast|losse|weinig|oppervlak|geen",tip:"Waar loopt een beginner vast?"},
{t:"Expliciete instructie of uitgewerkte voorbeelden",k:"expliciet|uitgewerkt|voorbeeld|stap|hardop|begeleid",tip:"Welke instructie past bij beginners?"},
{t:"Vloek van de kennis",k:"vloek|vanzelf|inleven|vergeet",tip:"Welke valkuil heeft de leraar zelf?"}],ref:"H3"}]);
add(4, [
{id:"h4-o1",prompt:"Leg het ABC-model van motivatie uit en geef bij elke letter een concreet voorbeeld uit je les.",model:"<b>Autonomie</b>: leerlingen ervaren keuze en zin; ik laat hen <b>kiezen</b> tussen twee opdrachten en leg uit waarom de leerstof nuttig is. <b>Betrokkenheid of verbondenheid</b>: ze voelen zich erbij horen; ik <b>begroet</b> hen en laat hen samenwerken. <b>Competentie</b>: ze voelen dat ze het kunnen; ik geef <b>haalbare</b> stappen en feedback.",criteria:[
{t:"Autonomie met voorbeeld",k:"autonomie && kies|kiezen|keuze|waarom|inspraak|zin",tip:"Hoe geef je keuze of zin?"},
{t:"Verbondenheid / betrokkenheid met voorbeeld",k:"verbonden|betrokken && begroet|samen|groep|naam|band|interesse|luister",tip:"Hoe voelen leerlingen dat ze erbij horen?"},
{t:"Competentie met voorbeeld",k:"competentie && haalba|feedback|succes|stap|lukt|kunnen",tip:"Hoe merken ze dat ze het kunnen?"}],ref:"§4.1"}]);
add(5, [
{id:"h5-o1",prompt:"Een leerling studeert door de tekst drie keer te herlezen de avond voor de toets. Welke strategieën raad je aan, en waarom werken die beter?",model:"Herlezen geeft een <b>vals gevoel</b> van beheersing. Beter is <b>retrieval practice</b>: het boek dicht en jezelf testen, want ophalen versterkt het geheugen. Combineer dat met <b>spaced practice</b>: vier keer kort, gespreid over de week, in plaats van alles de avond voordien. Leerstof <b>afwisselen</b> of er een <b>schema</b> bij maken helpt ook.",criteria:[
{t:"Herlezen werkt zwak (vals gevoel van kennen)",k:"herlezen|vals|illusie|herken|passief|denkt dat",tip:"Waarom voelt herlezen beter dan het is?"},
{t:"Retrieval practice: jezelf testen",k:"retrieval|test|ophalen|flashcard|uit het hoofd|boek dicht|overhoren",tip:"Hoe oefent de leerling het ophalen?"},
{t:"Spaced practice: spreiden",k:"spaced|spreid|gespreid|meerdere dagen|over de week|elke dag",tip:"Wat is er mis met ‘de avond voordien’?"},
{t:"Waarom het werkt",k:"versterk|onthou|geheugen|blijft hangen|beklijf",tip:"Leg de link met het geheugen."}],ref:"H5"}]);
add(6, [
{id:"h6-o1",prompt:"Wat is het verschil tussen convergent en divergent differentiëren? Welke vraag helpt je kiezen? Geef bij elk een voorbeeld.",model:"Bij <b>convergent</b> differentiëren werkt iedereen naar <b>hetzelfde doel</b>, maar de weg of ondersteuning verschilt. <b>Bijvoorbeeld</b>: iedereen stelt een machine veilig in, sommigen met een stappenplan. Bij <b>divergent</b> differentiëren werken leerlingen naar <b>verschillende doelen</b> of eindproducten, bewust gepland: een groep oefent basishandelingen, een andere maakt een eigen ontwerp. De keuzevraag is: <b>moeten ze uiteindelijk hetzelfde kunnen?</b> Ja → convergent, nee → divergent.",criteria:[
{t:"Convergent: zelfde doel, andere weg of steun",k:"convergent && zelfde|gemeenschappelijk|gelijk",tip:"Wat hebben alle leerlingen gemeen?"},
{t:"Divergent: verschillende doelen of eindproducten",k:"divergent && verschillend|ander|eigen",tip:"Wat verschilt er bij divergent?"},
{t:"De keuzevraag",k:"uiteindelijk|moeten .*hetzelfde|hetzelfde kunnen|zelfde kunnen",tip:"Wat vraag je je af over het eindpunt?"},
{t:"Concreet voorbeeld",k:"bijvoorbeeld|bv|voorbeeld|zoals|stappenplan|groep",tip:"Geef een situatie uit je les."}],ref:"§6.2.3"}]);
})();
