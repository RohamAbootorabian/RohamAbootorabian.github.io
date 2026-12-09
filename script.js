// Theme and language are both applied by the inline script in <head> before
// first paint, so neither flashes the wrong value on load.
const root = document.documentElement;
const themeBtn = document.getElementById('themeToggle');
const langBtn = document.getElementById('langToggle');
const media = window.matchMedia('(prefers-color-scheme: dark)');
const themeColor = document.getElementById('themeColorMeta');

// Storage can throw in restricted contexts. Preferences are a convenience,
// so a failed read or write is ignored rather than allowed to stop the page.
const store = {
  get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* not saved */ } },
};

/* ---------- Language ---------- */

function currentLang() {
  return root.getAttribute('lang') === 'fa' ? 'fa' : 'en';
}

function applyLanguage(lang) {
  const dict = TRANSLATIONS[lang];
  if (!dict) return;

  // A stale cached i18n.js would leave English text sitting inside an RTL
  // layout. Surface that in the console instead of failing silently.
  const missing = [];
  document.querySelectorAll('[data-i18n], [data-i18n-html], [data-i18n-aria], [data-i18n-alt], [data-i18n-content]')
    .forEach((el) => {
      ['i18n', 'i18nHtml', 'i18nAria', 'i18nAlt', 'i18nContent'].forEach((prop) => {
        const key = el.dataset[prop];
        if (key && dict[key] == null) missing.push(key);
      });
    });
  if (missing.length) {
    console.warn(`[i18n] ${missing.length} untranslated key(s) for "${lang}" — ` +
                 `you may be running a cached i18n.js:`, [...new Set(missing)]);
  }

  root.setAttribute('lang', lang);
  root.setAttribute('dir', lang === 'fa' ? 'rtl' : 'ltr');

  // Plain text
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const v = dict[el.dataset.i18n];
    if (v != null) el.textContent = v;
  });

  // Strings containing markup (<span>, <code>, <strong>, <br>)
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const v = dict[el.dataset.i18nHtml];
    if (v != null) el.innerHTML = v;
  });

  // Accessible names, image descriptions, and meta tags
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const v = dict[el.dataset.i18nAria];
    if (v != null) el.setAttribute('aria-label', v);
  });
  document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
    const v = dict[el.dataset.i18nAlt];
    if (v != null) el.setAttribute('alt', v);
  });
  document.querySelectorAll('[data-i18n-content]').forEach((el) => {
    const v = dict[el.dataset.i18nContent];
    if (v != null) el.setAttribute('content', v);
  });

  // The theme button's label lives in the same dictionary, so refresh it too,
  // and restamp the two values the translated strings just overwrote.
  syncThemeLabel();
  stampYear();
  stampSystemCount();
}

langBtn.addEventListener('click', () => {
  const next = currentLang() === 'fa' ? 'en' : 'fa';
  store.set('lang', next);
  applyLanguage(next);
});

/* ---------- Theme ---------- */

// The browser chrome colour follows the page, not just the OS setting.
// Values match --paper in styles.css.
function syncThemeColor() {
  if (!themeColor) return;
  themeColor.setAttribute('content', root.getAttribute('data-theme') === 'dark' ? '#071d26' : '#eef1f2');
}

function syncThemeLabel() {
  const isDark = root.getAttribute('data-theme') === 'dark';
  const dict = TRANSLATIONS[currentLang()];
  themeBtn.setAttribute('aria-label', isDark ? dict['theme.toLight'] : dict['theme.toDark']);
  themeBtn.setAttribute('aria-pressed', String(isDark));
}

themeBtn.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  store.set('theme', next);
  syncThemeLabel();
  syncThemeColor();
});

// Follow the OS theme until the user picks one explicitly
media.addEventListener('change', (e) => {
  if (store.get('theme')) return;
  root.setAttribute('data-theme', e.matches ? 'dark' : 'light');
  syncThemeLabel();
  syncThemeColor();
});

/* ---------- Footer year ---------- */
// Localised digits so the Persian page doesn't mix numeral systems
function stampYear() {
  const el = document.getElementById('year');
  if (!el) return;
  const now = new Date();
  el.textContent = currentLang() === 'fa'
    // Real Jalali calendar conversion — subtracting 621 is wrong for Jan–Mar
    ? new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric' }).format(now)
    : String(now.getFullYear());
}

/* ---------- The count in the opening line ----------
   The headline counts the systems, so it reads the number off the index
   rather than hardcoding it: adding the eighth project updates the
   sentence instead of quietly making it a lie. Written as a word, since a
   numeral in the middle of a display line reads as a statistic. */
const NUMBER_WORDS = {
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight',
       'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen',
       'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'],
  fa: ['صفر', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه', 'ده',
       'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده',
       'هجده', 'نوزده', 'بیست']
};

function stampSystemCount() {
  const el = document.getElementById('systemCount');
  if (!el) return;
  const n = document.querySelectorAll('.index__row').length;
  const lang = currentLang();
  const words = NUMBER_WORDS[lang];

  // Past the word list, fall back to digits in the page's own numerals
  el.textContent = words[n] || new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : 'en-US').format(n);
}

// The opening sentence capitalises the count in English, and Persian has no
// capitals to set. Handled in CSS rather than by uppercasing the string, so
// the word the screen reader gets is the word in the dictionary.

/* ---------- Masthead border appears once you scroll ---------- */
const masthead = document.querySelector('.masthead');
const onScroll = () => masthead.classList.toggle('is-scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Boot ---------- */
// The HTML ships in English, so only rewrite the DOM when Persian is active.
if (currentLang() === 'fa') {
  applyLanguage('fa');
} else {
  syncThemeLabel();
  stampYear();
  stampSystemCount();
}
