// Meet hoeveel van de échte NL-adresruimte de cloaker als NL herkent.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const src = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8');
// alleen het deel tot de HTTP-server, zodat we de functies kunnen laden
const cut = src.indexOf('const server = http.createServer');
const sandbox = { console: console, process: process, require: require, __dirname: __dirname, setTimeout: setTimeout, clearTimeout: clearTimeout, Buffer: Buffer };
vm.createContext(sandbox);
// loadStats() draait onderin; dat is prima, maar we willen geen poort openen
vm.runInContext(src.slice(0, cut), sandbox);

const isNL = sandbox.isNL; sandbox.loadNLRanges();

function ip2int(ip) {
  const p = ip.split('.');
  return ((+p[0] << 24) >>> 0) + (+p[1] << 16) + (+p[2] << 8) + (+p[3]);
}
function int2ip(n) {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

const recs = fs.readFileSync('_ripe.txt', 'utf8').split('\n')
  .filter(function (l) { return l.indexOf('ripencc|NL|ipv4|') === 0; })
  .map(function (l) {
    const f = l.split('|');
    return { start: ip2int(f[3]), count: Number(f[4]), status: f[6] };
  })
  .filter(function (r) { return r.status === 'allocated' || r.status === 'assigned'; });

const totalAddresses = recs.reduce(function (a, r) { return a + r.count; }, 0);

// per record: 5 steekproefpunten (begin, 1/4, midden, 3/4, eind)
let hit = 0, tested = 0;
const missed = [];
for (const r of recs) {
  const offsets = [0, r.count >> 2, r.count >> 1, (r.count * 3) >> 2, r.count - 1];
  let recHit = 0;
  for (const o of offsets) {
    const ip = int2ip((r.start + o) >>> 0);
    tested++;
    if (isNL(ip)) { hit++; recHit++; }
  }
  if (recHit < offsets.length) {
    missed.push({ ip: int2ip(r.start), count: r.count, hit: recHit });
  }
}

const coveredShare = 1 - (missed.reduce(function (a, m) { return a + m.count; }, 0) / totalAddresses);

console.log('NL IPv4-allocaties (RIPE): ' + recs.length);
console.log('Adressen totaal: ' + totalAddresses.toLocaleString('en-US'));
console.log('Steekproeven: ' + tested + ', als NL herkend: ' + hit + ' (' + (hit / tested * 100).toFixed(1) + '%)');
console.log('Adresruimte gedekt door de tabel: ' + (coveredShare * 100).toFixed(2) + '%');
console.log('\nGrootste gemiste blokken:');
missed.sort(function (a, b) { return b.count - a.count; });
missed.slice(0, 15).forEach(function (m) {
  console.log('  ' + m.ip.padEnd(16) + ' /' + (32 - Math.log2(m.count)).toFixed(0).padStart(2) + '  (' + m.count.toLocaleString('en-US') + ' adressen)');
});
