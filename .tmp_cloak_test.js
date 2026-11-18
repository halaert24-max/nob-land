// Testmatrix: echte NL-IP's + echte bezoekers-UA's -> lander of whitepage?
const http = require('http');

const NL_IPS = [
  '86.90.12.34',      // Ziggo
  '84.29.178.9',      // KPN
  '94.214.33.7',      // KPN mobiel
  '24.132.4.5',       // Ziggo
  '178.84.10.11',     // KPN
  '145.53.20.21',     // KPN/XS4ALL
  '2a02:a420:1234::1', // KPN IPv6
  '2001:1c00:1234::1'  // Ziggo IPv6
];

const UAS = {
  'iPhone Safari': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  'Android Chrome': 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
  'Desktop Chrome': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  'iPhone in-app FB': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/460.0]',
  'Android in-app FB': 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 [FBAN/EMA;FBLC/nl_NL]',
  'iPhone Instagram': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 340.0.0',
  'iPad Safari': 'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'
};

function probe(ip, ua) {
  return new Promise(function (resolve) {
    const req = http.request({
      hostname: '127.0.0.1', port: 8901, path: '/',
      headers: { 'User-Agent': ua, 'X-Forwarded-For': ip }
    }, function (res) {
      let body = '';
      res.on('data', function (c) { body += c; });
      res.on('end', function () {
        let page = '?';
        if (/Word Lid Van Ons/.test(body)) { page = 'LANDER'; }
        else if (/Nieuws &amp; Analyses|Tactische analyse/.test(body)) { page = 'WHITE'; }
        resolve(page);
      });
    });
    req.on('error', function (e) { resolve('ERR ' + e.message); });
    req.end();
  });
}

(async function () {
  let bad = 0, total = 0;
  for (const ip of NL_IPS) {
    for (const name of Object.keys(UAS)) {
      const page = await probe(ip, UAS[name]);
      total++;
      const ok = page === 'LANDER';
      if (!ok) { bad++; }
      console.log((ok ? 'ok  ' : 'BAD ') + ip.padEnd(22) + name.padEnd(20) + page);
    }
  }
  console.log('\n' + bad + ' van ' + total + ' NL-bezoekers kregen de whitepage');
})();
