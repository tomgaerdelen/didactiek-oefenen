window.COURSE_LIST=[
 {id:'deel1',icon:'🧠',title:'Deel 1 – Bewust leren',sub:'Geheugen, voorkennis, motivatie, leerstrategieën, omgaan met verschillen',ready:true},
 {id:'deel2',icon:'📐',title:'Deel 2 – Sterk lesgeven',sub:'Lesdoelen, formatief handelen, evalueren, de didactische cyclus',ready:true},
 {id:'deel3',icon:'🧭',title:'Deel 3 – Doordacht ontwerpen',sub:'Model De Corte: van beginsituatie tot evaluatie en lesontwerp',ready:true},
 {id:'mix',icon:'🔀',title:'Alles door elkaar',sub:'Gemengde oefeningen, cases, open vragen en examensimulatie over de drie delen',ready:true}
];
window.COURSES={
 deel1:{id:'deel1',title:'Deel 1 – Bewust leren',sub:'Inzichten voor elke leraar',chapters:[]},
 deel2:{id:'deel2',title:'Deel 2 – Sterk lesgeven',sub:'Van doel naar impact',chapters:[]},
 deel3:{id:'deel3',title:'Deel 3 – Doordacht ontwerpen',sub:'De blauwdruk van je les',chapters:[]},
 // Virtuele cursus: eigen hoofdstukken in courses/mix/ + alle hoofdstukken van de delen in 'parts'
 mix:{id:'mix',title:'Alles door elkaar',sub:'Deel 1, 2 en 3 samen',chapters:[],parts:['deel1','deel2','deel3']}
};
// Helpers voor het schrijven van vragen
window.TF=(id,q,val,expl,ref)=>({id,type:'mc',q:'Juist of fout? <i>'+q+'</i>',opts:['Juist','Fout'],a:val?0:1,expl,ref});
