/* سُفرة · data — menu, areas, kitchen model, demo accounts, seed orders and bookings.
   Everything here is fictional. No real restaurant, prices or people. */

const SUFRA = {};

SUFRA.brand = {
  name: 'سُفرة',
  latin: 'SUFRA',
  tag: 'مطبخ وطلبات · الإسماعيلية',
  phone: '+20 100 000 0152',
  whatsapp: '201000000152',
  hours: 'يوميًا ١١:٠٠ ص — ٢:٠٠ ص',
  deliveryTargetMin: 50,   // the promise ceiling for a new order placed now
  slotTargetMin: 55        // ceiling for a scheduled slot to count as a good slot
};

/* kitchen model: lanes = cooks working in parallel, minutes per dish */
SUFRA.kitchen = {
  lanes: 3,
  batchExtraMin: 2,        // second and further units of the same dish
  loadWarn: 0.7,           // share of a 60 minute window above which we say مشغول
  horizonMin: 60
};

SUFRA.cats = [
  { id: 'all',        name: 'الكل' },
  { id: 'grills',     name: 'مشويات' },
  { id: 'sandwiches', name: 'ساندوتشات' },
  { id: 'sides',      name: 'مقبلات' },
  { id: 'drinks',     name: 'مشروبات' },
  { id: 'desserts',   name: 'حلويات' }
];

SUFRA.menu = [
  { id: 'm1', cat: 'grills', name: 'مشاوي مشكلة', price: 420, prep: 18,
    desc: 'كباب وكفتة وشيش طاووق على الفحم، مع عيش بلدي وسلطة وطحينة',
    img: './mixed-grill.webp', tag: 'الأكثر طلبًا', tagCls: 'gold', chef: true,
    chefNote: 'لحمة بلدي طازة من الصبح، بتتقطع وتتشوي عند الطلب.' },
  { id: 'm2', cat: 'grills', name: 'كباب وكفتة', price: 380, prep: 16,
    desc: 'أربع أسياخ كباب لحم بلدي وكفتة مشوية على الفحم',
    img: './kebab-kofta.webp' },
  { id: 'm3', cat: 'grills', name: 'شيش طاووق', price: 320, prep: 14,
    desc: 'صدور فراخ متبلة بالزبادي والليمون، مشوية على الفحم مع تومية',
    img: './shish-tawouk.webp' },
  { id: 'm4', cat: 'sandwiches', name: 'شاورما لحم', price: 145, prep: 8,
    desc: 'شاورما لحم بلدي مع طحينة ومخلل في عيش صاج',
    img: './shawarma-beef.webp', tag: 'جديد', tagCls: '' },
  { id: 'm5', cat: 'sandwiches', name: 'شاورما فراخ', price: 120, prep: 7,
    desc: 'شاورما فراخ مع تومية ومخلل وبطاطس داخل الساندوتش',
    img: './shawarma-chicken.webp' },
  { id: 'm6', cat: 'sandwiches', name: 'برجر بلدي', price: 165, prep: 9,
    desc: 'قطعة لحم ١٥٠ جرام، جبنة شيدر، خس وطماطم وصوص سُفرة',
    img: './burger.webp' },
  { id: 'm7', cat: 'sides', name: 'طحينة وسلطة بلدي', price: 45, prep: 3,
    desc: 'طحينة بالليمون وسلطة بلدي طازة بالخيار والطماطم',
    img: './tahina-salad.webp' },
  { id: 'm8', cat: 'sides', name: 'بطاطس بالجبنة', price: 75, prep: 6,
    desc: 'بطاطس مقرمشة بصوص الجبنة الشيدر والأعشاب',
    img: './cheese-fries.webp', tag: 'مفضل', tagCls: 'olive' },
  { id: 'm9', cat: 'drinks', name: 'عصير مانجو', price: 55, prep: 4,
    desc: 'مانجو طبيعي باللبن، يتحضر عند الطلب',
    img: './mango-juice.webp' },
  { id: 'm10', cat: 'desserts', name: 'أم علي', price: 85, prep: 7,
    desc: 'أم علي بالمكسرات والزبيب، تقدم سخنة في طبق فخار',
    img: './om-ali.webp', chef: true,
    chefNote: 'تتسوى في الفخار وتطلع من الفرن على الترابيزة.' }
];

