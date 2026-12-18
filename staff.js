/* سُفرة · staff — kitchen display, courier app, owner dashboard.
   Every string through S.t(); the station count is an admin setting the whole
   estimate reads. */

(function () {
  const esc = (s) => S.esc(s);
  const el = (s, r) => S.el(s, r);
  const t = (k, v) => S.t(k, v);
  const L = (v) => S.L(v);
  const num = (n) => S.num(n);
  const money = (n) => S.money(n);
  const clock = (ts) => S.clock(ts);
  const dateTime = (ts) => S.dateTime(ts);
  const itemName = (line) => SUFRA.itemName(line);

  let knownCodes = null;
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
            <div>${esc(t('kds.title'))}<small>${esc(t('kds.sub'))}</small></div>
          </div>
          <span class="kds-live"><i></i>${esc(t('kds.live'))}</span>
          <div class="kds-kpis">
            <div class="kds-kpi"><b id="kInQueue">—</b><span>${esc(t('kds.queue'))}</span></div>
            <div class="kds-kpi"><b id="kOldest">—</b><span>${esc(t('kds.oldest'))}</span></div>
            <div class="kds-kpi"><b id="kLoad2">—</b><span>${esc(t('kds.load'))}</span></div>
            <div class="kds-kpi"><b id="kNext">—</b><span>${esc(t('kds.free'))}</span></div>
            <div class="kds-kpi"><b id="kStations">—</b><span>${esc(t('adm.stations'))}</span></div>
          </div>
          <div class="kds-tools">
            <button class="kds-btn ${soundOn ? 'on' : ''}" type="button" data-act="sound">${esc(soundOn ? t('kds.sound.on') : t('kds.sound.off'))}</button>
            <a class="kds-btn" href="#/">${esc(t('kds.store'))}</a>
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
    return S.state.orders.filter(o => o.status === status).sort((a, b) => a.at - b.at);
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

    const kIn = el('#kInQueue'); if (kIn) kIn.textContent = num(inQueue);
    const kOld = el('#kOldest'); if (kOld) kOld.textContent = num(Math.round(oldest)) + ' ' + t('unit.min.short');
    const kL = el('#kLoad2'); if (kL) kL.textContent = num(Math.round(load.loadPct * 100)) + '%';
    const kN = el('#kNext'); if (kN) kN.textContent = num(load.nextFreeMin) + ' ' + t('unit.min.short');
    const kS = el('#kStations'); if (kS) kS.textContent = num(load.stations);

    board.innerHTML = `
      ${column('new', t('kds.new'), '#e8a33d', news)}
      ${column('preparing', t('kds.preparing'), '#6c9fe8', prep)}
      ${column('ready', t('kds.ready'), '#5fd08a', ready)}`;
    paintTimers();
  }

  function column(key, label, color, list) {
    return `<section class="col" data-col="${key}">
      <header class="col-h"><span class="dotc" style="background:${color}"></span>${esc(label)}<span class="c">${num(list.length)}</span></header>
      <div class="col-body">
        ${list.length ? list.map(ticketHTML).join('') : `<p class="kds-empty">${esc(key === 'ready' ? t('kds.empty.ready') : t('kds.empty'))}</p>`}
      </div>
    </section>`;
  }

  function ticketHTML(o) {
    const isDelivery = o.type !== 'pickup';
    const scheduled = o.scheduledFor && o.scheduledFor > Date.now();
    return `<article class="tk" data-tk="${o.code}">
      <header class="tk-h">
        <span class="tk-code">${esc(o.code)}</span>
        <span class="tk-type ${isDelivery ? 'dlv' : ''}">${esc(isDelivery ? t('kds.delivery') : t('kds.pickup'))}</span>
        ${scheduled ? `<span class="tk-type">${esc(t('kds.scheduled', { t: clock(o.scheduledFor) }))}</span>` : ''}
        <span class="tk-timer" data-timer="${o.code}">—</span>
      </header>
      <div class="tk-items">
        ${o.items.map(l => `<div class="tk-item"><span class="tk-q">${num(l.qty)}×</span><span>${esc(itemName(l))}</span>${l.note ? `<span class="tk-note">${esc(SUFRA.txt(l.note))}</span>` : ''}</div>`).join('')}
      </div>
      <footer class="tk-foot">
        ${o.status === 'new' ? `<button class="tk-btn primary" type="button" data-act="start" data-code="${o.code}">${esc(t('kds.start'))}</button>` : ''}
        ${o.status === 'preparing' ? `<button class="tk-btn ok" type="button" data-act="ready" data-code="${o.code}">${esc(t('kds.done'))}</button>` : ''}
        ${o.status === 'ready' ? `<span class="tk-meta">${isDelivery ? (o.courier != null ? esc(t('kds.with', { name: SUFRA.courierName(o.courier) })) : esc(t('kds.waiting.cr'))) : esc(t('kds.collect'))}</span><button class="tk-btn" type="button" data-act="ready-hand" data-code="${o.code}">${esc(t('kds.hand'))}</button>` : ''}
        <span class="tk-meta">${clock(o.at)}</span>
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
        node.textContent = t('kds.waiting', { m: num(r.elapsed) });
        node.className = 'tk-timer' + (r.elapsed > 6 ? ' warn' : '') + (r.elapsed > 10 ? ' late' : '');
      } else if (o.status === 'preparing') {
        node.textContent = t('kds.left', { m: num(r.left) });
        node.className = 'tk-timer' + (r.left <= 4 ? ' warn' : '') + (r.late ? ' late' : '');
      } else {
        node.textContent = t('kds.readybadge');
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
    const fees = done.reduce((s) => s + 12, 0) + mine.length * 12;
    const cash = done.filter(o => o.pay === 'cash').reduce((s, o) => s + o.total, 0);
    const working = st.orders.filter(o => o.status === 'preparing' || o.status === 'new').length;

    root.innerHTML = `
      <div class="cr-hero">
        <div>
          <h1>${esc(t('cr.title', { name: SUFRA.courierName(st.courier) }))}</h1>
          <p>${esc(t('cr.sub'))}</p>
        </div>
        <div class="cr-stats">
          <div><b>${num(done.length + mine.length)}</b><span>${esc(t('cr.trips'))}</span></div>
          <div><b>${money(fees)}</b><span>${esc(t('cr.fees'))}</span></div>
          <div><b>${money(cash)}</b><span>${esc(t('cr.cash'))}</span></div>
        </div>
      </div>

      <div class="panel">
        <h2>${esc(t('cr.ready'))} <span class="n">${num(readyList.length)}</span></h2>
        ${readyList.length ? readyList.map(jobHTML).join('') : `<p class="kds-empty" style="color:var(--muted)">${esc(t('cr.none.ready', { n: num(working) }))}</p>`}
      </div>

      <div class="panel">
        <h2>${esc(t('cr.mine'))} <span class="n">${num(mine.length)}</span></h2>
        ${mine.length ? mine.map(jobHTML).join('') : `<p class="kds-empty" style="color:var(--muted)">${esc(t('cr.none.mine'))}</p>`}
      </div>

      <div class="panel">
        <h2>${esc(t('cr.done'))} <span class="n">${num(done.length)}</span></h2>
        ${done.length ? `<table class="tbl"><thead><tr><th>${esc(t('cr.order'))}</th><th>${esc(t('cr.zone'))}</th><th>${esc(t('cr.cashcol'))}</th><th>${esc(t('cr.time'))}</th></tr></thead><tbody>
          ${done.slice(0, 8).map(o => `<tr><td class="c">${esc(o.code)}</td><td>${esc(SUFRA.zoneName(o.zone) || '—')}</td><td class="num">${money(o.total)}</td><td>${clock(o.events.delivered || o.at)}</td></tr>`).join('')}
        </tbody></table>` : `<p class="kds-empty" style="color:var(--muted)">${esc(t('cr.none.done'))}</p>`}
      </div>`;
  }

  function paintCourierNumbers() {
    S.els('[data-ago]').forEach(n => {
      const code = n.getAttribute('data-ago');
      const o = S.state.orders.find(x => x.code === code);
      if (o) n.textContent = t('cr.readyfor', { m: num(Math.round((Date.now() - (o.events.ready || o.at)) / 60000)) });
    });
  }

  function jobHTML(o) {
    const z = SUFRA.zoneOf(o.zone) || {};
    const fee = 12;
    return `<article class="job" style="margin-bottom:10px">
      <div class="job-h">
        <span class="job-code">${esc(o.code)}</span>
        <span class="pill ${o.status}">${esc(t(SUFRA.status[o.status]))}</span>
        <span class="job-fee">+${money(fee)}</span>
      </div>
      <div class="job-addr">
        <b>${esc(SUFRA.txt(o.name))} · ${esc(L(z.name) || '')}</b>
        <span>${esc(SUFRA.txt(o.street))} ${esc(o.building)}</span>
        ${o.addrNote ? `<span style="color:var(--brand-d)">${esc(SUFRA.txt(o.addrNote))}</span>` : ''}
      </div>
      <div class="job-line">
        <span>${esc(o.items.map(l => itemName(l) + ' ×' + num(l.qty)).join(' · '))}</span>
      </div>
      <div class="job-line">
        <span data-ago="${o.code}">${esc(t('cr.readyfor', { m: num(Math.round((Date.now() - (o.events.ready || o.at)) / 60000)) }))}</span>
        <span>${esc(t('cr.distance', { m: num(z.min || 25) }))}</span>
        <span>${o.pay === 'cash' ? esc(t('cr.collect', { p: money(o.total) })) : esc(t('cr.paid'))}</span>
      </div>
      <div class="job-actions">
        ${o.status === 'ready' ? `<button class="btn btn-dark btn-sm" type="button" data-act="pickup" data-code="${o.code}">${esc(t('cr.picked'))}</button>` : ''}
        ${o.status === 'picked' ? `<button class="btn btn-ok btn-sm" type="button" data-act="deliver" data-code="${o.code}">${esc(o.pay === 'cash' ? t('cr.delivered.cash', { p: money(o.total) }) : t('cr.delivered'))}</button>` : ''}
        <a class="btn btn-line btn-sm" href="tel:${esc(o.phone)}">${esc(t('cr.call'))}</a>
      </div>
    </article>`;
  }

  /* ---------------- admin ---------------- */
  S.views.admin = function (view) {
    if (!S.state.adminSession) {
      view.innerHTML = `<div class="auth">
        <div class="auth-card">
          <h1>${esc(t('adm.login.h1'))}</h1>
          <p class="sub">${esc(t('adm.login.sub'))}</p>
          <div class="field"><label for="aUser">${esc(t('adm.login.user'))}</label><input id="aUser" type="text" value="" placeholder="admin"></div>
          <div class="field"><label for="aPass">${esc(t('adm.login.pass'))}</label><input id="aPass" type="password" placeholder="••••••••"></div>
          <p class="err" id="aErr" hidden></p>
          <button class="btn btn-dark btn-block" type="button" data-act="admin-login">${esc(t('adm.login.go'))}</button>
          <div class="demo-creds"><p>${esc(t('login.demo'))}</p><button type="button" data-act="admin-demo"><span>admin</span><span class="k">admin · sufra2026</span></button></div>
        </div>
      </div>`;
      return;
    }
    view.innerHTML = `<div class="admin" id="adminRoot"></div>`;
    paintAdmin();
    S.tick(() => {
      const st = S.state;
      const today = st.orders.filter(o => sameDay(o.at, Date.now()));
      const rev = today.filter(o => o.status !== 'canceled').reduce((s, o) => s + o.total, 0);
      const a = el('#aRev'); if (a) a.textContent = money(rev);
      const b = el('#aCnt'); if (b) b.textContent = num(today.length);
      const c = el('#aQueue'); if (c) c.textContent = num(SUFRA.engine.load(st).tickets);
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

    const hours = [];
    for (let h = 11; h <= 25; h++) hours.push({ h: h % 24, n: 0 });
    today.forEach(o => { const hr = new Date(o.at).getHours(); const slot = hours.find(x => x.h === hr); if (slot) slot.n++; });
    const maxH = Math.max(1, Math.max.apply(null, hours.map(x => x.n)));

    const counts = {};
    today.forEach(o => o.items.forEach(l => { const nm = itemName(l); counts[nm] = (counts[nm] || 0) + l.qty; }));
    const top = Object.keys(counts).map(k => ({ name: k, n: counts[k] })).sort((a, b) => b.n - a.n).slice(0, 5);
    const maxTop = Math.max(1, top.length ? top[0].n : 1);

    root.innerHTML = `
      <div class="adm-head">
        <h1>${esc(t('adm.h1'))}</h1>
        <span class="open-pill" style="display:inline-flex"><i></i>${esc(t('adm.open'))}</span>
        <div style="margin-inline-start:auto;display:flex;gap:6px">
          <button class="btn btn-line btn-sm" type="button" data-act="reset">${esc(t('adm.reset'))}</button>
          <button class="btn btn-line btn-sm" type="button" data-act="admin-logout">${esc(t('adm.out'))}</button>
        </div>
        <p class="sub">${esc(t('adm.sub'))}</p>
      </div>

      <div class="kpis">
        <div class="kpi"><span>${esc(t('adm.revenue'))}</span><b id="aRev">${money(rev)}</b><i>${esc(t('adm.orders.n', { n: num(today.length) }))}</i></div>
        <div class="kpi"><span>${esc(t('adm.live'))}</span><b id="aQueue">${num(load.tickets)}</b><i>${esc(t('adm.in.system', { n: num(live.length) }))}</i></div>
        <div class="kpi"><span>${esc(t('adm.prep'))}</span><b>${num(Math.round(avgPrep))} ${esc(t('unit.min.short'))}</b><i>${esc(t('adm.target', { n: num(SUFRA.brand.deliveryTargetMin) }))}</i></div>
        <div class="kpi"><span>${esc(t('adm.ontime'))}</span><b>${num(onTimePct)}%</b><i>${esc(t('adm.ontime.sub', { a: num(onTime.length), b: num(done.length) }))}</i></div>
      </div>

      <div class="panel">
        <h2>${esc(t('adm.stations'))} <span class="n">${esc(t('adm.stations.val', { n: num(load.stations) }))}</span></h2>
        <p class="hint" style="margin-bottom:10px">${esc(t('adm.stations.note'))}</p>
        <div class="station-ctl">
          <button class="btn btn-line" type="button" data-act="stations-dec" aria-label="${esc(t('adm.stations.dec'))}">−</button>
          <b id="stationVal">${num(load.stations)}</b>
          <button class="btn btn-line" type="button" data-act="stations-inc" aria-label="${esc(t('adm.stations.inc'))}">+</button>
          <span class="hint">${esc(t('adm.stations.dec'))} / ${esc(t('adm.stations.inc'))}</span>
        </div>
      </div>

      <div class="panel">
        <h2>${esc(t('adm.load.title'))} <span class="n">${num(Math.round(load.loadPct * 100))}%</span></h2>
        <div class="kbar"><i style="width:${Math.min(100, Math.round(load.loadPct * 100))}%"></i></div>
        <p class="hint" style="margin-top:8px">${esc(t('adm.load.body', {
          q: num(load.tickets), m: num(load.queuedMin), f: num(load.nextFreeMin),
          s: num(load.stations), w: num(Math.round(SUFRA.kitchen.loadWarn * 100)) }))}</p>
        <div class="lane-row">${load.lanes.map((m, i) => `<span class="lane">${esc(t('adm.station', { n: num(i + 1), m: num(m) }))}</span>`).join('')}</div>
      </div>

      <div class="panel">
        <h2>${esc(t('adm.hours'))}</h2>
        <div class="bars">${hours.map(x => `<div style="height:${Math.round(x.n / maxH * 100)}%" title="${num(x.n)}"></div>`).join('')}</div>
        <div class="bars-x">${hours.map(x => `<span>${num(x.h)}</span>`).join('')}</div>
      </div>

      <div class="panel">
        <h2>${esc(t('adm.liveorders'))}</h2>
        ${live.length ? `<table class="tbl"><thead><tr><th>${esc(t('adm.order'))}</th><th>${esc(t('adm.customer'))}</th><th>${esc(t('adm.type'))}</th><th>${esc(t('adm.total'))}</th><th>${esc(t('adm.promise'))}</th><th>${esc(t('adm.status'))}</th></tr></thead><tbody>
          ${live.map(o => `<tr>
            <td class="c">${esc(o.code)}</td>
            <td>${esc(SUFRA.txt(o.name))}</td>
            <td>${esc(o.type === 'pickup' ? t('kds.pickup') : t('kds.delivery'))}</td>
            <td class="num">${money(o.total)}</td>
            <td class="num">${o.promised ? num(o.promised) + ' ' + t('unit.min.short') : '—'}</td>
            <td><span class="pill ${o.status}">${esc(t(SUFRA.status[o.status]))}</span></td>
          </tr>`).join('')}
        </tbody></table>` : `<p class="hint">${esc(t('adm.none.live'))}</p>`}
      </div>

      <div class="two-col">
        <div class="panel">
          <h2>${esc(t('adm.top'))}</h2>
          <div class="top-items">
            ${top.length ? top.map(x => `<div class="ti"><span>${esc(x.name)}</span><b class="mono">${num(x.n)}</b><div class="ti-bar"><i style="width:${Math.round(x.n / maxTop * 100)}%"></i></div></div>`).join('') : `<p class="hint">${esc(t('adm.nodata'))}</p>`}
          </div>
        </div>
        <div class="panel">
          <h2>${esc(t('adm.avgs'))}</h2>
          <div class="mini-stats">
            <div><span>${esc(t('adm.avg.prep'))}</span><b>${num(Math.round(avgPrep))} ${esc(t('unit.min.short'))}</b></div>
            <div><span>${esc(t('adm.avg.dlv'))}</span><b>${num(Math.round(avgDeliv))} ${esc(t('unit.min.short'))}</b></div>
            <div><span>${esc(t('adm.avg.order'))}</span><b>${money(done.length ? rev / Math.max(1, today.length) : 0)}</b></div>
            <div><span>${esc(t('adm.bookings'))}</span><b>${num(st.bookings.filter(b => b.status !== 'canceled').length)}</b></div>
          </div>
        </div>
      </div>

      <div class="panel">
        <h2>${esc(t('adm.tables'))}</h2>
        ${st.bookings.filter(b => b.status !== 'canceled').length ? `<table class="tbl"><thead><tr><th>${esc(t('adm.code'))}</th><th>${esc(t('adm.time'))}</th><th>${esc(t('adm.name'))}</th><th>${esc(t('adm.party'))}</th><th>${esc(t('adm.note'))}</th><th>${esc(t('adm.status'))}</th></tr></thead><tbody>
          ${st.bookings.filter(b => b.status !== 'canceled').sort((a, b) => a.slot - b.slot).map(b => `<tr>
            <td class="c">${esc(b.code)}</td><td class="num">${clock(b.slot)}</td><td>${esc(SUFRA.txt(b.name))}</td>
            <td class="num">${num(b.party)}</td><td>${esc(SUFRA.txt(b.note) || '—')}</td>
            <td><button class="btn btn-line btn-sm" type="button" data-act="seat" data-code="${b.code}">${esc(b.status === 'seated' ? t('book.seated') : t('adm.seat'))}</button></td>
          </tr>`).join('')}
        </tbody></table>` : `<p class="hint">${esc(t('adm.none.book'))}</p>`}
      </div>

      <div class="panel">
        <h2>${esc(t('adm.menu'))}</h2>
        <p class="hint" style="margin-bottom:10px">${esc(t('adm.menu.note'))}</p>
        <div class="avail-grid">
          ${SUFRA.menu.map(m => `<div class="avail">
            <span>${esc(L(m.name))}</span>
            <div class="toggle"><span>${esc(st.out[m.id] ? t('adm.out2') : t('adm.avail'))}</span><button type="button" class="${st.out[m.id] ? '' : 'on'}" data-act="out-toggle" data-id="${m.id}" aria-label="${esc(L(m.name))}"></button></div>
          </div>`).join('')}
        </div>
      </div>`;
  }

  function setStations(delta) {
    const st = S.state;
    const cur = SUFRA.engine.stationsOf(st);
    const next = Math.max(SUFRA.kitchen.minStations, Math.min(SUFRA.kitchen.maxStations, cur + delta));
    if (next === cur) return;
    st.stations = next;
    S.save();
    paintAdmin();
    S.toast(t('adm.stations.saved', { n: num(next) }));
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
        S.save(); paintBoard(); S.toast(t('kds.started', { code: order.code }));
        break;
      case 'ready':
        if (!order) return;
        order.status = 'ready';
        order.events.ready = Date.now();
        S.save(); paintBoard(); S.toast(t('kds.readytoast', { code: order.code }));
        break;
      case 'ready-hand':
        if (!order) return;
        order.status = 'delivered';
        order.events.delivered = Date.now();
        order.courier = st.courier;
        S.save(); paintBoard(); S.toast(t('kds.handtoast', { code: order.code }));
        break;
      case 'pickup':
        if (!order) return;
        order.status = 'picked';
        order.events.picked = Date.now();
        order.courier = st.courier;
        S.save(); paintCourier(); S.toast(t('toast.picked', { code: order.code }));
        break;
      case 'deliver':
        if (!order) return;
        order.status = 'delivered';
        order.events.delivered = Date.now();
        S.save(); paintCourier(); S.toast(t('toast.delivered', { code: order.code }));
        break;
      case 'sound':
        soundOn = !soundOn;
        btn.classList.toggle('on', soundOn);
        btn.textContent = soundOn ? t('kds.sound.on') : t('kds.sound.off');
        if (soundOn) beep();
        break;
      case 'stations-dec': setStations(-1); break;
      case 'stations-inc': setStations(1); break;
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
          const err = S.el('#aErr'); err.hidden = false; err.textContent = t('adm.login.err');
          return;
        }
        st.adminSession = true; S.save(); S.render(); S.toast(t('adm.login.welcome'));
        break;
      }
      case 'admin-logout': st.adminSession = false; S.save(); S.render(); break;
      case 'reset': S.reset(); break;
      case 'out-toggle': {
        const id = btn.getAttribute('data-id');
        if (st.out[id]) delete st.out[id]; else st.out[id] = true;
        S.save(); paintAdmin();
        S.toast(st.out[id] ? t('adm.out.toast') : t('adm.in.toast'));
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
