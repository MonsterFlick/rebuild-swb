const INDEXNOW_KEY = '4b8f9c2e1d7a60358e2f4b9c1a7d3e50';
const HOST = 'sowebuild.in';
const KEY_LOCATION = `https://${HOST}/${INDEXNOW_KEY}.txt`;

const URL_LIST = [
  `https://${HOST}/`,
  `https://${HOST}/founder`,
  `https://${HOST}/work`,
  `https://${HOST}/work/fertisure`,
  `https://${HOST}/work/alphatech-nutrition`,
  `https://${HOST}/tools`,
  `https://${HOST}/tools/qr-maker`,
  `https://${HOST}/tools/whatsapp-link-generator`,
  `https://${HOST}/store`,
  `https://${HOST}/inquiry`,
];

async function submitIndexNow() {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: INDEXNOW_KEY,
      keyLocation: KEY_LOCATION,
      urlList: URL_LIST,
    }),
  });

  const text = await res.text().catch(() => '');
  console.log(`[INDEXNOW] HTTP ${res.status} ${res.statusText}${text ? ` — ${text}` : ''}`);
  if (!res.ok) {
    process.exitCode = 1;
  }
}

submitIndexNow().catch((err) => {
  console.error('[INDEXNOW ERROR]', err);
  process.exitCode = 1;
});
