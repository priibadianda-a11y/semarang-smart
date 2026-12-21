(function(g){
 function longestPath(graph,src,dst){
   if(!graph.byId[src]||!graph.byId[dst])throw new Error('Simpul tidak dikenal.');
   let best=-Infinity,path=[],count=0,explored=0;const visited=new Set([src]),trail=[src];
   function dfs(u,total){
     explored++;
     if(u===dst){count++;if(total>best+Graph.EPS){best=total;path=trail.slice();}return;}
     for(const e of graph.adj[u])if(!visited.has(e.to)){
       visited.add(e.to);trail.push(e.to);dfs(e.to,total+e.weight);trail.pop();visited.delete(e.to);
     }
   }
   dfs(src,0);return {src,dst,dist:count?best:Infinity,path,reachable:!!count,count,explored};
 }
 g.longestPath=longestPath;
})(globalThis);
