COURSES.deel3.chapters.push({
n:11, icon:"🗺️", short:"H11", title:"Het lesontwerp",
goals:["Het model De Corte en de didactische cyclus combineren","Een samenhangend lesontwerp beoordelen","De belangrijkste ontwerpkeuzes onderbouwen"],
lesson:[
{title:"Alle puzzelstukjes samen",html:`
<p>In je lesontwerp combineer je het <b>model De Corte</b> (welke componenten?) met de <b>didactische cyclus</b> (welke stappen?).</p>
<div class="box key"><span class="t">Een checklist</span>
1. Wie zit er voor mij? (<b>beginsituatie</b>)<br>2. Wat kunnen ze op het einde? (<b>doel</b>, gelinkt aan het leerplan)<br>3. Welke <b>inhoud</b> is daarvoor nodig?<br>4. Wat doen leerlingen? (<b>werkvorm</b>)<br>5. Met wie? (<b>groepering</b>)<br>6. Waarmee? (<b>leermiddelen</b>)<br>7. Hoe zorg ik voor veiligheid en structuur? (<b>opvoedingsrelatie</b>)<br>8. Waaraan zie ik dat het lukt? (<b>evaluatie</b>)</div>
<p>Maak je ontwerp <b>flexibel</b>, zodat je het kunt aanpassen aan een andere beginsituatie. Daarna werk je het uit in het <b>lesvoorbereidingssjabloon</b>: geen ballast, maar houvast.</p>
<div class="box ex"><span class="t">Onderbouw je keuzes</span>Vraag bij elke keuze: <b>waarom doe ik dit zo?</b> Uit gewoonte kiezen mag soms. Sta wel stil bij de <b>twee of drie keuzes met de grootste gevolgen</b>, meestal <b>doel en evaluatie</b>. Zoek daarvoor een tweede bron. Doe dat <b>vóór</b> de les.</div>
<p>Zet onderaan je voorbereiding één zin: <b>Waaraan zal ik straks zien dat het gelukt is?</b></p>`,
check:{id:"d3h11-c1",type:"mc",q:"Je hebt weinig tijd om je lesontwerp na te kijken. Waar sta je het best bij stil?",opts:["Bij de timing en de lay-out van je werkbladen en presentatie","Bij je doel en je evaluatie","Bij alle keuzes even lang","Bij de leukste werkvorm"],a:1,why:["Nuttig, maar met minder gevolgen.","Die bepalen alle andere keuzes.","Een les waarin je over alles twijfelt, geef je nooit.","De werkvorm volgt uit het doel."],expl:"Kies de keuzes met de grootste gevolgen.",ref:"‘Onderbouwd?’ H11"}}
],
cards:[
{id:"d3h11-f1",f:"Wat voegen het <b>model De Corte</b> en de <b>didactische cyclus</b> elk toe aan je lesontwerp?",b:"De Corte: welke <b>componenten</b> je op elkaar afstemt. De cyclus: de <b>opbouw</b> van de les in stappen."},
{id:"d3h11-f2",f:"Welke twee keuzes onderbouw je zeker?",b:"Je <b>doel</b> en je <b>evaluatie</b>: ze bepalen alle andere."},
{id:"d3h11-f3",f:"Welke ene zin zet je onderaan je lesvoorbereiding?",b:"“Waaraan zal ik straks zien dat het gelukt is?”"}
],
questions:[
{id:"d3h11-q1",type:"classify",q:"Welke component van De Corte?",cats:["Leerinhouden","Werkvormen","Groeperingsvormen","Leermiddelen","Opvoedingsrelatie"],items:[["Vier begrippen: verdamping, condensatie, neerslag, infiltratie",0,"Wat er geleerd wordt."],["Think-Pair-Share",1,"De manier van werken."],["Heterogene viertallen",2,"Wie met wie."],["Een stappenplan met pictogrammen",3,"Hulpmiddel."],["Leerlingen bij naam begroeten",4,"Pedagogische band."]],expl:"Vijf componenten die je op elkaar afstemt.",ref:"§1.2 en §11.1"},
{id:"d3h11-q2",type:"mc",q:"Doel: “De leerlingen kunnen een klantgesprek voeren.” De les bestaat uit een tekst en een invultoets. Wat is het probleem?",opts:["De leerinhoud is te beperkt en de tekst zou langer moeten zijn","Doel, activiteit en evaluatie zijn niet op elkaar afgestemd","Klantgesprekken zijn te moeilijk","Een invultoets is altijd een slechte keuze"],a:1,why:["Meer lezen leert hen niet spreken.","Leerlingen oefenen en tonen het gesprek nergens.","Dat hangt af van de beginsituatie.","Bij een kennisdoel kan ze passen."],expl:"Een rollenspel met observatieformulier zou wel kloppen.",ref:"§10.1.1 en §11.1"},
{id:"d3h11-q3",type:"mc",q:"Wanneer controleer je je keuzes het best?",opts:["Een half uur voor de les, zodat je nog kunt bijstellen","Na de les, want dan pas weet je met zekerheid wat er misliep","Op het einde van het schooljaar","Alleen als een mentor erom vraagt"],a:0,why:["Dan kun je nog schrappen of aanpassen.","Dan kun je enkel nog vaststellen.","Te laat voor deze klas.","Het is een vaste gewoonte."],expl:"Achteraf reflecteren blijft zinvol, maar vooraf kun je nog iets veranderen.",ref:"‘Onderbouwd?’ H11"}
],
open:[
{id:"d3h11-o1",prompt:"Schets een kort lesontwerp voor één les in je vak. Benoem beginsituatie, doel, inhoud, werkvorm, groepering, leermiddel en evaluatie, en leg uit waarom ze bij elkaar passen.",model:"<b>Beginsituatie</b>: 4 Mode, 12 leerlingen, voorkennis over steken verschilt. <b>Doel</b>: de leerlingen kunnen een rits innaaien volgens het stappenplan. <b>Inhoud</b>: vier stappen, spelden, voetje kiezen. <b>Werkvorm</b>: demonstratie en begeleide inoefening. <b>Groepering</b>: duo’s met wisselende rollen. <b>Leermiddel</b>: stappenplan met foto’s. <b>Evaluatie</b>: observatie met checklist en exit ticket. Alles is <b>afgestemd</b> op de handeling: leerlingen oefenen precies wat ik daarna bekijk.",criteria:[
{t:"Beginsituatie",k:"beginsituatie|voorkennis|leerlingen zitten|klas van|niveau",tip:"Wie zit er voor je?"},
{t:"Observeerbaar doel",k:"doel|kunnen",tip:"Wat kunnen ze op het einde?"},
{t:"Inhoud",k:"inhoud|leerstof|begrip|stappen|onderdelen",tip:"Welke kennis of vaardigheden komen aan bod?"},
{t:"Werkvorm en groepering",k:"werkvorm|demonstr|oefen|gesprek|rollenspel|think|jigsaw && duo|groep|individueel|klassikaal",tip:"Wat doen leerlingen, en met wie?"},
{t:"Leermiddel",k:"leermiddel|stappenplan|werkblad|video|materiaal|fiche|kaart|wisbord|model",tip:"Waarmee werken ze?"},
{t:"Evaluatie",k:"evalua|exit|observ|toets|checklist|rubric",tip:"Waaraan zie je dat het gelukt is?"},
{t:"Uitleg over de samenhang",k:"afgestemd|afstem|past bij|omdat|zodat|daarom|samenhang|precies wat",tip:"Waarom horen deze keuzes bij elkaar?"}],ref:"H11"}
],
cases:[]
});
