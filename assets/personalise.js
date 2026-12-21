// English, Hindi, gradient stops, readable ink, swatch, button ink.
(() => {
const palettes = [
 ['Sky blue','आसमानी','#0077bc','#055bb5','#005c9b','#35c6ff','#fff'],
 ['Yellow','पीला','#ffe257','#ffb400','#765100','#fff38a','#241900'],
 ['Orange','नारंगी','#ffae50','#ff7729','#983600','#ffcf86','#281200'],
 ['Cherry','लाल','#d02845','#a3102e','#ad1932','#e52c4f','#fff'],
 ['Pink','गुलाबी','#c11f72','#921256','#991152','#da2685','#fff'],
 ['Purple','बैंगनी','#8050cc','#5129ab','#6731aa','#9063ec','#fff'],
 ['Indigo','इंडिगो','#4e56d4','#3023a7','#3437a8','#6767ed','#fff'],
 ['Teal','फ़िरोज़ी','#007e77','#005954','#005f59','#05b9ae','#fff'],
 ['Green','हरा','#098144','#006536','#006434','#1aa856','#fff'],
 ['Lime','लाइम','#b7ec50','#86cf34','#426508','#a1db2b','#192702']
];
const root = document.documentElement;
// Both signed-in menus keep their policy links above this final action.
for (const footer of document.querySelectorAll('#sideMenu > div:last-child, aside.desktop-sidebar > div:last-child')) {
  footer.insertAdjacentHTML('beforeend', `
    <button type="button" class="gx-pref-row" data-preference="language" aria-haspopup="dialog" disabled>
      <span class="material-symbols-outlined" aria-hidden="true">translate</span>
      <span>Language</span><strong></strong>
      <span class="material-symbols-outlined" aria-hidden="true">chevron_right</span>
    </button>`);
}
const settings = document.querySelectorAll('.gx-pref-row[data-preference]');
const defaults = { language: 'en', colour: 0 };
let currentUid, dialog, saved, draft, editing;
const t = (english, hindi) => draft.language === 'hi' ? hindi : english;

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
  for (const button of settings) {
    const isLanguage = button.dataset.preference === 'language';
    button.disabled = false;
    button.children[1].textContent = isLanguage ? t('Language', 'भाषा') : t('Colour', 'रंग');
    button.querySelector('strong').textContent = isLanguage
      ? t('English', 'हिन्दी')
      : value.colour === 0 ? t('Default · Sky blue', 'डिफ़ॉल्ट · आसमानी') : t(...palettes[value.colour]);
  }
}

for (const button of settings) {
  button.onclick = () => {
    editing = true;
    draft = { ...saved };
    if (button.dataset.preference === 'language') language();
    else colours();
  };
}

function close() {
  dialog?.close();
  dialog?.remove();
  dialog = null;
  editing = false;
}

let tapSound;
function playTap() {
  tapSound ??= document.getElementById('balanceSound') || new Audio('/dashboard/balance-toggle.wav');
  tapSound.currentTime = 0;
  tapSound.play().catch(() => {}); // A blocked sound must never delay a choice.
}

function icon(name) {
  return `<span class="material-symbols-outlined" aria-hidden="true">${name}</span>`;
}

function panel(content, step) {
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.id = 'gxWelcome';
    dialog.setAttribute('aria-labelledby', 'gxWelcomeTitle');
    document.body.append(dialog);
    // Capture before a choice replaces the current step. Keyboard clicks work too.
    dialog.addEventListener('click', event => {
      if (event.target.closest('button')) playTap();
    }, true);
    dialog.addEventListener('pointerdown', event => {
      if (event.target.matches('select') && event.isPrimary && event.button === 0) playTap();
    });
    dialog.addEventListener('change', event => {
      if (event.target.matches('select')) playTap();
    });
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      if (dialog.dataset.step !== 'country' && !dialog.hasAttribute('aria-busy')) close();
    });
  }
  dialog.dataset.step = step;
  dialog.toggleAttribute('data-editing', editing);
  dialog.lang = draft.language;
  paint(dialog, draft.colour);
  dialog.classList.toggle('gx-intro', !editing && step !== 'country');
  const back = !editing && step === 'colour'
    ? `<button class="gx-prev">${icon('arrow_back')}${t('Language','भाषा')}</button>` : '';
  const dismiss = editing ? `<button class="gx-cancel">${t('Cancel', 'रद्द करें')}</button>`
    : `<button class="gx-skip">${t('Skip', 'छोड़ें')} ${icon('east')}</button>`;
  dialog.innerHTML = `
    ${step === 'country' ? '' : `<div class="gx-top">${back}${dismiss}</div>`}
    ${editing || step === 'country' ? '' : '<div class="gx-steps" aria-hidden="true"><i></i><i></i></div>'}
    ${content}`;
  if (editing) dialog.querySelector('.gx-cancel').onclick = close;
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
  panel(editing ? `<h2 tabindex="-1" id="gxWelcomeTitle">Choose your language</h2>
    <p lang="hi">अपनी भाषा चुनें</p>
    <button class="gx-lang" lang="hi"><span>अ</span>हिन्दी</button>
    <button class="gx-lang" lang="en"><span>A</span>English</button>
    <p role="status">${t('Your colour will stay the same.', 'आपका चुना हुआ रंग वही रहेगा।')}</p>` : `
    <div class="lang-wrap">
      <div class="langart" aria-hidden="true">
        <div class="sphere"></div>
        <div class="letters"><div class="latin">A</div><div class="deva" lang="hi">अ</div></div>
      </div>
      <div class="headline">
        <h2 id="gxWelcomeTitle" lang="en" tabindex="-1">Choose your language</h2>
        <p lang="hi">अपनी भाषा चुनें</p>
      </div>
      <button class="gx-lang" lang="en"><span aria-hidden="true">A</span>English</button>
      <button class="gx-lang" lang="hi"><span aria-hidden="true">अ</span>हिन्दी</button>
    </div>
    <p class="hint" role="status">${icon('tune')}${t('You can change this in My Account.', 'आप इसे मेरे अकाउंट में बदल सकते हैं।')}</p>`, 'language');
  for (const button of dialog.querySelectorAll('.gx-lang, .gx-skip')) {
    if (button.lang) button.setAttribute('aria-pressed', String(button.lang === draft.language));
    button.onclick = () => {
      draft.language = button.lang || saved.language;
      if (editing) finish();
      else colours();
    };
  }
}

