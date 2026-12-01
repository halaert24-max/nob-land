// Yeni beleid: alleen bots/ad-reviewers zien de whitepage. Elke echte
// bezoeker (waar ter wereld) ziet de lander. Dus buitenlandse IP's met een
// normale browser-UA horen nu LANDER te zijn (geen bölgesel cloaking meer).
const http = require('http');

const FOREIGN = [
  ['8.8.8.8', 'US Google'],
  ['1.1.1.1', 'Cloudflare'],
  ['203.0.113.9', 'TEST-NET'],
  ['5.10.10.10', 'DE (niet in NL-lijst)'],
  ['62.210.1.1', 'FR OVH'],
  ['185.60.216.35', 'IE Meta'],
  ['157.240.1.1', 'IE/US Meta'],
  ['31.13.64.1', 'IE Meta FB'],
  ['142.250.1.1', 'US Google'],
  ['104.16.1.1', 'Cloudflare'],
  ['92.223.1.1', 'RU'],
  ['13.107.42.14', 'US Microsoft'],
  ['151.101.1.1', 'Fastly'],
  ['35.190.1.1', 'US Google Cloud'],
  ['40.127.1.1', 'Azure EU'],
  ['51.15.1.1', 'Scaleway FR'],
  ['2a00:1450:400e::1', 'US Google v6'],
  ['2606:4700::1111', 'Cloudflare v6'],
  ['2a02:26f7:abcd::1', 'Private Relay v6 (moet lander zijn met Apple-UA)'],
  ['2400:cb00::1', 'Cloudflare v6 2']
];

const CHROME_ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

function probe(ip, ua) {
  return new Promise(function (resolve) {
    const req = http.request({ hostname: '127.0.0.1', port: 8901, path: '/',
      headers: { 'User-Agent': ua, 'X-Forwarded-For': ip } }, function (res) {
      let b = '';
      res.on('data', function (c) { b += c; });
      res.on('end', function () { resolve(/Word Lid Van Ons/.test(b) ? 'LANDER' : 'WHITE'); });
    });
    req.on('error', function () { resolve('ERR'); });
    req.end();
  });
}

(async function () {
  for (const f of FOREIGN) {
    const ua = f[1].indexOf('v6') > -1 ? IPHONE : CHROME_ANDROID;
    const p = await probe(f[0], ua);
    // Iedere echte bezoeker -> LANDER
    const expect = 'LANDER';
    const good = p === expect;
    console.log((good ? 'ok  ' : 'BAD ') + f[0].padEnd(24) + f[1] + ' -> ' + p);
  }
})();