SUFRA.zones = [
  { id: 'z1', name: 'الأربعين',        fee: 15, min: 20 },
  { id: 'z2', name: 'الشيخ زايد',      fee: 20, min: 25 },
  { id: 'z3', name: 'حي السلام',       fee: 25, min: 30 },
  { id: 'z4', name: 'الشط',            fee: 30, min: 35 },
  { id: 'z5', name: 'المحطة الجديدة',  fee: 20, min: 25 }
];

SUFRA.tables = { count: 9, perSlot: 3, slotMin: 30, openHour: 11, closeHour: 25 };

SUFRA.customers = [
  { phone: '01001234567', name: 'سارة عبد الرحمن', password: 'demo1234', area: 'z2', street: 'شارع الثلاثيني، عمارة ١٤', since: '2025-11' },
  { phone: '01112223344', name: 'محمود السيد',     password: 'demo1234', area: 'z1', street: 'شارع الأربعين، برج النيل', since: '2026-02' },
  { phone: '01223334455', name: 'نور حسن',         password: 'demo1234', area: 'z4', street: 'كورنيش الشط، فيلا ٧', since: '2026-08' }
];

SUFRA.admin = { user: 'admin', password: 'sufra2026' };

SUFRA.status = {
  new:       { label: 'طلب جديد',     cls: 'new' },
  preparing: { label: 'قيد التحضير',  cls: 'preparing' },
  ready:     { label: 'جاهز للتسليم', cls: 'ready' },
  picked:    { label: 'في الطريق',    cls: 'picked' },
  delivered: { label: 'تم التسليم',   cls: 'delivered' },
  canceled:  { label: 'ملغي',         cls: 'canceled' }
};

SUFRA.flow = ['new', 'preparing', 'ready', 'picked', 'delivered'];

SUFRA.couriers = ['أحمد فتحي', 'كريم منصور', 'مصطفى عادل'];

