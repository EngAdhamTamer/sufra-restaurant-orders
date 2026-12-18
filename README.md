# سُفرة · Sufra

A restaurant ordering system demo, English first with a full Arabic version behind a language switch. The customer orders from the storefront, the ticket lands on a live kitchen screen the same second, the courier collects it and the customer follows it with an order code.

The idea the whole demo hangs on is an **honest delivery time**: the site quotes a time computed from the kitchen's actual queue, not a fixed number, and when the kitchen is loaded past what it can keep, it stops promising and offers the next realistic slot instead.

The restaurant is set in **Cairo, Egypt**: the branch is on Abbas El Akkad St in Nasr City, and the five delivery areas are Cairo districts (Nasr City, Heliopolis, Maadi, Zamalek, Downtown).

Built as a portfolio demo. The restaurant, the dishes, the prices, the customers, the phone number and the bookings are all fictional, there is no payment step, and no order leaves the page.

Live demo: https://engadhamtamer.github.io/sufra-restaurant-orders/

## Two languages, one switch

English loads by default, in left to right layout. The switch in the header turns the whole interface into Arabic and the layout into RTL, and it holds across views and reloads. Every string, including the menu, the areas, the statuses, the seed orders, the bookings and the toast messages, exists in both languages; nothing is machine translated at runtime and no screen mixes the two. The Arabic mode uses self-hosted IBM Plex Sans Arabic, the English mode the matching IBM Plex Sans latin cut, both under the SIL Open Font License.

## The honest time, and the station count

`engine.js` is the whole product, and it is a small kitchen simulator:

1. Every dish carries a prep time in minutes, and a second or third unit of the same dish adds a small batch cost.
2. The kitchen is a number of **kitchen stations** working in parallel. That number is a setting in the dashboard, not a constant in the code: the restaurant says how many stations it runs, and the whole model reads it. Raising it shortens every quote, lowering it lengthens them, and you can watch the storefront number change with it.
3. Every ticket already in the kitchen holds work: a ticket still waiting holds its full prep time, one cooking holds what is left of it.
4. A new order is dropped into that same queue, on the station that frees up first. Its food is ready when that station finishes the work in front of it plus its own, and the promise adds the delivery time of the area the customer chose.
5. The queue is re-read every time the cart changes, so adding a second mixed grill visibly moves the promised time.

Two consequences the demo shows rather than describes:

- **The quote moves with the load.** The kitchen card on the storefront shows the queue length, the minutes of work in it and the load as a share of a 60 minute window per station, with the quoted time next to it.
- **The kitchen refuses to over-promise.** A "now" order is only allowed when the promise lands inside the ceiling (50 minutes). Past that the option is disabled, the reason is printed, and the cart offers the next start times the queue can keep. Those slots are the "schedule for later" path, and the kitchen board carries the scheduled ticket, so later orders cannot be promised the same capacity.

The dashboard reads the same model from the other side: minutes in the queue, when each station frees up, the on-time share, and the station count that produces all of it.

## Screens

| Screen | What it is for |
| --- | --- |
| Store | Chef's pick, ten dishes with a prep time each, categories, cart, and the live kitchen card that produces the quoted time. |
| Cart sheet | Quantities, notes per dish, delivery or pickup, the area and its fee, the quoted time, order now or schedule for later with the next slots the kitchen can keep, payment method (demo), total. |
| Track order | Enter an order code (`SFR-1048`) and follow it through five steps with the promised time, the remaining minutes, the items, the address and the courier. |
| Table booking | Date, party size, and the half-hour slots that still have a free table, counted from the bookings that already exist. Nine tables, three bookings per slot. |
| Account | Sign in, see your orders with their status, reorder in one tap, and see your table bookings. |
| Kitchen screen | Three columns (new, cooking, ready), a countdown per ticket against its prep time, dish notes highlighted, the station count and the load figures the customer's quote is computed from. |
| Courier | Ready orders with the area, the address, the distance and the cash to collect, then picked up and delivered, with the day's trips and fees. |
| Dashboard | Revenue, live orders, average prep, on-time share, the station setting, kitchen load per station, orders per hour, top dishes, table bookings, and a sold-out switch per dish that removes it from the storefront immediately. |

