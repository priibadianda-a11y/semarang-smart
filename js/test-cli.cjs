const fs=require('node:fs'),path=require('node:path');const root=path.resolve(__dirname,'..');
for(const file of ['graph','dijkstra','longest-path','verification','tests'])require('./'+file+'.js');
const graph=Graph.buildGraph(...['nodes','edges'].map(f=>JSON.parse(fs.readFileSync(path.join(root,'data',f+'.json'),'utf8'))));
const tests=runTests(graph);console.table(tests);process.exitCode=tests.some(t=>t.status==='GAGAL')?1:0;
