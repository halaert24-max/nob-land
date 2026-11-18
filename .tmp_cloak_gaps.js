const http = require('http');

// Verdachte gevallen: NL-blokken die ontbreken + vormen die de check breken
const CASES = [
  ['24.132.4.5',          'Ziggo (24/8 ontbreekt)'],
  ['24.131.9.9',          'Ziggo (24/8 ontbreekt)'],
  ['178.84.10.11',        'KPN (178.84 ontbreekt)'],
  ['178.85.22.33',        'KPN (178.85 ontbreekt)'],
  ['178.86.4.4',          'KPN (178.86 ontbreekt)'],
  ['172.224.10.5',        'Apple Private Relay IPv4'],
  ['172.225.1.1',         'Apple Private Relay IPv4'],
  ['2a02:26f7:abcd::1',   'Apple Private Relay IPv6'],
  ['::ffff:86.90.12.34',  'IPv4-mapped (Node dual stack)'],
  ['::ffff:24.132.4.5',   'IPv4-mapped + Ziggo'],
  ['213.127.4.5',         'KPN/xs4all 213/8'],
  ['217.100.5.6',         'Ziggo 217/8'],
  ['94.214.33.7',         'T-Mobile NL 94/8'],
  ['82.75.1.2',           'Online.nl 82/8'],
  ['143.176.5.6',         'KPN glasvezel 143.176'],
  ['145.53.20.21',        'XS4ALL 145/8'],
  ['2a02:a420:1234::1',   'KPN IPv6'],
  // buitenlandse controles: horen whitepage te zijn
  ['8.8.8.8',             'Google US'],
  ['203.0.113.9',         'TEST-NET'],
  ['1.1.1.1',             'Cloudflare'],
  ['80.80.80.80',         'trash/onbekend'],
];

const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

function probe(ip) {
  return new Promise(function (resolve) {
    const req = http.request({
      hostname: '127.0.0.1', port: 8901, path: '/',
      headers: { 'User-Agent': UA, 'X-Forwarded-For': ip }
    }, function (res) {
      let body = '';
      res.on('data', function (c) { body += c; });
      res.on('end', function () {
        resolve(/Word Lid Van Ons/.test(body) ? 'LANDER' : 'WHITE');
      });
    });
    req.on('error', function (e) { resolve('ERR ' + e.message); });
    req.end();
  });
}

(async function () {
  for (const c of CASES) {
    const p = await probe(c[0]);
    console.log((p === 'LANDER' ? 'lander' : 'WHITE ') + '  ' + c[0].padEnd(22) + c[1]);
  }
  // health-endpoint: wat ziet de server zelf?
  const req = http.request({ hostname: '127.0.0.1', port: 8901, path: '/api/health',
    headers: { 'X-Forwarded-For': '::ffff:86.90.12.34', 'User-Agent': UA } }, function (res) {
    let b = '';
    res.on('data', function (c) { b += c; });
    res.on('end', function () { console.log('\nhealth bij ::ffff:86.90.12.34 ->', b); });
  });
  req.end();
})();
