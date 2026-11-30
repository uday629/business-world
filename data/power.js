/* Business World - the power layer: 3 news channels, 7 reporters, 3 police, 3 lawyers, 1 judge, 3 politicians, 1 president.
   All names are fictional. Hidden traits (honesty, greed, skill, price) are NOT here: they are rolled per save in js/power.js,
   so the same person behaves differently in every game, and changes over time. */
(function (BW) {
  'use strict';
  BW.POWER = {
    channels: {
      gnn: { id: 'gnn', name: 'GNN Global News', short: 'GNN', color: '#1d3f7a', logo: 'assets/img/logo_gnn.webp', slogan: 'The world in one hour.', site: 'gnn-news.com' },
      metro24: { id: 'metro24', name: 'Metro 24 News', short: 'Metro 24', color: '#c8202a', logo: 'assets/img/logo_metro24.webp', slogan: 'City first. All day.', site: 'metro24news.com' },
      apex: { id: 'apex', name: 'Apex News', short: 'Apex', color: '#b8892b', logo: 'assets/img/logo_apex.webp', slogan: 'Where money listens.', site: 'apexnews.com' }
    },
    /* kind: rep | pol (police) | law | judge | polit | pres */
    people: {
      reporter_01: { kind: 'rep', name: 'Samir Haddad', title: 'Markets reporter, GNN', ch: 'gnn' },
      reporter_02: { kind: 'rep', name: 'Margaret Ellison', title: 'Senior correspondent, GNN', ch: 'gnn' },
      reporter_07: { kind: 'rep', name: 'Marcus Bell', title: 'Business correspondent, GNN', ch: 'gnn' },
      reporter_03: { kind: 'rep', name: 'Chloe Brennan', title: 'City desk reporter, Metro 24', ch: 'metro24' },
      reporter_04: { kind: 'rep', name: 'Priya Raman', title: 'Breaking news reporter, Metro 24', ch: 'metro24' },
      reporter_05: { kind: 'rep', name: 'Lena Fischer', title: 'Business anchor, Apex News', ch: 'apex' },
      reporter_06: { kind: 'rep', name: 'Fiona Walsh', title: 'Investigative reporter, Apex News', ch: 'apex' },
      police_01: { kind: 'pol', name: 'Chief Inspector Walter Brandt', title: 'Police, business crimes unit' },
      police_02: { kind: 'pol', name: 'Detective Maya Torres', title: 'Police, financial investigations' },
      police_03: { kind: 'pol', name: 'Officer Kevin Doyle', title: 'Police, licensing and inspection' },
      lawyer_01: { kind: 'law', name: 'Adam Cole', title: 'Attorney at law' },
      lawyer_02: { kind: 'law', name: 'Harold Pike', title: 'Attorney at law, business and tax' },
      lawyer_03: { kind: 'law', name: 'Sophia Grant', title: 'Attorney at law, litigation' },
      judge: { kind: 'judge', name: 'Judge Arthur Whitcombe', title: 'District court judge' },
      politician_01: { kind: 'polit', name: 'Senator Marcus Reed', title: 'Senator, Finance Committee' },
      politician_02: { kind: 'polit', name: 'Governor Daniel Hart', title: 'State governor' },
      politician_03: { kind: 'polit', name: 'Senator Roland Quill', title: 'Senator, Trade Committee' },
      president: { kind: 'pres', name: 'President Thomas Ashford', title: 'President' }
    },
    /* laws the president can change. Each option has a tax multiplier, a tariff level and a grant level. */
    policies: {
      tax: { name: 'Income tax rate', opts: [{ t: 'Cut', v: .85, say: 'taxes cut by 15 percent' }, { t: 'Keep', v: 1, say: 'taxes unchanged' }, { t: 'Raise', v: 1.15, say: 'taxes raised by 15 percent' }] },
      tariff: { name: 'Import tariff', opts: [{ t: 'Free trade', v: -1, say: 'import tariffs removed' }, { t: 'Keep', v: 0, say: 'tariffs unchanged' }, { t: 'High tariff', v: 1, say: 'a high import tariff' }] },
      grant: { name: 'Small business grant', opts: [{ t: 'None', v: 0, say: 'the small business grant ended' }, { t: 'Small', v: 1, say: 'a small business grant' }, { t: 'Large', v: 2, say: 'a large small-business grant' }] },
      /* two rules that decide how far the big players can go (used by js/power.js and js/empire.js) */
      oversight: { name: 'Market oversight', opts: [{ t: 'Loosen', v: -1, say: 'market oversight loosened: fewer checks on rumors, brokers and big traders' }, { t: 'Keep', v: 0, say: 'market oversight unchanged' }, { t: 'Tighten', v: 1, say: 'market oversight tightened: more checks on rumors and paid stories' }] },
      antitrust: { name: 'Monopoly and competition law', opts: [{ t: 'Weaken', v: -1, say: 'competition rules weakened: one company may hold a much larger share of a market' }, { t: 'Keep', v: 0, say: 'competition rules unchanged' }, { t: 'Strengthen', v: 1, say: 'competition rules strengthened: a smaller market share now draws an investigation' }] }
    },
    /* keywords the player may use when writing to a politician */
    pwords: { tax: /\btax(es)?\b/i, tariff: /\b(tariff|import|trade)\b/i, grant: /\b(grant|subsid|small business)/i, oversight: /\b(oversight|regulat\w*|market rules|manipulat\w*|insider)\b/i, antitrust: /\b(antitrust|monopol\w*|competition|merger)\b/i },
    dirs: { low: /\b(cut|lower|reduce|less|remove|end|free|no tariff|drop|loose\w*|weak\w*|relax\w*)\b/i, high: /\b(raise|higher|increase|more|big|large|protect|keep high|tight\w*|strict\w*|strong\w*)\b/i },
    /* reporter voice per channel */
    heads: {
      real_up: ['{co} jumps {pct} on {why}.', '{co} climbs {pct} after {why}.', 'Buyers pile into {co}, up {pct}, on {why}.'],
      real_down: ['{co} slides {pct} on {why}.', '{co} drops {pct} after {why}.', 'Sellers hit {co}, down {pct}, on {why}.'],
      rumor_up: ['Sources say {co} is close to a major deal. Shares jump.', 'Insiders: {co} will beat every forecast this quarter.', 'Unconfirmed: {co} in takeover talks, a bidder is said to be ready.'],
      rumor_down: ['Sources say {co} is hiding losses. Traders sell first and ask later.', 'Unconfirmed: {co} faces a surprise investigation.', 'Insiders: {co} will cut its outlook next week.'],
      corr: ['Correction: our earlier report on {co} could not be confirmed. We regret the error.', 'Update: {co} denies the story we ran earlier. No evidence has been found.', 'We pulled our earlier {co} report after the company denied it.'],
      deny: ['{co} denies the reports. "Pure fiction," a spokesperson says.', 'No sign of a deal at {co}, two other outlets report.'],
      why_up: ['strong orders', 'a new contract', 'better than expected sales', 'a cost cut', 'a strong quarter'],
      why_down: ['weak orders', 'a supplier delay', 'a missed target', 'a big refund wave', 'a weak quarter']
    }
  };
})(window.BW);
