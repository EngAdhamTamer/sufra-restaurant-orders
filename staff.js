/* سُفرة · staff — kitchen display, courier app, owner dashboard. */

(function () {
  const esc = (s) => S.esc(s);
  const el = (s, r) => S.el(s, r);

  let knownCodes = null;   // for the new-ticket flash and the beep
  let soundOn = false;
  let audioCtx = null;

  function beep() {
    if (!soundOn) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'sine';
      o.frequency.value = 880;
      g.gain.value = 0.05;
      o.connect(g); g.connect(audioCtx.destination);
      o.start();
      o.frequency.setValueAtTime(1180, audioCtx.currentTime + 0.12);
      o.stop(audioCtx.currentTime + 0.26);
    } catch (e) {}
  }

  /* ---------------- kitchen ---------------- */
  S.views.kitchen = function (view) {
    const st = S.state;
    if (knownCodes === null) knownCodes = new Set(st.orders.map(o => o.code));
    view.innerHTML = `
      <div class="kds">
        <header class="kds-top">
          <div class="kds-brand">
            <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#e8a33d"/><path d="M10 25h20a10 10 0 0 1-20 0z" fill="#12100e"/><circle cx="15" cy="16" r="2" fill="#12100e"/><circle cx="20" cy="12.5" r="2" fill="#12100e"/><circle cx="25" cy="16" r="2" fill="#12100e"/></svg>
            <div>شاشة المطبخ<small>سُفرة · الفرع الرئيسي</small></div>
          </div>
          <span class="kds-live"><i></i>مباشر</span>
          <div class="kds-kpis">
            <div class="kds-kpi"><b id="kInQueue">—</b><span>في الطابور</span></div>
            <div class="kds-kpi"><b id="kOldest">—</b><span>أقدم طلب</span></div>
            <div class="kds-kpi"><b id="kLoad2">—</b><span>حمل المطبخ</span></div>
            <div class="kds-kpi"><b id="kNext">—</b><span>أول مطبخ فاضي</span></div>
          </div>
          <div class="kds-tools">
            <button class="kds-btn ${soundOn ? 'on' : ''}" type="button" data-act="sound">${soundOn ? '🔔 الصوت شغال' : '🔕 تنبيه صوتي'}</button>
            <a class="kds-btn" href="#/">المتجر</a>
          </div>
        </header>
        <div class="board" id="board"></div>
      </div>`;
    paintBoard();
    S.tick(() => {
      paintTimers();
      const codes = new Set(S.state.orders.map(o => o.code));
      let fresh = false;
      codes.forEach(c => { if (!knownCodes.has(c)) fresh = true; });
      if (fresh) {
        knownCodes = codes;
        paintBoard();
        beep();
      }
    });
  };

  function tickets(status) {
    return S.state.orders
      .filter(o => o.status === status)
      .sort((a, b) => a.at - b.at);
  }

  function paintBoard() {
    const board = el('#board');
    if (!board) return;
    const st = S.state;
    const load = SUFRA.engine.load(st);
    const news = tickets('new');
    const prep = tickets('preparing');
    const ready = tickets('ready');

    const inQueue = news.length + prep.length;
    const oldest = Math.max.apply(null, [0].concat(news.concat(prep).map(o => (Date.now() - o.at) / 60000)));

    const kIn = el('#kInQueue'); if (kIn) kIn.textContent = SUFRA.num(inQueue);
    const kOld = el('#kOldest'); if (kOld) kOld.textContent = SUFRA.num(Math.round(oldest)) + ' د';
    const kL = el('#kLoad2'); if (kL) kL.textContent = SUFRA.num(Math.round(load.loadPct * 100)) + '٪';
    const kN = el('#kNext'); if (kN) kN.textContent = SUFRA.num(load.nextFreeMin) + ' د';

    board.innerHTML = `
      ${column('new', 'طلبات جديدة', '#e8a33d', news)}
      ${column('preparing', 'قيد التحضير', '#6c9fe8', prep)}
      ${column('ready', 'جاهز للتسليم', '#5fd08a', ready)}`;
    paintTimers();
  }

  function column(key, label, color, list) {
    return `<section class="col" data-col="${key}">
      <header class="col-h"><span class="dotc" style="background:${color}"></span>${esc(label)}<span class="c">${SUFRA.num(list.length)}</span></header>
      <div class="col-body">
        ${list.length ? list.map(ticketHTML).join('') : `<p class="kds-empty">${key === 'ready' ? 'مفيش طلبات مستنية الدليفري' : 'مفيش طلبات هنا دلوقتي'}</p>`}
      </div>
    </section>`;
  }

  function ticketHTML(o) {
    const isDelivery = o.type !== 'pickup';
    const scheduled = o.scheduledFor && o.scheduledFor > Date.now();
    return `<article class="tk" data-tk="${o.code}">
      <header class="tk-h">
        <span class="tk-code">${esc(o.code)}</span>
        <span class="tk-type ${isDelivery ? 'dlv' : ''}">${isDelivery ? 'توصيل' : 'استلام'}</span>
        ${scheduled ? `<span class="tk-type">مجدول ${SUFRA.clock(o.scheduledFor)}</span>` : ''}
        <span class="tk-timer" data-timer="${o.code}">—</span>
      </header>
      <div class="tk-items">
        ${o.items.map(l => `<div class="tk-item"><span class="tk-q">${SUFRA.num(l.qty)}×</span><span>${esc(l.name)}</span>${l.note ? `<span class="tk-note">${esc(l.note)}</span>` : ''}</div>`).join('')}
      </div>
      <footer class="tk-foot">
        ${o.status === 'new' ? `<button class="tk-btn primary" type="button" data-act="start" data-code="${o.code}">ابدأ التحضير</button>` : ''}
        ${o.status === 'preparing' ? `<button class="tk-btn ok" type="button" data-act="ready" data-code="${o.code}">الطلب جاهز</button>` : ''}
        ${o.status === 'ready' ? `<span class="tk-meta">${isDelivery ? (o.courier ? 'مع ' + esc(o.courier) : 'مستني الدليفري') : 'العميل هيجي يستلم'}</span><button class="tk-btn" type="button" data-act="ready-hand" data-code="${o.code}">تم التسليم</button>` : ''}
        <span class="tk-meta">${SUFRA.clock(o.at)}</span>
      </footer>
    </article>`;
  }

  function paintTimers() {
    S.els('[data-timer]').forEach(node => {
      const code = node.getAttribute('data-timer');
      const o = S.state.orders.find(x => x.code === code);
      if (!o) return;
      const r = SUFRA.engine.remaining(o);
      if (o.status === 'new') {
        node.textContent = 'منتظر ' + SUFRA.num(r.elapsed) + ' د';
        node.className = 'tk-timer' + (r.elapsed > 6 ? ' warn' : '') + (r.elapsed > 10 ? ' late' : '');
      } else if (o.status === 'preparing') {
        node.textContent = 'باقي ' + SUFRA.num(r.left) + ' د';
        node.className = 'tk-timer' + (r.left <= 4 ? ' warn' : '') + (r.late ? ' late' : '');
      } else {
        node.textContent = 'جاهز';
        node.className = 'tk-timer';
      }
    });
  }

  /* ---------------- courier ---------------- */
  S.views.courier = function (view) {
    view.innerHTML = `<div class="courier" id="courierRoot"></div>`;
    paintCourier();
    S.tick(paintCourierNumbers);
  };

  function paintCourier() {
    const st = S.state;
    const root = el('#courierRoot');
    if (!root) return;
    const readyList = st.orders.filter(o => o.status === 'ready' && o.type === 'delivery').sort((a, b) => a.at - b.at);
    const mine = st.orders.filter(o => o.status === 'picked');
    const done = st.orders.filter(o => o.status === 'delivered' && o.type === 'delivery');
    const fees = done.reduce((s, o) => s + 12, 0) + mine.length * 12;
    const cash = done.filter(o => o.pay === 'cash').reduce((s, o) => s + o.total, 0);

    root.innerHTML = `
      <div class="cr-hero">
        <div>
          <h1>${esc(st.courier)} · دليفري سُفرة</h1>
          <p>الطلبات الجاهزة في المطبخ، وعناوين التوصيل، والتحصيل. كل الأرقام تجريبية.</p>
        </div>
        <div class="cr-stats">
          <div><b>${SUFRA.num(done.length + mine.length)}</b><span>مشاوير النهاردة</span></div>
          <div><b>${SUFRA.money(fees)}</b><span>أجرة التوصيل</span></div>
          <div><b>${SUFRA.money(cash)}</b><span>كاش معاك</span></div>
        </div>
      </div>

      <div class="panel">
        <h2>جاهز للاستلام <span class="n">${SUFRA.num(readyList.length)}</span></h2>
        ${readyList.length ? readyList.map(jobHTML).join('') : `<p class="kds-empty" style="color:var(--muted)">مفيش طلبات جاهزة دلوقتي. المطبخ بيشتغل على ${SUFRA.num(st.orders.filter(o => o.status === 'preparing' || o.status === 'new').length)} طلب.</p>`}
      </div>

      <div class="panel">
        <h2>معاك الآن <span class="n">${SUFRA.num(mine.length)}</span></h2>
        ${mine.length ? mine.map(jobHTML).join('') : `<p class="kds-empty" style="color:var(--muted)">مفيش مشوار شغال.</p>`}
      </div>

      <div class="panel">
        <h2>خلصت النهاردة <span class="n">${SUFRA.num(done.length)}</span></h2>
        ${done.length ? `<table class="tbl"><thead><tr><th>الطلب</th><th>المنطقة</th><th>التحصيل</th><th>الوقت</th></tr></thead><tbody>
          ${done.slice(0, 8).map(o => `<tr><td class="c">${esc(o.code)}</td><td>${esc((SUFRA.zoneOf(o.zone) || {}).name || '—')}</td><td class="num">${SUFRA.money(o.total)}</td><td>${SUFRA.clock(o.events.delivered || o.at)}</td></tr>`).join('')}
        </tbody></table>` : `<p class="kds-empty" style="color:var(--muted)">لسه مفيش مشاوير.</p>`}
      </div>`;
  }

  function paintCourierNumbers() {
    /* timers only: the lists change on actions, which re-render anyway */
    S.els('[data-ago]').forEach(n => {
      const code = n.getAttribute('data-ago');
      const o = S.state.orders.find(x => x.code === code);
      if (o) n.textContent = 'جاهز من ' + SUFRA.num(Math.round((Date.now() - (o.events.ready || o.at)) / 60000)) + ' دقيقة';
    });
  }

  function jobHTML(o) {
    const z = SUFRA.zoneOf(o.zone) || {};
    const fee = 12;
    return `<article class="job" style="margin-bottom:10px">
      <div class="job-h">
        <span class="job-code">${esc(o.code)}</span>
        <span class="pill ${SUFRA.status[o.status].cls}">${esc(SUFRA.status[o.status].label)}</span>
        <span class="job-fee">+${SUFRA.money(fee)}</span>
      </div>
      <div class="job-addr">
        <b>${esc(o.name)} · ${esc(z.name || '')}</b>
        <span>${esc(o.street)} ${esc(o.building)}</span>
        ${o.addrNote ? `<span style="color:var(--brand-d)">${esc(o.addrNote)}</span>` : ''}
      </div>
      <div class="job-line">
        <span>${esc(o.items.map(l => l.name + ' ×' + SUFRA.num(l.qty)).join(' · '))}</span>
      </div>
      <div class="job-line">
        <span data-ago="${o.code}">جاهز من ${SUFRA.num(Math.round((Date.now() - (o.events.ready || o.at)) / 60000))} دقيقة</span>
        <span>المسافة <b>${SUFRA.num(z.min || 25)} دقيقة</b></span>
        <span>تحصيل <b>${o.pay === 'cash' ? SUFRA.money(o.total) : 'مدفوع'}</b></span>
      </div>
      <div class="job-actions">
        ${o.status === 'ready' ? `<button class="btn btn-dark btn-sm" type="button" data-act="pickup" data-code="${o.code}">استلمت الطلب</button>` : ''}
        ${o.status === 'picked' ? `<button class="btn btn-ok btn-sm" type="button" data-act="deliver" data-code="${o.code}">تم التسليم${o.pay === 'cash' ? ' · حصّلت ' + SUFRA.money(o.total) : ''}</button>` : ''}
        <a class="btn btn-line btn-sm" href="tel:${esc(o.phone)}">اتصل بالعميل</a>
      </div>
    </article>`;
  }

  /* ---------------- admin ---------------- */
  S.views.admin = function (view) {
    if (!S.state.adminSession) {
      view.innerHTML = `<div class="auth">
        <div class="auth-card">
          <h1>لوحة إدارة المطعم</h1>
          <p class="sub">دخول الإدارة منفصل عن حساب العملاء. البيانات والأرقام كلها من الطلبات الحقيقية في النموذج.</p>
          <div class="field"><label for="aUser">اسم المستخدم</label><input id="aUser" type="text" value="" placeholder="admin"></div>
          <div class="field"><label for="aPass">كلمة السر</label><input id="aPass" type="password" placeholder="••••••••"></div>
          <p class="err" id="aErr" hidden></p>
          <button class="btn btn-dark btn-block" type="button" data-act="admin-login">دخول الإدارة</button>
          <div class="demo-creds"><p>بيانات تجريبية:</p><button type="button" data-act="admin-demo"><span>حساب الإدارة</span><span class="k">admin · sufra2026</span></button></div>
        </div>
      </div>`;
      return;
    }
    view.innerHTML = `<div class="admin" id="adminRoot"></div>`;
    paintAdmin();
    S.tick(() => {
      /* keep the live numbers fresh without rebuilding the whole page */
      const st = S.state;
      const today = st.orders.filter(o => sameDay(o.at, Date.now()));
      const rev = today.filter(o => o.status !== 'canceled').reduce((s, o) => s + o.total, 0);
      const a = el('#aRev'); if (a) a.textContent = SUFRA.money(rev);
      const b = el('#aCnt'); if (b) b.textContent = SUFRA.num(today.length);
      const c = el('#aQueue'); if (c) c.textContent = SUFRA.num(SUFRA.engine.load(st).tickets) + ' طلب';
    });
  };

  function sameDay(ts, ref) {
    const a = new Date(ts), b = new Date(ref);
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  function paintAdmin() {
    const root = el('#adminRoot');
    if (!root) return;
    const st = S.state;
    const now = Date.now();
    const today = st.orders.filter(o => sameDay(o.at, now));
    const live = today.filter(o => ['new', 'preparing', 'ready', 'picked'].indexOf(o.status) >= 0);
    const done = today.filter(o => o.status === 'delivered');
    const rev = today.filter(o => o.status !== 'canceled').reduce((s, o) => s + o.total, 0);
    const prepTimes = done.filter(o => o.events.preparing && o.events.ready).map(o => (o.events.ready - o.events.preparing) / 60000);
    const avgPrep = prepTimes.length ? prepTimes.reduce((a, b) => a + b, 0) / prepTimes.length : 0;
    const delivTimes = done.filter(o => o.events.picked && o.events.delivered).map(o => (o.events.delivered - o.events.picked) / 60000);
    const avgDeliv = delivTimes.length ? delivTimes.reduce((a, b) => a + b, 0) / delivTimes.length : 0;
    const onTime = done.filter(o => o.promised && ((o.events.delivered - o.events.new) / 60000) <= o.promised + 3);
    const onTimePct = done.length ? Math.round(onTime.length / done.length * 100) : 100;
    const load = SUFRA.engine.load(st);

    /* orders per hour today */
    const hours = [];
    for (let h = 11; h <= 25; h++) hours.push({ h: h % 24, n: 0 });
    today.forEach(o => { const hr = new Date(o.at).getHours(); const slot = hours.find(x => x.h === hr); if (slot) slot.n++; });
    const maxH = Math.max(1, Math.max.apply(null, hours.map(x => x.n)));

    /* top items */
    const counts = {};
    today.forEach(o => o.items.forEach(l => { counts[l.name] = (counts[l.name] || 0) + l.qty; }));
    const top = Object.keys(counts).map(k => ({ name: k, n: counts[k] })).sort((a, b) => b.n - a.n).slice(0, 5);
    const maxTop = Math.max(1, top.length ? top[0].n : 1);

    root.innerHTML = `
      <div class="adm-head">
        <h1>لوحة إدارة سُفرة</h1>
        <span class="open-pill" style="display:inline-flex"><i></i>الفرع مفتوح</span>
        <div style="margin-inline-start:auto;display:flex;gap:6px">
          <button class="btn btn-line btn-sm" type="button" data-act="reset">إعادة ضبط النموذج</button>
          <button class="btn btn-line btn-sm" type="button" data-act="admin-logout">خروج</button>
        </div>
        <p class="sub">كل رقم هنا محسوب من الطلبات والحجوزات الفعلية في النموذج، ومفيش بيانات وهمية في الجداول.</p>
      </div>

      <div class="kpis">
        <div class="kpi"><span>إيراد اليوم</span><b id="aRev">${SUFRA.money(rev)}</b><i>${SUFRA.num(today.length)} طلب</i></div>
        <div class="kpi"><span>طلبات شغالة الآن</span><b id="aQueue">${SUFRA.num(load.tickets)} طلب</b><i>${SUFRA.num(live.length)} في النظام</i></div>
        <div class="kpi"><span>متوسط التحضير</span><b>${SUFRA.num(Math.round(avgPrep))} د</b><i>هدف ${SUFRA.num(SUFRA.brand.deliveryTargetMin)} د للتوصيل</i></div>
        <div class="kpi"><span>الالتزام بالوعد</span><b>${SUFRA.num(onTimePct)}٪</b><i>${SUFRA.num(onTime.length)} من ${SUFRA.num(done.length)} في وقتهم</i></div>
      </div>

      <div class="panel">
        <h2>حمل المطبخ الآن <span class="n">${SUFRA.num(Math.round(load.loadPct * 100))}٪</span></h2>
        <div class="kbar"><i style="width:${Math.min(100, Math.round(load.loadPct * 100))}%"></i></div>
        <p class="hint" style="margin-top:8px">${SUFRA.num(load.tickets)} طلب في الطابور · ${SUFRA.num(load.queuedMin)} دقيقة شغل · أول مطبخ فاضي بعد ${SUFRA.num(load.nextFreeMin)} دقيقة · ${SUFRA.num(SUFRA.kitchen.lanes)} مطبخين على الخط. لما الحمل يعدي ${SUFRA.num(Math.round(SUFRA.kitchen.loadWarn * 100))}٪ الموقع بيوقف يوعد بوقت مش هيقدر يحققه ويقترح ميعاد تالي.</p>
        <div class="lane-row">${load.lanes.map((m, i) => `<span class="lane">مطبخ ${SUFRA.num(i + 1)} · فاضي بعد ${SUFRA.num(m)} د</span>`).join('')}</div>
      </div>

      <div class="panel">
        <h2>الطلبات في الساعة</h2>
        <div class="bars">${hours.map(x => `<div style="height:${Math.round(x.n / maxH * 100)}%" title="${SUFRA.num(x.n)} طلب"></div>`).join('')}</div>
        <div class="bars-x">${hours.map(x => `<span>${SUFRA.num(x.h)}</span>`).join('')}</div>
      </div>

      <div class="panel">
        <h2>الطلبات الشغالة</h2>
        ${live.length ? `<table class="tbl"><thead><tr><th>الطلب</th><th>العميل</th><th>النوع</th><th>الإجمالي</th><th>الوعد</th><th>الحالة</th></tr></thead><tbody>
          ${live.map(o => `<tr>
            <td class="c">${esc(o.code)}</td>
            <td>${esc(o.name)}</td>
            <td>${o.type === 'pickup' ? 'استلام' : 'توصيل'}</td>
            <td class="num">${SUFRA.money(o.total)}</td>
            <td class="num">${o.promised ? SUFRA.num(o.promised) + ' د' : '—'}</td>
            <td><span class="pill ${SUFRA.status[o.status].cls}">${esc(SUFRA.status[o.status].label)}</span></td>
          </tr>`).join('')}
        </tbody></table>` : '<p class="hint">مفيش طلبات شغالة دلوقتي.</p>'}
      </div>

      <div class="two-col">
        <div class="panel">
          <h2>الأصناف الأكثر طلبًا</h2>
          <div class="top-items">
            ${top.length ? top.map(t => `<div class="ti"><span>${esc(t.name)}</span><b class="mono">${SUFRA.num(t.n)}</b><div class="ti-bar"><i style="width:${Math.round(t.n / maxTop * 100)}%"></i></div></div>`).join('') : '<p class="hint">مفيش بيانات.</p>'}
          </div>
        </div>
        <div class="panel">
          <h2>متوسطات اليوم</h2>
          <div class="mini-stats">
            <div><span>تحضير</span><b>${SUFRA.num(Math.round(avgPrep))} د</b></div>
            <div><span>توصيل</span><b>${SUFRA.num(Math.round(avgDeliv))} د</b></div>
            <div><span>متوسط الطلب</span><b>${SUFRA.money(done.length ? rev / Math.max(1, today.length) : 0)}</b></div>
            <div><span>حجوزات</span><b>${SUFRA.num(st.bookings.filter(b => b.status !== 'canceled').length)}</b></div>
          </div>
        </div>
      </div>

      <div class="panel">
        <h2>حجوزات الترابيزة</h2>
        ${st.bookings.filter(b => b.status !== 'canceled').length ? `<table class="tbl"><thead><tr><th>الكود</th><th>الميعاد</th><th>الاسم</th><th>أفراد</th><th>ملاحظة</th><th>الحالة</th></tr></thead><tbody>
          ${st.bookings.filter(b => b.status !== 'canceled').sort((a, b) => a.slot - b.slot).map(b => `<tr>
            <td class="c">${esc(b.code)}</td><td class="num">${SUFRA.clock(b.slot)}</td><td>${esc(b.name)}</td>
            <td class="num">${SUFRA.num(b.party)}</td><td>${esc(b.note || '—')}</td>
            <td><button class="btn btn-line btn-sm" type="button" data-act="seat" data-code="${b.code}">${b.status === 'seated' ? 'على الترابيزة' : 'تسجيل الحضور'}</button></td>
          </tr>`).join('')}
        </tbody></table>` : '<p class="hint">مفيش حجوزات.</p>'}
      </div>

      <div class="panel">
        <h2>المنيو والتوفر</h2>
        <p class="hint" style="margin-bottom:10px">لو صنف خلص، اقفله من هنا وهيختفي من الطلبات في المتجر في نفس اللحظة.</p>
        <div class="avail-grid">
          ${SUFRA.menu.map(m => `<div class="avail">
            <span>${esc(m.name)}</span>
            <div class="toggle"><span>${st.out[m.id] ? 'خلص' : 'متاح'}</span><button type="button" class="${st.out[m.id] ? '' : 'on'}" data-act="out-toggle" data-id="${m.id}" aria-label="توفر ${esc(m.name)}"></button></div>
          </div>`).join('')}
        </div>
      </div>`;
  }

  /* ---------------- actions ---------------- */
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.getAttribute('data-act');
    const st = S.state;
    const code = btn.getAttribute('data-code');
    const order = code ? st.orders.find(o => o.code === code) : null;

    switch (act) {
      case 'start':
        if (!order) return;
        order.status = 'preparing';
        order.events.preparing = Date.now();
        S.save(); paintBoard(); S.toast('بدأ التحضير · ' + order.code);
        break;
      case 'ready':
        if (!order) return;
        order.status = 'ready';
        order.events.ready = Date.now();
        if (order.type === 'pickup') { order.status = 'ready'; }
        S.save(); paintBoard(); S.toast('الطلب جاهز · ' + order.code);
        break;
      case 'ready-hand':
        if (!order) return;
        order.status = 'delivered';
        order.events.delivered = Date.now();
        order.courier = st.courier;
        S.save(); paintBoard(); S.toast('تم التسليم · ' + order.code);
        break;
      case 'pickup':
        if (!order) return;
        order.status = 'picked';
        order.events.picked = Date.now();
        order.courier = st.courier;
        S.save(); paintCourier(); S.toast('استلمت ' + order.code + ' · في الطريق');
        break;
      case 'deliver':
        if (!order) return;
        order.status = 'delivered';
        order.events.delivered = Date.now();
        S.save(); paintCourier(); S.toast('تم التسليم · ' + order.code);
        break;
      case 'sound':
        soundOn = !soundOn;
        btn.classList.toggle('on', soundOn);
        btn.textContent = soundOn ? '🔔 الصوت شغال' : '🔕 تنبيه صوتي';
        if (soundOn) beep();
        break;
      case 'admin-demo': {
        const u = S.el('#aUser'), p = S.el('#aPass');
        if (u) u.value = 'admin';
        if (p) p.value = 'sufra2026';
        break;
      }
      case 'admin-login': {
        const u = (S.el('#aUser').value || '').trim();
        const p = (S.el('#aPass').value || '').trim();
        if (u !== SUFRA.admin.user || p !== SUFRA.admin.password) {
          const err = S.el('#aErr'); err.hidden = false; err.textContent = 'بيانات الدخول غلط. جرّب admin / sufra2026.';
          return;
        }
        st.adminSession = true; S.save(); S.render(); S.toast('أهلاً بك في لوحة الإدارة');
        break;
      }
      case 'admin-logout': st.adminSession = false; S.save(); S.render(); break;
      case 'reset': S.reset(); break;
      case 'out-toggle': {
        const id = btn.getAttribute('data-id');
        if (st.out[id]) delete st.out[id]; else st.out[id] = true;
        S.save(); paintAdmin();
        S.toast(st.out[id] ? 'الصنف اتقفل في المتجر' : 'الصنف رجع متاح');
        break;
      }
      case 'seat': {
        const b = st.bookings.find(x => x.code === code);
        if (!b) return;
        b.status = b.status === 'seated' ? 'booked' : 'seated';
        S.save(); paintAdmin();
        break;
      }
    }
  });
})();
