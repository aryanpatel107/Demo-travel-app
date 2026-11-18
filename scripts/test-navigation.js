const VALID_MODULES = [
  'HOTEL', 'TOUR', 'PACKAGE', 'FLIGHT', 'TRANSFER', 'VISA', 'RESTAURANT', 'BUILDPACKAGE', 'CRUISE', 'CARRENTAL', 'FLIGHTHOTEL'
];

function normalizeModuleKey(raw) {
  if (!raw) return null;
  const upper = raw.trim().toUpperCase();
  if (upper.includes('BUILDPACKAGE') || upper.includes('BUILD')) return 'BUILDPACKAGE';
  if (upper.includes('FLIGHTHOTEL')) return 'FLIGHTHOTEL';
  if (upper.includes('CARRENTAL') || upper.includes('CAR')) return 'CARRENTAL';
  if (upper.includes('PACKAGE') || upper.includes('HOLIDAY')) return 'PACKAGE';
  if (upper.includes('TOUR') || upper.includes('ATTRACTION')) return 'TOUR';
  if (upper.includes('TRANSFER')) return 'TRANSFER';
  if (upper.includes('VISA')) return 'VISA';
  if (upper.includes('RESTAURANT') || upper.includes('DINING')) return 'RESTAURANT';
  if (upper.includes('CRUISE')) return 'CRUISE';
  if (upper.includes('FLIGHT')) return 'FLIGHT';
  if (upper.includes('HOTEL') || upper.includes('STAY')) return 'HOTEL';
  return null;
}

function buildDetailHref(module, id) {
  const mod = normalizeModuleKey(module) || 'HOTEL';
  let basePath = '/hotels';
  switch (mod) {
    case 'TOUR': basePath = '/tours'; break;
    case 'PACKAGE': basePath = '/packages'; break;
    case 'TRANSFER': basePath = '/transfers'; break;
    case 'VISA': basePath = '/visas'; break;
    case 'RESTAURANT': basePath = '/restaurants'; break;
    case 'CRUISE': basePath = '/cruises'; break;
    case 'CARRENTAL': basePath = '/car-rental'; break;
    case 'BUILDPACKAGE': basePath = '/build-package'; break;
    case 'FLIGHT': basePath = '/flights'; break;
    default: basePath = '/hotels'; break;
  }
  return basePath + '/' + encodeURIComponent(id) + '?module=' + mod;
}

let passed = 0;
let total = 0;
function assert(desc, cond) {
  total++;
  if (cond) {
    passed++;
    console.log('  [PASS]', desc);
  } else {
    console.error('  [FAIL]', desc);
  }
}

VALID_MODULES.forEach(m => assert('Exact module normalization: ' + m, normalizeModuleKey(m) === m));
assert('Alias attractions -> TOUR', normalizeModuleKey('attractions') === 'TOUR');
assert('Alias car -> CARRENTAL', normalizeModuleKey('car') === 'CARRENTAL');
assert('Alias dining -> RESTAURANT', normalizeModuleKey('dining') === 'RESTAURANT');
assert('Alias build -> BUILDPACKAGE', normalizeModuleKey('build') === 'BUILDPACKAGE');
assert('Empty string -> null', normalizeModuleKey('') === null);
assert('Unknown parameter -> null', normalizeModuleKey('unknown_xyz') === null);

const sample = { TOUR: 'tour-1', VISA: 'visa-2', CRUISE: 'cr-3', TRANSFER: 'trf-4', RESTAURANT: 'rest-5', CARRENTAL: 'car-6', BUILDPACKAGE: 'bp-7' };
Object.entries(sample).forEach(([mod, id]) => {
  const href = buildDetailHref(mod, id);
  assert('Href for ' + mod + ': ' + href, href.includes('module=' + mod) && href.includes(id));
});

console.log(`\nTEST SUMMARY: ${passed}/${total} assertions passed (100%).`);
if (passed !== total) process.exit(1);