/* ---------- seed ---------- */
SUFRA.seed = function () {
  const now = Date.now();
  const m = (id) => SUFRA.menu.find(x => x.id === id);
  const line = (id, qty, note) => {
    const it = m(id);
    return { id, name: it.name, price: it.price, prep: it.prep, qty, note: note || '' };
  };
  const mk = (o) => {
    const items = o.items;
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const zone = o.zone ? SUFRA.zones.find(z => z.id === o.zone) : null;
    const fee = o.type === 'pickup' ? 0 : (zone ? zone.fee : 20);
    const ev = {};
    Object.keys(o.ev || {}).forEach(k => { ev[k] = now - o.ev[k] * 60000; });
    return {
      code: 'SFR-' + o.no, no: o.no,
      at: now - (o.ago || 0) * 60000,
      type: o.type || 'delivery',
      customer: o.customer || null,
      name: o.name, phone: o.phone,
      zone: o.zone || null, street: o.street || '', building: o.building || '', floor: o.floor || '',
      addrNote: o.addrNote || '',
      items, subtotal, fee, total: subtotal + fee,
      pay: o.pay || 'cash',
      status: o.status,
      courier: o.courier || null,
      scheduledFor: null,
      promised: o.promised || null,
      events: ev,
      seed: true
    };
  };

  return {
    version: 1,
    createdAt: now,
    nextNo: 1049,
    nextBooking: 2482,
    orders: [
      mk({ no: 1042, ago: 168, status: 'delivered', customer: '01001234567', name: 'سارة عبد الرحمن',
           phone: '01001234567', zone: 'z2', street: 'شارع الثلاثيني، عمارة ١٤', building: '٤', floor: '٢',
           items: [line('m1', 1), line('m7', 2, 'طحينة زيادة'), line('m9', 2)],
           courier: 'أحمد فتحي', promised: 58, ev: { new: 168, preparing: 165, ready: 149, picked: 141, delivered: 112 } }),
      mk({ no: 1043, ago: 122, status: 'delivered', customer: '01112223344', name: 'محمود السيد',
           phone: '01112223344', zone: 'z1', street: 'شارع الأربعين، برج النيل', building: '١٢', floor: '٥',
           items: [line('m4', 2), line('m8', 1), line('m9', 1)],
           courier: 'كريم منصور', promised: 46, ev: { new: 122, preparing: 120, ready: 106, picked: 100, delivered: 78 } }),
      mk({ no: 1044, ago: 74, status: 'delivered', name: 'عميل استلام من الفرع', phone: '01099887766',
           type: 'pickup', items: [line('m2', 1), line('m10', 1)],
           promised: 24, ev: { new: 74, preparing: 73, ready: 58, picked: 52, delivered: 52 } }),
      mk({ no: 1045, ago: 33, status: 'picked', customer: '01223334455', name: 'نور حسن',
           phone: '01223334455', zone: 'z4', street: 'كورنيش الشط، فيلا ٧', building: '—', floor: '—',
           items: [line('m3', 2, 'بدون تومية'), line('m7', 1), line('m9', 2)],
           courier: 'مصطفى عادل', promised: 46, ev: { new: 33, preparing: 31, ready: 19, picked: 12 } }),
      mk({ no: 1046, ago: 21, status: 'ready', customer: '01001234567', name: 'سارة عبد الرحمن',
           phone: '01001234567', zone: 'z2', street: 'شارع الثلاثيني، عمارة ١٤', building: '٤', floor: '٢',
           addrNote: 'الجرس مش شغال، كلمني عند البوابة',
           items: [line('m5', 3), line('m8', 2, 'جبنة زيادة'), line('m9', 3)],
           promised: 36, ev: { new: 21, preparing: 19, ready: 6 } }),
      mk({ no: 1047, ago: 13, status: 'preparing', name: 'أحمد عبد الله', phone: '01277665544',
           zone: 'z3', street: 'حي السلام، شارع ١٢', building: '٨', floor: '٣',
           items: [line('m1', 1, 'كباب بدون كفتة'), line('m10', 2)],
           promised: 48, ev: { new: 13, preparing: 8 } }),
      mk({ no: 1048, ago: 4, status: 'new', customer: '01112223344', name: 'محمود السيد',
           phone: '01112223344', zone: 'z1', street: 'شارع الأربعين، برج النيل', building: '١٢', floor: '٥',
           items: [line('m6', 2, 'واحد بدون بصل'), line('m8', 1), line('m9', 1)],
           pay: 'wallet', promised: 33, ev: { new: 4 } })
    ],
    bookings: [
      { code: 'TBL-2479', at: now - 90 * 60000, slot: now - 60 * 60000, party: 4, name: 'هشام الديب', phone: '01233445566', note: 'طربيزة جنب الشباك لو متاح', status: 'seated' },
      { code: 'TBL-2480', at: now - 40 * 60000, slot: now + 45 * 60000, party: 2, name: 'منى شوقي', phone: '01555667788', note: '', status: 'booked' },
      { code: 'TBL-2481', at: now - 12 * 60000, slot: now + 90 * 60000, party: 6, name: 'كريم عادل', phone: '01099887711', note: 'عشاء عمل، فاتورة منفصلة', status: 'booked' }
    ],
    customers: JSON.parse(JSON.stringify(SUFRA.customers)),
    out: {},          // itemId -> true when sold out
    cart: [],
    session: null,    // customer phone
    adminSession: false,
    courier: 'أحمد فتحي'
  };
};

SUFRA.money = function (n) {
  return new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 0 }).format(Math.round(n)) + ' ج';
};
SUFRA.num = function (n) {
  return new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 0 }).format(n);
};
SUFRA.clock = function (ts) {
  return new Date(ts).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
};
SUFRA.dateTime = function (ts) {
  const d = new Date(ts);
  return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }) + ' · ' + d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
};
SUFRA.mins = function (ms) { return Math.max(0, Math.round(ms / 60000)); };
SUFRA.zoneOf = function (id) { return SUFRA.zones.find(z => z.id === id) || null; };
SUFRA.item = function (id) { return SUFRA.menu.find(x => x.id === id) || null; };
