(function(g){
 const scenarios=[
 ['Memilih titik asal','Dropdown memuat 14 simpul dan pilihan tersimpan.'],
 ['Memilih titik tujuan','Dropdown memuat 14 simpul dan pilihan tersimpan.'],
 ['Menukar asal dan tujuan','Kedua nilai bertukar.'],
 ['Mencari rute terpendek','Klik menampilkan hasil Dijkstra aktual.'],
 ['Mencari rute terjauh','Klik menampilkan hasil DFS aktual.'],
 ['Mengklik marker','Popup marker bersumber memuat detail lokasi.'],
 ['Menampilkan foto/ilustrasi','Gambar pengganti dimuat dan ditandai.'],
 ['Menampilkan alamat','Alamat yang tersedia di PDF ditampilkan.'],
 ['Menampilkan koordinat','Koordinat bersumber ditampilkan; kekosongan ditandai.'],
 ['Menampilkan graf','14 simpul dapat diklik dan 17 sisi dihitung.'],
 ['Reset','Pilihan kembali V1/V12 dan hasil dibersihkan.'],
 ['Tampilan Android','Tidak meluber pada perangkat Android fisik.'],
 ['Tampilan iPhone','Tidak meluber pada perangkat iPhone fisik.'],
 ['Ketersediaan foto asli','Foto setiap lokasi dengan lisensi terverifikasi.'],
 ['Jarak Google Maps aktual','Jarak diperiksa pada Google Maps untuk rute dan waypoint identik.']
 ];
 function initial(){return scenarios.map(([name,expected])=>({name,expected,status:'BELUM DIUJI'}));}
 const $=id=>document.getElementById(id);
 async function run(api){
   const rows=initial(),s=api.state,saved={src:s.src,dst:s.dst,short:s.short,long:s.long,history:s.history.slice(),page:s.page,manual:api.getManual(),mapsDistance:$('mapsDistance').value,mapsRouteType:$('mapsRouteType').value};
   const set=(idx,ok,actual,detail='')=>Object.assign(rows[idx],{status:ok===null?'BELUM DIUJI':ok?'LULUS':'GAGAL',actual,detail});
   const dispatch=(el)=>el.dispatchEvent(new Event('change',{bubbles:true}));
   try{
     api.navigate('routes');$('origin').value='V3';dispatch($('origin'));set(0,$('origin').options.length===14&&s.src==='V3',s.src+' selected; '+$('origin').options.length+' pilihan','Event change diuji.');
     $('destination').value='V5';dispatch($('destination'));set(1,$('destination').options.length===14&&s.dst==='V5',s.dst+' selected; '+$('destination').options.length+' pilihan','Event change diuji.');
     $('swap').click();set(2,s.src==='V5'&&s.dst==='V3',s.src+' → '+s.dst,'Tombol swap diklik.');
     $('origin').value='V1';$('destination').value='V12';dispatch($('origin'));
     $('findShort').click();set(3,s.short?.reachable&&Graph.same(s.short.dist,3.2)&&$('routeResults').querySelector('.result-card.short')!==null,Graph.km(s.short?.dist),'Klik aktual, hasil dan DOM diperiksa.');
     $('findLong').click();set(4,s.long?.reachable&&Graph.same(s.long.dist,3.6)&&$('routeResults').querySelector('.result-card.long')!==null,Graph.km(s.long?.dist),'Klik aktual, hasil dan DOM diperiksa.');
     api.navigate('map');await new Promise(r=>setTimeout(r,180));const known=api.graph.nodes.find(n=>Number.isFinite(n.lat)&&Number.isFinite(n.lng));
     if(known&&RouteMap.ready()){
       // Klik marker Leaflet nyata alih-alih memeriksa keberadaan fungsi saja.
       const icon=document.querySelector('.leaflet-marker-icon[title="'+CSS.escape(known.id+' '+known.name)+'"]')||document.querySelector('.leaflet-marker-icon');
       if(icon)icon.click();else RouteMap.focus(known.id);
       await new Promise(r=>setTimeout(r,100));
       const popup=document.querySelector('.leaflet-popup-content');
       set(5,!!popup&&popup.textContent.includes('Tetangga keluar'),popup?'Popup terbuka':'Popup tidak terbuka',RouteMap.getMarkerCount()+' marker tersedia; marker V1/V2 menunggu koordinat jika belum diisi.');
     }else set(5,null,'Belum ada marker geografis','Leaflet / sumber koordinat tidak tersedia.');
     api.openDetails('V1');const dialog=$('locationDialog'),body=$('dialogBody'),image=body.querySelector('img');
     if(image&&!image.complete)await Promise.race([image.decode().catch(()=>{}),new Promise(r=>setTimeout(r,800))]);
     set(6,!!image&&image.complete&&image.naturalWidth>0&&image.alt.includes('Ilustrasi'),image?.complete&&image.naturalWidth?'Ilustrasi pengganti termuat':'Gambar belum termuat','Foto asli belum tersedia; bukan foto lokasi.');
     set(7,body.textContent.includes(api.graph.byId.V1.address),'Alamat V1 '+(body.textContent.includes(api.graph.byId.V1.address)?'sesuai data':'tidak sesuai'),'Tidak memeriksa kebenaran alamat lapangan.');
     const missingText=Number.isFinite(api.graph.byId.V1.lat)?api.graph.byId.V1.lat.toFixed(6):'Belum diverifikasi';const missingOk=body.textContent.includes(missingText);
     if(known){api.openDetails(known.id);set(8,missingOk&&body.textContent.includes(known.lat.toFixed(6)),known.id+' menampilkan GPS; V1 menampilkan status data','Sumber koordinat bukan pemeriksaan lapangan.');}
     else set(8,null,'Koordinat belum tersedia','Belum dapat diuji.');
     if(dialog.open)dialog.close();
     api.navigate('graph');const count=$('fullGraph').querySelectorAll('.graph-node').length;set(9,count===14&&$('edgeRows').querySelectorAll('tr').length===17,count+' simpul, '+$('edgeRows').querySelectorAll('tr').length+' sisi','DOM graf dan tabel sisi diperiksa.');
     api.navigate('routes');$('resetRoute').click();set(10,s.src==='V1'&&s.dst==='V12'&&!s.short&&!s.long,s.src+' → '+s.dst+' tanpa hasil','Reset tidak menghapus riwayat sesi.');
     set(11,null,'Belum diuji pada perangkat fisik','Uji ukuran viewport terpisah dari perangkat Android aktual.');
     set(12,null,'Belum diuji pada perangkat fisik','Uji ukuran viewport terpisah dari perangkat iPhone aktual.');
     set(13,null,'Ilustrasi pengganti','Tidak ada foto lokasi terlisensi yang disertakan.');
     set(14,null,'Belum diverifikasi','Google Maps harus dibuka dan jarak ditinjau secara manual.');
   }catch(e){const idx=rows.findIndex(r=>r.status==='BELUM DIUJI');if(idx>=0)set(idx,false,e.message,'Validasi terhenti akibat galat.');}
   finally{
     if($('locationDialog').open)$('locationDialog').close();
     $('origin').value=saved.src;$('destination').value=saved.dst;api.pairChanged();s.short=saved.short;s.long=saved.long;s.history=saved.history;api.setManual(saved.manual);$('mapsDistance').value=saved.mapsDistance;$('mapsRouteType').value=saved.mapsRouteType;api.renderRoute();api.renderProcess();api.navigate(saved.page);
   }return rows;
 }
 g.Validation={initial,run};
})(globalThis);
