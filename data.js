/* سُفرة · data — menu, areas, kitchen model, demo accounts, seed orders and bookings.
   Every label carries both languages; the current one is picked at render time.
   Everything here is fictional. No real restaurant, prices or people. */

var SUFRA = window.SUFRA = window.SUFRA || {};

const L = (v) => (v && typeof v === 'object' && !Array.isArray(v)) ? (v[SUFRA.i18n ? SUFRA.i18n.lang : 'en'] || v.en || v.ar) : v;

SUFRA.brand = {
  name: { en: 'Sufra', ar: 'سُفرة' },
  latin: 'SUFRA',
  phone: '+20 100 000 0152',
  whatsapp: '201000000152',
  hours: { en: 'Daily 11:00 AM to 2:00 AM', ar: 'يوميًا ١١:٠٠ ص — ٢:٠٠ ص' },
  deliveryTargetMin: 50,
  slotTargetMin: 55
};

/* kitchen model: stations = cooks working in parallel, minutes per dish */
SUFRA.kitchen = {
  stations: 3,
  minStations: 1,
  maxStations: 6,
  batchExtraMin: 2,
  loadWarn: 0.7,
  horizonMin: 60
};

SUFRA.cats = [
  { id: 'all' },
  { id: 'grills' },
  { id: 'sandwiches' },
  { id: 'sides' },
  { id: 'drinks' },
  { id: 'desserts' }
];

SUFRA.menu = [
  { id: 'm1', cat: 'grills', price: 420, prep: 18, tag: 'tag.popular', tagCls: 'gold', chef: true,
    name: { en: 'Mixed grill', ar: 'مشاوي مشكلة' },
    desc: { en: 'Kebab, kofta and chicken shish over charcoal, with baladi bread, salad and tahini', ar: 'كباب وكفتة وشيش طاووق على الفحم، مع عيش بلدي وسلطة وطحينة' },
    chefNote: { en: 'Baladi beef from this morning, cut and grilled to order.', ar: 'لحمة بلدي طازة من الصبح، بتتقطع وتتشوي عند الطلب.' },
    img: './mixed-grill.webp' },
  { id: 'm2', cat: 'grills', price: 380, prep: 16,
    name: { en: 'Kebab and kofta', ar: 'كباب وكفتة' },
    desc: { en: 'Four skewers of baladi beef kebab and charcoal-grilled kofta', ar: 'أربع أسياخ كباب لحم بلدي وكفتة مشوية على الفحم' },
    img: './kebab-kofta.webp' },
  { id: 'm3', cat: 'grills', price: 320, prep: 14,
    name: { en: 'Shish tawook', ar: 'شيش طاووق' },
    desc: { en: 'Chicken breast marinated in yoghurt and lemon, grilled with garlic sauce', ar: 'صدور فراخ متبلة بالزبادي والليمون، مشوية على الفحم مع تومية' },
    img: './shish-tawouk.webp' },
  { id: 'm4', cat: 'sandwiches', price: 145, prep: 8, tag: 'tag.new', tagCls: '',
    name: { en: 'Beef shawarma', ar: 'شاورما لحم' },
    desc: { en: 'Baladi beef shawarma with tahini and pickles in saj bread', ar: 'شاورما لحم بلدي مع طحينة ومخلل في عيش صاج' },
    img: './shawarma-beef.webp' },
  { id: 'm5', cat: 'sandwiches', price: 120, prep: 7,
    name: { en: 'Chicken shawarma', ar: 'شاورما فراخ' },
    desc: { en: 'Chicken shawarma with garlic sauce, pickles and fries inside', ar: 'شاورما فراخ مع تومية ومخلل وبطاطس داخل الساندوتش' },
    img: './shawarma-chicken.webp' },
  { id: 'm6', cat: 'sandwiches', price: 165, prep: 9,
    name: { en: 'House burger', ar: 'برجر بلدي' },
    desc: { en: 'A 150 g beef patty, cheddar, lettuce, tomato and Sufra sauce', ar: 'قطعة لحم ١٥٠ جرام، جبنة شيدر، خس وطماطم وصوص سُفرة' },
    img: './burger.webp' },
  { id: 'm7', cat: 'sides', price: 45, prep: 3,
    name: { en: 'Tahini and baladi salad', ar: 'طحينة وسلطة بلدي' },
    desc: { en: 'Lemon tahini and a fresh baladi salad with cucumber and tomato', ar: 'طحينة بالليمون وسلطة بلدي طازة بالخيار والطماطم' },
    img: './tahina-salad.webp' },
  { id: 'm8', cat: 'sides', price: 75, prep: 6, tag: 'tag.favourite', tagCls: 'olive',
    name: { en: 'Cheese fries', ar: 'بطاطس بالجبنة' },
    desc: { en: 'Crisp fries with cheddar sauce and herbs', ar: 'بطاطس مقرمشة بصوص الجبنة الشيدر والأعشاب' },
    img: './cheese-fries.webp' },
  { id: 'm9', cat: 'drinks', price: 55, prep: 4,
    name: { en: 'Mango juice', ar: 'عصير مانجو' },
    desc: { en: 'Fresh mango with milk, made when you order', ar: 'مانجو طبيعي باللبن، يتحضر عند الطلب' },
    img: './mango-juice.webp' },
  { id: 'm10', cat: 'desserts', price: 85, prep: 7, chef: true,
    name: { en: 'Om Ali', ar: 'أم علي' },
    desc: { en: 'Om Ali with nuts and raisins, served hot in a clay bowl', ar: 'أم علي بالمكسرات والزبيب، تقدم سخنة في طبق فخار' },
    chefNote: { en: 'Baked in clay and carried from the oven to the table.', ar: 'تتسوى في الفخار وتطلع من الفرن على الترابيزة.' },
    img: './om-ali.webp' }
];