## Demo logins

Printed on the screens themselves, because the demo has no server:

| Role | Login | Password |
| --- | --- | --- |
| Customer | 01001234567 (Sara Abdel Rahman) | `demo1234` |
| Customer | 01112223344 (Mahmoud El-Sayed) | `demo1234` |
| Customer | 01223334455 (Nour Hassan) | `demo1234` |
| Admin | `admin` | `sufra2026` |

**This is demo authentication, not security.** Accounts, passwords, orders and bookings live in the browser's `localStorage` in plain text. There is no server, no hashing, no session token and no permission check anywhere. Anyone with the browser can read or edit all of it. The UI says so on the login screens and in the footer, and the README says it here. Do not enter real data.

`Reset the demo` in the dashboard header restores the seed data and is the way out of any mess a demo makes.

## Watching it live

The interesting demo is two windows side by side: the storefront in one, the kitchen screen in the other. Place an order and it appears on the kitchen board without a reload, because every screen reads the same order list from `localStorage` and re-renders on the `storage` event. Start the ticket, mark it ready, take it in the courier screen, and watch the tracking page close out. Then open the dashboard, change the number of kitchen stations, and watch the storefront quote move.

The strip at the top of every page switches between the customer site and the three staff screens. It is a demo switcher, not a permission system; in a real product each role signs in and sees only its own data.

## Who sees what

| | Sees | Never sees |
| --- | --- | --- |
| Customer | the menu, their own orders, their own bookings, the quoted time | other customers, the kitchen queue, the day's revenue |
| Kitchen | every ticket, the dishes and their notes, the load | customer phone numbers, prices |
| Courier | ready orders, the address and the cash to collect | the customer's order history, the kitchen queue |
| Owner | everything: revenue, load, stations, dishes, bookings, sold-out switch | nothing held back |

## Files

- `i18n.js` — the dictionary, both languages, the number, money, clock and date formatting per language, and the language switch that sets `lang` and `dir`.
- `data.js` — the ten dishes with price, prep time, category, image and both names; the five delivery areas; the kitchen model (station limits, batch cost, load warning, promise ceiling); demo customers, the admin login, seed orders and seed bookings.
- `engine.js` — the queue: ticket work, station simulation, the quote for a candidate order, the kitchen load, candidate slots, and the remaining minutes on a ticket.
- `app.js` — state, `localStorage` (`sufra.demo.v3`), the hash router, the sheet, the cart, the toast, the static-text pass for the language switch, and the one-second tick that updates timers.
- `store.js` — storefront, item sheet, cart and checkout, tracking, table booking, login and account.
- `staff.js` — kitchen screen, courier app and dashboard, including the station setting.

## Assumptions in this demo

These are scaffolding for the prototype, not rules a restaurant gave:

- A ticket is cooked as a whole on one station. The batch cost is a flat two minutes per extra unit of the same dish.
- Stations are settable from 1 to 6 in the dashboard; the seed is 3.
- The quote is recomputed from the queue each time the cart changes; the promised time is frozen into the order when it is placed.
- The promise ceiling is 50 minutes for a delivery placed now, and 55 minutes for a scheduled slot to count as a good slot.
- A scheduled order keeps its slot in the queue, so a later order cannot be promised the same capacity.
- Delivery minutes per area are fixed, not live traffic.
- The courier fee is a flat EGP 12 per trip.
- Sold-out dishes stay sold out until the owner switches them back on.

## Stack

Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies. The dish photographs are AI-generated illustrations of generic dishes, not photographs of a real restaurant's food.

Run it by opening `index.html`, or serve the folder:

```bash
python3 -m http.server 8000
```

## Deployment

Static site, no build step, one flat folder. Published with GitHub Pages from the `main` branch root, so the live link above serves this repository directly.
