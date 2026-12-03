// Turns the admin's services catalogue (Firestore app_config/services_catalog)
// into the public list shown on /services/ and the platform pages.
// Only public fields are kept: no provider, admin details or internal categories.
(function (root) {
  var CATALOG_URL = 'https://firestore.googleapis.com/v1/projects/getxh-42588/databases/(default)/documents/app_config/services_catalog';
  var HIDDEN_CATEGORIES = ['api-user', 'for-bulk-user'];

  function platformOf(id) {
    id = String(id || '').toLowerCase();
    if (id.indexOf('yt-') === 0) return 'youtube';
    if (id.indexOf('fb-') === 0) return 'facebook';
    if (id.indexOf('tg-') === 0) return 'telegram';
    if (id.indexOf('wa-') === 0) return 'whatsapp';
    return 'instagram';
  }
  function isHiddenCategory(c) {
    return HIDDEN_CATEGORIES.indexOf(c.id) !== -1 || /don'?t\s*buy|bulk/i.test(c.label || '');
  }
  function detailsOf(s) {
    var out = [];
    var labelled = [['startTime', '⏱ Start time: '], ['speed', '🚄 Speed: '], ['quality', '👑 Quality: '], ['drop', '📉 Drop: '], ['refill', '♻ Refill: ']];
    labelled.forEach(function (pair) { if (s[pair[0]]) out.push(pair[1] + s[pair[0]]); });
    var extra = Array.isArray(s.d) ? s.d : Array.isArray(s.details) ? s.details : [];
    return out.concat(extra.map(String));
  }
  function publicCatalog(categories, services) {
    var cats = [], svcs = {};
    (categories || []).forEach(function (c) {
      if (!c || !c.id || isHiddenCategory(c)) return;
      var list = ((services || {})[c.id] || []).filter(function (s) {
        return s && s.status !== 'inactive' && !s.freeOffer && s.name && isFinite(+s.price);
      }).map(function (s) {
        return { id: s.id, name: String(s.name), price: +s.price, min: +s.min || 0, max: +s.max || 0, d: detailsOf(s) };
      });
      if (!list.length) return;
      cats.push({ id: c.id, label: String(c.label || c.id), p: c.p || platformOf(c.id) });
      svcs[c.id] = list;
    });
    return { cats: cats, svcs: svcs };
  }
  function fromFirestore(v) {
    if (!v) return null;
    if ('mapValue' in v) { var o = {}; var f = v.mapValue.fields || {}; for (var k in f) o[k] = fromFirestore(f[k]); return o; }
    if ('arrayValue' in v) return (v.arrayValue.values || []).map(fromFirestore);
    if ('integerValue' in v) return Number(v.integerValue);
    if ('doubleValue' in v) return v.doubleValue;
    if ('stringValue' in v) return v.stringValue;
    if ('booleanValue' in v) return v.booleanValue;
    return null;
  }
  function loadLiveCatalog(fetchFn) {
    fetchFn = fetchFn || root.fetch;
    return fetchFn(CATALOG_URL).then(function (r) {
      if (!r.ok) throw new Error('Catalogue request failed: ' + r.status);
      return r.json();
    }).then(function (doc) {
      var data = fromFirestore({ mapValue: { fields: doc.fields || {} } });
      var result = publicCatalog(data.categories, data.services);
      return result.cats.length ? result : null;
    });
  }
  var api = { publicCatalog: publicCatalog, loadLiveCatalog: loadLiveCatalog };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GETXH_CATALOG = api;
})(typeof window !== 'undefined' ? window : globalThis);
