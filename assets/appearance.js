// English, Hindi, gradient stops, readable ink, swatch, button ink.
(() => {
const palettes = [
 ['Sky blue','आसमानी','#0077bc','#055bb5','#005c9b','#35c6ff','#fff'],
 ['Yellow','पीला','#ffe257','#ffb400','#765100','#fff38a','#241900'],
 ['Orange','नारंगी','#ffae50','#ff7729','#983600','#ffcf86','#281200'],
 ['Cherry','चेरी','#d02845','#a3102e','#ad1932','#e52c4f','#fff'],
 ['Pink','गुलाबी','#c11f72','#921256','#991152','#da2685','#fff'],
 ['Purple','बैंगनी','#8050cc','#5129ab','#6731aa','#9063ec','#fff'],
 ['Indigo','इंडिगो','#4e56d4','#3023a7','#3437a8','#6767ed','#fff'],
 ['Teal','फ़िरोज़ी','#007e77','#005954','#005f59','#05b9ae','#fff'],
 ['Green','हरा','#098144','#006536','#006434','#1aa856','#fff'],
 ['Lime','लाइम','#b7ec50','#86cf34','#426508','#a1db2b','#192702'],
 ['Red','लाल','#cc281c','#a40e08','#ac1c12','#ff6043','#fff'],
 ['Royal blue','रॉयल ब्लू','#295ded','#1436b8','#1645be','#659cff','#fff'],
 ['Aqua','एक्वा','#5df3eb','#03c1cb','#00636b','#aafffc','#012d35'],
 ['Gold','सुनहरा','#f7c755','#d69724','#774b00','#ffe59a','#291a00'],
 ['Brown','भूरा','#955a37','#5c311f','#733d21','#cb9261','#fff'],
 ['Coral','कोरल','#ff9c87','#ff715e','#a83120','#ffc7b8','#35100b']
];
const root = document.documentElement;
// Mirror the sky blue button's bright leading edge, midtones and deeper finish.
function gradient(index) {
  const [, , start, end, , vivid] = palettes[index];
  const finish = index ? `color-mix(in srgb,${end} 88%,black)` : '#0648a0';
  return `linear-gradient(112deg,${vivid},${start} min(17%,18px),${end} 88%,${finish})`;
}

function paint(element, index) {
  element.style.setProperty('--pref-fill', gradient(index));
  const [, , start, end, ink, vivid, text] = palettes[index];
  // Recolour only the blue support illustrations, leaving platform logos alone.
  element.style.setProperty("--pref-turn", [0,-157,-177,145,123,62,36,-27,-68,-114,155,16,-22,-164,-177,165][index] + "deg");
  for (const [key, value] of Object.entries({start, end, ink, vivid, text})) {
    element.style.setProperty('--pref-' + key, value);
  }
}


// Only the palette index is mirrored. The signed-in profile is authoritative.
const key = uid => 'gx_accent:' + uid;
const valid = index => Number.isInteger(index) && index >= 0 && index < palettes.length;
let confirmed = false;
function display(index) {
  paint(root, index);
  root.toggleAttribute('data-custom-accent', index !== 0);
  window.dispatchEvent(new CustomEvent('gx-accent', { detail: index ? palettes[index][5] : '' }));
}
function restore() {
  let uid;
  try {
    uid = localStorage.getItem('getxh_current_user_uid') || localStorage.getItem('gx_last_uid');
    if (!uid) return;
    const cached = localStorage.getItem(key(uid));
    if (cached !== null && valid(Number(cached))) {
      display(Number(cached));
      return;
    }
  } catch { return; }

  // Upgrade existing profiles and restore after logout clears localStorage.
  // Bound the wait if IndexedDB is blocked. Never wait for Firebase to paint.
  root.setAttribute('data-accent-pending', '');
  const reveal = () => root.removeAttribute('data-accent-pending');
  // Start the fail-safe after parsing, so a slow stylesheet cannot exhaust it.
  let timeout;
  const guard = () => { timeout = setTimeout(reveal, 2500); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', guard, { once:true });
  else guard();
  window.localProfile.read(uid, 'appearance').then(value => {
    if (!confirmed && valid(value?.colour)) display(value.colour);
  }).catch(() => {}).finally(() => {
    document.removeEventListener('DOMContentLoaded', guard);
    clearTimeout(timeout);
    reveal();
  });
}
function confirmAccent(uid, index, persist) {
  confirmed = true;
  display(index);
  root.removeAttribute('data-accent-pending');
  if (persist) {
    try { localStorage.setItem(key(uid), String(index)); } catch { /* IndexedDB still works. */ }
  }
}
window.gxAppearance = { palettes, gradient, paint, confirmAccent };
restore();
window.addEventListener('pageshow', event => {
  if (event.persisted) restore();
});
})();
