window.COURSE_LIST=[
 {id:'deel1',icon:'🧠',title:'Deel 1 – Bewust leren',sub:'Inzichten voor elke leraar: geheugen, voorkennis, motivatie, leerstrategieën, omgaan met verschillen',ready:true},
 {id:'deel2',icon:'📐',title:'Deel 2',sub:'Komt later',ready:false},
 {id:'deel3',icon:'🧭',title:'Deel 3',sub:'Komt later',ready:false}
];
window.COURSES={deel1:{id:'deel1',ready:true,title:'Deel 1 – Bewust leren',sub:'Inzichten voor elke leraar',chapters:[]}};
// Helpers voor het schrijven van vragen
window.TF=(id,q,val,expl,ref)=>({id,type:'mc',q:'Juist of fout? <i>'+q+'</i>',opts:['Juist','Fout'],a:val?0:1,expl,ref});
