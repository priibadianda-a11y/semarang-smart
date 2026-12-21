(function(g){
 'use strict';
 const EPS=1e-9;
 function buildGraph(nodes,edges){
   const ids=nodes.map(n=>n.id), byId=Object.fromEntries(nodes.map(n=>[n.id,n])), adj=Object.fromEntries(ids.map(id=>[id,[]])), arcs=[];
   for(const e of edges){
     const add=(from,to)=>{const a={from,to,weight:e.weight,id:e.id,bidirectional:e.bidirectional};arcs.push(a);if(adj[from])adj[from].push(a);};
     add(e.from,e.to);if(e.bidirectional)add(e.to,e.from);
   }
   return {nodes,edges,ids,byId,adj,arcs};
 }
 function pathWeight(graph,path){if(!path.length)return Infinity;let sum=0;for(let i=1;i<path.length;i++){let a=graph.adj[path[i-1]]?.find(e=>e.to===path[i]);if(!a)return Infinity;sum+=a.weight;}return sum;}
 function edgeInPath(e,path){return path.some((p,i)=>i>0&&((e.from===path[i-1]&&e.to===p)||(e.bidirectional&&e.to===path[i-1]&&e.from===p)));}
 const same=(a,b)=>a===b||Math.abs(a-b)<EPS;
 const km=n=>Number.isFinite(n)?n.toLocaleString('id-ID',{minimumFractionDigits:1,maximumFractionDigits:2})+' km':'—';
 const time=n=>!Number.isFinite(n)?'—':n===0?'0 menit':Math.floor(n*2)+'–'+Math.ceil(n*3)+' menit';
 Object.assign(g,{Graph:{buildGraph,pathWeight,edgeInPath,same,km,time,EPS}});
})(globalThis);
