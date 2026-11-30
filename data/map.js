/* Business World - the map: real US cities, activity spots and the drawn map.
   Longitude/latitude are projected onto a 1000 x 620 canvas. Companies and people stay fictional. */
(function (BW) {
  'use strict';
  const PX = lon => 60 + (lon + 125) * 15.04, PY = lat => 70 + (49.5 - lat) * 19.04;
  const city = (name, lon, lat, act, story) => ({ name: name, x: PX(lon), y: PY(lat), act: act, story: story });

  BW.CITIES = {
    maple: city('Boise, Idaho', -116.2, 43.6, 'Home office', 'A mid-sized mountain city far from the big coasts. Low rent, fast internet and neighbors who know your name. Nobody expects a brand to start here, which is exactly why yours can.'),
    calder: city('Los Angeles, California', -118.2, 34.05, 'Ads and influencers', 'Home of the busiest container port in the United States and of the influencer economy. Attention is for sale on every screen here, and you pay for every click.'),
    bright: city('Memphis, Tennessee', -90.05, 35.15, 'Warehouses and freight', 'America\'s freight crossroads on the Mississippi, with one of the busiest cargo airports in the world. Fortunes here are made and lost on pallets.'),
    solara: city('San Francisco, California', -122.4, 37.77, 'Brands and startups', 'Glass towers, design studios and startups worth billions. Here nobody buys a product. They buy a brand they trust, or a story they want to believe.'),
    ridge: city('Indianapolis, Indiana', -86.16, 39.77, 'Steady rentals', 'Modest houses, steady jobs and prices that rarely surprise anyone. Nothing exciting happens in this housing market, which is why landlords love it.'),
    ashton: city('Austin, Texas', -97.74, 30.27, 'Student housing', 'A university city. Every August tens of thousands of students arrive needing a roof. Every May they leave behind empty rooms and repair bills.'),
    gold: city('Phoenix, Arizona', -112.07, 33.45, 'Property boom', 'Sunshine, cranes and new suburbs in the desert. Phoenix was among the hardest-hit cities in the 2008 housing crash. Today everyone at dinner is again talking about what their house is worth.'),
    arden: city('New York, New York', -74.0, 40.71, 'Wall Street', 'Wall Street. Fortunes change hands here every second. Most people on this street are trading. Very few are investing.')
  };

  /* Places you can click for a business lesson. They are not levels. */
  BW.SPOTS = [
    ['Detroit', -83.05, 42.33, 'Car factories', 'The home of American carmaking. A century of manufacturing skill, and a lasting lesson in what happens when an industry stops adapting to its customers.', '#fca5a5'],
    ['Chicago', -87.63, 41.88, 'Commodity markets', 'Futures trading grew up here in the 1800s so that farmers and bakers could agree on prices months ahead. Risk can be bought and sold like wheat.', '#7dd3fc'],
    ['Houston', -95.37, 29.76, 'Oil and energy', 'The energy capital of the country. Oil booms and busts here have taught generations that a business tied to one price needs deep reserves.', '#fdba74'],
    ['Miami', -80.19, 25.76, 'Trade and tourism', 'A gateway for trade with Latin America and a magnet for tourists. Seasonal businesses live or die by the cash they save in the good months.', '#f0abfc'],
    ['Seattle', -122.33, 47.61, 'Cloud and aerospace', 'Aircraft, coffee chains and cloud computing all grew here. Each started as a small bet beside a bigger business.', '#86efac'],
    ['Des Moines', -93.6, 41.59, 'Farm belt', 'Corn and soybeans to the horizon. A farmer sells exactly what the neighbor sells, so the market sets the price. That is life without a brand.', '#fde68a']
  ].map(s => ({ name: s[0], x: PX(s[1]), y: PY(s[2]), act: s[3], story: s[4], c: s[5] }));

  /* Things that move on the map: [kind, from lon, from lat, to lon, to lat, seconds] */
  BW.MOVERS = [
    ['plane', -74.0, 40.71, -118.2, 34.05, 16], ['plane', -122.33, 47.61, -80.19, 25.76, 21], ['truck', -90.05, 35.15, -87.63, 41.88, 11],
    ['truck', -95.37, 29.76, -112.07, 33.45, 17], ['ship', -126.5, 31.5, -119.2, 33.6, 14], ['ship', -68.5, 38.5, -73.6, 40.3, 13]
  ].map(m => ({ k: m[0], x1: PX(m[1]), y1: PY(m[2]), x2: PX(m[3]), y2: PY(m[4]), t: m[5] }));

  const USA = [[-124.7, 48.4], [-122.8, 49], [-95.2, 49], [-91.5, 48.1], [-89, 47.9], [-84.8, 46.5], [-83.5, 45.8], [-82.5, 45.3], [-82.4, 43], [-83.1, 42.2], [-82.7, 41.6], [-81, 41.8], [-79, 42.7], [-79, 43.3], [-76.2, 43.6], [-75, 45], [-71.5, 45], [-70.9, 45.3], [-69.2, 47.45], [-68, 47.3], [-67.8, 45.7], [-67, 44.8], [-70.2, 43.6], [-70.7, 42.7], [-70, 41.8], [-71.5, 41.4], [-73.7, 40.9], [-74, 40.5], [-74.9, 39], [-75.9, 37.1], [-76.3, 36.9], [-75.5, 35.3], [-77.9, 33.9], [-79.9, 32.7], [-81.1, 31.8], [-81.4, 30.4], [-80.6, 28.4], [-80, 26.8], [-80.3, 25.3], [-81.2, 25.2], [-81.8, 26.2], [-82.8, 27.8], [-82.8, 29.2], [-84, 30.1], [-85.6, 29.8], [-87.5, 30.3], [-89.4, 30.2], [-89.2, 29.1], [-91.3, 29.4], [-93.8, 29.7], [-95, 29.2], [-97.2, 27.8], [-97.2, 25.9], [-99.1, 26.5], [-99.5, 27.5], [-101.4, 29.8], [-102.5, 29.8], [-103.2, 29], [-104.5, 29.6], [-106.5, 31.8], [-108.2, 31.8], [-108.2, 31.3], [-111.1, 31.3], [-114.8, 32.5], [-117.1, 32.5], [-118.4, 34], [-120.5, 34.5], [-121.9, 36.6], [-122.5, 37.8], [-123.8, 39.5], [-124.3, 40.4], [-124.2, 42], [-124.5, 42.8], [-124, 46.2]];
  const CANADA = [[-140, 62], [-52, 62], [-52, 46.5], [-60, 45.8], [-66, 44.2], [-68, 43], [-126, 43], [-134, 54]];
  const MEXICO = [[-117.1, 32.5], [-114.8, 32.5], [-111.1, 31.3], [-108.2, 31.3], [-106.5, 31.8], [-104.5, 29.6], [-103.2, 29], [-101.4, 29.8], [-99.5, 27.5], [-97.2, 25.9], [-97.8, 22.3], [-96, 18], [-106, 18], [-109.5, 23], [-112.2, 27], [-114.6, 30.5], [-115.5, 30], [-112.5, 26], [-110, 22.8], [-112.3, 24.5], [-115, 28], [-117.1, 32.5]];
  const MICH = [[-87.6, 41.7], [-86.5, 41.8], [-86.2, 43.5], [-85, 45.7], [-86.5, 45.9], [-87.9, 44.5]];
  const path = a => 'M' + a.map(p => PX(p[0]).toFixed(0) + ' ' + PY(p[1]).toFixed(0)).join('L') + 'Z';
  const lake = (lon, lat, rx, ry) => '<ellipse cx="' + PX(lon).toFixed(0) + '" cy="' + PY(lat).toFixed(0) + '" rx="' + rx + '" ry="' + ry + '"/>';
  const route = ['maple', 'calder', 'bright', 'solara', 'ridge', 'ashton', 'gold', 'arden'].map(k => BW.CITIES[k].x.toFixed(0) + ' ' + BW.CITIES[k].y.toFixed(0)).join('L');
  let grid = '';
  for (let i = 0; i < 7; i++) grid += '<path d="M-40 ' + (60 + i * 95) + 'Q500 ' + (i * 95 - 10) + ' 1040 ' + (60 + i * 95) + '"/>';
  for (let i = 0; i < 9; i++) grid += '<path d="M' + (i * 125) + ' -20Q' + (500 + (i * 125 - 500) * .82) + ' 310 ' + (i * 125) + ' 640"/>';

  BW.MAP_SHAPES = { USA: USA, CANADA: CANADA, MEXICO: MEXICO, MICH: MICH, path: path, lake: lake };
  BW.MAP_SVG = '<svg viewBox="0 0 1000 620" xmlns="http://www.w3.org/2000/svg"><defs>' +
    '<linearGradient id="land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4aa873"/><stop offset=".5" stop-color="#3a8c5f"/><stop offset="1" stop-color="#c2a45f"/></linearGradient>' +
    '<radialGradient id="sea" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#1f5fa8"/><stop offset=".6" stop-color="#123a73"/><stop offset="1" stop-color="#0a1f45"/></radialGradient></defs>' +
    '<rect width="1000" height="620" rx="26" fill="url(#sea)"/>' +
    '<g fill="none" stroke="rgba(255,255,255,.09)" stroke-width="1.5">' + grid + '</g>' +
    '<g fill="#3f6b66" stroke="rgba(255,255,255,.3)" stroke-width="1.5"><path d="' + path(CANADA) + '"/><path d="' + path(MEXICO) + '"/></g>' +
    '<path d="' + path(USA) + '" fill="#06142b" opacity=".75" transform="translate(0 16)"/>' +
    '<path d="' + path(USA) + '" fill="url(#land)" stroke="#f4e3b0" stroke-width="3" stroke-linejoin="round"/>' +
    '<g fill="#2a74c4" stroke="#8fd0f5" stroke-width="1.5"><path d="' + path(MICH) + '"/>' + lake(-87.5, 47.6, 46, 13) + lake(-82.4, 44.6, 15, 26) + lake(-81.2, 42.25, 30, 8) + lake(-77.9, 43.65, 24, 7) + '</g>' +
    '<g fill="#6f7f95" stroke="#dfe7f2" stroke-width="1.5" stroke-linejoin="round" opacity=".8"><path d="M245 250l16-32 16 32z"/><path d="M268 290l20-40 20 40z"/><path d="M300 215l16-32 16 32z"/><path d="M225 330l14-28 14 28z"/><path d="M330 300l16-30 16 30z"/><path d="M800 300l10-18 10 18z"/><path d="M822 268l10-18 10 18z"/></g>' +
    '<path d="M' + route + '" fill="none" stroke="#fff3c4" stroke-width="3" stroke-dasharray="3 11" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/>' +
    '<g fill="rgba(255,255,255,.55)" font-family="Segoe UI,Arial" font-size="15" font-weight="700" letter-spacing="3"><text x="430" y="62">CANADA</text><text x="455" y="585">MEXICO</text><text x="30" y="430" font-size="12">PACIFIC</text><text x="900" y="400" font-size="12">ATLANTIC</text></g>' +
    '</svg>';
})(window.BW);
