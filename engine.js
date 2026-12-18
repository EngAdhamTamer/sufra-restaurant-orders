/* سُفرة · engine — the honest-time model.

   The kitchen is simulated as a fixed number of parallel stations (the restaurant
   sets that number in the dashboard). Every ticket carries work in minutes,
   derived from each dish's prep time. A new order is dropped into the same queue
   as the orders already cooking, on the station that frees up first, so the
   quoted time is the time this kitchen can actually keep — and it grows as the
   queue grows.

   When the queue cannot serve an order inside the promise ceiling, the site
   stops promising "now" and offers the next realistic slots instead. */

SUFRA.engine = (function () {

  const K = () => SUFRA.kitchen;

  function stationsOf(state) {
    const n = state && state.stations ? parseInt(state.stations, 10) : K().stations;
    return Math.max(K().minStations, Math.min(K().maxStations, n || K().stations));
  }

  function itemWork(line) {
    const it = SUFRA.item(line.id);
    const prep = line.prep != null ? line.prep : (it ? it.prep : 8);
    return prep + Math.max(0, (line.qty || 1) - 1) * K().batchExtraMin;
  }

  function ticketWork(items) {
    return items.reduce((s, i) => s + itemWork(i), 0);
  }

  /* tickets that are physically in the kitchen right now, plus orders already
     promised a later slot that the kitchen has to keep room for */
  function queue(state, now) {
    const out = [];
    state.orders.forEach(o => {
      if (o.status === 'preparing') {
        const started = o.events.preparing || o.events.new || o.at;
        const elapsed = (now - started) / 60000;
        const remaining = Math.max(2.5, ticketWork(o.items) - elapsed);
        out.push({ order: o, startAt: now, work: remaining, live: true });
      } else if (o.status === 'new') {
        out.push({ order: o, startAt: now, work: ticketWork(o.items), live: true });
      } else if (o.scheduledFor && o.scheduledFor > now &&
                 ['new', 'preparing', 'ready'].indexOf(o.status) >= 0) {
        out.push({ order: o, startAt: o.scheduledFor, work: ticketWork(o.items), live: false });
      }
    });
    return out.sort((a, b) => a.startAt - b.startAt);
  }

  /* run the stations forward; returns station finish times */
  function simulate(tickets, now, stations) {
    const lanes = new Array(stations || K().stations).fill(now);
    tickets.forEach(t => {
      let lane = 0;
      for (let i = 1; i < lanes.length; i++) if (lanes[i] < lanes[lane]) lane = i;
      const start = Math.max(t.startAt, lanes[lane]);
      const finish = start + t.work * 60000;
      lanes[lane] = finish;
      t.lane = lane;
      t.start = start;
      t.finish = finish;
    });
    return { lanes, tickets };
  }

  function travelMin(state, order) {
    if (order.type === 'pickup') return 0;
    const z = SUFRA.zoneOf(order.zone);
    return z ? z.min : 25;
  }

  /* quote a candidate order: when the food is ready, when it reaches the door */
  function quote(state, cand, startAt) {
    const now = Date.now();
    const stations = stationsOf(state);
    const work = ticketWork(cand.items);
    const tickets = queue(state, now).concat([{ order: cand, startAt: startAt, work, live: true, cand: true }])
      .sort((a, b) => a.startAt - b.startAt);
    const sim = simulate(tickets, now, stations);
    const mine = sim.tickets.find(t => t.cand);
    const travel = travelMin(state, cand);
    const readyAt = mine.finish;
    const etaAt = readyAt + travel * 60000;
    return {
      startAt, readyAt, etaAt,
      waitMin: Math.max(0, Math.round((mine.start - now) / 60000)),
      cookMin: Math.round(work),
      travelMin: travel,
      etaMin: Math.max(1, Math.round((etaAt - now) / 60000)),
      station: mine.lane + 1,
      stations
    };
  }

  /* what the kitchen looks like right now */
  function load(state) {
    const now = Date.now();
    const stations = stationsOf(state);
    const q = queue(state, now);
    const sim = simulate(q.map(t => ({ ...t })), now, stations);
    const active = q.filter(t => t.live);
    const queuedMin = Math.round(q.reduce((s, t) => s + t.work, 0));
    const horizon = K().horizonMin * stations;
    const loadPct = Math.min(1.4, queuedMin / horizon);
    const nextFree = Math.min.apply(null, sim.lanes);
    const laneState = sim.lanes.map(ts => Math.max(0, Math.round((ts - now) / 60000)));
    return {
      tickets: active.length,
      allTickets: q.length,
      queuedMin, loadPct, stations,
      nextFreeMin: Math.max(0, Math.round((nextFree - now) / 60000)),
      lanes: laneState,
      busy: loadPct >= K().loadWarn
    };
  }

  /* the order placed right now, if the kitchen can keep the promise */
  function nowQuote(state, cand) {
    const q = quote(state, cand, Date.now());
    const ok = q.etaMin <= SUFRA.brand.deliveryTargetMin;
    return Object.assign(q, { ok, overBy: Math.max(0, q.etaMin - SUFRA.brand.deliveryTargetMin) });
  }

  /* candidate start times, every 15 minutes, for an order scheduled later */
  function slots(state, cand, count) {
    const now = Date.now();
    const step = 15 * 60000;
    const first = Math.ceil((now + 10 * 60000) / step) * step;
    const out = [];
    for (let i = 0; i < 16 && out.length < (count || 6); i++) {
      const startAt = first + i * step;
      const q = quote(state, cand, startAt);
      const waitFromSlot = Math.round((q.etaAt - startAt) / 60000);
      if (waitFromSlot <= SUFRA.brand.slotTargetMin) {
        out.push(Object.assign(q, { ok: true, waitFromSlot }));
      }
    }
    return out;
  }

  /* remaining minutes on a ticket, for the kitchen screen */
  function remaining(order) {
    const work = ticketWork(order.items);
    const started = order.status === 'preparing' ? (order.events.preparing || order.at) : order.at;
    const elapsed = (Date.now() - started) / 60000;
    return {
      total: Math.round(work),
      left: Math.max(0, Math.round(work - elapsed)),
      elapsed: Math.max(0, Math.round(elapsed)),
      late: order.status === 'preparing' && elapsed > work + 4
    };
  }

  return { itemWork, ticketWork, queue, simulate, quote, load, nowQuote, slots, remaining, travelMin, stationsOf };
})();
