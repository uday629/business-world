/* Business World - owner settings. Safe to edit. No keys, no personal data. */
window.BW = window.BW || {};
BW.CONFIG = {
  version: '1.0.0',
  testCodes: false, // owner test codes in Settings (js/testcode.js). SET TO false BEFORE PUBLISHING.
  saveKey: 'bw_save_v1',
  studio: 'Bunnys Framelab',
  mentor: 'Uday',
  // Paste the public links here. Empty links are simply not shown.
  links: { website: 'https://framelabmedia.odoo.com/', instagram: 'https://www.instagram.com/bunnysframelab/' },
  // World clock: while the game is open 1 real minute = onlineRate game hours.
  // Each time you come back after closing the game, offlineHours game hours have passed (however long you were away).
  onlineRate: 6,
  offlineHours: 24,
  // Wait between levels, in GAME days, by the track of the level just passed.
  // About 225 game days in total: roughly 1 to 1.5 months for someone playing about an hour a day.
  cooldownDays: { store: 1, agency: 1.5, factory: 2, estate: 2.5, stocks: 3 },
  // Reading a WikiBiz topic for the first time shortens the current wait by this many game hours.
  studyHours: 4,
  // Net worth needed to ask Rocket Faller for a deal.
  finalNetWorth: 3e11,
  // Partnership messages in FaceBiz open after this many levels are passed.
  partnershipLevel: 7,
  // Metals, diamonds and bonds can be traded after this many levels are passed.
  marketLevel: 13,
  // Tabs that have their own banner art in assets/ui/hero_<tab>.webp (for example 'home', 'bank'). Others use the tab picture.
  heroImages: [],
  examSize: 20,
  examPass: 0.6
};
