/* سُفرة · store — the customer side: menu, chef's pick, cart, checkout with the
   live kitchen estimate, order tracking, table booking, login and account. */

(function () {
  const esc = (s) => S.esc(s);
  const el = (s, r) => S.el(s, r);
  const els = (s, r) => S.els(s, r);

  const draft = {
    mode: 'delivery',
    sched: 'now',
    slot: null,
    zone: 'z2',
    pay: 'cash',
    name: '', phone: '', street: '', building: '', floor: '', addrNote: ''
  };

  /* a typical order, used for the "now" estimate shown before anything is chosen */
  function referenceOrder() {
    const it = SUFRA.item('m1');
    return { items: [{ id: it.id, prep: it.prep, qty: 1, price: it.price, name: it.name }], type: 'delivery', zone: 'z2' };
  }

  function candidate() {
    const items = S.state.cart.map(l => ({ id: l.id, prep: l.prep, qty: l.qty, price: l.price, name: l.name }));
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

    view.innerHTML = `
    <section class="hero">
      <img class="hero-img" src="./img/hero-grill.webp" alt="" width="1200" height="900">
      <div class="hero-in">
        <span class="hero-badge"><i></i>المطبخ بيستقبل طلبات الآن · ${esc(SUFRA.brand.hours)}</span>
        <h1>مشوي على الفحم، <em>ووقت تقدر تثق فيه</em></h1>
        <p class="hero-lede">سُفرة بتحسب وقت التوصيل من زحمة المطبخ الحقيقية: كل صنف له وقت تحضير، وكل طلب واخد دوره في الطابور. اللي بنقوله هو اللي بنقدر نعمله.</p>
        <div class="hero-cta">
          <a class="btn btn-brand" href="#menu">اطلب من المنيو</a>
          <a class="btn btn-ghost" href="#/book">احجز ترابيزة</a>
        </div>
        <div class="hero-stats">
          <div><b id="heroEta">${SUFRA.num(ref.etaMin)} دقيقة</b><span>توصيل متوقع لو طلبت الآن</span></div>
          <div><b>${SUFRA.num(SUFRA.kitchen.lanes)} مطبخين</b><span>على الخط النهاردة</span></div>
          <div><b>١١ص — ٢ص</b><span>يوميًا · الإسماعيلية</span></div>
        </div>
      </div>
    </section>

    <div class="wrap">
      <div class="kcard ${load.busy ? 'busy' : ''}" id="kcard">
        <div class="kcard-top">
          <span class="kcard-live"><i></i>المطبخ الآن</span>
          <span class="kcard-eta">طلب جديد يوصلك في <b id="kEta">${SUFRA.num(ref.etaMin)} دقيقة</b></span>
        </div>
        <div class="kbar"><i id="kBar" style="width:${Math.min(100, Math.round(load.loadPct * 100))}%"></i></div>
        <div class="kcard-foot">
          <span id="kQueue">${SUFRA.num(load.tickets)} طلب في الطابور · ${SUFRA.num(load.queuedMin)} دقيقة شغل</span>
          <span id="kLoad">الحمل ${SUFRA.num(Math.round(load.loadPct * 100))}٪</span>
        </div>
        <p class="kcard-note" id="kNote">${load.busy
          ? 'المطبخ مشغول فوق طاقته دلوقتي، فمش بنوعد بوقت مش هنقدر نحققه. أجدول طلبك لأقرب ميعاد مناسب وهنلتزم بيه.'
          : 'الوقت محسوب من الطابور الفعلي: ' + SUFRA.num(SUFRA.kitchen.lanes) + ' مطبخين، ووقت تحضير لكل صنف. كل ما الطابور يطول، الوقت المعلن يزيد.'}</p>
      </div>
    </div>

    <section class="sec">
      <div class="wrap">
        <div class="sec-h">
          <div>
            <p class="eyebrow">اختيار الشيف</p>
            <h2>اللي الشيف بيوصي بيه النهاردة</h2>
          </div>
        </div>
        ${chefCard(pick)}
      </div>
    </section>

    <div class="cats" id="cats">
      <div class="cats-in">
        ${SUFRA.cats.map((c, i) => `<button class="chip ${i === 0 ? 'on' : ''}" type="button" data-cat="${c.id}">${esc(c.name)}
          <span class="n">${SUFRA.num(SUFRA.menu.filter(m => c.id === 'all' || m.cat === c.id).length)}</span></button>`).join('')}
      </div>
    </div>

    <div id="menu">${menuHTML('all')}</div>

    <section class="band">
      <div class="band-in">
        <div>
          <h2>إزاي الطلب بيمشي في سُفرة</h2>
          <p>من الشاشة بتاعتك لشاشة المطبخ للدليفري، كله في نفس اللحظة.</p>
        </div>
        <a class="btn btn-line btn-sm" href="#/kitchen">شوف شاشة المطبخ</a>
      </div>
      <div class="wrap" style="padding-bottom:26px">
        <div class="steps">
          <div class="step"><span class="n">٠١</span><div><h3>بتطلب وبتشوف وقتك</h3><p>الوقت المعلن محسوب من طابور المطبخ لحظة الطلب، مش رقم ثابت.</p></div></div>
          <div class="step"><span class="n">٠٢</span><div><h3>المطبخ بيستلم في نفس الثانية</h3><p>التيكيت بيظهر على شاشة المطبخ بعدّاد تحضير لكل طلب.</p></div></div>
          <div class="step"><span class="n">٠٣</span><div><h3>الدليفري بيمشي والوقت بيتحدّث</h3><p>بتتابع طلبك بكود الطلب لحد ما يوصل.</p></div></div>
        </div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <div class="bookcard">
          <div>
            <p class="eyebrow">حجز ترابيزة</p>
            <h2>مش عايز تستنى في البيت؟</h2>
            <p>احجز ترابيزتك على الميعاد، وشوف المتاح فعليًا في كل نص ساعة. ${SUFRA.num(SUFRA.tables.count)} ترابيزة في الفرع.</p>
          </div>
          <a class="btn btn-dark" href="#/book">احجز ترابيزة</a>
        </div>
      </div>
    </section>`;

    /* category filter */
    els('[data-cat]', view).forEach(btn => btn.addEventListener('click', () => {
      els('[data-cat]', view).forEach(b => b.classList.remove('on'));
      btn.classList.add('on');
      el('#menu', view).innerHTML = menuHTML(btn.getAttribute('data-cat'));
    }));

    /* live numbers */
    S.tick(() => {
      const st2 = S.state;
      const r = SUFRA.engine.nowQuote(st2, referenceOrder());
      const l = SUFRA.engine.load(st2);
      const a = el('#heroEta'); if (a) a.textContent = SUFRA.num(r.etaMin) + ' دقيقة';
      const b = el('#kEta'); if (b) b.textContent = SUFRA.num(r.etaMin) + ' دقيقة';
      const bar = el('#kBar'); if (bar) bar.style.width = Math.min(100, Math.round(l.loadPct * 100)) + '%';
      const q = el('#kQueue'); if (q) q.textContent = SUFRA.num(l.tickets) + ' طلب في الطابور · ' + SUFRA.num(l.queuedMin) + ' دقيقة شغل';
      const ld = el('#kLoad'); if (ld) ld.textContent = 'الحمل ' + SUFRA.num(Math.round(l.loadPct * 100)) + '٪';
      const kc = el('#kcard'); if (kc) kc.classList.toggle('busy', l.busy);
    });
  };

  function chefCard(pick) {
    if (!pick) return '';
    return `<article class="chefcard">
      <img src="${pick.img}" alt="${esc(pick.name)}" width="640" height="480">
      <div class="chefcard-body">
        <span class="chef-tag">اختيار الشيف</span>
        <h3>${esc(pick.name)}</h3>
        <p class="chef-note">«${esc(pick.chefNote || '')}»</p>
        <div class="chef-foot">
          <span class="chef-price">${SUFRA.money(pick.price)}</span>
          <span class="chef-prep">≈ ${SUFRA.num(pick.prep)} دقيقة تحضير</span>
          <button class="btn btn-brand btn-sm" type="button" data-act="open-item" data-id="${pick.id}">أضف للطلب</button>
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
        <img class="item-img" src="${m.img}" alt="${esc(m.name)}" width="96" height="96" loading="lazy">
        <div class="item-body">
          <div class="item-top">
            <span class="item-name">${esc(m.name)}</span>
            ${m.tag ? `<span class="tag ${m.tagCls || ''}">${esc(m.tag)}</span>` : ''}
          </div>
          <p class="item-desc">${esc(m.desc)}</p>
          <div class="item-foot">
            <span class="item-price">${SUFRA.money(m.price)}<small>· ≈ ${SUFRA.num(m.prep)} دقيقة</small></span>
            ${soldOut ? '<span class="item-out-lbl">خلصت</span>' : (q
              ? `<div class="item-qty"><button type="button" data-act="dec" data-id="${m.id}" aria-label="أقل">−</button><span>${SUFRA.num(q)}</span><button type="button" data-act="inc" data-id="${m.id}" aria-label="أكتر">+</button></div>`
              : `<button class="item-add" type="button" data-act="add" data-id="${m.id}" aria-label="أضف ${esc(m.name)}">+</button>`)}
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
    S.openSheet(m.name, `
      <img class="sheet-img" src="${m.img}" alt="${esc(m.name)}" width="640" height="480">
      <p class="sheet-desc">${esc(m.desc)}</p>
      <div class="sheet-meta">
        <span>${SUFRA.money(m.price)}</span>
        <span>≈ ${SUFRA.num(m.prep)} دقيقة تحضير</span>
        ${m.chef ? '<span class="tag gold">اختيار الشيف</span>' : ''}
      </div>
      <div class="field">
        <label for="itemNote">ملاحظات على الصنف (اختياري)</label>
        <input id="itemNote" type="text" placeholder="مثال: بدون بصل، شطة زيادة" value="${esc((S.state.cart.find(l => l.id === id) || {}).note || '')}">
      </div>
      <div class="qtyrow">
        <span>الكمية</span>
        <div class="qty big">
          <button type="button" data-act="sheet-minus" data-id="${id}" aria-label="أقل">−</button>
          <span id="sheetQty">${SUFRA.num(q)}</span>
          <button type="button" data-act="sheet-plus" data-id="${id}" aria-label="أكتر">+</button>
        </div>
      </div>`, `
      <button class="btn btn-brand" type="button" data-act="sheet-add" data-id="${id}">أضف للطلب · <span id="sheetSum">${SUFRA.money(m.price * q)}</span></button>`,
      (root) => {
        root.setAttribute('data-item-id', id);
        root.setAttribute('data-qty', String(q));
      });
  };

  /* ---------------- cart + checkout ---------------- */
  S.views.openCart = function () {
    if (!S.state.cart.length) {
      S.openSheet('طلبك', `<div class="empty"><div class="big">🍽️</div><h3>السلة فاضية</h3><p>اختار حاجة من المنيو وابدأ طلبك.</p></div>`,
        `<button class="btn btn-line" type="button" data-act="close-sheet">اختار من المنيو</button>`);
      return;
    }
    S.openSheet('طلبك', '<div id="cartRoot"></div>', '<div id="cartFoot"></div>');
    paintCart();
  };

  function paintCart() {
    const st = S.state;
    const cust = sessionCustomer();
    if (cust && !draft.name) {
      draft.name = cust.name; draft.phone = cust.phone;
      draft.zone = cust.area || draft.zone; draft.street = draft.street || cust.street || '';
    }
    const sub = S.cart.subtotal();
    const zone = SUFRA.zoneOf(draft.zone);
    const fee = draft.mode === 'pickup' ? 0 : (zone ? zone.fee : 20);
    const cand = candidate();
    const q = SUFRA.engine.nowQuote(st, cand);
    const slotList = SUFRA.engine.slots(st, cand, 5);
    if (draft.sched === 'later' && !draft.slot && slotList.length) draft.slot = slotList[0].startAt;
    const chosen = draft.sched === 'later' && draft.slot
      ? SUFRA.engine.quote(st, cand, draft.slot)
      : q;
    const cannotNow = !q.ok;

    el('#cartRoot').innerHTML = `
      <div class="cart-lines">
        ${st.cart.map(l => `<div class="crow">
          <div>
            <div class="crow-name">${esc(l.name)}</div>
            ${l.note ? `<div class="crow-note">${esc(l.note)}</div>` : ''}
            <div class="crow-note">${SUFRA.money(l.price)} × ${SUFRA.num(l.qty)}</div>
          </div>
          <div class="crow-r">
            <div class="qty"><button type="button" data-act="dec" data-id="${l.id}" aria-label="أقل">−</button><span>${SUFRA.num(l.qty)}</span><button type="button" data-act="inc" data-id="${l.id}" aria-label="أكتر">+</button></div>
            <b class="mono">${SUFRA.money(l.price * l.qty)}</b>
          </div>
        </div>`).join('')}
      </div>

      <div class="field">
        <label>الطلب إيه؟</label>
        <div class="seg">
          <button type="button" class="${draft.mode === 'delivery' ? 'on' : ''}" data-act="mode" data-mode="delivery">توصيل</button>
          <button type="button" class="${draft.mode === 'pickup' ? 'on' : ''}" data-act="mode" data-mode="pickup">استلام من الفرع</button>
        </div>
      </div>

      <div class="eta-box ${cannotNow && draft.sched === 'now' ? 'warn' : ''}" id="etaBox">
        <div class="eta-head">
          <span class="eta-lbl">${draft.sched === 'later' ? 'الموعد المحجوز' : 'الوقت المتوقع'}</span>
          <b id="etaBig">${SUFRA.clock(chosen.etaAt)}</b>
        </div>
        <p class="eta-sub" id="etaSub">${draft.sched === 'later'
          ? 'يبدأ التحضير ' + SUFRA.clock(chosen.startAt) + ' · ' + (draft.mode === 'pickup' ? 'جاهز للاستلام' : 'يوصلك') + ' ' + SUFRA.clock(chosen.etaAt) + ' (' + SUFRA.num(chosen.etaMin) + ' دقيقة من الآن)'
          : (draft.mode === 'pickup'
            ? 'جاهز للاستلام بعد ' + SUFRA.num(q.etaMin) + ' دقيقة · تحضير ' + SUFRA.num(q.cookMin) + ' دقيقة + دورك في الطابور'
            : 'يوصلك بعد ' + SUFRA.num(q.etaMin) + ' دقيقة · تحضير ' + SUFRA.num(q.cookMin) + ' دقيقة + ' + SUFRA.num(q.travelMin) + ' دقيقة طريق')}</p>
        ${cannotNow && draft.sched === 'now' ? `<p class="eta-warn">المطبخ مشغول فوق طاقته دلوقتي (الوقت المعلن ${SUFRA.num(q.etaMin)} دقيقة، وأقصى وعد بنقدر نحققه ${SUFRA.num(SUFRA.brand.deliveryTargetMin)} دقيقة). جدول طلبك للميعاد اللي تحت وهنلتزم بيه.</p>` : ''}
        <div class="seg seg-sched">
          <button type="button" class="${draft.sched === 'now' ? 'on' : ''}" data-act="sched" data-mode="now" ${cannotNow ? 'disabled' : ''}>أطلب دلوقتي</button>
          <button type="button" class="${draft.sched === 'later' ? 'on' : ''}" data-act="sched" data-mode="later">أجدول لوقت لاحق</button>
        </div>
        ${draft.sched === 'later' ? `<div class="slots">${slotList.map(s => `
          <button type="button" class="slot ${draft.slot === s.startAt ? 'on' : ''}" data-act="slot" data-ts="${s.startAt}">
            <b>${SUFRA.clock(s.startAt)}</b><span>${draft.mode === 'pickup' ? 'استلام' : 'توصيل'} ${SUFRA.clock(s.etaAt)}</span>
          </button>`).join('') || '<p class="hint">مفيش مواعيد مناسبة في الساعتين الجايين، جرّب بعدين أو كلمنا على واتساب.</p>'}</div>` : ''}
      </div>

      ${draft.mode === 'delivery' ? `
      <div class="field">
        <label for="zoneSel">المنطقة</label>
        <select id="zoneSel">${SUFRA.zones.map(z => `<option value="${z.id}" ${draft.zone === z.id ? 'selected' : ''}>${esc(z.name)} · ${SUFRA.money(z.fee)} · ${SUFRA.num(z.min)} دقيقة</option>`).join('')}</select>
      </div>
      <div class="row2">
        <div class="field"><label for="fStreet">الشارع والعمارة</label><input id="fStreet" type="text" value="${esc(draft.street)}" placeholder="شارع الثلاثيني، عمارة ١٤"></div>
        <div class="field"><label for="fBuilding">رقم العمارة / الدور</label><input id="fBuilding" type="text" value="${esc(draft.building)}" placeholder="٤ · الدور ٢"></div>
      </div>` : `
      <div class="note-box"><b>استلام:</b> فرع الإسماعيلية · شارع الأربعين · هنجهز طلبك وتجي تاخده من الكاشير.</div>`}

      <div class="row2">
        <div class="field"><label for="fName">الاسم</label><input id="fName" type="text" value="${esc(draft.name)}" placeholder="اسمك"></div>
        <div class="field"><label for="fPhone">الموبايل</label><input id="fPhone" type="tel" inputmode="numeric" value="${esc(draft.phone)}" placeholder="01xxxxxxxxx"></div>
      </div>
      <div class="field"><label for="fAddrNote">ملاحظات للدليفري (اختياري)</label><input id="fAddrNote" type="text" value="${esc(draft.addrNote)}" placeholder="الجرس مش شغال، كلمني عند البوابة"></div>

      <div class="field">
        <label>طريقة الدفع</label>
        <div class="seg">
          <button type="button" class="${draft.pay === 'cash' ? 'on' : ''}" data-act="pay" data-pay="cash">كاش عند الاستلام</button>
          <button type="button" class="${draft.pay === 'wallet' ? 'on' : ''}" data-act="pay" data-pay="wallet">محفظة إلكترونية</button>
        </div>
        <p class="hint">نموذج تجريبي: مفيش دفع حقيقي ولا مبالغ بتتحصل.</p>
      </div>

      <div class="sums">
        <div class="sum"><span>المجموع الفرعي</span><span>${SUFRA.money(sub)}</span></div>
        <div class="sum"><span>التوصيل</span><span>${fee ? SUFRA.money(fee) : 'مجانًا (استلام)'}</span></div>
        <div class="sum total"><span>الإجمالي</span><b>${SUFRA.money(sub + fee)}</b></div>
      </div>`;

    el('#cartFoot').innerHTML = `<button class="btn btn-brand btn-block" type="button" data-act="place">تأكيد الطلب · ${SUFRA.money(sub + fee)}</button>
      <p class="hint center">${draft.sched === 'later' ? 'هنبدأ التحضير ' + SUFRA.clock(chosen.startAt) : 'هنبدأ فورًا'} · وقت الوصول ${SUFRA.clock(chosen.etaAt)}</p>`;

    /* keep the typed values in the draft as they change */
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
    if (name.length < 3) return S.toast('اكتب اسمك الأول');
    if (!/^01\d{9}$/.test(phone)) return S.toast('رقم الموبايل لازم ١١ رقم ويبدأ بـ 01');
    if (draft.mode === 'delivery' && !(draft.street || '').trim()) return S.toast('اكتب الشارع والعمارة للتوصيل');

    const cand = candidate();
    const nowQ = SUFRA.engine.nowQuote(st, cand);
    if (draft.sched === 'now' && !nowQ.ok) return S.toast('المطبخ مشغول فوق طاقته، جدول الطلب لأقرب ميعاد');
    if (draft.sched === 'later' && !draft.slot) return S.toast('اختار ميعاد للطلب');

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
      items: st.cart.map(l => ({ id: l.id, name: l.name, price: l.price, prep: l.prep, qty: l.qty, note: l.note || '' })),
      subtotal: sub, fee, total: sub + fee,
      pay: draft.pay,
      status: 'new',
      courier: null,
      scheduledFor: draft.sched === 'later' ? draft.slot : null,
      promised: quote.etaMin,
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
    S.toast('تم استلام طلبك · ' + order.code);
  }

  /* ---------------- tracking ---------------- */
  S.views.track = function (view, code) {
    const st = S.state;
    if (!code) {
      view.innerHTML = `<div class="wrap sec" style="max-width:560px">
        <p class="eyebrow">تتبع الطلب</p>
        <h1 class="page-h1">فين طلبي؟</h1>
        <p class="page-sub">اكتب كود الطلب اللي وصلك بعد التأكيد (مثال: SFR-1048) وشوف مكانه في المطبخ أو مع الدليفري.</p>
        <div class="track-search">
          <input id="trackCode" type="text" placeholder="SFR-1048" dir="ltr" autocomplete="off">
          <button class="btn btn-brand" type="button" data-act="track-go">تتبع</button>
        </div>
        <div class="track-hint">
          <p>للتجربة السريعة:</p>
          ${st.orders.slice(0, 3).map(o => `<button type="button" data-act="track-open" data-code="${o.code}">${o.code} · ${esc(SUFRA.status[o.status].label)}</button>`).join('')}
        </div>
      </div>`;
      return;
    }
    const order = st.orders.find(o => o.code.toLowerCase() === String(code).toLowerCase() || String(o.no) === String(code));
    if (!order) {
      view.innerHTML = `<div class="wrap sec" style="max-width:560px"><div class="empty"><div class="big">🔍</div><h3>مفيش طلب بالكود ده</h3><p>راجع الكود أو اتصل بالفرع على ${esc(SUFRA.brand.phone)}.</p><a class="btn btn-line" href="#/track">جرّب كود تاني</a></div></div>`;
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
      { k: 'new', t: 'تم استلام الطلب', d: order.scheduledFor ? 'مجدول لـ ' + SUFRA.clock(order.scheduledFor) : 'وصل للمطبخ' },
      { k: 'preparing', t: 'المطبخ بدأ التحضير', d: 'الشيف شغال على الطلب' },
      { k: 'ready', t: 'الطلب جاهز', d: 'مستني الدليفري' },
      { k: 'picked', t: 'مع الدليفري', d: order.courier ? esc(order.courier) : 'الدليفري في الطريق' },
      { k: 'delivered', t: order.type === 'pickup' ? 'تم الاستلام' : 'تم التسليم', d: 'بالهنا والشفا' }
    ];
    root.innerHTML = `
      <div class="track-card">
        <div class="track-top">
          <div>
            <p class="eyebrow">كود الطلب</p>
            <span class="code-big">${esc(order.code)}</span>
            <p class="hint">${SUFRA.dateTime(order.at)} · ${order.type === 'pickup' ? 'استلام من الفرع' : 'توصيل'}</p>
          </div>
          <span class="pill ${SUFRA.status[order.status].cls}">${esc(SUFRA.status[order.status].label)}</span>
        </div>
        ${order.status === 'delivered'
          ? `<div class="eta done">تم التسليم · شكرًا لطلبك من سُفرة</div>`
          : `<div class="eta"><span class="eta-dot"></span>${order.status === 'picked' ? 'الطلب مع الدليفري، يوصلك خلال ' + SUFRA.num(left) + ' دقيقة'
            : order.status === 'ready' ? 'جاهز ومستني الدليفري · ' + SUFRA.num(left) + ' دقيقة متبقية من الوعد'
            : 'الوقت الموعود للوصول ' + SUFRA.clock(order.at + (order.promised || 30) * 60000) + ' · باقي ' + SUFRA.num(left) + ' دقيقة'}</div>`}
        <ol class="tl">
          ${steps.map((s, i) => {
            const done = idx > i || order.status === 'delivered';
            const now = idx === i && order.status !== 'delivered';
            return `<li class="${done ? 'done' : ''} ${now ? 'now' : ''}">
              <span class="dot">${done ? '✓' : SUFRA.num(i + 1)}</span>
              <div><h4>${esc(s.t)}</h4><p>${s.d}${order.events && order.events[s.k] ? ' · ' + SUFRA.clock(order.events[s.k]) : ''}</p></div>
            </li>`;
          }).join('')}
        </ol>
      </div>

      <div class="track-card" style="margin-top:12px">
        <h3 class="track-h3">تفاصيل الطلب</h3>
        <div class="cart-lines">
          ${order.items.map(l => `<div class="crow"><div><div class="crow-name">${esc(l.name)}</div>${l.note ? `<div class="crow-note">${esc(l.note)}</div>` : ''}</div><div class="crow-r"><span class="mono">×${SUFRA.num(l.qty)}</span><b class="mono">${SUFRA.money(l.price * l.qty)}</b></div></div>`).join('')}
        </div>
        <div class="sums">
          <div class="sum"><span>المجموع الفرعي</span><span>${SUFRA.money(order.subtotal)}</span></div>
          <div class="sum"><span>التوصيل</span><span>${order.fee ? SUFRA.money(order.fee) : 'مجانًا'}</span></div>
          <div class="sum total"><span>الإجمالي</span><b>${SUFRA.money(order.total)}</b></div>
        </div>
        <div class="track-meta">
          <div><span>الاسم</span><b>${esc(order.name)}</b></div>
          <div><span>الموبايل</span><b class="mono" dir="ltr">${esc(order.phone)}</b></div>
          ${order.type === 'delivery' ? `<div><span>العنوان</span><b>${esc((zone ? zone.name : '') + ' · ' + order.street + ' ' + order.building)}</b></div>` : ''}
          ${order.addrNote ? `<div><span>ملاحظات</span><b>${esc(order.addrNote)}</b></div>` : ''}
          <div><span>الدفع</span><b>${order.pay === 'wallet' ? 'محفظة إلكترونية (تجريبي)' : 'كاش عند الاستلام'}</b></div>
        </div>
      </div>

      <div class="track-actions">
        <a class="btn btn-line" href="#/">أطلب تاني</a>
        <a class="btn btn-dark" href="https://wa.me/${SUFRA.brand.whatsapp}" target="_blank" rel="noopener">كلم الفرع على واتساب</a>
      </div>`;
  }

  /* ---------------- table booking ---------------- */
  const bookDraft = { day: 0, slot: null, party: 2, name: '', phone: '', note: '' };

  S.views.book = function (view) {
    const st = S.state;
    view.innerHTML = `<div class="wrap sec" style="max-width:720px">
      <p class="eyebrow">حجز ترابيزة</p>
      <h1 class="page-h1">احجز ترابيزتك</h1>
      <p class="page-sub">${SUFRA.num(SUFRA.tables.count)} ترابيزة في الفرع، وكل نص ساعة بتاخد ${SUFRA.num(SUFRA.tables.perSlot)} حجوزات. المتاح بيتحسب من الحجوزات الفعلية.</p>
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
    const slots = slotsForDay(bookDraft.day);
    if (!bookDraft.slot || !slots.find(s => s.start === bookDraft.slot && s.left > 0)) {
      const firstOk = slots.find(s => s.left > 0);
      bookDraft.slot = firstOk ? firstOk.start : null;
    }
    const days = ['النهاردة', 'بكرة', 'بعد بكرة'];
    root.innerHTML = `
      <div class="book-form">
        <div class="field">
          <label>اليوم</label>
          <div class="seg">${days.map((d, i) => `<button type="button" class="${bookDraft.day === i ? 'on' : ''}" data-act="book-day" data-day="${i}">${d}</button>`).join('')}</div>
        </div>
        <div class="field">
          <label>عدد الأفراد</label>
          <div class="seg">${[2, 3, 4, 6, 8].map(n => `<button type="button" class="${bookDraft.party === n ? 'on' : ''}" data-act="book-party" data-n="${n}">${SUFRA.num(n)}</button>`).join('')}</div>
        </div>
        <div class="field">
          <label>الميعاد المتاح</label>
          <div class="slots slots-wide">${slots.map(s => `
            <button type="button" class="slot ${bookDraft.slot === s.start ? 'on' : ''} ${s.left <= 0 ? 'off' : ''}" data-act="book-slot" data-ts="${s.start}" ${s.left <= 0 ? 'disabled' : ''}>
              <b>${SUFRA.clock(s.start)}</b><span>${s.left > 0 ? 'متاح ' + SUFRA.num(s.left) : 'مكتمل'}</span>
            </button>`).join('') || '<p class="hint">مفيش مواعيد متاحة في اليوم ده.</p>'}</div>
        </div>
        <div class="row2">
          <div class="field"><label for="bName">الاسم</label><input id="bName" type="text" value="${esc(bookDraft.name)}" placeholder="اسمك"></div>
          <div class="field"><label for="bPhone">الموبايل</label><input id="bPhone" type="tel" value="${esc(bookDraft.phone)}" placeholder="01xxxxxxxxx"></div>
        </div>
        <div class="field"><label for="bNote">طلبات خاصة (اختياري)</label><input id="bNote" type="text" value="${esc(bookDraft.note)}" placeholder="طربيزة جنب الشباك، عيد ميلاد..."></div>
        <button class="btn btn-brand btn-block" type="button" data-act="book-confirm">تأكيد الحجز</button>
        <p class="hint center">نموذج تجريبي: الحجز محفوظ في متصفحك وبيظهر في لوحة إدارة المطعم.</p>
      </div>
      ${S.state.bookings.filter(b => b.status !== 'canceled').length ? `<div class="panel" style="margin-top:16px">
        <h2>حجوزات اليوم <span class="n">${SUFRA.num(S.state.bookings.filter(b => b.status !== 'canceled').length)}</span></h2>
        <div class="book-list">${S.state.bookings.filter(b => b.status !== 'canceled').sort((a, b) => a.slot - b.slot).map(b => `
          <div class="book-row"><span class="mono">${SUFRA.clock(b.slot)}</span><b>${esc(b.name)}</b><span>${SUFRA.num(b.party)} أفراد</span><span class="pill ${b.status === 'seated' ? 'delivered' : 'ready'}">${b.status === 'seated' ? 'على الترابيزة' : 'محجوز'}</span></div>`).join('')}</div>
      </div>` : ''}`;

    const bind = (sel, key) => { const n = el(sel); if (n) n.addEventListener('input', () => { bookDraft[key] = n.value; }); };
    bind('#bName', 'name'); bind('#bPhone', 'phone'); bind('#bNote', 'note');
  }

  function confirmBooking() {
    if (!bookDraft.slot) return S.toast('اختار ميعاد');
    const name = (bookDraft.name || '').trim();
    const phone = (bookDraft.phone || '').trim();
    if (name.length < 3) return S.toast('اكتب اسمك');
    if (!/^01\d{9}$/.test(phone)) return S.toast('رقم الموبايل لازم ١١ رقم ويبدأ بـ 01');
    const taken = S.state.bookings.filter(b => b.status !== 'canceled' && Math.abs(b.slot - bookDraft.slot) < 60000).length;
    if (taken >= SUFRA.tables.perSlot) return S.toast('الميعاد ده اكتمل، اختار ميعاد تاني');
    const code = 'TBL-' + S.state.nextBooking++;
    S.state.bookings.push({
      code, at: Date.now(), slot: bookDraft.slot, party: bookDraft.party,
      name, phone, note: bookDraft.note || '', status: 'booked'
    });
    S.save();
    S.openSheet('تم الحجز', `
      <div class="book-done">
        <div class="big-ok">✓</div>
        <h3>${esc(name)}، ترابيزتك محجوزة</h3>
        <p class="code-big">${esc(code)}</p>
        <p>${SUFRA.dateTime(bookDraft.slot)} · ${SUFRA.num(bookDraft.party)} أفراد</p>
        <p class="hint">الكود ده بيظهر في لوحة إدارة المطعم. النموذج تجريبي والحجز مش مؤكد حقيقيًا.</p>
      </div>`, `<button class="btn btn-line" type="button" data-act="close-sheet">تمام</button>`);
    paintBook();
  }

  /* ---------------- login / account ---------------- */
  S.views.login = function (view) {
    view.innerHTML = `<div class="auth">
      <div class="auth-card">
        <h1>دخول العملاء</h1>
        <p class="sub">سجّل دخولك عشان تشوف طلباتك وحجوزاتك، وتطلب تاني في ضغطة.</p>
        <div class="field"><label for="lPhone">الموبايل</label><input id="lPhone" type="tel" value="" placeholder="01xxxxxxxxx"></div>
        <div class="field"><label for="lPass">كلمة السر</label><input id="lPass" type="password" placeholder="••••••••"></div>
        <p class="err" id="lErr" hidden></p>
        <button class="btn btn-brand btn-block" type="button" data-act="login">دخول</button>
        <div class="demo-creds">
          <p>حسابات تجريبية — اضغط تملأ البيانات:</p>
          ${S.state.customers.map(c => `<button type="button" data-act="demo-login" data-phone="${esc(c.phone)}"><span>${esc(c.name)}</span><span class="k">${esc(c.phone)} · demo1234</span></button>`).join('')}
        </div>
        <p class="hint" style="margin-top:12px">الدخول هنا عرض تجريبي: كلمات السر مخزنة في متصفحك من غير أي تشفير، ومفيش سيرفر ولا صلاحيات حقيقية. متكتبش بيانات حقيقية.</p>
      </div>
    </div>`;
  };

  S.views.account = function (view) {
    const cust = sessionCustomer();
    if (!cust) {
      view.innerHTML = `<div class="wrap sec" style="max-width:520px"><div class="empty"><div class="big">👤</div><h3>محتاج تسجل دخول</h3><p>سجّل دخولك عشان تشوف طلباتك السابقة وحجوزاتك.</p><a class="btn btn-brand" href="#/login">دخول</a></div></div>`;
      return;
    }
    const mine = S.state.orders.filter(o => o.customer === cust.phone);
    const spend = mine.filter(o => o.status !== 'canceled').reduce((s, o) => s + o.total, 0);
    const bookings = S.state.bookings.filter(b => b.phone === cust.phone && b.status !== 'canceled').sort((a, b) => a.slot - b.slot);
    view.innerHTML = `
      <div class="acct-head">
        <div class="avatar">${esc(cust.name.slice(0, 1))}</div>
        <div>
          <h1>${esc(cust.name)}</h1>
          <p class="mono" dir="ltr">${esc(cust.phone)}</p>
        </div>
        <button class="btn btn-line btn-sm" type="button" data-act="logout" style="margin-inline-start:auto">خروج</button>
      </div>
      <div class="acct-stats">
        <div><b>${SUFRA.num(mine.length)}</b><span>طلب</span></div>
        <div><b>${SUFRA.money(spend)}</b><span>إجمالي الطلبات</span></div>
        <div><b>${SUFRA.num(bookings.length)}</b><span>حجز ترابيزة</span></div>
      </div>
      <div class="acct-body">
        ${bookings.length ? `<div class="panel">
          <h2>حجوزاتك</h2>
          ${bookings.map(b => `<div class="book-row"><span class="mono">${SUFRA.dateTime(b.slot)}</span><b>${SUFRA.num(b.party)} أفراد</b><span class="mono">${esc(b.code)}</span><span class="pill ${b.status === 'seated' ? 'delivered' : 'ready'}">${b.status === 'seated' ? 'على الترابيزة' : 'محجوز'}</span></div>`).join('')}
        </div>` : ''}
        <div class="panel">
          <h2>طلباتك <span class="n">${SUFRA.num(mine.length)}</span></h2>
          <div class="ord-list">
            ${mine.length ? mine.map(o => `<article class="ord">
              <div class="ord-top">
                <span class="ord-code">${esc(o.code)}</span>
                <span class="pill ${SUFRA.status[o.status].cls}">${esc(SUFRA.status[o.status].label)}</span>
                <span class="ord-date">${SUFRA.dateTime(o.at)}</span>
              </div>
              <p class="ord-items">${o.items.map(l => esc(l.name) + ' ×' + SUFRA.num(l.qty)).join(' · ')}</p>
              <div class="ord-foot">
                <span class="ord-total">${SUFRA.money(o.total)}</span>
                <div class="ord-actions">
                  <a class="btn btn-line btn-sm" href="#/track/${o.code}">تتبع</a>
                  <button class="btn btn-dark btn-sm" type="button" data-act="reorder" data-code="${o.code}">أطلب تاني</button>
                </div>
              </div>
            </article>`).join('') : `<div class="empty"><div class="big">🍽️</div><h3>مفيش طلبات لسه</h3><p>اطلب أول حاجة من المنيو وهتلاقيها هنا.</p></div>`}
          </div>
        </div>
        <a class="btn btn-line btn-block" href="#/">المنيو</a>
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
      case 'add': S.cart.add(id, 1); S.toast(SUFRA.item(id).name + ' اتضاف'); refreshMenuIfAny(); break;
      case 'inc': S.cart.add(id, 1); refreshCartIfAny(); refreshMenuIfAny(); break;
      case 'dec': S.cart.setQty(id, S.cart.qty(id) - 1); refreshCartIfAny(); refreshMenuIfAny(); break;
      case 'open-item': S.views.openItem(id); break;
      case 'sheet-plus': case 'sheet-minus': {
        const sheet = S.el('#sheet');
        const cur = parseInt(sheet.getAttribute('data-qty') || '1', 10);
        const next = Math.max(1, cur + (act === 'sheet-plus' ? 1 : -1));
        sheet.setAttribute('data-qty', String(next));
        S.el('#sheetQty').textContent = SUFRA.num(next);
        S.el('#sheetSum').textContent = SUFRA.money(SUFRA.item(sheet.getAttribute('data-item-id')).price * next);
        break;
      }
      case 'sheet-add': {
        const sheet = S.el('#sheet');
        const qty = parseInt(sheet.getAttribute('data-qty') || '1', 10);
        const note = (S.el('#itemNote') || {}).value || '';
        S.cart.add(sheet.getAttribute('data-item-id'), qty, note);
        S.closeSheet();
        S.toast('اتضاف للطلب');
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
          err.hidden = false; err.textContent = 'الرقم أو كلمة السر غلط. جرّب حساب من الحسابات التجريبية تحت.';
          return;
        }
        st.session = phone; S.save(); S.paintChrome(); S.go('#/account'); S.toast('أهلاً ' + c.name);
        break;
      }
      case 'logout': st.session = null; S.save(); S.paintChrome(); S.go('#/'); S.toast('خرجت من الحساب'); break;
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
