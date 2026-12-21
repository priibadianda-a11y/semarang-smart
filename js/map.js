(function(g){
 let map=null,graph=null,markers={},lines=null,initialized=false,options={},tileFailed=false;
 const el=id=>document.getElementById(id);
 const loc=n=>Number.isFinite(n.lat)&&Number.isFinite(n.lng);
 function markerIcon(n,state={}){
   let cls=state.dst===n.id?'dest':state.short?.path.includes(n.id)&&state.long?.path.includes(n.id)?'both':state.short?.path.includes(n.id)?'short':state.long?.path.includes(n.id)?'long':'';
   return L.divIcon({className:'ssr-marker-icon',html:'<span class="map-marker '+cls+'">'+n.id+'</span>',iconSize:[35,35],iconAnchor:[17,17],popupAnchor:[0,-17]});
 }
 function init(gph,opts){
   graph=gph;options=opts;
   if(initialized){setTimeout(()=>map?.invalidateSize(),50);return;}
   if(typeof L==='undefined'){el('leafletMap').innerHTML='<p class="notice">Leaflet tidak tersedia. Buka graf skematis atau Google Maps.</p>';return;}
   initialized=true;
   const known=graph.nodes.filter(loc);
   map=L.map('leafletMap',{scrollWheelZoom:true,zoomControl:true,attributionControl:true});
   if(known.length)map.setView([known[0].lat,known[0].lng],14);else map.setView([0,0],2);
   const tile=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'});
   tile.on('tileerror',()=>{tileFailed=true;el('mapNotice').innerHTML='<strong>Peta dasar belum termuat.</strong> Marker dan garis skema tetap berfungsi; periksa koneksi internet untuk ubin OpenStreetMap.';});
   tile.on('tileload',()=>{if(!tileFailed)el('mapNotice').textContent='Peta dasar: OpenStreetMap. Garis skematis hanya ditampilkan untuk sisi yang kedua koordinatnya tersedia; bukan jalur jalan aktual.';});
   tile.addTo(map);lines=L.layerGroup().addTo(map);refreshMarkers();fit();
   setTimeout(()=>map.invalidateSize(),100);
 }
 function refreshMarkers(){
   if(!map)return;
   for(const m of Object.values(markers))m.remove();markers={};
   for(const n of graph.nodes.filter(loc)){
     const m=L.marker([n.lat,n.lng],{icon:markerIcon(n,options.state?.()),title:n.id+' '+n.name,keyboard:true,alt:n.name}).addTo(map);
     m.bindPopup(()=>options.popup(n),{maxWidth:305,minWidth:225});m.on('popupopen',e=>options.onPopup?.(n,e));markers[n.id]=m;
   }
   el('mapCoverage').textContent=Object.keys(markers).length+' dari '+graph.nodes.length+' simpul memiliki koordinat.';
   update(options.state?.()||{});
 }
 function fit(){
   if(!map)return;const pts=graph.nodes.filter(loc).map(n=>[n.lat,n.lng]);if(pts.length)map.fitBounds(pts,{padding:[35,35],maxZoom:16});
 }
 function update(state){
   if(!map||!lines)return;
   lines.clearLayers();Object.entries(markers).forEach(([id,m])=>m.setIcon(markerIcon(graph.byId[id],state)));
   for(const e of graph.edges){
     const a=graph.byId[e.from],b=graph.byId[e.to];if(!loc(a)||!loc(b))continue;
     L.polyline([[a.lat,a.lng],[b.lat,b.lng]],{color:'#5e7897',weight:2,opacity:.5,dashArray:'5 7'}).bindTooltip(e.from+(e.bidirectional?' ↔ ':' → ')+e.to+' · '+Graph.km(e.weight)).addTo(lines);
   }
   for(const [route,color] of [[state.long,'#f59b43'],[state.short,'#23bf8a']])if(route?.reachable){
     for(let i=1;i<route.path.length;i++){const a=graph.byId[route.path[i-1]],b=graph.byId[route.path[i]];
       if(loc(a)&&loc(b))L.polyline([[a.lat,a.lng],[b.lat,b.lng]],{color,weight:route===state.short?5:9,opacity:.88,dashArray:route===state.short?undefined:'9 7'}).bindTooltip(a.id+' → '+b.id+' (skematis)').addTo(lines);
     }
   }
 }
 function focus(id){if(!map||!markers[id])return false;const m=markers[id];map.setView(m.getLatLng(),16);m.openPopup();return true;}
 function hasMarker(id){return !!markers[id];}
 function getMarkerCount(){return Object.keys(markers).length;}
 g.RouteMap={init,refreshMarkers,fit,update,focus,hasMarker,getMarkerCount,ready:()=>!!map};
})(globalThis);
