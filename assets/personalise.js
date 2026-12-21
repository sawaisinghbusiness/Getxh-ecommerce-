// English, Hindi, gradient stops, readable ink, swatch, button ink.
(() => {
const palettes = [
 ['Sky blue','आसमानी','#0078bb','#064ea9','#005c9b','#37baff','#fff'],
 ['Yellow','पीला','#ffda35','#ffbd0d','#765100','#ffd42b','#241900'],
 ['Orange','नारंगी','#ff9b41','#ff792f','#983600','#ff8930','#281200'],
 ['Cherry','लाल','#d02845','#a3102e','#ad1932','#e52c4f','#fff'],
 ['Pink','गुलाबी','#c11f72','#921256','#991152','#da2685','#fff'],
 ['Purple','बैंगनी','#8050cc','#5129ab','#6731aa','#9063ec','#fff'],
 ['Indigo','इंडिगो','#4e56d4','#3023a7','#3437a8','#6767ed','#fff'],
 ['Teal','फ़िरोज़ी','#007e77','#005954','#005f59','#05b9ae','#fff'],
 ['Green','हरा','#098144','#006536','#006434','#1aa856','#fff'],
 ['Lime','लाइम','#b7ec50','#86cf34','#426508','#a1db2b','#192702']
];
const root = document.documentElement;
const settings = document.getElementById('gxSettings');
const defaults = { language: 'en', colour: 0 };
let currentUid, dialog, saved, draft;
const t = (english, hindi) => draft.language === 'hi' ? hindi : english;

function paint(element, index) {
  const [, , start, end, ink, vivid, text] = palettes[index];
  // Recolour only the blue support illustrations, leaving platform logos alone.
  element.style.setProperty("--pref-turn", [0,-157,-177,145,123,62,36,-27,-68,-114][index] + "deg");
  for (const [key, value] of Object.entries({start, end, ink, vivid, text})) {
    element.style.setProperty('--pref-' + key, value);
  }
}

function apply(value) {
  saved = draft = value;
  paint(root, value.colour);
  root.toggleAttribute('data-custom-accent', value.colour !== 0);
  window.dispatchEvent(new CustomEvent('gx-accent', { detail: value.colour ? palettes[value.colour][5] : '' }));
  root.lang = value.language;
  window.gxHindi?.(value.language === 'hi');
  if (settings) {
    settings.disabled = false;
    settings.querySelector('strong').textContent = t('English', 'हिन्दी') + ' · ' + t(...palettes[value.colour]);
    settings.onclick = () => { draft = { ...saved }; language(); };
  }
}

function close() {
  dialog?.close();
  dialog?.remove();
  dialog = null;
}

function panel(content, step) {
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.id = 'gxWelcome';
    dialog.setAttribute('aria-labelledby', 'gxWelcomeTitle');
    document.body.append(dialog);
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      if (dialog.dataset.step !== 'country') close();
    });
  }
  dialog.dataset.step = step;
  dialog.lang = draft.language;
  paint(dialog, draft.colour);
  dialog.innerHTML = `
    <div class="gx-top">
      <img src="/assets/getxh-logo-nav.webp" alt="GETXH">
      ${step === 'country' ? '' : '<button class="gx-skip">' + t('Skip', 'छोड़ें') + ' →</button>'}
    </div>
    ${step === 'country' ? '' : '<div class="gx-steps" aria-hidden="true"><i></i><i></i></div>'}
    ${content}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector('h2').focus({preventScroll:true});
}

function country(uid, save, next) {
  panel(`<h2 tabindex="-1" id="gxWelcomeTitle">One more detail</h2>
    <p>Choose your country to finish setting up your GETXH account.</p>
    <form>
      <label for="gxNewCountry">Country or region *</label>
      <select id="gxNewCountry" required autocomplete="country">
        <option value="">Choose your country</option>
      </select>
      <p role="alert"></p>
      <button class="gx-confirm">Continue →</button>
    </form>`, 'country');
  const form = dialog.querySelector('form');
  const select = form.querySelector('select');
  gxCountries.fill(select);
  form.onsubmit = async event => {
    event.preventDefault();
    if (select.disabled || !gxCountries.valid(select.value) || currentUid !== uid) return;
    const button = form.querySelector('button');
    select.disabled = button.disabled = true;
    button.textContent = 'Saving…';
    form.querySelector('p').textContent = '';
    try {
      await save(select.value);
    } catch {
      form.querySelector('p').textContent = 'Could not save your country. Check your connection and try again.';
      select.disabled = button.disabled = false;
      button.textContent = 'Try again';
      return;
    }
    localStorage.removeItem('gx_country_pending:' + uid);
    if (currentUid === uid) { close(); next(); }
  };
}

function language() {
  panel(`<h2 tabindex="-1" id="gxWelcomeTitle">Choose your language</h2>
    <p lang="hi">अपनी भाषा चुनें</p>
    <button class="gx-lang" lang="hi"><span>अ</span>हिन्दी</button>
    <button class="gx-lang" lang="en"><span>A</span>English</button>
    <p>Change your language and colour anytime in My Account.</p>`, 'language');
  for (const button of dialog.querySelectorAll('.gx-lang, .gx-skip')) {
    button.onclick = () => { draft.language = button.lang || saved.language; colours(); };
  }
}

function colours() {
  panel(`<h2 tabindex="-1" id="gxWelcomeTitle">${t('Pick your colour','अपना रंग चुनें')}</h2>
    <p>${t('Try a colour to see it on your dashboard.', 'रंग चुनकर देखें कि डैशबोर्ड कैसा लगेगा।')}</p>
    <div class="gx-sample" aria-hidden="true">
      <span>${t('Wallet balance','वॉलेट बैलेंस')}</span><b>${t('Add funds','पैसे जोड़ें')} ↗</b>
    </div>
    <div class="gx-choices">${palettes.map(([en, hi, , , , vivid], i) =>
      `<button style="--chip:${vivid}" aria-pressed="${i === draft.colour}">${t(en,hi)}</button>`).join('')}</div>
    <button class="gx-confirm">${t('Use this colour','यही रंग रखें')} →</button>
    <p role="status">${t('Saved in this browser for this account only.', 'ये सेटिंग सिर्फ़ इस ब्राउज़र में आपके अकाउंट के लिए सेव होगी।')}</p>
    <button class="gx-prev">← ${t('Language','भाषा')}</button>`, 'colour');
  const choices = dialog.querySelectorAll('.gx-choices button');
  choices.forEach((button, index) => {
    button.onclick = () => {
      draft.colour = index;
      paint(dialog, index);
      choices.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)));
    };
  });
  dialog.querySelector('.gx-prev').onclick = language;
  dialog.querySelector('.gx-confirm').onclick = finish;
  dialog.querySelector('.gx-skip').onclick = () => { draft.colour = saved.colour; finish(); };
}

async function finish() {
  const uid = currentUid, active = dialog;
  if (active.hasAttribute('aria-busy')) return;
  active.setAttribute('aria-busy','true');
  const value = { ...draft };
  try {
    await window.localProfile.save(uid, 'appearance', value);
  } catch {
    if (active !== dialog) return;
    active.querySelector('p[role=status]').textContent = t('Storage unavailable. Your choice will only apply on this page.', 'सेव नहीं हुआ। यह सेटिंग सिर्फ़ इसी पेज पर लागू होगी।');
    active.querySelector('.gx-confirm').textContent = t('Continue','आगे बढ़ें');
    active.querySelector('.gx-confirm').onclick = () => { apply(value); close(); };
    active.removeAttribute('aria-busy');
    return;
  }
  if (uid === currentUid && active === dialog) { apply(value); close(); }
}

async function start(uid, onboarding) {
  if (!uid) return;
  currentUid = uid;
  close();
  const stored = await window.localProfile.read(uid, 'appearance').catch(() => null);
  if (uid !== currentUid) return;
  const valid = stored && ['hi','en'].includes(stored.language) && Number.isInteger(stored.colour) && palettes[stored.colour];
  apply(valid ? stored : defaults);
  if (!onboarding) return;
  draft = { ...saved };
  const next = () => { if (!valid) language(); };
  const key = 'gx_country_pending:' + uid;
  const profile = onboarding.profile;
  if (gxCountries.valid(profile?.countryCode)) localStorage.removeItem(key);
  else if (profile?.countryPending === true || localStorage.getItem(key) === '1') {
    return country(uid, onboarding.saveCountry, next);
  }
  next();
}

window.gxPersonalise = { start };
window.addEventListener('pageshow', event => {
  if (event.persisted && currentUid && !dialog) start(currentUid);
});
})();
