const http = require('http');

// Echte in-app browser UA's van kanalen waar dit verkeer vandaan komt,
// vanaf een NL-IP. Deze MOETEN de lander zien (bot-check mag niet afgaan).
const UA = {
  'WhatsApp Android in-app':
    'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 WhatsApp/2.24.14.79',
  'WhatsApp iOS in-app':
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 WhatsApp/24.14.79',
  'Telegram Android in-app':
    'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 Telegram-Android/10.12.0',
  'Telegram iOS in-app':
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Telegram-iOS/10.12',
  'Instagram Android in-app':
    'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 Instagram 340.0.0.0',
  'Facebook Android in-app (FBAN)':
    'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 [FBAN/EMA;FBLC/nl_NL;FBAV/460.0]',
  'Samsung Internet':
    'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36',
  'GSA (Google app)':
    'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 GSA/15.25.32.29.arm64',
  // controllereferentie: dit zijn échte crawlers en horen whitepage te krijgen
  'Meta crawler': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
  'Google Ads bot': 'AdsBot-Google (+http://www.google.com/adsbot.html)'
};

function probe(ua) {
  return new Promise(function (resolve) {
    const req = http.request({
      hostname: '127.0.0.1', port: 8901, path: '/',
      headers: { 'User-Agent': ua, 'X-Forwarded-For': '86.90.12.34' }
    }, function (res) {
      let body = '';
      res.on('data', function (c) { body += c; });
      res.on('end', function () {
        resolve(/Word Lid Van Ons/.test(body) ? 'LANDER' : 'WHITE');
      });
    });
    req.on('error', function (e) { resolve('ERR'); });
    req.end();
  });
}

(async function () {
  for (const name of Object.keys(UA)) {
    const page = await probe(UA[name]);
    const isCrawler = /crawler|Ads bot/.test(name);
    const good = isCrawler ? page === 'WHITE' : page === 'LANDER';
    console.log((good ? 'ok  ' : 'BAD ') + name.padEnd(32) + page);
  }
})();
