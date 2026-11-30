# Business World

![3D map of the United States with city markers and the business overlay](docs/screenshots/map.jpg)

A business simulation game set on a 3D map of the United States. Start as a
broke newcomer, learn how real businesses work across 16 levels, then build
companies, deal with rivals, suppliers, news and banks, and chase a net worth
of one trillion dollars.

Everything runs in the browser. No install, no server, no account.

## Screenshots

![World Business panel showing city markets, sellers and market share](docs/screenshots/world-business-markets.jpg)

## Play

Option 1: open `index.html` in a modern browser (Chrome, Edge, Firefox).

Option 2 (recommended, avoids browser restrictions on local files): serve the
folder with any static server, for example:

```
python -m http.server 8080
```

then open http://localhost:8080 in your browser.

## What is in the game

- **3D map** of 26 US cities with districts, banks, police stations,
  government buildings, courts, news media and other places you can visit.
- **16 levels** in five tracks: online store, marketing agency, factory,
  real estate, and stock market. Each level has a lesson, a business
  simulation, an exam and map goals.
- **World simulation** (new): city markets with demand, price and market share;
  about 80 NPC businessmen who open, expand, sell, compete, form partnerships
  and sometimes betray them; suppliers that can fail; an event engine with
  choices and follow-ups; news that moves reputation and listed stock prices;
  a ledger for every company and account; dynamic missions.
- **In-world apps**: Boogle (search), WikiBiz (company pages), FaceBiz (posts
  and messages), news, bank accounts, a stock market with listed companies.
- **World Business panel** (map toolbar, WB): overview, your companies,
  markets, rivals, history.
- **Business overlay** (map Layers menu): colour the cities by demand,
  competition, opportunity, price, risk or your own companies.

## Saving

The game saves automatically in your browser's local storage (key
`bw_save_v1`). Clearing site data resets the game. Playing in a private window
does not keep progress.

## Project layout

```
index.html        entry point, loads every script in order
css/              styles
js/               game code (one file per system, shared object window.BW)
  sim/            world simulation engine (core, ledger, market, ops, npc,
                  supply, events, media, bridge, missions2)
data/             game content: cities, characters, lessons, news, events,
                  simulation tuning (tune.js), config
assets/           images (characters, icons, city art, news pictures)
```

Tuning numbers for the simulation are all in `data/tune.js`.

## Status

This is an early public release for play and feedback. Known limits:

- A set of character portraits was left out of this release on purpose. Some
  places may show a missing image until replaced.
- Real-world facts used as flavour (city population, company sectors, historic
  case studies) are approximate or written for the game. They are not financial
  advice.
- Everything is fictional, including companies and people. Real names appear
  only in historic or public-interest text.

## Licence

No licence is set yet. All rights reserved by the author until a licence is
added.

## Credits

Created by the Bunnys Framelab studio: https://framelabmedia.odoo.com/
