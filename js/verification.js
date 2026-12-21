(function(g){
 function bellmanFord(graph,src){
   const d=Object.fromEntries(graph.ids.map(id=>[id,Infinity]));d[src]=0;
   for(let i=1;i<graph.ids.length;i++){let change=false;for(const a of graph.arcs){if(d[a.from]+a.weight<d[a.to]-Graph.EPS){d[a.to]=d[a.from]+a.weight;change=true;}}if(!change)break;}
   return d;
 }
 // Enumerasi independen, dengan antrean lintasan, bukan rekursi DFS.
 function enumerate(graph,src,dst){
   const queue=[[src]],found=[];for(let i=0;i<queue.length;i++){
     const p=queue[i],last=p.at(-1);if(last===dst){found.push({path:p,weight:Graph.pathWeight(graph,p)});continue;}
     for(const a of graph.arcs)if(a.from===last&&!p.includes(a.to))queue.push([...p,a.to]);
   }return found;
 }
 function verify(graph){
   const result=[],add=(name,ok,detail)=>result.push({name,status:ok?'LULUS':'GAGAL',detail});
   add('Jumlah simpul',graph.nodes.length===14&&new Set(graph.ids).size===14,graph.nodes.length+' simpul unik');
   add('Jumlah sisi fisik',graph.edges.length===17&&graph.arcs.length===22,graph.edges.length+' sisi fisik; '+graph.arcs.length+' busur terarah');
   add('Bobot nonnegatif',graph.edges.every(e=>Number.isFinite(e.weight)&&e.weight>=0),'Seluruh bobot diperiksa.');
   add('Sisi menghubungkan simpul valid',graph.edges.every(e=>graph.byId[e.from]&&graph.byId[e.to]),graph.edges.length+' sisi diperiksa.');
   const expected={V1:'V2,V3',V2:'V1,V7',V3:'V4,V6',V4:'V3,V5',V5:'V10',V6:'V10',V7:'V8',V8:'V7,V9',V9:'V13',V10:'V11,V12',V11:'V10,V12',V12:'V13,V14',V13:'V14',V14:'V13'};
   add('Adjacency list sesuai slide 6',graph.ids.every(id=>graph.adj[id].map(a=>a.to).sort().join(',')===expected[id].split(',').sort().join(',')),'Bandingkan semua tetangga dengan PDF.');
   let pairs=0,reachable=0,dir=true,weight=true,bfOK=true,relax=true,recon=true,dfsOK=true,enumCount=0;const failures=[];
   for(const src of graph.ids){
     const bf=bellmanFord(graph,src);
     for(const dst of graph.ids){pairs++;const sh=dijkstra(graph,src,dst),lo=longestPath(graph,src,dst),all=enumerate(graph,src,dst);enumCount+=all.length;
       if(sh.reachable)reachable++;
       const valid=p=>p.length===0||p.every((v,i)=>!i||graph.adj[p[i-1]].some(a=>a.to===v));
       for(const route of [sh,lo]){
         dir&&=valid(route.path);weight&&=Graph.same(Graph.pathWeight(graph,route.path),route.dist);
         recon&&=route.reachable===(route.path.length>0)&&(!route.reachable||(route.path[0]===src&&route.path.at(-1)===dst&&new Set(route.path).size===route.path.length));
       }
       let prevStep=sh.trace[0];for(const step of sh.trace.slice(1)){
         const possible=graph.ids.filter(v=>!prevStep.visited.includes(v)).map(v=>prevStep.dist[v]);
         if(step.active)relax&&=Graph.same(prevStep.dist[step.active],Math.min(...possible));
         const expectedDist={...prevStep.dist},expectedPrev={...prevStep.prev};
         for(const x of step.relaxations){const should=!x.visited&&x.candidate<x.old-Graph.EPS;relax&&=Graph.same(x.candidate,x.base+x.weight)&&should===x.updated&&Graph.same(x.after,should?x.candidate:x.old);if(should){expectedDist[x.to]=x.candidate;expectedPrev[x.to]=x.from;}}
         relax&&=graph.ids.every(v=>Graph.same(expectedDist[v],step.dist[v])&&expectedPrev[v]===step.prev[v]);prevStep=step;
       }
       const max=all.length?Math.max(...all.map(p=>p.weight)):Infinity;
       if(!Graph.same(sh.dist,bf[dst])){bfOK=false;failures.push(src+' → '+dst+' Dijkstra/Bellman-Ford');}
       if(!Graph.same(lo.dist,max)||lo.count!==all.length){dfsOK=false;failures.push(src+' → '+dst+' DFS/enumerasi');}
     }
   }
   add('Arah jalan dipatuhi',dir,pairs+' pasangan × dua algoritma.');
   add('Total jarak = penjumlahan bobot',weight,'Setiap hasil dijumlahkan kembali dari lintasan.');
   add('Dijkstra vs Bellman-Ford',bfOK,bfOK?pairs+' pasangan identik.':failures.join('; '));
   add('Relaksasi dan pilihan simpul minimum',relax,'Semua snapshot diperiksa terhadap kandidat dan jarak sebelumnya.');
   add('Rekonstruksi lintasan',recon,'Awal, akhir, keterjangkauan, dan keunikan simpul.');
   add('DFS vs enumerasi jalur sederhana',dfsOK,enumCount+' jalur sederhana dibandingkan; jumlah dan maksimum dicek.');
   add('Semua pasangan asal–tujuan',pairs===196,pairs+' pasangan; '+reachable+' terjangkau, '+(pairs-reachable)+' tidak terjangkau (termasuk 14 pasangan identik).');
   const ref=['V1','V3','V6','V10','V12'],refWeight=Graph.pathWeight(graph,ref),actual=dijkstra(graph,'V1','V12');
   return {result,pairs,reachable,refWeight,actual,refMatches:Graph.same(refWeight,3.2)&&actual.path.join()===ref.join(),ref};
 }
 Object.assign(g,{Verification:{verify,bellmanFord,enumerate}});
})(globalThis);
