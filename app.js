/* سُفرة · app — state, storage, router, shared UI, language.
   Plain JS, no build step, no dependencies. */

var S = (function () {
  const KEY = 'sufra.demo.v3';
  const views = {};
  let state = null;
  let tickers = [];
  let sheetOpen = false;

  /* ---------------- state ---------------- */
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return SUFRA.seed();
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 2 || !Array.isArray(parsed.orders)) return SUFRA.seed();
      return parsed;
    } catch (e) {
      return SUFRA.seed();
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function reset() {
    state = SUFRA.seed();
    SUFRA.i18n.apply(state.lang);
    save();
    render();
    toast(t('adm.reset.toast'));
  }

  /* ---------------- language ---------------- */
  function t(key, vars) { return SUFRA.i18n.t(key, vars); }
  function L(v) { return L2(v); }
  function L2(v) {
    if (v && typeof v === 'object' && !Array.isArray(v)) return v[SUFRA.i18n.lang] || v.en || v.ar || '';
    return v == null ? '' : v;
  }
  function setLang(lang) {
    state.lang = lang === 'ar' ? 'ar' : 'en';
    SUFRA.i18n.apply(state.lang);
    save();
    applyStatic();
    render();
  }
  /* fills every element carrying data-i18n / data-i18n-ph */
  function applyStatic() {
    els('[data-i18n]').forEach(n => { n.textContent = t(n.getAttribute('data-i18n')); });
    els('[data-i18n-ph]').forEach(n => { n.setAttribute('placeholder', t(n.getAttribute('data-i18n-ph'))); });
    els('[data-i18n-aria]').forEach(n => { n.setAttribute('aria-label', t(n.getAttribute('data-i18n-aria'))); });
  }

  /* ---------------- small helpers ---------------- */
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  function el(sel, root) { return (root || document).querySelector(sel); }
  function els(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  let toastT = null;
  function toast(msg) {
    const node = el('#toast');
    node.textContent = msg;
    node.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => node.classList.remove('on'), 2600);
  }

  /* ---------------- sheet ---------------- */
  function openSheet(title, bodyHTML, footHTML, onMount) {
    el('#sheetTitle').textContent = title;
    el('#sheetBody').innerHTML = bodyHTML;
    el('#sheetFoot').innerHTML = footHTML || '';
    el('#sheetWrap').hidden = false;
    sheetOpen = true;
    document.body.style.overflow = 'hidden';
    el('#sheet').scrollTop = 0;
    el('#sheetBody').scrollTop = 0;
    if (onMount) onMount(el('#sheet'));
  }
  function closeSheet() {
    el('#sheetWrap').hidden = true;
    sheetOpen = false;
    document.body.style.overflow = '';
  }

  /* ---------------- cart ---------------- */
  const cart = {
    items() { return state.cart; },
    count() { return state.cart.reduce((s, i) => s + i.qty, 0); },
    subtotal() { return state.cart.reduce((s, i) => s + i.price * i.qty, 0); },
    qty(id) { const l = state.cart.find(i => i.id === id); return l ? l.qty : 0; },
    add(id, qty, note) {
      const it = SUFRA.item(id);
      if (!it) return;
      const line = state.cart.find(i => i.id === id);
      if (line) { line.qty += (qty || 1); if (note) line.note = note; }
      else state.cart.push({ id, price: it.price, prep: it.prep, qty: qty || 1, note: note || '' });
      save(); paintChrome();
    },
    setQty(id, q) {
      const line = state.cart.find(i => i.id === id);
      if (!line) return;
      line.qty = q;
      if (line.qty <= 0) state.cart = state.cart.filter(i => i.id !== id);
      save(); paintChrome();
    },
    clear() { state.cart = []; save(); paintChrome(); }
  };

  /* ---------------- chrome (badge, nav, language) ---------------- */
  function paintChrome() {
    const n = cart.count();
    const badge = el('#cartN');
    if (badge) { badge.textContent = SUFRA.i18n.num(n); badge.style.display = n ? 'grid' : 'none'; }
    const tb = el('#tabBadge');
    if (tb) { tb.textContent = SUFRA.i18n.num(n); tb.hidden = !n; }

    const brand = el('.brand-name');
    if (brand) brand.textContent = L(SUFRA.brand.name);
    const footLogo = el('.foot-logo');
    if (footLogo) footLogo.textContent = L(SUFRA.brand.name);

    const session = state && state.session ? state.customers.find(c => c.phone === state.session) : null;
    const login = el('.mainnav a[data-nav="login"]');
    if (login) {
      login.style.display = session ? 'none' : '';
      login.href = '#/login';
    }
    const langBtn = el('#langBtn');
    if (langBtn) langBtn.textContent = t('lang.switch');
  }

  function paintNav(routeName) {
    els('.mainnav a').forEach(a => a.classList.toggle('on', a.getAttribute('data-nav') === routeName));
    els('.tabbar a, .tabbar button').forEach(a => {
      const tb = a.getAttribute('data-tab');
      a.classList.toggle('on', tb === routeName || (tb === 'home' && routeName === 'store'));
    });
    const role = routeName === 'kitchen' ? 'kitchen' : routeName === 'courier' ? 'courier'
      : routeName === 'admin' ? 'admin' : 'store';
    els('.demobar-links a').forEach(a => a.classList.toggle('on', a.getAttribute('data-role') === role));
    document.body.classList.toggle('kds-mode', routeName === 'kitchen');
    const staff = ['kitchen', 'courier', 'admin'].indexOf(routeName) >= 0;
    el('#tabbar').style.display = staff ? 'none' : '';
  }

  /* ---------------- router ---------------- */
  function parse() {
    const h = (location.hash || '#/').replace(/^#\/?/, '');
    const parts = h.split('/').filter(Boolean);
    return { name: parts[0] || 'store', arg: parts[1] ? decodeURIComponent(parts[1]) : null };
  }

  function render() {
    const r = parse();
    const fn = views[r.name] || views.store;
    tickers = [];
    if (sheetOpen && r.name !== 'store') closeSheet();
    paintNav(r.name);
    const view = el('#view');
    view.className = 'view' + (r.name === 'kitchen' ? ' full' : '');
    try {
      fn(view, r.arg);
    } catch (e) {
      view.innerHTML = '<div class="wrap" style="padding:40px 16px"><h2>Error</h2><p class="mono">' + esc(e.message) + '</p></div>';
      console.error(e);
    }
    paintChrome();
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  function go(hash) {
    if (location.hash === hash) { render(); return; }
    location.hash = hash;
  }

  function tick(fn) { tickers.push(fn); }

  /* ---------------- boot ---------------- */
  function boot() {
    state = load();
    SUFRA.i18n.apply(state.lang || 'en');
    save();
    el('#sheetClose').addEventListener('click', closeSheet);
    el('#sheetScrim').addEventListener('click', closeSheet);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheetOpen) closeSheet(); });
    el('#cartBtn').addEventListener('click', () => views.openCart && views.openCart());
    el('#tabCart').addEventListener('click', () => views.openCart && views.openCart());
    const langBtn = el('#langBtn');
    if (langBtn) langBtn.addEventListener('click', () => setLang(SUFRA.i18n.lang === 'ar' ? 'en' : 'ar'));
    window.addEventListener('hashchange', render);
    window.addEventListener('storage', e => {
      if (e.key === KEY) { state = load(); SUFRA.i18n.apply(state.lang || 'en'); applyStatic(); render(); }
    });
    setInterval(() => {
      if (document.hidden) return;
      tickers.forEach(fn => { try { fn(); } catch (err) {} });
    }, 1000);
    applyStatic();
    render();
  }

  return {
    get state() { return state; },
    set state(v) { state = v; },
    load, save, reset, esc, el, els, toast, openSheet, closeSheet, cart,
    paintChrome, render, go, tick, views, setLang, applyStatic,
    t, L, num: (n) => SUFRA.i18n.num(n), money: (n) => SUFRA.i18n.money(n),
    clock: (ts) => SUFRA.i18n.clock(ts), dateTime: (ts) => SUFRA.i18n.dateTime(ts),
    lang: () => SUFRA.i18n.lang,
    tickers: () => tickers,
    boot
  };
})();

document.addEventListener('DOMContentLoaded', S.boot);