SUFRA.zones = [
  { id: 'z1', fee: 15, min: 20, name: { en: 'El-Arba\'een', ar: 'الأربعين' } },
  { id: 'z2', fee: 20, min: 25, name: { en: 'Sheikh Zayed', ar: 'الشيخ زايد' } },
  { id: 'z3', fee: 25, min: 30, name: { en: 'El-Salam', ar: 'حي السلام' } },
  { id: 'z4', fee: 30, min: 35, name: { en: 'El-Shatt', ar: 'الشط' } },
  { id: 'z5', fee: 20, min: 25, name: { en: 'New Station', ar: 'المحطة الجديدة' } }
];

SUFRA.tables = { count: 9, perSlot: 3, slotMin: 30, openHour: 11, closeHour: 25 };

SUFRA.customers = [
  { phone: '01001234567', password: 'demo1234', area: 'z2', street: { en: 'El-Thalathini St, building 14', ar: 'شارع الثلاثيني، عمارة ١٤' }, since: '2025-11',
    name: { en: 'Sara Abdel Rahman', ar: 'سارة عبد الرحمن' } },
  { phone: '01112223344', password: 'demo1234', area: 'z1', street: { en: 'El-Arba\'een St, Nile Tower', ar: 'شارع الأربعين، برج النيل' }, since: '2026-02',
    name: { en: 'Mahmoud El-Sayed', ar: 'محمود السيد' } },
  { phone: '01223334455', password: 'demo1234', area: 'z4', street: { en: 'El-Shatt corniche, villa 7', ar: 'كورنيش الشط، فيلا ٧' }, since: '2026-08',
    name: { en: 'Nour Hassan', ar: 'نور حسن' } }
];

SUFRA.admin = { user: 'admin', password: 'sufra2026' };

SUFRA.couriers = [
  { en: 'Ahmed Fathy', ar: 'أحمد فتحي' },
  { en: 'Karim Mansour', ar: 'كريم منصور' },
  { en: 'Mostafa Adel', ar: 'مصطفى عادل' }
];

SUFRA.status = {
  new: 'status.new',
  preparing: 'status.preparing',
  ready: 'status.ready',
  picked: 'status.picked',
  delivered: 'status.delivered',
  canceled: 'status.canceled'
};

SUFRA.flow = ['new', 'preparing', 'ready', 'picked', 'delivered'];

