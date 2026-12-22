COURSES.deel3.chapters.push({
n:2, icon:"👓", short:"H2", title:"Het referentiekader",
goals:["Uitleggen wat het referentiekader van een leraar is","Benoemen wat dat kader bepaalt","Rekening houden met het referentiekader van leerlingen","Beargumenteren waarom reflectie nodig is"],
lesson:[
{title:"Je bril als leraar",html:`
<p>Het <b>referentiekader</b> is de <b>bril</b> waardoor je naar onderwijs kijkt. Het beïnvloedt hoe je de beginsituatie inschat, welke doelen je stelt en hoe je lesgeeft. Het is <b>dynamisch</b>: het evolueert met ervaring en context. Als leraar ben je <b>niet neutraal</b>.</p>
<table class="t"><tr><th>Wat bepaalt het?</th><th>Vraag</th></tr>
<tr><td><b>Onderwijsvisie</b></td><td>Ben je kennisoverdrager, coach, begeleider, opvoeder?</td></tr>
<tr><td><b>Maatschappelijke visie</b></td><td>Hoe kijk je naar diversiteit, kansengelijkheid, burgerschap?</td></tr>
<tr><td><b>Persoonlijke achtergrond</b></td><td>Opvoeding, cultuur, eigen schoolervaringen</td></tr>
<tr><td><b>Visie op de leerling</b></td><td>Ontdekker, kwetsbare persoon, partner?</td></tr></table>
<p>Ook <b>leerlingen</b> hebben een referentiekader, gevormd door thuis, vrienden, cultuur en media. Onderwijs wordt pas krachtig als je die perspectieven erkent.</p>
<div class="box ex"><span class="t">Drie botsingen</span><b>Biologie</b>: religieuze leerlingen bij evolutie → in dialoog gaan; het doel is wetenschap <i>begrijpen</i>, niet overtuigingen veranderen.<br><b>Economie</b>: enkel kapitalismekritische reclame → leerlingen lachen maar denken niet kritisch → diverser kiezen.<br><b>LO</b>: vrije expressieve dans → schaamte en onzekerheid → eerst vaste choreografie, kleine groepjes, keuze.</div>`,
check:{id:"d3h2-c1",type:"classify",q:"Welk element van het referentiekader speelt hier vooral?",cats:["Onderwijsvisie","Maatschappelijke visie","Persoonlijke achtergrond","Visie op de leerling"],items:[["“Leerlingen zijn partners, dus ze beslissen mee.”",3,"Hoe je naar leerlingen kijkt."],["“Bij ons thuis sprak je volwassenen nooit tegen.”",2,"Opvoeding kleurt je tolerantiedrempel."],["“School moet vooral kritische burgers vormen.”",1,"Kijk op samenleving en burgerschap."],["“Ik geloof het meest in directe instructie.”",0,"Hoe leren en onderwijzen volgens jou werkt."]],expl:"Vaak spelen er meerdere tegelijk.",ref:"§2.1"}}
],
cards:[
{id:"d3h2-f1",f:"Wat is het <b>referentiekader</b> van een leraar?",b:"De <b>bril</b> waardoor je naar onderwijs kijkt: een dynamisch geheel van overtuigingen, waarden en visies dat je keuzes stuurt."},
{id:"d3h2-f2",f:"Welke vier elementen bepalen je referentiekader?",b:"Onderwijsvisie, maatschappelijke visie, persoonlijke achtergrond, visie op de leerling"},
{id:"d3h2-f3",f:"Waarom reflecteer je op je eigen referentiekader?",b:"Je bent nooit neutraal. Zonder reflectie bepaalt jouw kader ongemerkt de keuzes en verlies je de leefwereld van leerlingen uit het oog."}
],
questions:[
{id:"d3h2-q1",type:"mc",q:"Je bouwt Engels op rond series en games: “Daar zijn ze toch mee bezig.” De helft blijft ongeïnteresseerd. Wat doe je best eerst?",opts:["Uitdagendere games en series uitzoeken die nu populair zijn","Leerlingen laten opschrijven waar ze zelf Engels tegenkomen","Teruggaan naar het handboek","De klas aanspreken op haar motivatie"],a:1,why:["Je blijft in je eigen aanname.","Je toetst je aanname aan hun leefwereld.","Dat lost je blinde vlek niet op.","Dan leg je de oorzaak bij hen."],expl:"De thema’s zijn niet fout; je koos ze vanuit wat voor jou vanzelfsprekend is.",ref:"‘Onderbouwd?’ H2"},
TF("d3h2-q2","Het referentiekader van een leraar ligt vast zodra je afgestudeerd bent.",false,"Het is dynamisch en evolueert door ervaring, context en gesprekken.","§2.1"),
{id:"d3h2-q3",type:"mc",q:"Leerlingen uit streng religieuze gezinnen hebben moeite met de evolutieleer. Welke reactie sluit aan bij de cursus?",opts:["Het hoofdstuk overslaan om conflict te vermijden","Uitleggen dat hun overtuiging niet klopt","Ruimte maken voor gesprek en zeggen dat ze de theorie moeten begrijpen, niet geloven","De leerlingen tijdens die lessen een andere taak geven, zodat niemand zich gekwetst voelt"],a:2,why:["Dan bereik je je leerplandoel niet.","Dat tast de veiligheid aan en is het doel niet.","Het doel blijft, en elke leerling voelt zich erkend.","Dat sluit hen uit van de leerstof."],expl:"Referentiekaders in dialoog brengen, met behoud van het doel.",ref:"§2.2"}
],
open:[
{id:"d3h2-o1",prompt:"Wat is een referentiekader, waardoor wordt het bepaald en waarom is het belangrijk om erop te reflecteren?",model:"Het referentiekader is de <b>bril</b> waardoor een leraar naar onderwijs kijkt: <b>overtuigingen, waarden en visies</b>. Het wordt bepaald door je <b>onderwijsvisie</b>, je <b>maatschappelijke visie</b>, je <b>persoonlijke achtergrond</b> en je <b>visie op de leerling</b>. Reflectie is nodig omdat je <b>niet neutraal</b> bent: je kader stuurt onbewust je keuzes, en leerlingen hebben <b>een eigen kader</b> dat kan botsen met het jouwe.",criteria:[
{t:"Definitie: bril, overtuigingen, waarden",k:"bril|overtuiging|waarden|manier waarop je kijkt|hoe je kijkt|visie",tip:"Waarmee vergelijkt de cursus het referentiekader?"},
{t:"Minstens twee bepalende elementen",k:"onderwijsvisie|visie op onderwijs|visie op leren|maatschapp && achtergrond|opvoeding|cultuur|visie op de leerling|ervaring",tip:"Denk aan visie, achtergrond, maatschappij, kijk op leerlingen."},
{t:"Je bent niet neutraal / het stuurt je keuzes",k:"neutraal|onbewust|stuurt|beinvloed|keuzes|bias|blinde vlek",tip:"Wat doet het kader met je beslissingen?"},
{t:"Ook leerlingen hebben een referentiekader",k:"leerlingen hebben|kader van (de |je )?leerling|hun eigen|een eigen kader|leefwereld|eigen kader",tip:"Wie brengt er nog een kader mee naar de klas?"}],ref:"§2.1"}
],
cases:[
{id:"d3h2-case1",icon:"💃",title:"Dans je gevoel",scenario:"<p>Lena geeft LO en houdt van expressieve dans. Ze zet muziek op: “Voel de muziek en beweeg zoals je wil!” Een deel van de klas giechelt, enkele leerlingen gaan zitten. Een leerling zegt: “Ik wil niet dat iedereen naar mij kijkt.” Lena denkt: “Deze klas durft niets.”</p>",
qs:[
{id:"d3h2-cq1",type:"mc",q:"Wat verklaart de reactie van de leerlingen het best?",opts:["Ze zijn in het algemeen weinig gemotiveerd voor sport","Voor hen betekent dans iets anders dan voor Lena","De muziek was slecht gekozen","Dans hoort niet thuis in LO"],a:1,why:["Dat is een etiket, geen verklaring.","Schaamte, culturele grenzen of nood aan duidelijkheid: hun kader botst met het hare.","Dat weten we niet.","Dat volgt nergens uit."],expl:"Lena’s vrijheid is voor sommigen net onveiligheid.",ref:"§2.2"},
{id:"d3h2-cq2",type:"multi",q:"Welke aanpassingen sluiten aan bij de cursus?",opts:["Eerst enkele vaste choreografieën aanbieden","In kleine groepjes werken","Leerlingen laten kiezen in muziek en stijl","Punten geven op durf"],a:[0,1,2],why:["Structuur geeft houvast.","Minder bekeken worden.","Autonomie binnen een duidelijk kader.","Verhoogt de druk en meet geen dansdoel."],expl:"Zo groeien veiligheid en expressie geleidelijk.",ref:"§2.2"}]}
]
});
