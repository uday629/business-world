/* Business World - simulation tuning. Every number the simulation engine (js/sim/*.js) uses lives here. */
(function (BW) {
  'use strict';
  BW.TUNE = Object.freeze({
    // Clock: bus hours to sim hours, speed presets, offline catch-up cap, history size, calendar lengths.
    tick: {
      busHourToSimHours: 1,
      maxSpeed: 8,
      speeds: [0, 1, 2, 4, 8],
      offlineMaxDays: 30,
      historyMax: 600, noHistory: ['NEWS_PUBLISHED', 'STOCK_PRICE_CHANGED'],
      weekDays: 7,
      monthDays: 30,
      maxHoursPerCall: 24 * 60
    },
    // Ledger: tax, loans, debt limits, bankruptcy and valuation rules.
    ledger: {
      taxRate: 0.2,
      taxPeriodDays: 30,
      loanRateYear: 0.08,
      loanMinDays: 30,
      loanMaxDays: 3650,
      maxDebtToAssets: 0.8,
      defaultGraceDays: 30,
      bankruptNegEquityDays: 60,
      liquidationHaircut: 0.4,
      valuationPE: 10, valuationRampDays: 90,
      valuationRevenueMult: 1.5,
      cashFlowWindowDays: 30, bucketDays: 6,
      txMax: 400
    },
    // Win condition.
    wealth: {
      goal: 1e12,
      goalLabel: 'One trillion dollars net worth'
    },
    // Clamp ranges for multipliers and prices.
    bounds: {
      quality: [0.5, 1.8],
      trend: [0.5, 2.0],
      income: [0.5, 2.5],
      priceFactor: [0.2, 3.0],
      demandMaxMult: 4,
      minPrice: 0.01
    },
    // Sector economics: demand, price elasticity, reference price, costs, staffing and capacity.
    sectors: {
      retail: {
        label: 'Retail store',
        baseDemand: 1200,
        elasticity: 1.4,
        refPrice: 25,
        unitCost: 14,
        wagePerStaffDay: 240,
        capacityPerStaff: 40
      },
      online: {
        label: 'Online store',
        baseDemand: 1500,
        elasticity: 1.7,
        refPrice: 22,
        unitCost: 12,
        wagePerStaffDay: 280,
        capacityPerStaff: 60
      },
      agency: {
        label: 'Agency services',
        baseDemand: 60,
        elasticity: 0.9,
        refPrice: 1800,
        unitCost: 700,
        wagePerStaffDay: 360,
        capacityPerStaff: 0.6
      },
      factory: {
        label: 'Factory goods',
        baseDemand: 4000,
        elasticity: 1.1,
        refPrice: 9,
        unitCost: 5,
        wagePerStaffDay: 330,
        capacityPerStaff: 150
      },
      estate: {
        label: 'Real estate',
        baseDemand: 4,
        elasticity: 0.6,
        refPrice: 250000,
        unitCost: 160000,
        wagePerStaffDay: 2500,
        capacityPerStaff: 0.05
      },
      finance: {
        label: 'Financial services',
        baseDemand: 300,
        elasticity: 1.0,
        refPrice: 400,
        unitCost: 150,
        wagePerStaffDay: 700,
        capacityPerStaff: 5
      }
    },
    // NPC rivals: decision cadence, action weights, and relationship thresholds.
    npc: {
      decideEveryDays: 1,
      maxPerCitySector: 6,
      weights: { open: 1, expand: 1, price: 1, hire: 0.8, acquire: 0.6, enter: 0.7, withdraw: 1, greed: 1.2, fear: 1 },
      betrayalTrustBelow: 0.25,
      betrayalGreedAbove: 0.7,
      relationDecayPerDay: 0.002, maxCompanies: 4, bigMoveGapDays: [15, 45]
    },
    // Random events: daily chance, concurrency cap, follow-up delay window in days.
    events: {
      dailyBaseProb: 0.08, probMult: 0.35, refMonthlyRevenue: 100000, sizeBounds: [0.05, 20],
      maxActive: 6,
      followUpDelayDays: [2, 10]
    },
    // Market: unnamed background sellers (weight of one average offer), share model exponents, trend random walk.
    // City size and income are GAME values (not real statistics): seeded per city id inside cityPop and cityInc.
    market: {
      bgWeight: 1.0, shareElasticity: 3, qualityExp: 1.5, mktPerDollar: 0.0005, mktMax: 1.5, repExp: 1,
      trendVol: 0.012, trendRevert: 0.04, histDays: 30,
      cityPop: [0.6, 1.6], cityInc: [0.8, 1.3]
    },
    // Business operations per sector: daily rent, days of stock to hold, extra cost share per sale, quality upgrade cost.
    ops: {
      rentPerDay: { retail: 120, online: 20, agency: 150, factory: 400, estate: 250, finance: 300 },
      stocked: { retail: true, online: true, agency: false, factory: true, estate: true, finance: false },
      restockDays: 5, saleCostFrac: { retail: 0, online: 0.1, agency: 0, factory: 0.02, estate: 0.03, finance: 0 },
      qualityStepCost: 2000, qualityStep: 0.05, qualityDecayPerDay: 0.001,
      startQuality: 1, startStaff: 2, closeStockRecover: 0.5, pruneClosedDays: 60
    },
    // Supply: one base supplier per city, random outages, cost and lead time grow with map distance (map units).
    supply: {
      failProbPerDay: 0.004, downDays: [3, 12], otherCityCostMult: 1.08, perDistanceCost: 0.0002,
      leadDays: 1, perDistanceDays: 0.004, factoryDiscount: 0.9, maxOptions: 4
    },
    // Media: feed size, how much one unit of news sentiment moves reputation, market trend and listed stock fair value.
    media: { feedMax: 100, repPerSent: 0.05, trendPerSent: 0.02, fvPerSent: 0.01, fvBounds: [0.7, 1.4], forwardPerDay: 6, stockMinSent: 0.3 },
    // Bridge to the game: city size from real metro population (millions) as sqrt(pop / popRef), NPC owners per city,
    // NPC start cash by city tier, quiet warm-up days for a new world, working capital of a kept level business (share of its value).
    bridge: { popRef: 2, popBounds: [0.4, 2.8], npcPerCity: 3, npcCash: [80000, 150000, 300000, 600000], warmDays: 45, keepWorkingCapital: 1, keepMinStart: 1 },
    // Missions: factory units per supply order, deadline days, reward bounds, thresholds, how many at once and how often new ones come.
    missions: { unitsPerOrder: 500, days: 30, reward: [500, 5e7], minOpportunity: 0.1, lowShare: 0.15, maxActive: 4, everyDays: 5 },
    // Map overlay color ramp, low to high.
    overlay: {
      ramp: ['#1b3a5c', '#2f7d6d', '#d9b44a', '#d9663a', '#b02a2a']
    }
  });
})(typeof window !== 'undefined' ? (window.BW = window.BW || {}) : (globalThis.BW = globalThis.BW || {}));