/* ---------- seed ---------- */
SUFRA.seed = function () {
  const now = Date.now();
  const line = (id, qty, note) => {
    const it = SUFRA.item(id);
    return { id, price: it.price, prep: it.prep, qty, note: note || '' };
  };
  const mk = (o) => {
    const items = o.items;
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const zone = o.zone ? SUFRA.zoneOf(o.zone) : null;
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
    version: 2,
    lang: 'en',
    stations: SUFRA.kitchen.stations,
    createdAt: now,
    nextNo: 1049,
    nextBooking: 2482,
    orders: [
      mk({ no: 1042, ago: 168, status: 'delivered', customer: '01001234567', name: { en: 'Sara Abdel Rahman', ar: 'سارة عبد الرحمن' },
           phone: '01001234567', zone: 'z2', street: { en: 'El-Thalathini St, building 14', ar: 'شارع الثلاثيني، عمارة ١٤' }, building: '4', floor: '2',
           items: [line('m1', 1), line('m7', 2, { en: 'extra tahini', ar: 'طحينة زيادة' }), line('m9', 2)],
           courier: 0, promised: 58, ev: { new: 168, preparing: 165, ready: 149, picked: 141, delivered: 112 } }),
      mk({ no: 1043, ago: 122, status: 'delivered', customer: '01112223344', name: { en: 'Mahmoud El-Sayed', ar: 'محمود السيد' },
           phone: '01112223344', zone: 'z1', street: { en: 'El-Arba\'een St, Nile Tower', ar: 'شارع الأربعين، برج النيل' }, building: '12', floor: '5',
           items: [line('m4', 2), line('m8', 1), line('m9', 1)],
           courier: 1, promised: 46, ev: { new: 122, preparing: 120, ready: 106, picked: 100, delivered: 78 } }),
      mk({ no: 1044, ago: 74, status: 'delivered', name: { en: 'Pickup customer', ar: 'عميل استلام من الفرع' }, phone: '01099887766',
           type: 'pickup', items: [line('m2', 1), line('m10', 1)],
           promised: 24, ev: { new: 74, preparing: 73, ready: 58, picked: 52, delivered: 52 } }),
      mk({ no: 1045, ago: 33, status: 'picked', customer: '01223334455', name: { en: 'Nour Hassan', ar: 'نور حسن' },
           phone: '01223334455', zone: 'z4', street: { en: 'El-Shatt corniche, villa 7', ar: 'كورنيش الشط، فيلا ٧' }, building: '7', floor: '-',
           items: [line('m3', 2, { en: 'no garlic sauce', ar: 'بدون تومية' }), line('m7', 1), line('m9', 2)],
           courier: 2, promised: 46, ev: { new: 33, preparing: 31, ready: 19, picked: 12 } }),
      mk({ no: 1046, ago: 21, status: 'ready', customer: '01001234567', name: { en: 'Sara Abdel Rahman', ar: 'سارة عبد الرحمن' },
           phone: '01001234567', zone: 'z2', street: { en: 'El-Thalathini St, building 14', ar: 'شارع الثلاثيني، عمارة ١٤' }, building: '4', floor: '2',
           addrNote: { en: 'The bell is broken, call me at the gate', ar: 'الجرس مش شغال، كلمني عند البوابة' },
           items: [line('m5', 3), line('m8', 2, { en: 'extra cheese', ar: 'جبنة زيادة' }), line('m9', 3)],
           promised: 36, ev: { new: 21, preparing: 19, ready: 6 } }),
      mk({ no: 1047, ago: 13, status: 'preparing', name: { en: 'Ahmed Abdallah', ar: 'أحمد عبد الله' }, phone: '01277665544',
           zone: 'z3', street: { en: 'El-Salam, street 12', ar: 'حي السلام، شارع ١٢' }, building: '8', floor: '3',
           items: [line('m1', 1, { en: 'kebab without kofta', ar: 'كباب بدون كفتة' }), line('m10', 2)],
           promised: 48, ev: { new: 13, preparing: 8 } }),
      mk({ no: 1048, ago: 4, status: 'new', customer: '01112223344', name: { en: 'Mahmoud El-Sayed', ar: 'محمود السيد' },
           phone: '01112223344', zone: 'z1', street: { en: 'El-Arba\'een St, Nile Tower', ar: 'شارع الأربعين، برج النيل' }, building: '12', floor: '5',
           items: [line('m6', 2, { en: 'one without onion', ar: 'واحد بدون بصل' }), line('m8', 1), line('m9', 1)],
           pay: 'wallet', promised: 33, ev: { new: 4 } })
    ],
    bookings: [
      { code: 'TBL-2479', at: now - 90 * 60000, slot: now - 60 * 60000, party: 4, name: { en: 'Hesham El-Deeb', ar: 'هشام الديب' }, phone: '01233445566', note: { en: 'A table by the window if there is one', ar: 'طربيزة جنب الشباك لو متاح' }, status: 'seated' },
      { code: 'TBL-2480', at: now - 40 * 60000, slot: now + 45 * 60000, party: 2, name: { en: 'Mona Shawky', ar: 'منى شوقي' }, phone: '01555667788', note: '', status: 'booked' },
      { code: 'TBL-2481', at: now - 12 * 60000, slot: now + 90 * 60000, party: 6, name: { en: 'Karim Adel', ar: 'كريم عادل' }, phone: '01099887711', note: { en: 'Working dinner, separate bill', ar: 'عشاء عمل، فاتورة منفصلة' }, status: 'booked' }
    ],
    customers: JSON.parse(JSON.stringify(SUFRA.customers)),
    out: {},
    cart: [],
    session: null,
    adminSession: false,
    courier: 0
  };
};

SUFRA.item = function (id) { return SUFRA.menu.find(x => x.id === id) || null; };
SUFRA.zoneOf = function (id) { return SUFRA.zones.find(z => z.id === id) || null; };
SUFRA.txt = function (v) {
  return (v && typeof v === 'object' && !Array.isArray(v)) ? L(v) : (v == null ? '' : v);
};
SUFRA.itemName = function (line) {
  const it = SUFRA.item(line.id);
  return it ? L(it.name) : (line.name || '');
};
SUFRA.courierName = function (idx) {
  const c = SUFRA.couriers[idx];
  return c ? L(c) : '';
};
SUFRA.zoneName = function (id) {
  const z = SUFRA.zoneOf(id);
  return z ? L(z.name) : '';
};
