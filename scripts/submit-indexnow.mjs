const INDEXNOW_KEY = '161fc4fa1ede4b59b159cddac3361829';
const HOST = 'sowebuild.in';
const KEY_LOCATION = `https://${HOST}/${INDEXNOW_KEY}.txt`;

const URL_LIST = [
  `https://${HOST}/`,
  `https://${HOST}/services`,
  `https://${HOST}/services/website-development`,
  `https://${HOST}/blogs`,
  `https://${HOST}/blogs/website-cost-india-3-year-package`,
  `https://${HOST}/blogs/what-is-seo-aeo-geo-for-businesses`,
  `https://${HOST}/blogs/why-website-speed-and-crm-matter-for-leads`,
  `https://${HOST}/blogs/ai-automation-agency-mumbai`,
  `https://${HOST}/blogs/ai-consulting-services-india-marketing-mumbai`,
  `https://${HOST}/blogs/custom-accounting-software-india`,
  `https://${HOST}/blogs/zen-browser-review-open-source`,
  `https://${HOST}/blogs/best-open-source-software-for-businesses`,
  `https://${HOST}/founder`,
  `https://${HOST}/work`,
  `https://${HOST}/work/fertisure`,
  `https://${HOST}/work/alphatech-nutrition`,
  `https://${HOST}/tools`,
  `https://${HOST}/tools/qr-maker`,
  `https://${HOST}/tools/whatsapp-link-generator`,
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
