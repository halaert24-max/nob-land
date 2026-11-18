const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync('server.js','utf8');
const cut=src.indexOf('const server = http.createServer');
const sb={console,process,require,__dirname:__dirname,setTimeout,clearTimeout,Buffer,setInterval};
vm.createContext(sb); vm.runInContext(src.slice(0,cut),sb);
const body=fs.readFileSync('_ripe.txt','utf8');
const p=sb.parseDelegate(body);
console.log('v4',p.v4.length,'v6',p.v6.length);
// controle: zelfde dekking als de gegenereerde file?
sb.NL_RANGES=p;
console.log('86.90.12.34 nl:',sb.isNL('86.90.12.34','x'),'| 8.8.8.8 nl:',sb.isNL('8.8.8.8','x'),'| 62.210.1.1 nl:',sb.isNL('62.210.1.1','x'));
