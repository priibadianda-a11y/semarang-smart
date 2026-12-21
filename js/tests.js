(function(g){
 function runTests(graph){
   const tests=[],add=(name,fn)=>{try{const detail=fn();tests.push({name,status:detail===false?'GAGAL':'LULUS',detail:detail===false?'Asersi salah.':String(detail||'Asersi terpenuhi.')});}catch(e){tests.push({name,status:'GAGAL',detail:e.message});}};
   const sh=dijkstra(graph,'V1','V12'),lo=longestPath(graph,'V1','V12');
   add('Contoh V1 → V12: Dijkstra',()=>Graph.same(sh.dist,3.2)&&sh.path.join(',')==='V1,V3,V4,V5,V10,V12'?'3,2 km melalui V4–V5':false);
   add('Contoh V1 → V12: DFS',()=>Graph.same(lo.dist,3.6)&&lo.path.join(',')==='V1,V3,V6,V10,V11,V12'?'3,6 km; lintasan sederhana':false);
   add('Rute referensi PDF tidak dipaksakan',()=>Graph.same(Graph.pathWeight(graph,['V1','V3','V6','V10','V12']),3.3)?'Lintasan referensi menjadi 3,3 km menurut diagram.':false);
   add('Simpul asal = tujuan',()=>dijkstra(graph,'V7','V7').dist===0&&longestPath(graph,'V7','V7').path.length===1?'Jarak 0, satu simpul, nol sisi':false);
   add('Tujuan tidak terjangkau',()=>!dijkstra(graph,'V14','V1').reachable&&!longestPath(graph,'V14','V1').reachable?'V14 → V1 tidak terjangkau':false);
   add('Sisi dua arah',()=>Graph.same(Graph.pathWeight(graph,['V2','V1']),1)?'V2 → V1 sah.':false);
   add('Sisi satu arah',()=>Graph.pathWeight(graph,['V3','V1'])===Infinity?'V3 → V1 langsung tidak sah.':false);
   add('Simpul tidak valid',()=>{try{dijkstra(graph,'V0','V12');return false;}catch{return 'Input tidak valid ditolak.';}});
   add('Verifikasi menyeluruh',()=>{const v=Verification.verify(graph);return v.result.every(r=>r.status==='LULUS')?v.pairs+' pasangan lulus pemeriksaan.':false;});
   return tests;
 }
 g.runTests=runTests;
})(globalThis);
