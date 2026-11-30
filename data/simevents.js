/* Business World - simulation event definitions (schema: tools/EVENT_SCHEMA.md). */
(function (BW) {
  'use strict';
  BW.SIM_EVENTS = [
    // ---------- company scope ----------
    {
      id: 'labor_strike',
      title: 'Workers strike at {company}',
      text: 'Staff at {company} in {city} walked out over pay. Orders are slowing while the line stands still.',
      scope: 'company',
      sectors: ['factory', 'retail'],
      on: null,
      prob: 0.002,
      cooldownDays: 90,
      sent: -0.5,
      effects: [{ k: 'demand', mult: 0.8, days: 7 }],
      choices: [
        { id: 'raise', label: 'Raise pay 10%', effects: [{ k: 'cash', amt: -12000 }, { k: 'quality', d: 0.03 }] },
        { id: 'wait', label: 'Wait it out', effects: [{ k: 'rep', d: -0.1 }] }
      ],
      follow: [{ id: 'strike_ends', delay: [3, 8], prob: 0.8 }]
    },
    {
      id: 'strike_ends',
      title: 'Strike at {company} ends',
      text: 'The walkout at {company} is over. Workers are back on shift and a few orders are catching up.',
      scope: 'company',
      sectors: ['factory', 'retail'],
      on: null,
      prob: 0.001,
      cooldownDays: 30,
      sent: 0.2,
      effects: [{ k: 'demand', mult: 1.1, days: 5 }],
      choices: [
        { id: 'thank', label: 'Thank the team with a lunch', effects: [{ k: 'cash', amt: -1500 }, { k: 'rep', d: 0.05 }] },
        { id: 'carry_on', label: 'Carry on as usual', effects: [] }
      ]
    },
    {
      id: 'viral_post_praise',
      title: 'Customer post goes viral for {company}',
      text: 'A happy customer of {company} posted a glowing review that is being shared across social media in {city}.',
      scope: 'company',
      on: null,
      prob: 0.003,
      cooldownDays: 60,
      sent: 0.6,
      effects: [{ k: 'rep', d: 0.25 }, { k: 'demand', mult: 1.15, days: 7 }],
      choices: [
        { id: 'thank', label: 'Thank the fans publicly', effects: [{ k: 'cash', amt: -1000 }] },
        { id: 'promo', label: 'Run a small promo on the post', effects: [{ k: 'cash', amt: -3000 }, { k: 'demand', mult: 1.1, days: 5 }] },
        { id: 'ignore', label: 'Say nothing', effects: [] }
      ]
    },
    {
      id: 'product_recall',
      title: 'Defect found in a {company} product',
      text: 'A batch sold by {company} has a defect that customers reported in {city}. Sales of the item are dropping.',
      scope: 'company',
      sectors: ['factory', 'retail', 'online'],
      on: null,
      prob: 0.002,
      cooldownDays: 90,
      sent: -0.6,
      effects: [{ k: 'quality', d: -0.05 }, { k: 'rep', d: -0.2 }, { k: 'demand', mult: 0.85, days: 10 }],
      choices: [
        { id: 'recall', label: 'Recall every unit', effects: [{ k: 'cash', amt: -18000 }, { k: 'quality', d: 0.05 }, { k: 'rep', d: 0.1 }] },
        {
          id: 'quiet_fix',
          label: 'Quietly fix the batch',
          effects: [{ k: 'cash', amt: -4000 }],
          follow: [{ id: 'scandal_exposed', delay: [5, 15], prob: 0.6 }]
        }
      ]
    },
    {
      id: 'scandal_exposed',
      title: 'Hidden defect exposed at {company}',
      text: 'Reporters in {city} have found that {company} knew about a defect and kept selling. Customers are angry.',
      scope: 'company',
      sectors: ['factory', 'retail', 'online'],
      on: null,
      prob: 0.001,
      cooldownDays: 120,
      sent: -0.7,
      effects: [{ k: 'fine', amt: 20000 }, { k: 'rep', d: -0.2 }],
      choices: [
        { id: 'apology', label: 'Publish a full apology', effects: [{ k: 'cash', amt: -5000 }, { k: 'rep', d: 0.05 }] },
        { id: 'pr', label: 'Hire a PR firm', effects: [{ k: 'cash', amt: -9000 }] },
        { id: 'wait', label: 'Ride out the storm', effects: [] }
      ]
    },
    {
      id: 'key_employee_poached',
      title: 'Rival poaches a key {company} employee',
      text: 'A new competitor in the market is offering top salaries. A senior person at {company} has received an offer.',
      scope: 'company',
      on: 'COMPETITOR_ENTERED_MARKET',
      prob: 0.4,
      cooldownDays: 100,
      sent: -0.3,
      effects: [{ k: 'staff', d: -2 }, { k: 'quality', d: -0.03 }],
      choices: [
        { id: 'match', label: 'Match the rival offer', effects: [{ k: 'cash', amt: -6000 }] },
        { id: 'promote', label: 'Promote an internal candidate', effects: [{ k: 'quality', d: 0.02 }] },
        { id: 'let_go', label: 'Let them go', effects: [] }
      ]
    },
    {
      id: 'tax_audit',
      title: 'Tax audit of {company}',
      text: 'The tax office has picked {company} in {city} for a full audit of the last two years of accounts.',
      scope: 'company',
      on: null,
      prob: 0.002,
      cond: { profitAbove: 20000 },
      cooldownDays: 120,
      sent: -0.3,
      effects: [{ k: 'cash', pct: -0.03 }],
      choices: [
        { id: 'accountant', label: 'Hire an accountant', effects: [{ k: 'cash', amt: -4000 }] },
        { id: 'pay', label: 'Pay the bill and move on', effects: [{ k: 'fine', amt: 5000 }] },
        { id: 'as_is', label: 'Submit the records as they are', effects: [] }
      ]
    },
    {
      id: 'equipment_breakdown',
      title: 'Main machine breaks at {company}',
      text: 'The main production machine at {company} stopped working this morning. Output is down until it is fixed.',
      scope: 'company',
      sectors: ['factory'],
      on: null,
      prob: 0.003,
      cooldownDays: 45,
      sent: -0.4,
      effects: [{ k: 'stock', mult: 0.85 }, { k: 'quality', d: -0.03 }],
      choices: [
        { id: 'rush', label: 'Repair now with rush parts', effects: [{ k: 'cash', amt: -9000 }] },
        { id: 'replace', label: 'Order a replacement part', effects: [{ k: 'cash', amt: -3000 }] },
        { id: 'slow', label: 'Run it at reduced speed', effects: [{ k: 'quality', d: -0.02 }] }
      ]
    },
    {
      id: 'warehouse_theft',
      title: 'Theft at the {company} warehouse',
      text: 'Thieves broke into the storage area of {company} in {city} and took a share of the stock overnight.',
      scope: 'company',
      sectors: ['retail', 'online'],
      on: null,
      prob: 0.002,
      cooldownDays: 60,
      sent: -0.5,
      effects: [{ k: 'stock', mult: 0.7 }],
      choices: [
        { id: 'cameras', label: 'Install cameras and alarms', effects: [{ k: 'cash', amt: -7000 }] },
        { id: 'guard', label: 'Hire night security', effects: [{ k: 'cash', amt: -4000 }, { k: 'staff', d: 1 }] },
        { id: 'report', label: 'File a report and carry on', effects: [] }
      ]
    },
    {
      id: 'celebrity_endorsement',
      title: 'Well-known face offers to endorse {company}',
      text: 'A popular local personality has offered to be the face of {company} for a season, for a fee.',
      scope: 'company',
      sectors: ['retail', 'online'],
      on: null,
      prob: 0.002,
      cooldownDays: 90,
      sent: 0.5,
      effects: [],
      choices: [
        { id: 'pay', label: 'Pay for the endorsement deal', effects: [{ k: 'cash', amt: -15000 }, { k: 'demand', mult: 1.3, days: 14 }] },
        { id: 'decline', label: 'Decline the offer', effects: [] }
      ]
    },
    {
      id: 'data_breach',
      title: 'Customer data leak at {company}',
      text: 'Hackers got into the customer system of {company}. Some contact details may have been copied.',
      scope: 'company',
      sectors: ['online', 'finance'],
      on: null,
      prob: 0.002,
      cooldownDays: 90,
      sent: -0.6,
      effects: [{ k: 'rep', d: -0.2 }, { k: 'cash', amt: -6000 }],
      choices: [
        { id: 'notify', label: 'Notify customers and offer credit monitoring', effects: [{ k: 'cash', amt: -10000 }, { k: 'rep', d: 0.05 }] },
        { id: 'patch', label: 'Patch the hole and wait', effects: [{ k: 'cash', amt: -2000 }] },
        { id: 'silent', label: 'Say nothing for now', effects: [] }
      ]
    },
    {
      id: 'big_client_contract',
      title: 'Large client signs with {company}',
      text: 'A large company in {city} has signed a multi-month project contract with {company}.',
      scope: 'company',
      sectors: ['agency'],
      on: null,
      prob: 0.002,
      cooldownDays: 60,
      sent: 0.6,
      effects: [{ k: 'cash', amt: 8000 }],
      choices: [
        { id: 'hire', label: 'Hire two extra staff for the project', effects: [{ k: 'staff', d: 2 }] },
        { id: 'subcontract', label: 'Subcontract part of the work', effects: [{ k: 'cash', amt: -3000 }] },
        { id: 'as_is', label: 'Take the contract as it is', effects: [] }
      ]
    },
    {
      id: 'customer_lawsuit',
      title: 'Customer sues {company}',
      text: 'A customer of {company} has filed a lawsuit in {city} over a failed service. The claim is public.',
      scope: 'company',
      on: null,
      prob: 0.002,
      cooldownDays: 120,
      sent: -0.4,
      effects: [{ k: 'rep', d: -0.1 }],
      choices: [
        { id: 'settle', label: 'Settle out of court', effects: [{ k: 'cash', amt: -8000 }, { k: 'rep', d: 0.05 }] },
        {
          id: 'fight',
          label: 'Fight the case in court',
          effects: [{ k: 'cash', amt: -4000 }],
          follow: [{ id: 'court_ruling', delay: [20, 40], prob: 0.5 }]
        },
        { id: 'ignore', label: 'Ignore the letter', effects: [{ k: 'rep', d: -0.05 }] }
      ]
    },
    {
      id: 'court_ruling',
      title: 'Court rules against {company}',
      text: 'The court in {city} has ruled against {company} in the customer case and ordered a payment.',
      scope: 'company',
      on: null,
      prob: 0.001,
      cooldownDays: 120,
      sent: -0.5,
      effects: [{ k: 'fine', amt: 15000 }],
      choices: [
        { id: 'appeal', label: 'Appeal the ruling', effects: [{ k: 'cash', amt: -5000 }] },
        { id: 'accept', label: 'Accept the result', effects: [] }
      ]
    },
    {
      id: 'health_inspection',
      title: 'Health inspection at {company}',
      text: 'Inspectors visited the {company} shop in {city} and listed several hygiene issues that must be fixed.',
      scope: 'company',
      sectors: ['retail'],
      on: null,
      prob: 0.002,
      cooldownDays: 120,
      sent: -0.3,
      effects: [{ k: 'rep', d: -0.1 }],
      choices: [
        { id: 'fix', label: 'Fix the hygiene issues now', effects: [{ k: 'cash', amt: -4000 }, { k: 'rep', d: 0.05 }] },
        { id: 'crew', label: 'Hire a cleaning crew', effects: [{ k: 'cash', amt: -6000 }, { k: 'quality', d: 0.03 }] },
        { id: 'wait', label: 'Wait for the next visit', effects: [{ k: 'fine', amt: 2000 }] }
      ]
    },
    {
      id: 'quality_award',
      title: '{company} wins a quality award',
      text: 'An industry panel in {city} has given {company} an award for product quality this year.',
      scope: 'company',
      on: null,
      prob: 0.002,
      cooldownDays: 120,
      sent: 0.7,
      effects: [{ k: 'rep', d: 0.25 }],
      choices: [
        { id: 'marketing', label: 'Feature the award in marketing', effects: [{ k: 'cash', amt: -2000 }, { k: 'demand', mult: 1.1, days: 10 }] },
        { id: 'pitch', label: 'Use it in sales pitches', effects: [{ k: 'demand', mult: 1.05, days: 7 }] },
        { id: 'shelf', label: 'Put it on the shelf', effects: [] }
      ]
    },
    {
      id: 'cash_crunch_credit',
      title: 'Fast credit offer for {company}',
      text: 'Cash at {company} is running low. A lender in {city} offers a quick loan with a high fee.',
      scope: 'company',
      on: null,
      prob: 0.003,
      cond: { cashBelow: 5000 },
      cooldownDays: 60,
      sent: -0.1,
      effects: [],
      choices: [
        { id: 'loan', label: 'Take the fast loan', effects: [{ k: 'cash', amt: 12000 }, { k: 'rep', d: -0.02 }] },
        { id: 'cut', label: 'Cut costs by trimming staff', effects: [{ k: 'staff', d: -2 }] },
        { id: 'decline', label: 'Decline and manage cash', effects: [] }
      ]
    },
    {
      id: 'union_organizing',
      title: 'Union drive at {company}',
      text: 'Staff at {company} have started organizing a union. Managers are watching the mood closely.',
      scope: 'company',
      sectors: ['factory', 'retail'],
      on: null,
      prob: 0.002,
      cooldownDays: 90,
      sent: -0.3,
      effects: [{ k: 'rep', d: -0.05 }],
      choices: [
        { id: 'talks', label: 'Open talks with union reps', effects: [{ k: 'cash', amt: -5000 }, { k: 'quality', d: 0.02 }] },
        { id: 'benefits', label: 'Offer a benefits package', effects: [{ k: 'cash', amt: -9000 }] },
        { id: 'ignore', label: 'Ignore the organizing drive', effects: [] }
      ]
    },
    {
      id: 'influencer_review',
      title: 'Influencer reviews {company}',
      text: 'A well-followed creator in {city} has posted a review of {company}. Opinions in the comments are mixed.',
      scope: 'company',
      sectors: ['online', 'retail'],
      on: null,
      prob: 0.003,
      cooldownDays: 45,
      sent: 0.2,
      effects: [{ k: 'demand', mult: 1.2, days: 6 }],
      choices: [
        { id: 'samples', label: 'Send free samples to more creators', effects: [{ k: 'cash', amt: -3000 }, { k: 'demand', mult: 1.1, days: 7 }] },
        { id: 'reply', label: 'Reply publicly and thank the reviewer', effects: [{ k: 'rep', d: 0.05 }] },
        { id: 'nothing', label: 'Do nothing', effects: [] }
      ]
    },

    // ---------- market scope ----------
    {
      id: 'demand_boom',
      title: 'Demand boom in the market',
      text: 'Customers across the market are spending more this season. Shops and suppliers report full order books.',
      scope: 'market',
      on: null,
      prob: 0.001,
      cooldownDays: 60,
      sent: 0.5,
      effects: [{ k: 'demand', mult: 1.3, days: 20 }],
      choices: [
        { id: 'capacity', label: 'Add production capacity', effects: [{ k: 'cash', amt: -10000 }, { k: 'staff', d: 1 }] },
        { id: 'prices', label: 'Raise prices a little', effects: [{ k: 'price', mult: 1.05 }] },
        { id: 'keep', label: 'Keep the current plan', effects: [] }
      ]
    },
    {
      id: 'new_regulation',
      title: 'New industry regulation',
      text: 'The government has published new rules for businesses in this market. Firms must update their processes.',
      scope: 'market',
      on: null,
      prob: 0.0008,
      cooldownDays: 120,
      sent: -0.4,
      effects: [{ k: 'cash', amt: -5000 }],
      choices: [
        { id: 'officer', label: 'Hire a compliance officer', effects: [{ k: 'cash', amt: -6000 }, { k: 'quality', d: 0.03 }] },
        { id: 'adjust', label: 'Adjust products to the rules', effects: [{ k: 'cash', amt: -3000 }] },
        { id: 'wait', label: 'Wait for enforcement', effects: [] }
      ]
    },
    {
      id: 'price_war_coverage',
      title: 'Price war in the news',
      text: 'Business media are covering a price war between competitors. Customers are looking for the lowest offer.',
      scope: 'market',
      on: 'PRICE_WAR',
      prob: 0.4,
      cooldownDays: 60,
      sent: -0.5,
      effects: [{ k: 'price', mult: 0.95 }],
      choices: [
        { id: 'match', label: 'Match the lower prices', effects: [{ k: 'price', mult: 0.92 }, { k: 'demand', mult: 1.05, days: 7 }] },
        { id: 'quality', label: 'Advertise quality over price', effects: [{ k: 'cash', amt: -4000 }, { k: 'rep', d: 0.05 }] },
        { id: 'hold', label: 'Hold current prices', effects: [] }
      ]
    },
    {
      id: 'supplier_shortage',
      title: 'Shortage after a supplier fails',
      text: 'A major supplier has closed, and rival shops are short of stock. Buyers are turning to whoever still has goods.',
      scope: 'market',
      on: 'SUPPLIER_FAILED',
      prob: 0.4,
      cooldownDays: 60,
      sent: 0.2,
      effects: [{ k: 'demand', mult: 1.2, days: 14 }],
      choices: [
        { id: 'new_supplier', label: 'Sign with a new supplier', effects: [{ k: 'cash', amt: -6000 }] },
        { id: 'raise', label: 'Raise prices while stocks last', effects: [{ k: 'price', mult: 1.08 }] },
        { id: 'sell', label: 'Sell what you have', effects: [] }
      ]
    },
    {
      id: 'online_trend_shift',
      title: 'Shoppers move online',
      text: 'More buyers in this market now prefer to order online. Physical shops are seeing fewer visitors each week.',
      scope: 'market',
      sectors: ['online', 'retail'],
      on: null,
      prob: 0.001,
      cooldownDays: 90,
      sent: 0.3,
      effects: [{ k: 'trend', d: 0.03 }, { k: 'demand', mult: 1.1, days: 15 }],
      choices: [
        { id: 'store', label: 'Launch an online store', effects: [{ k: 'cash', amt: -12000 }, { k: 'rep', d: 0.03 }] },
        { id: 'marketplace', label: 'Partner with an online marketplace', effects: [{ k: 'cash', amt: -4000 }, { k: 'price', mult: 0.95 }] },
        { id: 'stay', label: 'Stay with the current channel', effects: [] }
      ]
    },
    {
      id: 'housing_permit_freeze',
      title: 'Building permits frozen',
      text: 'The city has paused new building permits. Developers are cancelling projects and rental demand is falling.',
      scope: 'market',
      sectors: ['estate'],
      on: null,
      prob: 0.001,
      cooldownDays: 90,
      sent: -0.5,
      effects: [{ k: 'demand', mult: 0.7, days: 25 }],
      choices: [
        { id: 'renovation', label: 'Shift focus to renovation work', effects: [{ k: 'cash', amt: -5000 }, { k: 'demand', mult: 1.1, days: 10 }] },
        { id: 'rents', label: 'Lower rents to keep tenants', effects: [{ k: 'price', mult: 0.9 }] },
        { id: 'wait', label: 'Wait for the freeze to end', effects: [] }
      ]
    },
    {
      id: 'interest_rate_jump',
      title: 'Interest rates jump',
      text: 'The central bank raised its key rate sharply. Loans are more expensive and buyers are pulling back.',
      scope: 'market',
      sectors: ['estate', 'finance'],
      on: null,
      prob: 0.0008,
      cooldownDays: 90,
      sent: -0.5,
      effects: [{ k: 'demand', mult: 0.8, days: 20 }],
      choices: [
        { id: 'refinance', label: 'Refinance debt early', effects: [{ k: 'cash', amt: -7000 }] },
        { id: 'paydown', label: 'Pay down part of the loans', effects: [{ k: 'cash', pct: -0.05 }] },
        { id: 'keep', label: 'Keep current loan terms', effects: [] }
      ]
    },
    {
      id: 'holiday_rush',
      title: 'Holiday shopping rush',
      text: 'The holiday season has started early and shoppers are filling stores and checkout pages in every district.',
      scope: 'market',
      sectors: ['retail', 'online'],
      on: null,
      prob: 0.002,
      cooldownDays: 120,
      sent: 0.5,
      effects: [{ k: 'demand', mult: 1.4, days: 12 }],
      choices: [
        { id: 'seasonal', label: 'Hire seasonal staff', effects: [{ k: 'staff', d: 2 }, { k: 'cash', amt: -5000 }] },
        { id: 'discount', label: 'Run a holiday discount', effects: [{ k: 'price', mult: 0.9 }] },
        { id: 'normal', label: 'Keep normal hours', effects: [] }
      ]
    },

    // ---------- city scope ----------
    {
      id: 'storm_damage',
      title: 'Storm damages the city',
      text: 'A strong storm has hit the city. Roads are blocked and the main supplier warehouse has lost power.',
      scope: 'city',
      on: null,
      prob: 0.001,
      cooldownDays: 120,
      sent: -0.7,
      effects: [{ k: 'supply', days: 6 }],
      choices: [
        { id: 'repair', label: 'Pay for emergency repairs', effects: [{ k: 'cash', amt: -10000 }] },
        { id: 'reroute', label: 'Reroute deliveries through another city', effects: [{ k: 'cash', amt: -3000 }] },
        { id: 'wait', label: 'Wait for the storm to pass', effects: [] }
      ]
    },
    {
      id: 'new_highway',
      title: 'New highway opens near the city',
      text: 'A new highway link has opened, cutting travel times from the suburbs. Shoppers are arriving from further away.',
      scope: 'city',
      on: null,
      prob: 0.0008,
      cooldownDays: 120,
      sent: 0.6,
      effects: [{ k: 'demand', mult: 1.15, days: 30 }],
      choices: [
        { id: 'store', label: 'Open a store near the new exit', effects: [{ k: 'cash', amt: -12000 }] },
        { id: 'promo', label: 'Run a road-trip promotion', effects: [{ k: 'cash', amt: -3000 }, { k: 'demand', mult: 1.05, days: 10 }] },
        { id: 'carry_on', label: 'Carry on as before', effects: [] }
      ]
    },
    {
      id: 'factory_closure_layoffs',
      title: 'Large factory closes in the city',
      text: 'A major factory in {city} has closed and several hundred workers have lost their jobs. Local spending is dropping.',
      scope: 'city',
      on: null,
      prob: 0.0006,
      cooldownDays: 120,
      sent: -0.6,
      effects: [{ k: 'demand', mult: 0.75, days: 20 }],
      choices: [
        { id: 'discount', label: 'Offer discounts to laid-off workers', effects: [{ k: 'cash', amt: -4000 }, { k: 'rep', d: 0.05 }] },
        { id: 'loyalty', label: 'Open a loyalty program', effects: [{ k: 'cash', amt: -3000 }] },
        { id: 'ride', label: 'Ride out the slowdown', effects: [] }
      ]
    },
    {
      id: 'crime_wave',
      title: 'Crime wave hits shops in the city',
      text: 'Shoplifting and break-ins have risen sharply across {city}. Shop owners are asking for more protection.',
      scope: 'city',
      sectors: ['retail'],
      on: null,
      prob: 0.001,
      cooldownDays: 90,
      sent: -0.4,
      effects: [{ k: 'stock', mult: 0.9 }],
      choices: [
        { id: 'patrols', label: 'Pay for extra security patrols', effects: [{ k: 'cash', amt: -6000 }] },
        { id: 'escort', label: 'Add a delivery escort service', effects: [{ k: 'cash', amt: -3000 }, { k: 'quality', d: 0.01 }] },
        { id: 'accept', label: 'Accept the losses', effects: [] }
      ]
    },
    {
      id: 'city_tax_break',
      title: 'City announces a tax break',
      text: 'The city council has cut local business taxes for the year. Firms in {city} will keep more of their earnings.',
      scope: 'city',
      on: null,
      prob: 0.0006,
      cooldownDays: 120,
      sent: 0.4,
      effects: [{ k: 'cash', amt: 6000 }],
      choices: [
        { id: 'grow', label: 'Invest the saving in growth', effects: [{ k: 'cash', amt: -4000 }, { k: 'rep', d: 0.02 }] },
        { id: 'lower', label: 'Lower prices to share the saving', effects: [{ k: 'price', mult: 0.95 }] },
        { id: 'bank', label: 'Bank the saving', effects: [] }
      ]
    }
  ];
})(typeof window !== 'undefined' ? (window.BW = window.BW || {}) : (globalThis.BW = globalThis.BW || {}));
