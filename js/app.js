(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={
home:'<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/>',
route:'<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6h7a4 4 0 0 1 0 8h-7a2 2 0 0 0 0 4h7"/>',
network:'<circle cx="5" cy="6" r="3"/><circle cx="19" cy="5" r="3"/><circle cx="12" cy="18" r="3"/><path d="m8 6 8-1M6 9l4 6m8-7-4 7"/>',
layers:'<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
chart:'<path d="M3 3v18h18M7 17v-5m5 5V7m5 10V3"/>',
shield:'<path d="m12 3 8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6z"/><path d="m8 12 3 3 5-6"/>',
check:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m7 12 3 3 7-7"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
moon:'<path d="M20.8 14.5A9 9 0 0 1 9.5 3.2 9 9 0 1 0 20.8 14.5Z"/>',
menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
swap:'<path d="M8 4v16m-4-4 4 4 4-4m4 4V4m-4 4 4-4 4 4"/>',
reset:'<path d="M4 7v5h5M4 12a8 8 0 1 1 2 5"/>',
download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
focus:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><circle cx="12" cy="12" r="3"/>',
pin:'<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
arrow:'<path d="M3 12h18m-6-6 6 6-6 6"/>'
};
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||icons.info)+'</svg>'}
function fillIcons(root=document){root.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon);});}
function toast(s){let t=$('toast');t.textContent=s;t.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.hidden=true,3200);}
function badge(s){return '<span class="badge '+(s==='LULUS'?'pass':s==='GAGAL'?'fail':'warn')+'">'+esc(s)+'</span>';}
const titles={home:'Dashboard navigasi',map:'Peta Kota Semarang',routes:'Cari rute',graph:'Graf berbobot',process:'Proses Dijkstra',compare:'Perbandingan rute',verification:'Verifikasi dan validasi',tests:'Pengujian sistem',about:'Tentang proyek'};
const crumbs={home:'Beranda',map:'Peta',routes:'Cari Rute',graph:'Graf Berbobot',process:'Proses Dijkstra',compare:'Perbandingan',verification:'Verifikasi & Validasi',tests:'Pengujian',about:'Tentang'};
let graph, state={src:'V1',dst:'V12',short:null,long:null,history:[],page:'home'}, stepFlow=null,step=-1,timer=null,manualMap=null,ready=false;
const views={};
const coordinateOk=n=>Number.isFinite(n.lat)&&Number.isFinite(n.lng);
function googlePlace(n){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(n.id==='V1'?n.address:n.name+', '+n.address);}
function labelNode(id){return graph.byId[id]?.name||id;}
function selectNode(id,kind,go=true){if(!graph.byId[id])return;$(kind==='src'?'origin':'destination').value=id;pairChanged();if($('locationDialog').open)$('locationDialog').close();if(go){navigate('routes');toast(id+' dijadikan titik '+(kind==='src'?'asal':'tujuan')+'.');}}
function locationHTML(n,mini=false){
 const adj=graph.adj[n.id].map(e=>'<li><b>'+e.to+'</b> '+esc(labelNode(e.to))+' — '+Graph.km(e.weight)+' · '+(e.bidirectional?'dua arah':'satu arah keluar')+'</li>').join('');
 return '<div class="popup-content"><div class="location-img"><img src="'+esc(n.image)+'" alt="'+esc(n.imageType)+'"></div><h3>'+n.id+' · '+esc(n.name)+'</h3><p><b>Alamat (PDF):</b> '+esc(n.address)+'</p><p><b>Kecamatan:</b> '+esc(n.district)+'</p><p><b>Koordinat:</b> '+(coordinateOk(n)?n.lat.toFixed(6)+', '+n.lng.toFixed(6):'Belum diverifikasi')+'</p><p>'+esc(n.coordinateNote)+'</p>'+(n.coordinateSource?'<p><a class="text-link" href="'+esc(n.coordinateSource)+'" target="_blank" rel="noopener noreferrer">Sumber koordinat ↗</a></p>':'')+'<p><b>Tetangga keluar (sesuai graf):</b></p><ul class="neighbor-list">'+(adj||'<li>Tidak ada</li>')+'</ul><p><small>'+esc(n.imageType)+'</small></p><div class="popup-actions"><button class="btn secondary small" data-select-src="'+n.id+'">Jadikan titik asal</button><button class="btn primary small" data-select-dst="'+n.id+'">Jadikan titik tujuan</button><a class="btn secondary small" href="'+esc(googlePlace(n))+'" target="_blank" rel="noopener noreferrer">Google Maps ↗</a>'+(mini?'<button class="btn secondary small" data-detail="'+n.id+'">Detail</button>':'<button class="btn secondary small" data-map-node="'+n.id+'">Lihat peta</button>')+'</div></div>';
}
function openDetails(id){
 const n=graph.byId[id];if(!n)return;$('dialogTitle').textContent='Detail '+id;
 $('dialogBody').innerHTML=locationHTML(n)+(!coordinateOk(n)?'<form class="coord-form" data-coord="'+n.id+'"><h3>Tambahkan koordinat terkonfirmasi</h3><p>Opsional, hanya untuk sesi ini. Gunakan angka dari sumber lokasi yang Anda periksa; tidak mengubah data PDF.</p><label>Lintang<input name="lat" type="number" step="any" min="-90" max="90" required placeholder="-6.…"></label><label>Bujur<input name="lng" type="number" step="any" min="-180" max="180" required placeholder="110.…"></label><label>Sumber / catatan<input name="source" required placeholder="Contoh: URL titik Maps"></label><button class="btn primary" type="submit">Simpan koordinat sesi</button></form>':'');
 if(!$('locationDialog').open)$('locationDialog').showModal();
}
function focusLocation(id){navigate('map');if($('locationDialog').open)$('locationDialog').close();setTimeout(()=>{if(!RouteMap.focus(id))openDetails(id);},100);}
function stats(){
 const data=[['pin',graph.nodes.length,'Simpul lokasi'],['network',graph.edges.length,'Sisi fisik'],['arrow',graph.arcs.length,'Busur terarah'],['map',graph.nodes.filter(coordinateOk).length+'/14','Koordinat tersedia']];
 $('stats').innerHTML=data.map(([i,v,l])=>'<div class="stat"><div class="stat-icon">'+icon(i)+'</div><div><strong>'+v+'</strong><span class="label">'+l+'</span></div></div>').join('');
}
function renderLocations(){
 const q=$('locationSearch').value.trim().toLowerCase();
 const ns=graph.nodes.filter(n=>(n.id+' '+n.name+' '+n.address).toLowerCase().includes(q));
 $('locationCards').innerHTML=ns.map(n=>'<article class="location-card"><div class="location-img"><img loading="lazy" src="'+esc(n.image)+'" alt="'+esc(n.imageType)+'"><span class="code">'+n.id+'</span></div><div class="location-card-content"><h3>'+esc(n.name)+'</h3><p>'+esc(n.address)+'</p><p>'+esc(n.description)+'</p><span class="badge '+(coordinateOk(n)?'':'warn')+'">'+(coordinateOk(n)?'Koordinat bersumber':'Koordinat belum diverifikasi')+'</span><div class="location-actions"><button class="btn secondary small" data-map-node="'+n.id+'">Lihat di peta</button><button class="btn primary small" data-select-dst="'+n.id+'">Cari rute ke sini</button></div></div></article>').join('')||'<p>Tidak ada lokasi yang cocok.</p>';
 $('mapNodes').innerHTML=graph.nodes.map(n=>'<button class="map-node" data-map-node="'+n.id+'"><span class="node-code '+(!coordinateOk(n)?'missing':'')+'">'+n.id+'</span><span><b>'+esc(n.name)+'</b><small>'+esc(n.district)+(coordinateOk(n)?'':' · GPS belum ada')+'</small></span></button>').join('');
}
function renderGraphTables(){
 $('edgeRows').innerHTML=graph.edges.map(e=>'<tr><td>'+e.id+'</td><td><b>'+e.from+'</b> '+esc(graph.byId[e.from].short)+'</td><td>'+ (e.bidirectional?'↔ Dua arah':'→ Satu arah')+'</td><td><b>'+e.to+'</b> '+esc(graph.byId[e.to].short)+'</td><td>'+Graph.km(e.weight)+'</td><td>Slide 3</td></tr>').join('');
 $('adjRows').innerHTML=graph.nodes.map(n=>'<tr><td><b>'+n.id+'</b> '+esc(n.short)+'</td><td>'+graph.adj[n.id].map(a=>a.to+' ('+Graph.km(a.weight)+')').join(' · ')+'</td></tr>').join('');
 $('sourceRows').innerHTML=graph.nodes.map(n=>'<div class="source-row"><div><b>'+n.id+' · '+esc(n.name)+'</b><p>'+esc(n.coordinateNote)+'</p></div>'+(n.coordinateSource?'<a href="'+esc(n.coordinateSource)+'" target="_blank" rel="noopener noreferrer">Buka sumber ↗</a>':'<span class="badge warn">Belum diverifikasi</span>')+'</div>').join('');
}
// Layout skematis, sengaja tidak memakai koordinat geografis.
const pos={V1:[70,235],V2:[215,82],V3:[215,285],V4:[360,215],V5:[500,215],V6:[360,370],V7:[360,82],V8:[500,82],V9:[650,82],V10:[630,305],V11:[765,230],V12:[805,365],V13:[805,82],V14:[965,220]};
function renderGraph(id,activeStep=null){
 const container=$(id);if(!container)return;const view=views[id]||{x:0,y:0,s:1};views[id]=view;const sh=activeStep?null:state.short,lo=activeStep?null:state.long;
 const sx=1040,sy=445;let defs='<defs><pattern id="grid-'+id+'" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="var(--grid)" opacity=".48" stroke-width="1"/></pattern>';
 for(const [k,c] of Object.entries({base:'var(--edge)',short:'var(--green)',long:'var(--orange)',visit:'var(--cyan)'}))defs+='<marker id="'+id+'-'+k+'" viewBox="0 0 10 10" refX="8.8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="'+c+'"/></marker>';
 defs+='</defs>';
 let lines='', labels='',nodes='';
 for(const e of graph.edges){
   const [ax,ay]=pos[e.from],[bx,by]=pos[e.to],dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
   const x1=ax+ux*25,y1=ay+uy*25,x2=bx-ux*25,y2=by-uy*25;
   const hasSh=sh?.reachable&&Graph.edgeInPath(e,sh.path), hasLo=lo?.reachable&&Graph.edgeInPath(e,lo.path);
   const activated=activeStep?.relaxations.some(r=>r.from===e.from&&r.to===e.to||e.bidirectional&&r.from===e.to&&r.to===e.from);
   const kind=activated?'visit':hasSh?'short':hasLo?'long':'base';
   const color={short:'var(--green)',long:'var(--orange)',visit:'var(--cyan)',base:'var(--edge)'}[kind];
   const line=(c,w,k,off=0,extra='')=>'<line x1="'+(x1-uy*off)+'" y1="'+(y1+ux*off)+'" x2="'+(x2-uy*off)+'" y2="'+(y2+ux*off)+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" marker-end="url(#'+id+'-'+k+')" '+(e.bidirectional?'marker-start="url(#'+id+'-'+k+')"':'')+' '+extra+'/>';
   if(hasSh&&hasLo)lines+=line('var(--orange)',4,'long',4,'class="path-line"');
   lines+=line(color,kind==='base'?2:3.5,kind,hasSh&&hasLo?-3:0,kind==='base'?'opacity=".8"':'class="path-line"');
   const mx=(ax+bx)/2-uy*11,my=(ay+by)/2+ux*11;
   labels+='<g transform="translate('+mx+' '+my+')"><rect x="-24" y="-10" width="48" height="21" rx="5" fill="var(--panel)" stroke="'+(kind==='base'?'var(--line2)':color)+'" stroke-width="1"/><text class="weight" text-anchor="middle" dominant-baseline="central">'+e.weight.toLocaleString('id-ID',{minimumFractionDigits:1})+'</text></g>';
 }
 for(const n of graph.nodes){
   const [x,y]=pos[n.id],dest=n.id===state.dst,short=sh?.path.includes(n.id),long=lo?.path.includes(n.id),current=activeStep?.active===n.id,visited=activeStep?.visited.includes(n.id);
   const stroke=dest?'var(--red)':current?'var(--cyan)':short?'var(--green)':long?'var(--orange)':visited?'var(--purple)':'var(--nodeStroke)';
   const name=n.short.length>18?n.short.slice(0,17)+'…':n.short;
   nodes+='<g class="graph-node" data-detail="'+n.id+'" tabindex="0" role="button" aria-label="Detail '+esc(n.name)+'" transform="translate('+x+' '+y+')"><title>'+esc(n.name)+'</title>'+(dest||current?'<circle r="29" fill="none" stroke="'+stroke+'" opacity=".35" stroke-width="2"/>':'')+'<circle r="22" fill="var(--node)" stroke="'+stroke+'" stroke-width="'+(dest||short||long||current?3:2)+'"/><text class="node-label" text-anchor="middle" dominant-baseline="central">'+n.id+'</text><text class="node-name" y="40" text-anchor="middle">'+esc(name)+'</text>'+(activeStep&&Number.isFinite(activeStep.dist[n.id])?'<text class="node-name" y="-33" text-anchor="middle">'+Graph.km(activeStep.dist[n.id])+'</text>':'')+'</g>';
 }
 container.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+sx+' '+sy+'" aria-label="Graf interaktif 14 simpul">'+defs+'<rect width="'+sx+'" height="'+sy+'" fill="url(#grid-'+id+')"/><g class="view-transform" transform="translate('+view.x+' '+view.y+') scale('+view.s+')">'+lines+labels+nodes+'</g></svg>';
 const svg=container.querySelector('svg'),group=svg.querySelector('.view-transform');
 const applyView=()=>group.setAttribute('transform','translate('+view.x+' '+view.y+') scale('+view.s+')');
 view.apply=applyView;
 svg.addEventListener('wheel',e=>{e.preventDefault();zoomGraph(id,e.deltaY<0?'in':'out');},{passive:false});
 let pointer=null;
 svg.addEventListener('pointerdown',e=>{if(e.target.closest('.graph-node'))return;pointer={x:e.clientX,y:e.clientY,vx:view.x,vy:view.y};svg.setPointerCapture(e.pointerId);});
 svg.addEventListener('pointermove',e=>{if(!pointer)return;const scale=sx/svg.getBoundingClientRect().width;view.x=pointer.vx+(e.clientX-pointer.x)*scale;view.y=pointer.vy+(e.clientY-pointer.y)*scale;applyView();});
 svg.addEventListener('pointerup',()=>pointer=null);svg.addEventListener('pointercancel',()=>pointer=null);
}
function zoomGraph(id,mode){let v=views[id];if(!v)return;if(mode==='reset'){v.s=1;v.x=0;v.y=0;}else{let old=v.s;v.s=Math.max(.65,Math.min(3,old*(mode==='in'?1.2:1/1.2)));v.x=520-(520-v.x)*v.s/old;v.y=222-(222-v.y)*v.s/old;}v.apply?.();}
function routeChips(path){return '<div class="route-chips">'+path.map((id,i)=>(i?'<span class="route-arrow">→</span>':'')+'<span class="route-chip" title="'+esc(labelNode(id))+'">'+id+'</span>').join('')+'</div>';}
function resultCard(r,type,expanded=false){
 if(!r)return '';
 const title=type==='short'?'Rute terpendek':'Rute terjauh';
 return '<article class="result-card '+type+'"><div class="result-head"><div><h3>'+title+'</h3><small>'+(type==='short'?'Dijkstra':'DFS jalur sederhana')+'</small></div><strong class="big">'+Graph.km(r.dist)+'</strong></div>'+(r.reachable?routeChips(r.path)+'<div class="metric-row"><span>'+r.path.length+' simpul</span><span>'+(r.path.length-1)+' sisi</span><span>'+Graph.time(r.dist)+'*</span>'+(type==='long'?'<span>'+r.count+' jalur diperiksa</span>':'')+'</div><details '+(expanded?'open':'')+'><summary>Nama lokasi dan rincian jarak</summary><ol>'+r.path.map((id,i)=>'<li>'+id+' · '+esc(labelNode(id))+(i?' — '+Graph.km(graph.adj[r.path[i-1]].find(a=>a.to===id).weight):' (asal)')+'</li>').join('')+'</ol></details>':'<p>Tidak ada lintasan '+r.src+' → '+r.dst+' yang mengikuti arah jalan.</p>')+'</article>';
}
function pairChanged(){
 state.src=$('origin').value;state.dst=$('destination').value;state.short=null;state.long=null;manualMap=null;$('mapsDistance').value='';stopAuto();stepFlow=null;step=-1;renderRoute();renderProcess();
}
function renderRoute(){
 $('routeResults').innerHTML=state.short||state.long?resultCard(state.short,'short')+resultCard(state.long,'long'):'<p class="muted" style="font-size:12px">Belum ada hasil. Pilih jenis pencarian di atas.</p>';
 $('exportCsv').disabled=!state.short&&!state.long;renderGraph('miniGraph');renderGraph('fullGraph');
 $('graphFoot').textContent=(state.short||state.long)?'Lintasan dihitung untuk '+state.src+' → '+state.dst+'. Garis yang bertumpuk menandakan sisi dipakai kedua rute.':'Pilih rute untuk menyorot lintasan.';
 RouteMap.update(state);renderCompare();renderHistory();
}
function calculate(kind,record=true){
 if(kind==='short'||kind==='both')state.short=dijkstra(graph,state.src,state.dst);
 if(kind==='long'||kind==='both')state.long=longestPath(graph,state.src,state.dst);
 if(kind==='short')state.long=null;if(kind==='long')state.short=null;
 manualMap=null;$('mapsDistance').value='';
 if(record){state.history.unshift({src:state.src,dst:state.dst,kind,short:state.short?.dist??null,long:state.long?.dist??null,at:new Date().toLocaleTimeString('id-ID')});}
 renderRoute();renderProcess();return state;
}
function resetRoute(){ $('origin').value='V1';$('destination').value='V12';pairChanged();toast('Perencana rute direset.');}
function renderHistory(){
 $('historyList').innerHTML=state.history.length?state.history.map((h,i)=>'<div class="history-item"><div><b>'+h.src+' → '+h.dst+'</b><p>'+h.at+' · '+(h.short!==null?'Terpendek: '+Graph.km(h.short):'')+(h.long!==null?' · Terjauh: '+Graph.km(h.long):'')+'</p></div><button class="btn secondary small" data-history="'+i+'">Ulangi</button></div>').join(''):'<p class="muted">Belum ada riwayat pencarian.</p>';
}
function renderCompare(){
 if(!state.short&&!state.long){$('compareContent').innerHTML='<div class="panel"><p>Belum ada hasil pencarian.</p><p style="margin-top:12px"><a href="#routes" class="btn primary">Pilih pasangan dan bandingkan</a></p></div>';renderMapsComparison();return;}
 const sh=state.short,lo=state.long,valid=sh?.reachable&&lo?.reachable,max=Math.max(sh?.reachable?sh.dist:0,lo?.reachable?lo.dist:0);
 $('compareContent').innerHTML='<div class="compare-grid">'+(sh?resultCard(sh,'short',true):'<div class="panel"><p>Rute terpendek belum dihitung.</p></div>')+(lo?resultCard(lo,'long',true):'<div class="panel"><p>Rute terjauh belum dihitung.</p></div>')+'</div><div class="panel"><div class="panel-heading"><div><h2>Perbandingan jarak</h2><p>'+state.src+' → '+state.dst+'</p></div><button id="calculateBothCompare" class="btn secondary small">Hitung keduanya</button></div>'+(valid?'<div class="bar-compare">'+[['Terpendek',sh,'short'],['Terjauh',lo,'long']].map(([title,r,k])=>'<div class="bar-item"><b>'+title+'</b><div class="bar-track"><div class="bar-fill '+k+'" style="width:'+(max?r.dist/max*100:0)+'%"></div></div><b>'+Graph.km(r.dist)+'</b></div>').join('')+'</div><p class="notice compact">Selisih: <strong>'+Graph.km(lo.dist-sh.dist)+'</strong>'+(sh.dist>0?' · '+((lo.dist-sh.dist)/sh.dist*100).toFixed(1).replace('.',',')+'% lebih jauh dari rute terpendek.':' · Persentase tidak terdefinisi jika jarak terpendek 0 km.')+'</p>':'<p>Kedua hasil terjangkau diperlukan untuk membandingkan.</p>')+'<p class="muted" style="font-size:12px">* Estimasi berdasarkan model 20–30 km/jam (dibulatkan ke bawah dan ke atas), bukan keadaan jalan saat ini.</p></div>';
 renderMapsComparison();
}
function selectedMapsRoute(){return $('mapsRouteType').value==='short'?state.short:state.long;}
function renderMapsComparison(){
 const r=selectedMapsRoute(),v=manualMap&&manualMap.key===r?.path.join()&&manualMap.kind===$('mapsRouteType').value?manualMap.value:null;
 const diff=r?.reachable&&v!==null?v-r.dist:null,pct=diff!==null&&r.dist>0?diff/r.dist*100:null;
 $('mapsComparison').innerHTML='<div class="maps-grid">'+[['Jarak graf',r?.reachable?Graph.km(r.dist):'Belum dihitung'],['Jarak Google Maps',v!==null?Graph.km(v)+' (input manual)':'Belum diverifikasi'],['Selisih (Maps − graf)',diff!==null?Graph.km(diff):'—'],['Persentase selisih',pct!==null?pct.toFixed(2).replace('.',',')+'%':'—']].map(([a,b])=>'<div class="maps-stat"><small>'+a+'</small><b>'+b+'</b></div>').join('')+'</div>';
 $('openMaps').disabled=!r?.reachable;$('applyMapsDistance').disabled=!r?.reachable;
}
function openMapsRoute(){const r=selectedMapsRoute();if(!r?.reachable)return;const query=id=>id==='V1'?graph.byId[id].address:graph.byId[id].name+', '+graph.byId[id].address;const url=new URL('https://www.google.com/maps/dir/');url.searchParams.set('api','1');url.searchParams.set('origin',query(r.src));url.searchParams.set('destination',query(r.dst));url.searchParams.set('travelmode','driving');if(r.path.length>2)url.searchParams.set('waypoints',r.path.slice(1,-1).map(query).join('|'));window.open(url.toString(),'_blank','noopener,noreferrer');}
function exportCsv(){
 let rows=[['Algoritma','Asal','Tujuan','Rute','Lokasi','Jarak (km)','Jumlah simpul','Jumlah sisi','Waktu estimasi','Status']];
 for(const [r,title] of [[state.short,'Dijkstra'],[state.long,'DFS']])if(r)rows.push([title,r.src,r.dst,r.path.join(' -> '),r.path.map(labelNode).join(' -> '),r.reachable?r.dist.toFixed(2):'',r.path.length,Math.max(0,r.path.length-1),Graph.time(r.dist),r.reachable?'Terjangkau':'Tidak terjangkau']);
 const csv='\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='semarang-smart-route-'+state.src+'-'+state.dst+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('CSV disiapkan.');
}
function stopAuto(){clearInterval(timer);timer=null;if($('stepAuto'))$('stepAuto').textContent='▶ Otomatis';}
function initProcess(){stopAuto();stepFlow=dijkstra(graph,state.src,state.dst).trace;step=0;renderProcess();}
function renderProcess(){
 $('processPair').textContent=state.src+' '+graph.byId[state.src].short+' → '+state.dst+' '+graph.byId[state.dst].short;
 const s=stepFlow?.[step];
 $('stepPrev').disabled=!s||step===0;$('stepNext').disabled=!s||step===stepFlow.length-1;$('stepReset').disabled=!s;$('stepAuto').disabled=!!s&&step===stepFlow.length-1;
 $('stepProgress').style.width=s?(stepFlow.length===1?100:step/(stepFlow.length-1)*100)+'%':'0';
 $('processStatus').textContent=s?'Iterasi '+s.iteration+' dari '+(stepFlow.length-1)+' · '+s.phase:'Klik Mulai untuk melihat inisialisasi.';
 $('stepInfo').textContent=s?(s.active?'Simpul aktif: '+s.active+' · '+s.phase:'Inisialisasi jarak '+state.src+' = 0, simpul lainnya ∞. '+s.phase):'Belum dimulai.';
 $('distanceRows').innerHTML=s?graph.ids.map(id=>'<tr class="'+(s.active===id?'active-row':'')+'"><td>'+s.iteration+'</td><td>'+id+' · '+esc(graph.byId[id].short)+'</td><td>'+distText(s.dist[id])+'</td><td>'+(s.prev[id]||'—')+'</td><td>'+ (s.visited.includes(id)?'Dikunjungi':'Belum dikunjungi')+'</td></tr>').join(''):'<tr><td colspan="5">Belum dimulai.</td></tr>';
 $('relaxRows').innerHTML=s?.relaxations.length?s.relaxations.map(x=>'<tr><td>'+x.from+' → '+x.to+'</td><td>'+distText(x.weight)+'</td><td>'+distText(x.old)+'</td><td>'+distText(x.candidate)+'</td><td>'+distText(x.after)+'</td><td>'+ (x.updated?'Diperbarui':x.visited?'Sudah dikunjungi':'Tetap')+'</td></tr>').join(''):'<tr><td colspan="6">Tidak ada relaksasi pada tahap ini.</td></tr>';
 renderGraph('processGraph',s||{relaxations:[],visited:[],dist:{}});
}
function distText(n){return Number.isFinite(n)?n.toLocaleString('id-ID',{minimumFractionDigits:1,maximumFractionDigits:2}):'∞';}
function showVerification(){
 const v=Verification.verify(graph);$('verificationSummary').textContent=v.result.filter(x=>x.status==='LULUS').length+'/'+v.result.length+' pemeriksaan lulus · '+v.pairs+' pasangan.';
 $('verificationRows').innerHTML=v.result.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(r.name)+'</td><td>'+badge(r.status)+'</td><td>'+esc(r.detail)+'</td></tr>').join('');
 $('referenceAudit').innerHTML='<div class="notice '+(v.refMatches?'':'error')+'"><b>'+ (v.refMatches?'Sesuai':'KETIDAKSESUAIAN REFERENSI')+'</b><p>Diagram slide 3: V6 → V10 = 0,9 km. Narasi slide 3 dan 6: 0,8 km.</p></div><p>Rute referensi: '+v.ref.join(' → ')+' · narasi 3,2 km; berdasarkan diagram <strong>'+Graph.km(v.refWeight)+'</strong>.</p><p>Hasil Dijkstra sesungguhnya: '+v.actual.path.join(' → ')+' · <strong>'+Graph.km(v.actual.dist)+'</strong>.</p><p>Kesimpulan: bobot diagram dipertahankan. Jarak minimum 3,2 km sama dengan total narasi, tetapi lintasan optimal berbeda dari referensi PDF.</p><p>Waktu referensi PDF adalah 10–15 menit; estimasi model pada 20–30 km/jam (tanpa tundaan) adalah '+Graph.time(v.actual.dist)+'. Waktu nyata belum diverifikasi.</p>';
}
const verificationNames=['Jumlah simpul','Jumlah sisi fisik','Bobot nonnegatif','Sisi menghubungkan simpul valid','Adjacency list sesuai slide 6','Arah jalan dipatuhi','Total jarak = penjumlahan bobot','Dijkstra vs Bellman-Ford','Relaksasi dan pilihan simpul minimum','Rekonstruksi lintasan','DFS vs enumerasi jalur sederhana','Semua pasangan asal–tujuan'];
function showInitialVerify(){ $('verificationRows').innerHTML=verificationNames.map((name,i)=>'<tr><td>'+(i+1)+'</td><td>'+name+'</td><td>'+badge('BELUM DIUJI')+'</td><td>—</td></tr>').join('');$('referenceAudit').innerHTML='<p>Jalankan verifikasi untuk membandingkan hasil aktual terhadap lintasan referensi dan bobot diagram.</p>';}
function showTests(){const results=runTests(graph);$('testSummary').textContent=results.filter(x=>x.status==='LULUS').length+'/'+results.length+' tes lulus.';$('testRows').innerHTML=results.map(r=>'<div class="test-item"><div><b>'+esc(r.name)+'</b><p>'+esc(r.detail)+'</p></div>'+badge(r.status)+'</div>').join('');}
function renderValidation(rows){$('validationRows').innerHTML=rows.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(r.name)+'</td><td>'+esc(r.expected)+'</td><td>'+esc(r.actual||'—')+'</td><td>'+badge(r.status||'BELUM DIUJI')+'</td><td>'+esc(r.detail||'—')+'</td></tr>').join('');}
function navigate(page){
 if(!titles[page])page='home';if(state.page==='process'&&page!=='process')stopAuto();state.page=page;
 for(const el of document.querySelectorAll('.page'))el.hidden=el.id!==page;
 $('pageTitle').textContent=titles[page];$('crumb').textContent=crumbs[page];document.querySelectorAll('nav [data-page]').forEach(a=>{a.classList.toggle('active',a.dataset.page===page);if(a.dataset.page===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 if(location.hash!=='#'+page)history.replaceState(null,'','#'+page);
 if(page==='home')$('homePlanner').append($('planner'));if(page==='routes')$('routesPlanner').append($('planner'));
 if(page==='map')RouteMap.init(graph,{popup:n=>locationHTML(n,true),state:()=>state});
 if(page==='process')renderProcess();if(page==='compare')renderCompare();if(page==='graph')renderGraph('fullGraph');
 closeMenu(); window.scrollTo({top:0,behavior:'auto'});
}
function closeMenu(){ $('sidebar').classList.remove('open');$('backdrop').hidden=true;$('menuToggle').setAttribute('aria-expanded','false');}
function setTheme(theme){document.documentElement.dataset.theme=theme;$('themeToggle').innerHTML=icon(theme==='dark'?'sun':'moon');$('themeToggle').setAttribute('aria-label',theme==='dark'?'Aktifkan tema terang':'Aktifkan tema gelap');try{localStorage.setItem('ssr-theme',theme);}catch{}}
function bind(){
 document.addEventListener('click',e=>{
   const target=e.target.closest('[data-select-src],[data-select-dst],[data-map-node],[data-detail],[data-zoom],[data-history],#calculateBothCompare');
   if(!target)return;
   if(target.dataset.selectSrc){selectNode(target.dataset.selectSrc,'src');}
   else if(target.dataset.selectDst){selectNode(target.dataset.selectDst,'dst');}
   else if(target.dataset.mapNode){focusLocation(target.dataset.mapNode);}
   else if(target.dataset.detail){openDetails(target.dataset.detail);}
   else if(target.dataset.zoom){zoomGraph(target.closest('[data-graph-target]').dataset.graphTarget,target.dataset.zoom);}
   else if(target.dataset.history!==undefined){const h=state.history[Number(target.dataset.history)];$('origin').value=h.src;$('destination').value=h.dst;pairChanged();calculate(h.kind);navigate('routes');}
   else if(target.id==='calculateBothCompare'){calculate('both');}
 });
 document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('svg .graph-node')){e.preventDefault();openDetails(e.target.dataset.detail);}});
 document.addEventListener('submit',e=>{if(!e.target.matches('[data-coord]'))return;e.preventDefault();const d=new FormData(e.target),n=graph.byId[e.target.dataset.coord],lat=Number(d.get('lat')),lng=Number(d.get('lng'));if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return;const source=String(d.get('source'));n.lat=lat;n.lng=lng;n.coordinateSource=null;n.coordinateNote='Koordinat input pengguna (sesi), belum diverifikasi independen. Sumber: '+source;stats();renderLocations();renderGraphTables();RouteMap.refreshMarkers();$('locationDialog').close();toast('Koordinat sesi disimpan.');});
 $('origin').addEventListener('change',pairChanged);$('destination').addEventListener('change',pairChanged);
 $('swap').onclick=()=>{const x=$('origin').value;$('origin').value=$('destination').value;$('destination').value=x;pairChanged();};
 $('findShort').onclick=()=>calculate('short');$('findLong').onclick=()=>calculate('long');$('findBoth').onclick=()=>calculate('both');$('resetRoute').onclick=resetRoute;$('exportCsv').onclick=exportCsv;
 $('clearHistory').onclick=()=>{state.history=[];renderHistory();toast('Riwayat dihapus.');};
 $('locationSearch').oninput=renderLocations;$('closeDialog').onclick=()=>$('locationDialog').close();$('locationDialog').onclick=e=>{if(e.target===$('locationDialog'))$('locationDialog').close();};
 $('mapFit').onclick=()=>RouteMap.fit();
 $('stepStart').onclick=initProcess;$('stepPrev').onclick=()=>{stopAuto();if(step>0){step--;renderProcess();}};$('stepNext').onclick=()=>{stopAuto();if(stepFlow&&step<stepFlow.length-1){step++;renderProcess();}};
 $('stepReset').onclick=()=>{stopAuto();step=-1;stepFlow=null;renderProcess();};$('stepAuto').onclick=()=>{if(timer){stopAuto();return;}if(!stepFlow)initProcess();$('stepAuto').textContent='⏸ Jeda';timer=setInterval(()=>{if(step>=stepFlow.length-1){stopAuto();return;}step++;renderProcess();if(step===stepFlow.length-1)stopAuto();},1000);};
 $('mapsRouteType').onchange=()=>{manualMap=null;$('mapsDistance').value='';renderMapsComparison();};$('openMaps').onclick=openMapsRoute;$('applyMapsDistance').onclick=()=>{const r=selectedMapsRoute(),s=$('mapsDistance').value;if(!r?.reachable||!s||!Number.isFinite(Number(s))||Number(s)<0){toast('Masukkan jarak Maps yang valid.');return;}manualMap={key:r.path.join(),kind:$('mapsRouteType').value,value:Number(s)};renderMapsComparison();};
 $('manualMapsClear').onclick=()=>{manualMap=null;$('mapsDistance').value='';renderMapsComparison();};
 $('runVerification').onclick=showVerification;$('runTests').onclick=showTests;$('runValidation').onclick=async()=>{const button=$('runValidation');button.disabled=true;try{renderValidation(await Validation.run({graph,state,navigate,pairChanged,calculate,renderRoute,renderProcess,openDetails,locationHTML,selectNode,getManual:()=>manualMap,setManual:x=>manualMap=x}));}finally{button.disabled=false;toast('Validasi selesai; pilihan semula dipulihkan.');}};
 $('menuToggle').onclick=()=>{const open=$('sidebar').classList.toggle('open');$('backdrop').hidden=!open;$('menuToggle').setAttribute('aria-expanded',String(open));};$('backdrop').onclick=closeMenu;$('themeToggle').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
 window.addEventListener('hashchange',()=>navigate(location.hash.slice(1)));
}
async function start(){
 try{
   let data=window.SSR_DATA;
   if(!window.SSR_STANDALONE&&(location.protocol==='http:'||location.protocol==='https:')){try{const responses=await Promise.all([fetch('data/nodes.json'),fetch('data/edges.json')]);if(responses.every(r=>r.ok)){const [nodes,edges]=await Promise.all(responses.map(r=>r.json()));data={nodes,edges};}}catch(e){console.info('Menggunakan fallback dataset.js',e);}}
   graph=Graph.buildGraph(data.nodes,data.edges);$('homePlanner').append($('plannerTemplate').content.cloneNode(true));
   $('origin').innerHTML=$('destination').innerHTML=graph.nodes.map(n=>'<option value="'+n.id+'">'+n.id+' — '+esc(n.name)+'</option>').join('');
   $('origin').value=state.src;$('destination').value=state.dst;fillIcons();let t='dark';try{t=localStorage.getItem('ssr-theme')||'dark';}catch{}setTheme(t==='light'?'light':'dark');
   stats();renderLocations();renderGraphTables();showInitialVerify();renderValidation(Validation.initial());$('testRows').innerHTML='<p class="muted">Klik Jalankan semua tes untuk memeriksa algoritma.</p>';
   bind();renderRoute();renderProcess();navigate(location.hash.slice(1)||'home');ready=true;window.SSR_APP={graph,state,navigate,calculate,openDetails,ready:true};
 }catch(e){console.error(e);$('loadError').hidden=false;$('loadError').textContent='Tidak dapat memuat website: '+e.message;}
}
start();
})();
