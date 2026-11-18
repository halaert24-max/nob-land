const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync('server.js','utf8');
const cut=src.indexOf('const server = http.createServer');
const sb={console,process,require,__dirname:__dirname,setTimeout,clearTimeout,Buffer};
vm.createContext(sb); vm.runInContext(src.slice(0,cut),sb);
sb.loadNLRanges();
const t=process.hrtime.bigint();
for(let i=0;i<200000;i++){ sb.isNL('86.'+(i%250)+'.'+((i*7)%250)+'.1','Chrome'); }
const ms=Number(process.hrtime.bigint()-t)/1e6;
console.log('200k checks:', ms.toFixed(0)+'ms', '=', (ms/200*1000).toFixed(3)+'µs per check');
const t2=process.hrtime.bigint();
for(let i=0;i<200000;i++){ sb.isNL('2a02:a420:'+i.toString(16)+'::1','iPhone'); }
console.log('200k v6 checks:', (Number(process.hrtime.bigint()-t2)/1e6).toFixed(0)+'ms');
