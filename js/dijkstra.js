(function(g){
 function dijkstra(graph,src,dst){
   if(!graph.byId[src]||!graph.byId[dst])throw new Error('Simpul tidak dikenal.');
   const d=Object.fromEntries(graph.ids.map(id=>[id,Infinity])), prev=Object.fromEntries(graph.ids.map(id=>[id,null])), visited=new Set(), trace=[];
   d[src]=0;
   const snap=(active,relaxations,phase)=>trace.push({iteration:trace.length,active,dist:{...d},prev:{...prev},visited:[...visited],relaxations,phase});
   snap(null,[],'Inisialisasi');
   while(visited.size<graph.ids.length){
     let u=null,min=Infinity;
     for(const v of graph.ids)if(!visited.has(v)&&d[v]<min){u=v;min=d[v];}
     if(!u){snap(null,[],'Tidak ada simpul terjangkau lagi');break;}
     visited.add(u);
     const rx=[];
     if(u===dst){snap(u,rx,'Tujuan ditetapkan');break;}
     for(const a of graph.adj[u]){
       const old=d[a.to],candidate=d[u]+a.weight,updated=!visited.has(a.to)&&candidate<old-Graph.EPS;
       if(updated){d[a.to]=candidate;prev[a.to]=u;}
       rx.push({from:u,to:a.to,weight:a.weight,base:d[u],old,candidate,updated,visited:visited.has(a.to),after:d[a.to]});
     }
     snap(u,rx,'Relaksasi tetangga');
   }
   let path=[];
   if(Number.isFinite(d[dst])){let v=dst;while(v!==null){path.unshift(v);if(v===src)break;v=prev[v];}if(path[0]!==src)path=[];}
   return {src,dst,dist:d[dst],path,trace,prev,visited:[...visited],reachable:!!path.length};
 }
 g.dijkstra=dijkstra;
})(globalThis);
