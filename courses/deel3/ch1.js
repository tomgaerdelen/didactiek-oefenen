COURSES.deel3.chapters.push({
n:1, icon:"⚙️", short:"H1", title:"De krachtige leeromgeving en het model De Corte",
goals:["De componenten van het model van De Corte benoemen","Uitleggen hoe de componenten samenhangen","De link leggen met de didactische cyclus"],
lesson:[
{title:"Het model van De Corte",html:`
<p>Een <b>krachtige leeromgeving</b> betrekt leerlingen <b>actief</b> en ondersteunt hen bij <b>diepgaande</b> kennis en vaardigheden. Ze ontstaat wanneer <b>alle componenten op elkaar afgestemd</b> zijn.</p>
<div class="flow"><div><b>Referentiekader</b>mens- en maatschappijbeeld</div><div class="ar">→</div><div><b>Beginsituatie + doelen</b>beïnvloeden elkaar</div><div class="ar">→</div><div><b>Krachtige leeromgeving</b>vijf componenten</div><div class="ar">→</div><div><b>Evaluatie</b>koppelt terug naar het begin ↺</div></div>
<div class="box key"><span class="t">In het hart: vijf componenten</span>leerinhouden · didactische werkvormen · groeperingsvormen · leermiddelen · opvoedingsrelatie</div>
<ul><li><b>Referentiekader</b> (mens- en maatschappijbeeld): de bril waarmee je kijkt. Het beïnvloedt hoe je de beginsituatie inschat en welke doelen je kiest.</li>
<li><b>Beginsituatie en doelen</b> beïnvloeden elkaar en sturen samen de leeromgeving.</li>
<li><b>Formatief handelen</b> loopt als een ring rond het geheel.</li>
<li><b>Evaluatie</b> (formatief en summatief) koppelt terug naar doelen én beginsituatie.</li></ul>
<div class="box key"><span class="t">Link met de didactische cyclus</span>De cyclus toont de <b>opbouw in stappen</b>; het model toont de <b>componenten</b> waarover je bij elke stap keuzes maakt.</div>`,
check:{id:"d3h1-c1",type:"multi",q:"Welke componenten staan in het <b>hart</b> van het model (de krachtige leeromgeving)?",opts:["Leerinhouden","Referentiekader","Didactische werkvormen","Leermiddelen","Doelstellingen","Opvoedingsrelatie","Groeperingsvormen"],a:[0,2,3,5,6],why:["Ja.","Staat vooraan: het kleurt alles wat volgt.","Ja.","Ja.","Staat ervoor en stuurt het hart.","Ja.","Ja."],expl:"Vijf in het hart; referentiekader, beginsituatie en doelen gaan eraan vooraf; evaluatie koppelt terug.",ref:"§1.2"}}
],
cards:[
{id:"d3h1-f1",f:"Wat is een <b>krachtige leeromgeving</b>?",b:"Een setting die leerlingen <b>actief betrekt</b> en ondersteunt bij <b>diepgaande</b> kennis en vaardigheden; alle onderdelen zijn op elkaar afgestemd."},
{id:"d3h1-f2",f:"De vijf componenten in het hart van het model van <b>De Corte</b>?",b:"Leerinhouden, didactische werkvormen, groeperingsvormen, leermiddelen, opvoedingsrelatie"},
{id:"d3h1-f3",f:"Wat gaat in het model vooraf aan de leeromgeving, en wat volgt erop?",b:"Vooraf: <b>referentiekader</b>, <b>beginsituatie</b> en <b>doelstellingen</b>. Erop volgt: <b>evaluatie</b> (formatief en summatief), die terugkoppelt."}
],
questions:[
{id:"d3h1-q1",type:"order",q:"Volg de pijlen in het model van De Corte.",items:["Referentiekader: mens- en maatschappijbeeld","Beginsituatie en doelstellingen","Krachtige leeromgeving met vijf componenten","Formatieve en summatieve evaluatie","Terugkoppeling naar beginsituatie en doelen"],expl:"Het model is een doorlopende cyclus.",ref:"§1.2"},
TF("d3h1-q2","In het model van De Corte is evaluatie het eindpunt van het lesgeven.",false,"Evaluatie koppelt terug naar de beginsituatie en de doelen. Het model is een doorlopende cyclus.","§1.2"),
{id:"d3h1-q3",type:"mc",q:"Een leraar verandert van groepswerk naar duowerk en merkt dat zijn materiaal niet meer klopt. Welk kenmerk van het model toont dit?",opts:["Alle componenten zijn onderling verbonden","Groeperingsvormen zijn het belangrijkst","Leermiddelen kies je best pas als de rest vastligt","Elke component staat op zichzelf"],a:0,why:["Verander je er één, dan bekijk je de andere opnieuw.","Er is geen rangorde.","Er is geen vaste volgorde in het hart.","Net niet."],expl:"Afstemming tussen de componenten maakt de leeromgeving krachtig.",ref:"§1.2"}
],
open:[
{id:"d3h1-o1",prompt:"Leg het model van De Corte uit: welke componenten zijn er en hoe hangen ze samen?",model:"Het model vertrekt van het <b>referentiekader</b> van leraar en maatschappij. Dat kleurt hoe je de <b>beginsituatie</b> inschat en welke <b>doelen</b> je stelt. Die twee sturen de <b>krachtige leeromgeving</b>, met vijf componenten: <b>leerinhouden, werkvormen, groeperingsvormen, leermiddelen en opvoedingsrelatie</b>. De <b>evaluatie</b> koppelt terug naar doelen en beginsituatie. Alle onderdelen zijn verbonden: het is een <b>doorlopende cyclus</b>.",criteria:[
{t:"Referentiekader als vertrekpunt",k:"referentiekader|mensbeeld|maatschappijbeeld",tip:"Door welke bril kijkt de leraar?"},
{t:"Beginsituatie en doelen",k:"beginsituatie && doel",tip:"Welke twee elementen sturen je leeromgeving?"},
{t:"Minstens drie van de vijf componenten in het hart",k:"leerinhoud|inhoud|leerstof && werkvorm|leeractiviteit && groep|leermiddel|materiaal|opvoeding|relatie",tip:"Inhouden, werkvormen, groepering, middelen, opvoedingsrelatie."},
{t:"Evaluatie die terugkoppelt",k:"evalua",tip:"Wat gebeurt er na de leeromgeving?"},
{t:"Samenhang / cyclus",k:"cyclus|cyclisch|samenhang|verbonden|afgestemd|afstem|beinvloed|terugkoppel",tip:"Hoe staan de onderdelen tegenover elkaar?"}],ref:"§1.2"}
],
cases:[]
});
