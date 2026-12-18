/* سُفرة · app — state, storage, router, shared UI.
   Plain JS, no build step, no dependencies. */

var S = (function () {
  const KEY = 'sufra.demo.v2';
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
      if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.orders)) return SUFRA.seed();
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
    save();
    render();
    toast('تمت إعادة النموذج لبياناته الأولى');
  }

  /* ---------------- small helpers ---------------- */
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  function el(sel, root) { return (root || document).querySelector(sel); }
  function els(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  let toastT = null;
  function toast(msg) {
    const t = el('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('on'), 2600);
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
      else state.cart.push({ id, name: it.name, price: it.price, prep: it.prep, qty: qty || 1, note: note || '' });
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

  /* ---------------- chrome (badge, nav) ---------------- */
  function paintChrome() {
    const n = cart.count();
    const badge = el('#cartN');
    if (badge) { badge.textContent = SUFRA.num(n); badge.style.display = n ? 'grid' : 'none'; }
    const tb = el('#tabBadge');
    if (tb) { tb.textContent = SUFRA.num(n); tb.hidden = !n; }
    const session = state && state.session ? state.customers.find(c => c.phone === state.session) : null;
    const login = el('.mainnav a[data-nav="login"]');
    if (login) {
      login.style.display = session ? 'none' : '';
      login.textContent = 'دخول';
      login.href = '#/login';
    }
  }

  function paintNav(routeName) {
    const map = { store: '#/', track: '#/track', account: '#/account', login: '#/login', book: '#/book' };
    els('.mainnav a').forEach(a => a.classList.toggle('on', a.getAttribute('data-nav') === routeName));
    els('.tabbar a, .tabbar button').forEach(a => {
      const t = a.getAttribute('data-tab');
      a.classList.toggle('on', t === routeName || (t === 'home' && routeName === 'store'));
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
      view.innerHTML = '<div class="wrap" style="padding:40px 16px"><h2>حصل خطأ في العرض</h2><p class="mono">' + esc(e.message) + '</p></div>';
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
    save();
    el('#sheetClose').addEventListener('click', closeSheet);
    el('#sheetScrim').addEventListener('click', closeSheet);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheetOpen) closeSheet(); });
    el('#cartBtn').addEventListener('click', () => views.openCart && views.openCart());
    el('#tabCart').addEventListener('click', () => views.openCart && views.openCart());
    window.addEventListener('hashchange', render);
    window.addEventListener('storage', e => {
      if (e.key === KEY) { state = load(); render(); }
    });
    setInterval(() => {
      if (document.hidden) return;
      tickers.forEach(fn => { try { fn(); } catch (err) {} });
    }, 1000);
    render();
  }

  return {
    get state() { return state; },
    set state(v) { state = v; },
    load, save, reset, esc, el, els, toast, openSheet, closeSheet, cart,
    paintChrome, render, go, tick, views, tickers: () => tickers,
    boot
  };
})();

document.addEventListener('DOMContentLoaded', S.boot);
