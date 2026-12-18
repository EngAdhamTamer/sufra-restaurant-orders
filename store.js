/* سُفرة · store — the customer side: menu, chef's pick, cart, checkout with the
   live kitchen estimate, order tracking, table booking, login and account.
   Every string goes through S.t(); menu and area names through S.L(). */

(function () {
  const esc = (s) => S.esc(s);
  const el = (s, r) => S.el(s, r);
  const els = (s, r) => S.els(s, r);
  const t = (k, v) => S.t(k, v);
  const L = (v) => S.L(v);
  const num = (n) => S.num(n);
  const money = (n) => S.money(n);
  const clock = (ts) => S.clock(ts);
  const dateTime = (ts) => S.dateTime(ts);
  const itemName = (line) => SUFRA.itemName(line);

  const draft = {
    mode: 'delivery', sched: 'now', slot: null, zone: 'z2', pay: 'cash',
    name: '', phone: '', street: '', building: '', floor: '', addrNote: ''
  };

  /* a typical order, used for the "now" estimate shown before anything is chosen */
  function referenceOrder() {
    const it = SUFRA.item('m1');
    return { items: [{ id: it.id, prep: it.prep, qty: 1, price: it.price }], type: 'delivery', zone: 'z2' };
  }

  function candidate() {
    const items = S.state.cart.map(l => ({ id: l.id, prep: l.prep, qty: l.qty, price: l.price }));
    return { items: items.length ? items : referenceOrder().items, type: draft.mode, zone: draft.zone };
  }

  function sessionCustomer() {
    return S.state.session ? S.state.customers.find(c => c.phone === S.state.session) : null;
  }

  /* ---------------- storefront ---------------- */
  S.views.store = function (view) {
    const st = S.state;
    const load = SUFRA.engine.load(st);
    const ref = SUFRA.engine.nowQuote(st, referenceOrder());
    const chef = SUFRA.menu.filter(m => m.chef);
    const pick = chef[0];
    const heroDishes = ['m1', 'm4', 'm10'].map(id => SUFRA.menu.find(m => m.id === id)).filter(Boolean);

    view.innerHTML = `
    <section class="hero">
      <div class="hero-bg" aria-hidden="true"><span class="hero-glow"></span><span class="hero-grain"></span></div>
      <div class="hero-in">
        <div class="hero-copy">
          <span class="hero-badge"><i></i>${esc(t('hero.badge', { hours: L(SUFRA.brand.hours) }))}</span>
          <h1>${esc(t('hero.h1a'))} <em>${esc(t('hero.h1b'))}</em></h1>
          <p class="hero-lede">${esc(t('hero.lede'))}</p>
          <div class="hero-cta">
            <a class="btn btn-brand" href="#menu">${esc(t('hero.cta.menu'))}</a>
            <a class="btn btn-ghost" href="#/book">${esc(t('hero.cta.book'))}</a>
          </div>
          <div class="hero-stats">
            <div><b id="heroEta">${num(ref.etaMin)} ${esc(t('unit.min.short'))}</b><span>${esc(t('hero.stat1'))}</span></div>
            <div><b>${num(load.stations)}</b><span>${esc(t('hero.stat2'))}</span></div>
            <div><b>${esc(t('brand.hours.short'))}</b><span>${esc(t('hero.stat3'))}</span></div>
          </div>
        </div>
        <aside class="hero-aside" aria-label="${esc(t('hero.aside.h'))}">
          <p class="hero-aside-h">${esc(t('hero.aside.h'))}</p>
          ${heroDishes.map(d => `<a class="hero-dish" href="#menu">
            <img src="${d.img}" alt="${esc(L(d.name))}" width="112" height="112" loading="lazy">
            <span class="hd-name">${esc(L(d.name))}</span>
            <span class="hd-price">${money(d.price)}</span>
          </a>`).join('')}
          <a class="hero-aside-link" href="#menu">${esc(t('hero.aside.link'))}</a>
        </aside>
      </div>
    </section>

    <div class="wrap">
      <div class="kcard ${load.busy ? 'busy' : ''}" id="kcard">
        <div class="kcard-top">
          <span class="kcard-live"><i></i>${esc(t('kcard.live'))}</span>
          <span class="kcard-eta">${esc(t('kcard.eta'))} <b id="kEta">${num(ref.etaMin)} ${esc(t('unit.min.short'))}</b></span>
        </div>
        <div class="kbar"><i id="kBar" style="width:${Math.min(100, Math.round(load.loadPct * 100))}%"></i></div>
        <div class="kcard-foot">
          <span id="kQueue">${esc(t('kcard.queue', { n: num(load.tickets), m: num(load.queuedMin) }))}</span>
          <span id="kLoad">${esc(t('kcard.load', { p: num(Math.round(load.loadPct * 100)) }))}</span>
        </div>
        <p class="kcard-note" id="kNote">${esc(load.busy ? t('kcard.note.busy') : t('kcard.note.ok', { s: num(load.stations) }))}</p>
      </div>
    </div>

    <section class="sec">
      <div class="wrap">
        <div class="sec-h">
          <div>
            <p class="eyebrow">${esc(t('chef.eyebrow'))}</p>
            <h2>${esc(t('chef.title'))}</h2>
          </div>
        </div>
        ${chefCard(pick)}
      </div>
    </section>

    <div class="cats" id="cats">
      <div class="cats-in">
        ${SUFRA.cats.map((c, i) => `<button class="chip ${i === 0 ? 'on' : ''}" type="button" data-cat="${c.id}">${esc(t('menu.' + c.id))}
          <span class="n">${num(SUFRA.menu.filter(m => c.id === 'all' || m.cat === c.id).length)}</span></button>`).join('')}
      </div>
    </div>

    <div id="menu">${menuHTML('all')}</div>

    <section class="band">
      <div class="band-in">
        <div>
          <h2>${esc(t('how.title'))}</h2>
          <p>${esc(t('how.sub'))}</p>
        </div>
        <a class="btn btn-line btn-sm" href="#/kitchen">${esc(t('how.kitchen'))}</a>
      </div>
      <div class="wrap" style="padding-bottom:26px">
        <div class="steps">
          <div class="step"><span class="n">01</span><div><h3>${esc(t('how.s1.t'))}</h3><p>${esc(t('how.s1.d'))}</p></div></div>
          <div class="step"><span class="n">02</span><div><h3>${esc(t('how.s2.t'))}</h3><p>${esc(t('how.s2.d'))}</p></div></div>
          <div class="step"><span class="n">03</span><div><h3>${esc(t('how.s3.t'))}</h3><p>${esc(t('how.s3.d'))}</p></div></div>
        </div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <div class="bookcard">
          <div>
            <p class="eyebrow">${esc(t('book.teaser.eyebrow'))}</p>
            <h2>${esc(t('book.teaser.title'))}</h2>
            <p>${esc(t('book.teaser.body', { n: num(SUFRA.tables.count) }))}</p>
          </div>
          <a class="btn btn-dark" href="#/book">${esc(t('hero.cta.book'))}</a>
        </div>
      </div>
    </section>`;

    els('[data-cat]', view).forEach(btn => btn.addEventListener('click', () => {
      els('[data-cat]', view).forEach(b => b.classList.remove('on'));
      btn.classList.add('on');
      el('#menu', view).innerHTML = menuHTML(btn.getAttribute('data-cat'));
    }));

    S.tick(() => {
      const st2 = S.state;
      const r = SUFRA.engine.nowQuote(st2, referenceOrder());
      const l = SUFRA.engine.load(st2);
      const a = el('#heroEta'); if (a) a.textContent = num(r.etaMin) + ' ' + t('unit.min.short');
      const b = el('#kEta'); if (b) b.textContent = num(r.etaMin) + ' ' + t('unit.min.short');
      const bar = el('#kBar'); if (bar) bar.style.width = Math.min(100, Math.round(l.loadPct * 100)) + '%';
      const q = el('#kQueue'); if (q) q.textContent = t('kcard.queue', { n: num(l.tickets), m: num(l.queuedMin) });
      const ld = el('#kLoad'); if (ld) ld.textContent = t('kcard.load', { p: num(Math.round(l.loadPct * 100)) });
      const kc = el('#kcard'); if (kc) kc.classList.toggle('busy', l.busy);
    });
  };

  function chefCard(pick) {
    if (!pick) return '';
    return `<article class="chefcard">
      <img src="${pick.img}" alt="${esc(L(pick.name))}" width="640" height="480">
      <div class="chefcard-body">
        <span class="chef-tag">${esc(t('chef.tag'))}</span>
        <h3>${esc(L(pick.name))}</h3>
        <p class="chef-note">&laquo;${esc(L(pick.chefNote))}&raquo;</p>
        <div class="chef-foot">
          <span class="chef-price">${money(pick.price)}</span>
          <span class="chef-prep">${esc(t('menu.prep', { n: num(pick.prep) }))}</span>
          <button class="btn btn-brand btn-sm" type="button" data-act="open-item" data-id="${pick.id}">${esc(t('chef.add'))}</button>
        </div>
      </div>
    </article>`;
  }

  function menuHTML(cat) {
    const out = S.state.out || {};
    return SUFRA.menu.filter(m => cat === 'all' || m.cat === cat).map(m => {
      const q = S.cart.qty(m.id);
      const soldOut = !!out[m.id];
      return `<article class="item ${soldOut ? 'out' : ''}" data-item="${m.id}">
        <img class="item-img" src="${m.img}" alt="${esc(L(m.name))}" width="96" height="96" loading="lazy">
        <div class="item-body">
          <div class="item-top">
            <span class="item-name">${esc(L(m.name))}</span>
            ${m.tag ? `<span class="tag ${m.tagCls || ''}">${esc(t(m.tag))}</span>` : ''}
          </div>
          <p class="item-desc">${esc(L(m.desc))}</p>
          <div class="item-foot">
            <span class="item-price">${money(m.price)}<small>· ${esc(t('menu.prep', { n: num(m.prep) }))}</small></span>
            ${soldOut ? `<span class="item-out-lbl">${esc(t('menu.soldout'))}</span>` : (q
              ? `<div class="item-qty"><button type="button" data-act="dec" data-id="${m.id}" aria-label="-">&minus;</button><span>${num(q)}</span><button type="button" data-act="inc" data-id="${m.id}" aria-label="+">+</button></div>`
              : `<button class="item-add" type="button" data-act="add" data-id="${m.id}" aria-label="${esc(t('chef.add'))}">+</button>`)}
          </div>
        </div>
      </article>`;
    }).join('');
  }

  /* ---------------- item sheet ---------------- */
  S.views.openItem = function (id) {
    const m = SUFRA.item(id);
    if (!m) return;
    const q = Math.max(1, S.cart.qty(id));
    S.openSheet(L(m.name), `
      <img class="sheet-img" src="${m.img}" alt="${esc(L(m.name))}" width="640" height="480">
      <p class="sheet-desc">${esc(L(m.desc))}</p>
      <div class="sheet-meta">
        <span>${money(m.price)}</span>
        <span>${esc(t('menu.prep', { n: num(m.prep) }))}</span>
        ${m.chef ? `<span class="tag gold">${esc(t('chef.tag'))}</span>` : ''}
      </div>
      <div class="field">
        <label for="itemNote">${esc(t('item.note'))}</label>
        <input id="itemNote" type="text" placeholder="${esc(t('item.note.ph'))}" value="${esc((S.state.cart.find(l => l.id === id) || {}).note || '')}">
      </div>
      <div class="qtyrow">
        <span>${esc(t('item.qty'))}</span>
        <div class="qty big">
          <button type="button" data-act="sheet-minus" data-id="${id}" aria-label="-">&minus;</button>
          <span id="sheetQty">${num(q)}</span>
          <button type="button" data-act="sheet-plus" data-id="${id}" aria-label="+">+</button>
        </div>
      </div>`, `
      <button class="btn btn-brand" type="button" data-act="sheet-add" data-id="${id}">${esc(t('item.add', { p: money(m.price * q) })).replace(money(m.price * q), '<span id="sheetSum">' + money(m.price * q) + '</span>')}</button>`,
      (root) => {
        root.setAttribute('data-item-id', id);
        root.setAttribute('data-qty', String(q));
      });
  };

  /* ---------------- cart + checkout ---------------- */
  S.views.openCart = function () {
    if (!S.state.cart.length) {
      S.openSheet(t('cart.title'), `<div class="empty"><div class="big">🍽️</div><h3>${esc(t('cart.empty.t'))}</h3><p>${esc(t('cart.empty.d'))}</p></div>`,
        `<button class="btn btn-line" type="button" data-act="close-sheet">${esc(t('cart.empty.cta'))}</button>`);
      return;
    }
    S.openSheet(t('cart.title'), '<div id="cartRoot"></div>', '<div id="cartFoot"></div>');
    paintCart();
  };

  function paintCart() {
    const st = S.state;
    const cust = sessionCustomer();
    if (cust && !draft.name) {
      draft.name = L(cust.name); draft.phone = cust.phone;
      draft.zone = cust.area || draft.zone; draft.street = draft.street || L(cust.street) || '';
    }
    const sub = S.cart.subtotal();
    const zone = SUFRA.zoneOf(draft.zone);
    const fee = draft.mode === 'pickup' ? 0 : (zone ? zone.fee : 20);
    const cand = candidate();
    const q = SUFRA.engine.nowQuote(st, cand);
    const slotList = SUFRA.engine.slots(st, cand, 5);
    if (draft.sched === 'later' && !draft.slot && slotList.length) draft.slot = slotList[0].startAt;
    const chosen = draft.sched === 'later' && draft.slot ? SUFRA.engine.quote(st, cand, draft.slot) : q;
    const cannotNow = !q.ok;

    el('#cartRoot').innerHTML = `
      <div class="cart-lines">
        ${st.cart.map(l => `<div class="crow">
          <div>
            <div class="crow-name">${esc(itemName(l))}</div>
            ${l.note ? `<div class="crow-note">${esc(SUFRA.txt(l.note))}</div>` : ''}
            <div class="crow-note">${money(l.price)} × ${num(l.qty)}</div>
          </div>
          <div class="crow-r">
            <div class="qty"><button type="button" data-act="dec" data-id="${l.id}" aria-label="-">&minus;</button><span>${num(l.qty)}</span><button type="button" data-act="inc" data-id="${l.id}" aria-label="+">+</button></div>
            <b class="mono">${money(l.price * l.qty)}</b>
          </div>
        </div>`).join('')}
      </div>

      <div class="field">
        <label>${esc(t('cart.how'))}</label>
        <div class="seg">
          <button type="button" class="${draft.mode === 'delivery' ? 'on' : ''}" data-act="mode" data-mode="delivery">${esc(t('cart.delivery'))}</button>
          <button type="button" class="${draft.mode === 'pickup' ? 'on' : ''}" data-act="mode" data-mode="pickup">${esc(t('cart.pickup'))}</button>
        </div>
      </div>

      <div class="eta-box ${cannotNow && draft.sched === 'now' ? 'warn' : ''}" id="etaBox">
        <div class="eta-head">
          <span class="eta-lbl">${esc(draft.sched === 'later' ? t('cart.slot') : t('cart.eta'))}</span>
          <b id="etaBig">${clock(chosen.etaAt)}</b>
        </div>
        <p class="eta-sub" id="etaSub">${esc(draft.sched === 'later'
          ? t('cart.eta.slot', { s: clock(chosen.startAt), mode: draft.mode === 'pickup' ? t('cart.slot.pickup') : t('cart.slot.dlv'), e: clock(chosen.etaAt), m: num(chosen.etaMin) })
          : (draft.mode === 'pickup'
            ? t('cart.eta.now.pick', { m: num(q.etaMin), c: num(q.cookMin) })
            : t('cart.eta.now.dlv', { m: num(q.etaMin), c: num(q.cookMin), t: num(q.travelMin) })))}</p>
        ${cannotNow && draft.sched === 'now' ? `<p class="eta-warn">${esc(t('cart.overload', { m: num(q.etaMin), cap: num(SUFRA.brand.deliveryTargetMin) }))}</p>` : ''}
        <div class="seg seg-sched">
          <button type="button" class="${draft.sched === 'now' ? 'on' : ''}" data-act="sched" data-mode="now" ${cannotNow ? 'disabled' : ''}>${esc(t('cart.now'))}</button>
          <button type="button" class="${draft.sched === 'later' ? 'on' : ''}" data-act="sched" data-mode="later">${esc(t('cart.later'))}</button>
        </div>
        ${draft.sched === 'later' ? `<div class="slots">${slotList.map(s => `
          <button type="button" class="slot ${draft.slot === s.startAt ? 'on' : ''}" data-act="slot" data-ts="${s.startAt}">
            <b>${clock(s.startAt)}</b><span>${esc(draft.mode === 'pickup' ? t('cart.slot.pickup') : t('cart.slot.dlv'))} ${clock(s.etaAt)}</span>
          </button>`).join('') || `<p class="hint">${esc(t('cart.no.slots'))}</p>`}</div>` : ''}
      </div>

      ${draft.mode === 'delivery' ? `
      <div class="field">
        <label for="zoneSel">${esc(t('cart.area'))}</label>
        <select id="zoneSel">${SUFRA.zones.map(z => `<option value="${z.id}" ${draft.zone === z.id ? 'selected' : ''}>${esc(L(z.name))} · ${money(z.fee)} · ${num(z.min)} ${esc(t('unit.min.short'))}</option>`).join('')}</select>
      </div>
      <div class="row2">
        <div class="field"><label for="fStreet">${esc(t('cart.street'))}</label><input id="fStreet" type="text" value="${esc(draft.street)}" placeholder="${esc(t('cart.street.ph'))}"></div>
        <div class="field"><label for="fBuilding">${esc(t('cart.unit'))}</label><input id="fBuilding" type="text" value="${esc(draft.building)}" placeholder="${esc(t('cart.unit.ph'))}"></div>
      </div>` : `
      <div class="note-box">${esc(t('cart.pickup.note'))}</div>`}

      <div class="row2">
        <div class="field"><label for="fName">${esc(t('cart.name'))}</label><input id="fName" type="text" value="${esc(draft.name)}" placeholder="${esc(t('cart.name.ph'))}"></div>
        <div class="field"><label for="fPhone">${esc(t('cart.phone'))}</label><input id="fPhone" type="tel" inputmode="numeric" value="${esc(draft.phone)}" placeholder="01xxxxxxxxx"></div>
      </div>
      <div class="field"><label for="fAddrNote">${esc(t('cart.addrnote'))}</label><input id="fAddrNote" type="text" value="${esc(draft.addrNote)}" placeholder="${esc(t('cart.addrnote.ph'))}"></div>

      <div class="field">
        <label>${esc(t('cart.pay'))}</label>
        <div class="seg">
          <button type="button" class="${draft.pay === 'cash' ? 'on' : ''}" data-act="pay" data-pay="cash">${esc(t('cart.cash'))}</button>
          <button type="button" class="${draft.pay === 'wallet' ? 'on' : ''}" data-act="pay" data-pay="wallet">${esc(t('cart.wallet'))}</button>
        </div>
        <p class="hint">${esc(t('cart.pay.demo'))}</p>
      </div>

      <div class="sums">
        <div class="sum"><span>${esc(t('cart.subtotal'))}</span><span>${money(sub)}</span></div>
        <div class="sum"><span>${esc(t('cart.fee'))}</span><span>${fee ? money(fee) : esc(t('cart.fee.free'))}</span></div>
        <div class="sum total"><span>${esc(t('cart.total'))}</span><b>${money(sub + fee)}</b></div>
      </div>`;

    el('#cartFoot').innerHTML = `<button class="btn btn-brand btn-block" type="button" data-act="place">${esc(t('cart.confirm', { p: money(sub + fee) }))}</button>
      <p class="hint center">${esc(draft.sched === 'later' ? t('cart.foot.slot', { t: clock(chosen.startAt) }) : t('cart.foot.now', { t: clock(chosen.etaAt) }))}</p>`;

    const bind = (sel, key) => { const n = el(sel); if (n) n.addEventListener('input', () => { draft[key] = n.value; }); };
    bind('#fName', 'name'); bind('#fPhone', 'phone'); bind('#fStreet', 'street');
    bind('#fBuilding', 'building'); bind('#fAddrNote', 'addrNote');
    const z = el('#zoneSel');
    if (z) z.addEventListener('change', () => { draft.zone = z.value; paintCart(); });
  }

  function placeOrder() {
    const st = S.state;
    if (!st.cart.length) return;
    const name = (draft.name || '').trim();
    const phone = (draft.phone || '').trim();
    if (name.length < 3) return S.toast(t('err.name'));
    if (!/^01\d{9}$/.test(phone)) return S.toast(t('err.phone'));
    if (draft.mode === 'delivery' && !(draft.street || '').trim()) return S.toast(t('err.street'));

    const cand = candidate();
    const nowQ = SUFRA.engine.nowQuote(st, cand);
    if (draft.sched === 'now' && !nowQ.ok) return S.toast(t('err.busy'));
    if (draft.sched === 'later' && !draft.slot) return S.toast(t('err.slot'));

    const zone = SUFRA.zoneOf(draft.zone);
    const fee = draft.mode === 'pickup' ? 0 : (zone ? zone.fee : 20);
    const sub = S.cart.subtotal();
    const quote = draft.sched === 'later' ? SUFRA.engine.quote(st, cand, draft.slot) : nowQ;
    const no = st.nextNo++;
    const order = {
      code: 'SFR-' + no, no,
      at: Date.now(),
      type: draft.mode,
      customer: st.session || null,
      name, phone,
      zone: draft.mode === 'delivery' ? draft.zone : null,
      street: draft.street || '', building: draft.building || '', floor: draft.floor || '',
      addrNote: draft.addrNote || '',
      items: st.cart.map(l => ({ id: l.id, price: l.price, prep: l.prep, qty: l.qty, note: l.note || '' })),
      subtotal: sub, fee, total: sub + fee,
      pay: draft.pay,
      status: 'new',
      courier: null,
      scheduledFor: draft.sched === 'later' ? draft.slot : null,
      promised: quote.etaMin,
      stations: quote.stations,
      events: { new: Date.now() },
      justPlaced: true
    };
    st.orders.unshift(order);
    st.cart = [];
    draft.sched = 'now'; draft.slot = null;
    S.save();
    S.closeSheet();
    S.paintChrome();
    S.go('#/track/' + order.code);
    S.toast(t('order.placed', { code: order.code }));
  }

  /* ---------------- tracking ---------------- */
  S.views.track = function (view, code) {
    const st = S.state;
    if (!code) {
      view.innerHTML = `<div class="wrap sec" style="max-width:560px">
        <p class="eyebrow">${esc(t('track.eyebrow'))}</p>
        <h1 class="page-h1">${esc(t('track.h1'))}</h1>
        <p class="page-sub">${esc(t('track.sub'))}</p>
        <div class="track-search">
          <input id="trackCode" type="text" placeholder="SFR-1048" dir="ltr" autocomplete="off">
          <button class="btn btn-brand" type="button" data-act="track-go">${esc(t('track.go'))}</button>
        </div>
        <div class="track-hint">
          <p>${esc(t('track.try'))}</p>
          ${st.orders.slice(0, 3).map(o => `<button type="button" data-act="track-open" data-code="${o.code}">${o.code} · ${esc(t(SUFRA.status[o.status]))}</button>`).join('')}
        </div>
      </div>`;
      return;
    }
    const order = st.orders.find(o => o.code.toLowerCase() === String(code).toLowerCase() || String(o.no) === String(code));
    if (!order) {
      view.innerHTML = `<div class="wrap sec" style="max-width:560px"><div class="empty"><div class="big">🔍</div><h3>${esc(t('track.notfound.t'))}</h3><p>${esc(t('track.notfound.d', { p: SUFRA.brand.phone }))}</p><a class="btn btn-line" href="#/track">${esc(t('track.other'))}</a></div></div>`;
      return;
    }
    view.innerHTML = `<div class="wrap sec" style="max-width:640px" id="trackRoot"></div>`;
    paintTrack(order);
    S.tick(() => {
      const live = S.state.orders.find(o => o.code === order.code);
      if (live) paintTrack(live);
    });
  };

  function paintTrack(order) {
    const root = el('#trackRoot');
    if (!root) return;
    const idx = SUFRA.flow.indexOf(order.status);
    const zone = SUFRA.zoneOf(order.zone);
    const left = order.status === 'delivered' ? 0
      : Math.max(1, Math.round((order.promised || 30) - (Date.now() - order.at) / 60000));
    const steps = [
      { k: 'new', title: t('track.step1'), d: order.scheduledFor ? t('track.step1.s', { t: clock(order.scheduledFor) }) : t('track.step1.d') },
      { k: 'preparing', title: t('track.step2'), d: t('track.step2.d') },
      { k: 'ready', title: t('track.step3'), d: t('track.step3.d') },
      { k: 'picked', title: t('track.step4'), d: order.courier != null ? esc(SUFRA.courierName(order.courier)) : t('track.step4.d') },
      { k: 'delivered', title: order.type === 'pickup' ? t('track.step5p') : t('track.step5'), d: t('track.step5.d') }
    ];
    root.innerHTML = `
      <div class="track-card">
        <div class="track-top">
          <div>
            <p class="eyebrow">${esc(t('track.code'))}</p>
            <span class="code-big">${esc(order.code)}</span>
            <p class="hint">${dateTime(order.at)} · ${esc(order.type === 'pickup' ? t('track.pickup') : t('track.delivery'))}</p>
          </div>
          <span class="pill ${order.status}">${esc(t(SUFRA.status[order.status]))}</span>
        </div>
        ${order.status === 'delivered'
          ? `<div class="eta done">${esc(t('track.delivered'))}</div>`
          : `<div class="eta"><span class="eta-dot"></span>${esc(order.status === 'picked' ? t('track.withcourier', { m: num(left) })
            : order.status === 'ready' ? t('track.ready', { m: num(left) })
            : t('track.eta', { t: clock(order.at + (order.promised || 30) * 60000), m: num(left) }))}</div>`}
        <ol class="tl">
          ${steps.map((s, i) => {
            const done = idx > i || order.status === 'delivered';
            const now = idx === i && order.status !== 'delivered';
            return `<li class="${done ? 'done' : ''} ${now ? 'now' : ''}">
              <span class="dot">${done ? '✓' : num(i + 1)}</span>
              <div><h4>${esc(s.title)}</h4><p>${s.d}${order.events && order.events[s.k] ? ' · ' + clock(order.events[s.k]) : ''}</p></div>
            </li>`;
          }).join('')}
        </ol>
      </div>

      <div class="track-card" style="margin-top:12px">
        <h3 class="track-h3">${esc(t('track.details'))}</h3>
        <div class="cart-lines">
          ${order.items.map(l => `<div class="crow"><div><div class="crow-name">${esc(itemName(l))}</div>${l.note ? `<div class="crow-note">${esc(SUFRA.txt(l.note))}</div>` : ''}</div><div class="crow-r"><span class="mono">×${num(l.qty)}</span><b class="mono">${money(l.price * l.qty)}</b></div></div>`).join('')}
        </div>
        <div class="sums">
          <div class="sum"><span>${esc(t('cart.subtotal'))}</span><span>${money(order.subtotal)}</span></div>
          <div class="sum"><span>${esc(t('cart.fee'))}</span><span>${order.fee ? money(order.fee) : esc(t('cart.fee.free'))}</span></div>
          <div class="sum total"><span>${esc(t('cart.total'))}</span><b>${money(order.total)}</b></div>
        </div>
        <div class="track-meta">
          <div><span>${esc(t('track.name'))}</span><b>${esc(SUFRA.txt(order.name))}</b></div>
          <div><span>${esc(t('track.phone'))}</span><b class="mono" dir="ltr">${esc(order.phone)}</b></div>
          ${order.type === 'delivery' ? `<div><span>${esc(t('track.address'))}</span><b>${esc((zone ? L(zone.name) : '') + ' · ' + SUFRA.txt(order.street) + ' ' + order.building)}</b></div>` : ''}
          ${order.addrNote ? `<div><span>${esc(t('track.notes'))}</span><b>${esc(SUFRA.txt(order.addrNote))}</b></div>` : ''}
          <div><span>${esc(t('track.pay'))}</span><b>${esc(order.pay === 'wallet' ? t('track.pay.wallet') : t('track.pay.cash'))}</b></div>
        </div>
      </div>

      <div class="track-actions">
        <a class="btn btn-line" href="#/">${esc(t('track.again'))}</a>
        <a class="btn btn-dark" href="https://wa.me/${SUFRA.brand.whatsapp}" target="_blank" rel="noopener">${esc(t('track.wa'))}</a>
      </div>`;
  }

  /* ---------------- table booking ---------------- */
  const bookDraft = { day: 0, slot: null, party: 2, name: '', phone: '', note: '' };

  S.views.book = function (view) {
    view.innerHTML = `<div class="wrap sec" style="max-width:720px">
      <p class="eyebrow">${esc(t('book.eyebrow'))}</p>
      <h1 class="page-h1">${esc(t('book.h1'))}</h1>
      <p class="page-sub">${esc(t('book.sub', { n: num(SUFRA.tables.count), p: num(SUFRA.tables.perSlot) }))}</p>
      <div id="bookRoot"></div>
    </div>`;
    paintBook();
  };

  function slotStart(day, minutes) {
    const d = new Date();
    d.setDate(d.getDate() + day);
    d.setHours(0, 0, 0, 0);
    return d.getTime() + minutes * 60000;
  }

  function slotsForDay(day) {
    const out = [];
    const openM = SUFRA.tables.openHour * 60;
    const closeM = SUFRA.tables.closeHour * 60;
    const now = Date.now();
    for (let m = openM; m <= closeM - 30; m += SUFRA.tables.slotMin) {
      const start = slotStart(day, m);
      if (start < now + 30 * 60000) continue;
      const taken = S.state.bookings.filter(b => b.status !== 'canceled' && Math.abs(b.slot - start) < 60000).length;
      out.push({ start, taken, left: SUFRA.tables.perSlot - taken });
    }
    return out;
  }

  function paintBook() {
    const root = el('#bookRoot');
    if (!root) return;
    const slots = slotsForDay(bookDraft.day);
    if (!bookDraft.slot || !slots.find(s => s.start === bookDraft.slot && s.left > 0)) {
      const firstOk = slots.find(s => s.left > 0);
      bookDraft.slot = firstOk ? firstOk.start : null;
    }
    const days = [t('book.today'), t('book.tomorrow'), t('book.dayafter')];
    const list = S.state.bookings.filter(b => b.status !== 'canceled').sort((a, b) => a.slot - b.slot);
    root.innerHTML = `
      <div class="book-form">
        <div class="field">
          <label>${esc(t('book.day'))}</label>
          <div class="seg">${days.map((d, i) => `<button type="button" class="${bookDraft.day === i ? 'on' : ''}" data-act="book-day" data-day="${i}">${esc(d)}</button>`).join('')}</div>
        </div>
        <div class="field">
          <label>${esc(t('book.party'))}</label>
          <div class="seg">${[2, 3, 4, 6, 8].map(n => `<button type="button" class="${bookDraft.party === n ? 'on' : ''}" data-act="book-party" data-n="${n}">${num(n)}</button>`).join('')}</div>
        </div>
        <div class="field">
          <label>${esc(t('book.time'))}</label>
          <div class="slots slots-wide">${slots.map(s => `
            <button type="button" class="slot ${bookDraft.slot === s.start ? 'on' : ''} ${s.left <= 0 ? 'off' : ''}" data-act="book-slot" data-ts="${s.start}" ${s.left <= 0 ? 'disabled' : ''}>
              <b>${clock(s.start)}</b><span>${s.left > 0 ? esc(t('book.free', { n: num(s.left) })) : esc(t('book.full'))}</span>
            </button>`).join('') || `<p class="hint">${esc(t('book.none'))}</p>`}</div>
        </div>
        <div class="row2">
          <div class="field"><label for="bName">${esc(t('book.name'))}</label><input id="bName" type="text" value="${esc(bookDraft.name)}" placeholder="${esc(t('cart.name.ph'))}"></div>
          <div class="field"><label for="bPhone">${esc(t('book.phone'))}</label><input id="bPhone" type="tel" value="${esc(bookDraft.phone)}" placeholder="01xxxxxxxxx"></div>
        </div>
        <div class="field"><label for="bNote">${esc(t('book.note'))}</label><input id="bNote" type="text" value="${esc(bookDraft.note)}" placeholder="${esc(t('book.note.ph'))}"></div>
        <button class="btn btn-brand btn-block" type="button" data-act="book-confirm">${esc(t('book.confirm'))}</button>
        <p class="hint center">${esc(t('book.demo'))}</p>
      </div>
      ${list.length ? `<div class="panel" style="margin-top:16px">
        <h2>${esc(t('book.today.list'))} <span class="n">${num(list.length)}</span></h2>
        <div class="book-list">${list.map(b => `
          <div class="book-row"><span class="mono">${clock(b.slot)}</span><b>${esc(SUFRA.txt(b.name))}</b><span>${num(b.party)}</span><span class="pill ${b.status === 'seated' ? 'delivered' : 'ready'}">${esc(b.status === 'seated' ? t('book.seated') : t('book.booked'))}</span></div>`).join('')}</div>
      </div>` : ''}`;

    const bind = (sel, key) => { const n = el(sel); if (n) n.addEventListener('input', () => { bookDraft[key] = n.value; }); };
    bind('#bName', 'name'); bind('#bPhone', 'phone'); bind('#bNote', 'note');
  }

  function confirmBooking() {
    if (!bookDraft.slot) return S.toast(t('toast.booked'));
    const name = (bookDraft.name || '').trim();
    const phone = (bookDraft.phone || '').trim();
    if (name.length < 3) return S.toast(t('toast.name'));
    if (!/^01\d{9}$/.test(phone)) return S.toast(t('err.phone'));
    const taken = S.state.bookings.filter(b => b.status !== 'canceled' && Math.abs(b.slot - bookDraft.slot) < 60000).length;
    if (taken >= SUFRA.tables.perSlot) return S.toast(t('toast.slot.full'));
    const code = 'TBL-' + S.state.nextBooking++;
    S.state.bookings.push({
      code, at: Date.now(), slot: bookDraft.slot, party: bookDraft.party,
      name, phone, note: bookDraft.note || '', status: 'booked'
    });
    S.save();
    S.openSheet(t('toast.booked.ok'), `
      <div class="book-done">
        <div class="big-ok">✓</div>
        <h3>${esc(t('book.done', { name }))}</h3>
        <p class="code-big">${esc(code)}</p>
        <p>${esc(t('book.done.party', { d: dateTime(bookDraft.slot), n: num(bookDraft.party) }))}</p>
        <p class="hint">${esc(t('book.done.note'))}</p>
      </div>`, `<button class="btn btn-line" type="button" data-act="close-sheet">${esc(t('book.ok'))}</button>`);
    paintBook();
  }

  /* ---------------- login / account ---------------- */
  S.views.login = function (view) {
    view.innerHTML = `<div class="auth">
      <div class="auth-card">
        <h1>${esc(t('login.h1'))}</h1>
        <p class="sub">${esc(t('login.sub'))}</p>
        <div class="field"><label for="lPhone">${esc(t('login.phone'))}</label><input id="lPhone" type="tel" value="" placeholder="01xxxxxxxxx"></div>
        <div class="field"><label for="lPass">${esc(t('login.pass'))}</label><input id="lPass" type="password" placeholder="••••••••"></div>
        <p class="err" id="lErr" hidden></p>
        <button class="btn btn-brand btn-block" type="button" data-act="login">${esc(t('login.go'))}</button>
        <div class="demo-creds">
          <p>${esc(t('login.demo'))}</p>
          ${S.state.customers.map(c => `<button type="button" data-act="demo-login" data-phone="${esc(c.phone)}"><span>${esc(L(c.name))}</span><span class="k">${esc(c.phone)} · demo1234</span></button>`).join('')}
        </div>
        <p class="hint" style="margin-top:12px">${esc(t('login.warn'))}</p>
      </div>
    </div>`;
  };

  S.views.account = function (view) {
    const cust = sessionCustomer();
    if (!cust) {
      view.innerHTML = `<div class="wrap sec" style="max-width:520px"><div class="empty"><div class="big">👤</div><h3>${esc(t('acct.needlogin.t'))}</h3><p>${esc(t('acct.needlogin.d'))}</p><a class="btn btn-brand" href="#/login">${esc(t('nav.login'))}</a></div></div>`;
      return;
    }
    const mine = S.state.orders.filter(o => o.customer === cust.phone);
    const spend = mine.filter(o => o.status !== 'canceled').reduce((s, o) => s + o.total, 0);
    const bookings = S.state.bookings.filter(b => b.phone === cust.phone && b.status !== 'canceled').sort((a, b) => a.slot - b.slot);
    view.innerHTML = `
      <div class="acct-head">
        <div class="avatar">${esc(L(cust.name).slice(0, 1))}</div>
        <div>
          <h1>${esc(L(cust.name))}</h1>
          <p class="mono" dir="ltr">${esc(cust.phone)}</p>
        </div>
        <button class="btn btn-line btn-sm" type="button" data-act="logout" style="margin-inline-start:auto">${esc(t('acct.out'))}</button>
      </div>
      <div class="acct-stats">
        <div><b>${num(mine.length)}</b><span>${esc(t('acct.orders'))}</span></div>
        <div><b>${money(spend)}</b><span>${esc(t('acct.spend'))}</span></div>
        <div><b>${num(bookings.length)}</b><span>${esc(t('acct.bookings'))}</span></div>
      </div>
      <div class="acct-body">
        ${bookings.length ? `<div class="panel">
          <h2>${esc(t('acct.yourbook'))}</h2>
          ${bookings.map(b => `<div class="book-row"><span class="mono">${dateTime(b.slot)}</span><b>${num(b.party)}</b><span class="mono">${esc(b.code)}</span><span class="pill ${b.status === 'seated' ? 'delivered' : 'ready'}">${esc(b.status === 'seated' ? t('book.seated') : t('book.booked'))}</span></div>`).join('')}
        </div>` : ''}
        <div class="panel">
          <h2>${esc(t('acct.yourorders'))} <span class="n">${num(mine.length)}</span></h2>
          <div class="ord-list">
            ${mine.length ? mine.map(o => `<article class="ord">
              <div class="ord-top">
                <span class="ord-code">${esc(o.code)}</span>
                <span class="pill ${o.status}">${esc(t(SUFRA.status[o.status]))}</span>
                <span class="ord-date">${dateTime(o.at)}</span>
              </div>
              <p class="ord-items">${o.items.map(l => esc(itemName(l)) + ' ×' + num(l.qty)).join(' · ')}</p>
              <div class="ord-foot">
                <span class="ord-total">${money(o.total)}</span>
                <div class="ord-actions">
                  <a class="btn btn-line btn-sm" href="#/track/${o.code}">${esc(t('acct.track'))}</a>
                  <button class="btn btn-dark btn-sm" type="button" data-act="reorder" data-code="${o.code}">${esc(t('acct.reorder'))}</button>
                </div>
              </div>
            </article>`).join('') : `<div class="empty"><div class="big">🍽️</div><h3>${esc(t('acct.none.t'))}</h3><p>${esc(t('acct.none.d'))}</p></div>`}
          </div>
        </div>
        <a class="btn btn-line btn-block" href="#/">${esc(t('acct.menu'))}</a>
      </div>`;
  };

  /* ---------------- delegated actions ---------------- */
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.getAttribute('data-act');
    const id = btn.getAttribute('data-id');
    const st = S.state;

    switch (act) {
      case 'add': S.cart.add(id, 1); S.toast(t('toast.added', { name: L(SUFRA.item(id).name) })); refreshMenuIfAny(); break;
      case 'inc': S.cart.add(id, 1); refreshCartIfAny(); refreshMenuIfAny(); break;
      case 'dec': S.cart.setQty(id, S.cart.qty(id) - 1); refreshCartIfAny(); refreshMenuIfAny(); break;
      case 'open-item': S.views.openItem(id); break;
      case 'sheet-plus': case 'sheet-minus': {
        const sheet = S.el('#sheet');
        const cur = parseInt(sheet.getAttribute('data-qty') || '1', 10);
        const next = Math.max(1, cur + (act === 'sheet-plus' ? 1 : -1));
        sheet.setAttribute('data-qty', String(next));
        S.el('#sheetQty').textContent = num(next);
        S.el('#sheetSum').textContent = money(SUFRA.item(sheet.getAttribute('data-item-id')).price * next);
        break;
      }
      case 'sheet-add': {
        const sheet = S.el('#sheet');
        const qty = parseInt(sheet.getAttribute('data-qty') || '1', 10);
        const note = (S.el('#itemNote') || {}).value || '';
        S.cart.add(sheet.getAttribute('data-item-id'), qty, note);
        S.closeSheet();
        S.toast(t('toast.added.short'));
        refreshMenuIfAny();
        break;
      }
      case 'close-sheet': S.closeSheet(); break;
      case 'mode': draft.mode = btn.getAttribute('data-mode'); draft.slot = null; paintCart(); break;
      case 'sched': draft.sched = btn.getAttribute('data-mode'); draft.slot = null; paintCart(); break;
      case 'slot': draft.slot = parseInt(btn.getAttribute('data-ts'), 10); paintCart(); break;
      case 'pay': draft.pay = btn.getAttribute('data-pay'); paintCart(); break;
      case 'place': placeOrder(); break;
      case 'track-go': {
        const v = (S.el('#trackCode') || {}).value || '';
        if (v.trim()) S.go('#/track/' + v.trim().toUpperCase());
        break;
      }
      case 'track-open': S.go('#/track/' + btn.getAttribute('data-code')); break;
      case 'book-day': bookDraft.day = parseInt(btn.getAttribute('data-day'), 10); bookDraft.slot = null; paintBook(); break;
      case 'book-party': bookDraft.party = parseInt(btn.getAttribute('data-n'), 10); paintBook(); break;
      case 'book-slot': bookDraft.slot = parseInt(btn.getAttribute('data-ts'), 10); paintBook(); break;
      case 'book-confirm': confirmBooking(); break;
      case 'demo-login': {
        const c = st.customers.find(x => x.phone === btn.getAttribute('data-phone'));
        if (c) { S.el('#lPhone').value = c.phone; S.el('#lPass').value = 'demo1234'; }
        break;
      }
      case 'login': {
        const phone = (S.el('#lPhone').value || '').trim();
        const pass = (S.el('#lPass').value || '').trim();
        const c = st.customers.find(x => x.phone === phone);
        const err = S.el('#lErr');
        if (!c || c.password !== pass) {
          err.hidden = false; err.textContent = t('login.err');
          return;
        }
        st.session = phone; S.save(); S.paintChrome(); S.go('#/account'); S.toast(t('toast.welcome', { name: L(c.name) }));
        break;
      }
      case 'logout': st.session = null; S.save(); S.paintChrome(); S.go('#/'); S.toast(t('acct.out.toast')); break;
      case 'reorder': {
        const o = st.orders.find(x => x.code === btn.getAttribute('data-code'));
        if (!o) return;
        o.items.forEach(l => S.cart.add(l.id, l.qty, l.note));
        S.go('#/'); S.views.openCart();
        break;
      }
    }
  });

  function refreshMenuIfAny() {
    const cat = S.el('[data-cat].on');
    const menu = S.el('#menu');
    if (menu) menu.innerHTML = menuHTML(cat ? cat.getAttribute('data-cat') : 'all');
    if (S.el('#cartRoot')) paintCart();
  }
  function refreshCartIfAny() {
    if (S.el('#cartRoot')) paintCart();
  }
})();
