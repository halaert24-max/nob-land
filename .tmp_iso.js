const fs=require('fs'),vm=require('vm'),path=require('path');
const src=fs.readFileSync('server.js','utf8');
const cut=src.indexOf('const server = http.createServer');
const sb={console,process,require,__dirname:__dirname,setTimeout,clearTimeout,Buffer};
vm.createContext(sb); vm.runInContext(src.slice(0,cut),sb);
sb.loadNLRanges();
for (const ip of ['62.210.1.1','185.60.216.35','92.223.1.1','8.8.8.8','86.90.12.34']) {
  console.log(ip.padEnd(16), 'ranges:', sb.isNLRanges(ip), ' isNL:', sb.isNL(ip,'Chrome'));
}
