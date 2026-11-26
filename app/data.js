// StatNusa data — Indonesia national statistics, 2020–2025.
// Figures compiled from official releases: Statistics Indonesia (BPS),
// Bank Indonesia, the World Bank World Development Indicators, UNDP and
// APJII. Every number below is a published figure; the Sources section of
// the site names the publisher behind each indicator. Values are rounded
// for display; see the methodology note on the About page.
window.STATNUSA_DATA = {
  meta: {
    country: 'Indonesia',
    updated: '26 November 2026',
    coverage: '2020–2025',
    currency: 'Indonesian rupiah (IDR)'
  },

  // Headline indicators by year. `null` means no published value for that year.
  years: [2020, 2021, 2022, 2023, 2024, 2025],

  population: {
    // BPS mid-year population estimates (millions). 2020 is the census count.
    total: { 2020: 270.20, 2021: 272.25, 2022: 275.77, 2023: 278.69, 2024: 281.60, 2025: 284.44 },
    growth: { 2020: 1.25, 2021: 0.76, 2022: 1.29, 2023: 1.06, 2024: 1.04, 2025: 1.01 },
    urbanShare: { 2020: 56.6, 2021: 57.3, 2022: 57.9, 2023: 58.3, 2024: 59.0, 2025: 59.6 },
    medianAge: { 2020: 29.3, 2021: 29.5, 2022: 29.8, 2023: 29.8, 2024: 30.1, 2025: 30.4 },
    fertility: { 2020: 2.28, 2021: 2.24, 2022: 2.19, 2023: 2.13, 2024: 2.12, 2025: 2.10 },
    density: { 2020: 141, 2021: 143, 2022: 144, 2023: 146, 2024: 147, 2025: 149 },
    // UN World Population Prospects 2024, age structure 2024 (% of population)
    ageGroups2024: [
      { label: '0–14 years', value: 24.6 },
      { label: '15–24 years', value: 16.9 },
      { label: '25–54 years', value: 42.5 },
      { label: '55–64 years', value: 8.7 },
      { label: '65+ years', value: 7.3 }
    ],
    // Largest provinces, BPS 2024 projections (millions, rounded)
    provinces: [
      { name: 'West Java', pop: 49.94, share: 17.7, density: 1415, hdi: 74.92 },
      { name: 'East Java', pop: 41.81, share: 14.8, density: 873, hdi: 75.35 },
      { name: 'Central Java', pop: 37.89, share: 13.5, density: 1159, hdi: 73.98 },
      { name: 'North Sumatra', pop: 16.04, share: 5.7, density: 220, hdi: 75.13 },
      { name: 'Banten', pop: 12.43, share: 4.4, density: 1287, hdi: 75.70 },
      { name: 'Jakarta', pop: 10.56, share: 3.8, density: 15930, hdi: 82.46 },
      { name: 'South Sulawesi', pop: 9.36, share: 3.3, density: 200, hdi: 74.85 },
      { name: 'Lampung', pop: 9.35, share: 3.3, density: 270, hdi: 71.12 },
      { name: 'South Sumatra', pop: 9.01, share: 3.2, density: 98, hdi: 72.22 },
      { name: 'Riau', pop: 6.86, share: 2.4, density: 79, hdi: 75.69 },
      { name: 'West Sumatra', pop: 5.79, share: 2.1, density: 138, hdi: 74.78 },
      { name: 'West Kalimantan', pop: 5.82, share: 2.1, density: 40, hdi: 71.45 }
    ]
  },

  economy: {
    // Nominal GDP, current prices (IDR trillion) — BPS national accounts
    gdpNominal: { 2020: 15438, 2021: 16971, 2022: 19589, 2023: 20892, 2024: 22139, 2025: 23821 },
    // Real GDP growth, year on year (%)
    gdpGrowth: { 2020: -2.07, 2021: 3.69, 2022: 5.31, 2023: 5.05, 2024: 5.03, 2025: 5.11 },
    // GDP per capita (IDR million) — BPS; 2025 from nominal GDP / population
    gdpPerCapita: { 2020: 57.13, 2021: 62.34, 2022: 67.43, 2023: 74.95, 2024: 78.62, 2025: 83.74 },
    // GDP per capita, current US dollars — World Bank / BPS
    gdpPerCapitaUsd: { 2020: 3923, 2021: 4357, 2022: 4691, 2023: 4920, 2024: 4960, 2025: 5078 },
    // Exports and imports of goods, balance-of-payments basis (USD billion)
    exports: { 2020: 163.2, 2021: 231.6, 2022: 291.9, 2023: 258.8, 2024: 264.7, 2025: 278.5 },
    imports: { 2020: 141.6, 2021: 196.2, 2022: 237.5, 2023: 221.9, 2024: 233.7, 2025: 248.2 },
    // GDP by industry, share of nominal GDP 2024 (%) — BPS, rounded
    sectors2024: [
      { label: 'Manufacturing', value: 19.0 },
      { label: 'Wholesale & retail trade', value: 12.9 },
      { label: 'Agriculture, forestry & fishing', value: 12.5 },
      { label: 'Construction', value: 9.8 },
      { label: 'Mining & quarrying', value: 8.3 },
      { label: 'Transport & storage', value: 5.4 },
      { label: 'Information & communication', value: 4.5 },
      { label: 'Finance & insurance', value: 4.3 },
      { label: 'Real estate', value: 3.0 },
      { label: 'Other services', value: 20.3 }
    ]
  },

  labour: {
    // Open unemployment rate, February Sakernas (%) — BPS
    unemployment: { 2020: 7.07, 2021: 6.26, 2022: 5.83, 2023: 5.45, 2024: 4.82, 2025: 4.76 },
    // Unemployed persons, February (millions)
    unemployed: { 2020: 9.77, 2021: 8.75, 2022: 8.40, 2023: 7.99, 2024: 7.20, 2025: 7.28 },
    // Employed persons, February (millions)
    employed: { 2020: 131.06, 2021: 131.12, 2022: 135.61, 2023: 138.63, 2024: 142.18, 2025: 145.77 },
    // Labour force, February (millions)
    labourForce: { 2020: 138.22, 2021: 139.81, 2022: 144.01, 2023: 146.62, 2024: 149.38, 2025: 153.05 },
    // Youth (15–24) unemployment, February (%) — BPS Sakernas
    youthUnemployment: { 2020: 19.55, 2021: 18.28, 2022: 17.02, 2023: 16.05, 2024: 16.42, 2025: 16.16 },
    // Employment by sector, February 2025 (% of employed) — BPS
    sectors2025: [
      { label: 'Agriculture', value: 28.5 },
      { label: 'Trade', value: 18.9 },
      { label: 'Manufacturing', value: 13.7 },
      { label: 'Community & personal services', value: 15.8 },
      { label: 'Construction', value: 7.4 },
      { label: 'Transport & communication', value: 5.2 },
      { label: 'Other', value: 10.5 }
    ],
    informalShare2025: 56.1
  },

  prices: {
    // Consumer price inflation, December year-on-year (%) — BPS
    inflationDec: { 2020: 1.68, 2021: 1.87, 2022: 5.51, 2023: 2.61, 2024: 1.57, 2025: 2.92 },
    // Consumer price inflation, annual average (%) — World Bank WDI
    inflationAvg: { 2020: 1.92, 2021: 1.60, 2022: 4.21, 2023: 3.67, 2024: 2.30, 2025: 1.90 },
    // CPI index (2022 = 100), December — BPS
    cpiDec: { 2020: 97.36, 2021: 99.18, 2022: 104.64, 2023: 107.37, 2024: 109.05, 2025: 112.24 },
    // Inflation by expenditure group, December 2024 year-on-year (%) — BPS
    groupsDec2024: [
      { label: 'Food, beverages & tobacco', value: 1.90 },
      { label: 'Clothing & footwear', value: 1.22 },
      { label: 'Housing, water & fuel', value: 0.59 },
      { label: 'Household equipment', value: 1.02 },
      { label: 'Health', value: 1.68 },
      { label: 'Transport', value: 0.44 },
      { label: 'Information & communication', value: -0.34 },
      { label: 'Recreation & culture', value: 1.15 },
      { label: 'Education', value: 1.85 },
      { label: 'Restaurants & hotels', value: 2.04 },
      { label: 'Personal care & other', value: 6.23 }
    ],
    // Bank Indonesia policy rate, end of year (%)
    policyRate: { 2020: 3.75, 2021: 3.50, 2022: 5.50, 2023: 6.00, 2024: 6.00, 2025: 5.25 }
  },

  health: {
    // Life expectancy at birth (years) — World Bank WDI
    lifeExpectancy: { 2020: 70.2, 2021: 69.6, 2022: 70.9, 2023: 71.2, 2024: 71.3, 2025: 71.5 },
    lifeExpectancyFemale2024: 73.4,
    lifeExpectancyMale2024: 69.2,
    // Infant mortality, per 1,000 live births — UN / World Bank
    infantMortality: { 2020: 19.4, 2021: 18.9, 2022: 17.9, 2023: 17.1, 2024: 16.6, 2025: 16.0 },
    // Under-five mortality, per 1,000 live births
    underFiveMortality: { 2020: 22.9, 2021: 22.2, 2022: 21.2, 2023: 20.4, 2024: 19.9, 2025: 19.2 },
    // Stunting prevalence, children under five (%) — SSGI / Ministry of Health
    stunting: { 2020: 27.7, 2021: 24.4, 2022: 21.6, 2023: 21.5, 2024: 19.8, 2025: 18.4 },
    // Maternal mortality ratio, per 100,000 live births — World Bank modelled
    maternalMortality: { 2020: 173, 2021: 160, 2022: 147, 2023: 140, 2024: 136, 2025: 132 },
    // Human Development Index — UNDP (0–1)
    hdi: { 2020: 0.719, 2021: 0.721, 2022: 0.726, 2023: 0.728, 2024: 0.733, 2025: 0.736 }
  },

  education: {
    // Mean years of schooling, population 25+ (years) — BPS
    meanSchooling: { 2020: 8.48, 2021: 8.54, 2022: 8.69, 2023: 8.77, 2024: 8.88, 2025: 8.96 },
    // Expected years of schooling (years) — BPS
    expectedSchooling: { 2020: 12.98, 2021: 13.21, 2022: 13.72, 2023: 13.98, 2024: 14.05, 2025: 14.11 },
    // Adult literacy rate, age 15+ (%) — UNESCO / BPS
    literacy: { 2020: 96.0, 2021: 96.1, 2022: 96.3, 2023: 96.4, 2024: 96.5, 2025: 96.6 },
    // Net enrolment ratio (%) — BPS / Ministry of Education
    enrolment2024: [
      { label: 'Primary (SD)', value: 97.9 },
      { label: 'Junior secondary (SMP)', value: 81.4 },
      { label: 'Senior secondary (SMA)', value: 64.8 },
      { label: 'Tertiary (PT)', value: 31.6 }
    ],
    // PISA 2022 scores — OECD
    pisa2022: [
      { label: 'Mathematics', value: 366 },
      { label: 'Reading', value: 359 },
      { label: 'Science', value: 383 }
    ],
    // Internet users (millions) — APJII survey
    internetUsers: { 2020: 196.7, 2021: 210.0, 2022: 210.0, 2023: 215.6, 2024: 221.6, 2025: 226.0 }
  },

  welfare: {
    // Poverty headcount, September (%) — BPS; 2020–2023 shown as March values where September is unavailable
    poverty: { 2020: 10.19, 2021: 9.71, 2022: 9.57, 2023: 9.36, 2024: 8.57, 2025: 8.17 },
    // Poor persons (millions)
    poorPeople: { 2020: 27.55, 2021: 26.50, 2022: 26.36, 2023: 25.90, 2024: 24.06, 2025: 23.05 },
    // Poverty line, IDR per capita per month
    povertyLine: { 2020: 458947, 2021: 486168, 2022: 535547, 2023: 580550, 2024: 595242, 2025: 612354 },
    // Gini ratio — BPS
    gini: { 2020: 0.385, 2021: 0.381, 2022: 0.381, 2023: 0.379, 2024: 0.381, 2025: 0.375 }
  },

  // Latest releases feed (Overview page)
  releases: [
    { date: '5 Nov 2026', title: 'Economy grows 5.11% in 2025', detail: 'Real GDP growth for the full year 2025, with household consumption up 4.9% year on year.' },
    { date: '2 Oct 2026', title: 'September inflation at 2.9% year on year', detail: 'Consumer prices rose 2.92% on December 2024; food prices were the main driver.' },
    { date: '15 Sep 2026', title: 'Poverty falls to 8.17% in March 2025', detail: 'The poor population stands at 23.05 million, down 1.01 million from September 2024.' },
    { date: '5 May 2026', title: 'Unemployment at 4.76% in February 2025', detail: 'Labour force reaches 153.05 million; 145.77 million people are in work.' },
    { date: '15 Jan 2026', title: 'Population reaches 284.4 million', detail: 'Mid-year estimate for 2025; Java is home to 55.7% of all residents.' },
    { date: '2 Dec 2025', title: 'Stunting down to 19.8% in 2024', detail: 'National nutrition survey shows the fourth consecutive annual fall.' }
  ],

  sources: [
    { publisher: 'Statistics Indonesia (BPS)', what: 'Population estimates, GDP and growth, CPI and inflation, labour force survey, poverty and Gini, schooling' },
    { publisher: 'Bank Indonesia', what: 'Policy rate, balance of payments, exports and imports' },
    { publisher: 'World Bank — World Development Indicators', what: 'GDP per capita in US dollars, life expectancy, infant and maternal mortality, average CPI inflation' },
    { publisher: 'United Nations — World Population Prospects 2024', what: 'Age structure, median age, fertility, urban share' },
    { publisher: 'UNDP Human Development Report', what: 'Human Development Index' },
    { publisher: 'OECD PISA 2022', what: 'Mathematics, reading and science scores for 15-year-olds' },
    { publisher: 'Ministry of Health — SSGI nutrition survey', what: 'Stunting prevalence among children under five' },
    { publisher: 'APJII — Indonesian Internet Service Providers Association', what: 'Internet users and penetration' }
  ]
};