function colours() {
  panel(editing ? `<h2 tabindex="-1" id="gxWelcomeTitle">${t('Pick your colour','अपना रंग चुनें')}</h2>
    <p>${t('Default uses GETXH sky blue.', 'डिफ़ॉल्ट में GETXH का आसमानी रंग रहेगा।')}</p>
    <div class="gx-sample" aria-hidden="true">
      <span>${t('Wallet balance','वॉलेट बैलेंस')}</span><b>${t('Add funds','पैसे जोड़ें')} ↗</b>
    </div>
    <div class="gx-choices">${palettes.map(([en, hi], i) =>
      `<button style="--chip:${gradient(i)}" aria-pressed="${i === draft.colour}">${i === 0 ? t('Default','डिफ़ॉल्ट') : t(en,hi)}</button>`).join('')}</div>
    <button class="gx-confirm">${t('Use this colour','यही रंग रखें')} →</button>
    <p role="status">${t('Saved in this browser for this account only.', 'ये सेटिंग सिर्फ़ इस ब्राउज़र में आपके अकाउंट के लिए सेव होगी।')}</p>
    ` : `
    <div class="colour-wrap">
      <h2 id="gxWelcomeTitle" tabindex="-1">${t('Make it yours','अपना रंग चुनें')}</h2>
      <p>${t('Pick a colour to preview your wallet.', 'रंग चुनकर देखें आपका वॉलेट कैसा लगेगा।')}</p>
      <div class="sample" aria-hidden="true">
        <div>
          <small>${icon('account_balance_wallet')}${t('Wallet balance','वॉलेट बैलेंस')}</small>
          <div class="gx-dots"><i></i><i></i><i></i></div>
        </div>
        <b>${t('Add funds','पैसे जोड़ें')}${icon('north_east')}</b>
      </div>
      <div class="gx-choices" role="group" aria-label="${t('Colour','रंग')}">
        ${palettes.map(([en, hi], i) => `
          <button class="swatch" style="--chip:${gradient(i)}" aria-pressed="${i === draft.colour}">
            ${t(en, hi)}${i ? '' : `<em>${t('Default','डिफ़ॉल्ट')}</em>`}
          </button>`).join('')}
      </div>
    </div>
    <button class="gx-confirm">${t('Use this colour','यही रंग रखें')} ${icon('east')}</button>
    <p class="hint" role="status">${icon('smartphone')}${t('Only on this browser, for this account.', 'सिर्फ़ इस ब्राउज़र में आपके अकाउंट के लिए।')}</p>`, 'colour');
  const choices = dialog.querySelectorAll('.gx-choices button');
  choices.forEach((button, index) => {
    button.onclick = () => {
      draft.colour = index;
      paint(dialog, index);
      choices.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)));
    };
  });
  dialog.querySelector('.gx-confirm').onclick = finish;
  if (!editing) {
    dialog.querySelector('.gx-prev').onclick = language;
    dialog.querySelector('.gx-skip').onclick = () => { draft.colour = defaults.colour; finish(); };
  }
}

async function finish() {
  const uid = currentUid, active = dialog;
  if (active.hasAttribute('aria-busy')) return;
  active.setAttribute('aria-busy','true');
  active.querySelectorAll('button').forEach(button => { button.disabled = true; });
  const value = { ...draft };
  try {
    await window.localProfile.save(uid, 'appearance', value);
  } catch {
    if (active !== dialog) return;
    active.querySelector('p[role=status]').textContent = t('Storage unavailable. Your choice will only apply on this page.', 'सेव नहीं हुआ। यह सेटिंग सिर्फ़ इसी पेज पर लागू होगी।');
    const proceed = active.querySelector('.gx-confirm') || document.createElement('button');
    proceed.className = 'gx-confirm';
    proceed.disabled = false;
    proceed.textContent = t('Continue','आगे बढ़ें');
    proceed.onclick = () => { apply(value); close(); };
    active.append(proceed);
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
