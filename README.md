# سُفرة · Sufra

An Arabic RTL demo of a restaurant ordering system. The customer orders from the storefront, the ticket lands on a live kitchen screen the same second, the courier collects it and the customer follows it with an order code.

The idea the whole demo hangs on is an **honest delivery time**: the site quotes a time computed from the kitchen's actual queue, not a fixed number, and when the kitchen is loaded past what it can keep, it stops promising and offers the next realistic slot instead.

Built as a portfolio demo. The restaurant, the dishes, the prices, the customers, the phone number and the bookings are all fictional, there is no payment step, and no order leaves the page.

Live demo: https://engadhamtamer.github.io/sufra-restaurant-orders/

## The honest time

`js/engine.js` is the whole product, and it is a small kitchen simulator:

1. Every dish carries a prep time in minutes (`prep` in `js/data.js`), and a second or third unit of the same dish adds a small batch cost.
2. The kitchen is a fixed number of lanes (three cooks). Every ticket already in the kitchen holds work: a ticket still `new` holds its full prep time, a ticket `preparing` holds what is left of it.
3. A new order is dropped into that same queue, on the lane that frees up first. Its food is ready when that lane finishes the work in front of it plus its own.
4. The promise adds the delivery time of the area the customer chose (pickup adds nothing).
5. The queue is re-read every time the cart changes, so adding a second mixed grill visibly moves the promised time.

Two consequences the demo shows rather than describes:

- **The quote moves with the load.** The kitchen card on the storefront shows the queue length, the minutes of work in it and the load as a share of a 60-minute window per cook, and the quoted time next to it.
- **The kitchen refuses to over-promise.** A new order placed now is only allowed when the promise lands inside the ceiling (`deliveryTargetMin`, 50 minutes). Past that the "order now" option is disabled, the reason is printed, and the cart offers the next start times that the queue can actually keep (every 15 minutes, filtered to the ones whose delivery lands inside the slot ceiling). Those slots are the "schedule for later" option, and the kitchen board carries the scheduled ticket so the queue the estimate came from is visible.

The owner's dashboard reads the same model from the other side: minutes in the queue, the time each of the three cooks frees up, and the share of today's orders delivered inside the promise they were given.

## Screens

| Screen | What it is for |
| --- | --- |
| المتجر (storefront) | Chef's pick, ten dishes with a prep time each, categories, cart, and the live kitchen card that produces the quoted time. |
| طلبك (cart sheet) | Quantities, notes per dish, delivery or pickup, the area and its fee, the quoted time, "order now" or "schedule for later" with the next slots the kitchen can keep, payment method (demo), total. |
| تتبع الطلب (tracking) | Enter an order code (`SFR-1048`) and follow it through five steps with the promised time, the remaining minutes, the items, the address and the courier. |
| احجز ترابيزة (booking) | Date, party size, and the half-hour slots that still have a free table, counted from the bookings that already exist. Nine tables, three bookings per slot. |
| حسابي (customer account) | Sign in, see your orders with their status, reorder in one tap, and see your table bookings. |
| المطبخ (kitchen display) | Three columns (new, preparing, ready), a countdown per ticket against its prep time, dish notes highlighted, and the load figures the customer's quote is computed from. |
| الدليفري (courier) | Ready orders with the area, the address, the distance and the cash to collect, then picked up and delivered, with the day's trips and fees. |
| الإدارة (owner dashboard) | Revenue, live orders, average prep time, on-time share, kitchen load per cook, orders per hour, top dishes, table bookings, and a sold-out switch per dish that removes it from the storefront immediately. |

## Demo logins

Printed on the screens themselves, because the demo has no server:

| Role | Login | Password |
| --- | --- | --- |
| Customer | 01001234567 (سارة عبد الرحمن) | `demo1234` |
| Customer | 01112223344 (محمود السيد) | `demo1234` |
| Customer | 01223334455 (نور حسن) | `demo1234` |
| Admin | `admin` | `sufra2026` |

**This is demo authentication, not security.** Accounts, passwords, orders and bookings live in the browser's `localStorage` in plain text. There is no server, no hashing, no session token and no permission check anywhere. Anyone with the browser can read or edit all of it. The UI says so on the login screen, the admin login and the footer, and the README says it here. Do not enter real data.

`إعادة ضبط النموذج` in the admin header restores the seed data and is the way out of any mess a demo makes.

## Watching it live

The interesting demo is two windows side by side: the storefront in one, the kitchen screen in the other. Place an order and it appears on the kitchen board without a reload, because every screen reads the same order list from `localStorage` and re-renders on the `storage` event. Start the ticket, mark it ready, then take it in the courier screen and watch the tracking page close out.

The role strip at the top of every page switches between the customer site and the three staff screens. It is a demo switcher, not a permission system; in a real product each role signs in and sees only its own data.

## Who sees what

| | Sees | Never sees |
| --- | --- | --- |
| Customer | the menu, their own orders, their own bookings, the quoted time | other customers, the kitchen queue, the day's revenue |
| Kitchen | every ticket, the dishes and their notes, the load | customer phone numbers and addresses beyond the area, prices |
| Courier | ready orders, the address and the cash to collect | the customer's order history, the kitchen queue |
| Owner | everything: revenue, load, dishes, bookings, sold-out switch | nothing held back |

## Data model

Everything lives in `js/`:

- `data.js` — the ten dishes with price, prep time, category and image; the five delivery areas with fee and minutes; the kitchen model (lanes, batch cost, load warning, promise ceiling); demo customers and the admin login; seed orders, seed bookings and the table plan.
- `engine.js` — the queue: ticket work, lane simulation, the quote for a candidate order, the kitchen load, the candidate slots, and the remaining minutes on a ticket.
- `app.js` — state, `localStorage` (`sufra.demo.v2`), the hash router, the sheet, the cart, the toast, and the one-second tick that updates timers.
- `store.js` — storefront, item sheet, cart and checkout, tracking, table booking, login and account.
- `staff.js` — kitchen display, courier app and owner dashboard.

## Assumptions in this demo

These are scaffolding for the prototype, not rules a restaurant gave:

- Three cooks, and a ticket is cooked as a whole on one lane. The batch cost is a flat two minutes per extra unit of the same dish.
- The quote is recomputed from the queue each time the cart changes; the promised time is frozen into the order when it is placed.
- The promise ceiling is 50 minutes for a delivery placed now, and 55 minutes for a scheduled slot to count as a good slot.
- A scheduled order keeps its slot in the queue, so a later order cannot be promised the same capacity.
- Delivery minutes per area are fixed, not live traffic.
- The courier fee is a flat EGP 12 per trip.
- Sold-out dishes stay sold out until the owner switches them back on.

## Stack

Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies. Fonts are IBM Plex Sans Arabic (SIL Open Font License), self-hosted in `fonts/`. The dish photographs are AI-generated illustrations of generic dishes, not photographs of a real restaurant's food.

Run it by opening `index.html`, or serve the folder:

```bash
python3 -m http.server 8000
```

## Deployment

Static site, no build step. Published with GitHub Pages from the `main` branch root, so the live link above serves this repository directly.
