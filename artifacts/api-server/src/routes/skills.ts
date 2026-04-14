import { Router } from "express";

const router = Router();

// ─── Existing endpoints ──────────────────────────────────────────────────────

router.get("/gap-analysis", (_req, res) => {
  res.json([
    { id: "sg-001", sector: "Information & Communications Technology", discipline: "Software Engineering",          annualGraduates: 4820,  marketDemand: 18400, gapCount: 13580,  gapType: "shortage",   region: "National" },
    { id: "sg-002", sector: "Information & Communications Technology", discipline: "Data Science & Analytics",      annualGraduates: 1200,  marketDemand: 9800,  gapCount: 8600,   gapType: "shortage",   region: "National" },
    { id: "sg-003", sector: "Health",                                   discipline: "Nursing & Midwifery",           annualGraduates: 8400,  marketDemand: 22000, gapCount: 13600,  gapType: "shortage",   region: "National" },
    { id: "sg-004", sector: "Engineering",                              discipline: "Civil Engineering",             annualGraduates: 3200,  marketDemand: 8400,  gapCount: 5200,   gapType: "shortage",   region: "National" },
    { id: "sg-005", sector: "Engineering",                              discipline: "Electrical Engineering",        annualGraduates: 2800,  marketDemand: 7200,  gapCount: 4400,   gapType: "shortage",   region: "National" },
    { id: "sg-006", sector: "Education",                                discipline: "Secondary Teaching (Arts)",     annualGraduates: 12400, marketDemand: 4200,  gapCount: -8200,  gapType: "oversupply", region: "National" },
    { id: "sg-007", sector: "Education",                                discipline: "Secondary Teaching (Science)",  annualGraduates: 6800,  marketDemand: 8100,  gapCount: 1300,   gapType: "shortage",   region: "National" },
    { id: "sg-008", sector: "Agriculture",                              discipline: "Agricultural Extension",        annualGraduates: 4800,  marketDemand: 2100,  gapCount: -2700,  gapType: "oversupply", region: "National" },
    { id: "sg-009", sector: "Social Sciences",                          discipline: "History & Government",          annualGraduates: 8200,  marketDemand: 1800,  gapCount: -6400,  gapType: "oversupply", region: "National" },
    { id: "sg-010", sector: "Finance",                                  discipline: "Accounting & Finance",          annualGraduates: 9800,  marketDemand: 12400, gapCount: 2600,   gapType: "shortage",   region: "National" },
    { id: "sg-011", sector: "Health",                                   discipline: "Clinical Medicine",             annualGraduates: 3200,  marketDemand: 5800,  gapCount: 2600,   gapType: "shortage",   region: "National" },
    { id: "sg-012", sector: "Construction",                             discipline: "Architecture",                  annualGraduates: 1400,  marketDemand: 2200,  gapCount: 800,    gapType: "shortage",   region: "National" },
    { id: "sg-013", sector: "Manufacturing",                            discipline: "Industrial/Mechanical Eng.",    annualGraduates: 1800,  marketDemand: 6200,  gapCount: 4400,   gapType: "shortage",   region: "National" },
    { id: "sg-014", sector: "Social Sciences",                          discipline: "Sociology / Anthropology",      annualGraduates: 5400,  marketDemand: 800,   gapCount: -4600,  gapType: "oversupply", region: "National" },
    { id: "sg-015", sector: "Health",                                   discipline: "Pharmacy",                      annualGraduates: 2100,  marketDemand: 3800,  gapCount: 1700,   gapType: "shortage",   region: "National" },
  ]);
});

router.get("/alignment-index", (_req, res) => {
  res.json([
    { id: "sa-001", sector: "Information & Communications Technology", alignmentScore: 31.2, alignmentStatus: "severe_mismatch",   trend: "worsening", keyShortages: ["Software Engineers", "Data Scientists", "Cybersecurity Analysts"], keyOversupply: [] },
    { id: "sa-002", sector: "Health & Medicine",                        alignmentScore: 48.6, alignmentStatus: "moderate_mismatch", trend: "improving", keyShortages: ["Nurses", "Clinical Officers", "Radiographers"],                  keyOversupply: ["General Public Health Officers"] },
    { id: "sa-003", sector: "Engineering",                              alignmentScore: 52.4, alignmentStatus: "moderate_mismatch", trend: "stable",    keyShortages: ["Civil Engineers", "Electrical Engineers"],                       keyOversupply: ["Agricultural Engineers"] },
    { id: "sa-004", sector: "Education",                                alignmentScore: 61.8, alignmentStatus: "moderate_mismatch", trend: "worsening", keyShortages: ["STEM Teachers", "Special Needs Teachers"],                       keyOversupply: ["Arts Teachers", "Social Studies Teachers"] },
    { id: "sa-005", sector: "Finance & Accounting",                     alignmentScore: 74.3, alignmentStatus: "aligned",           trend: "stable",    keyShortages: ["Actuaries", "Financial Analysts"],                               keyOversupply: [] },
    { id: "sa-006", sector: "Agriculture",                              alignmentScore: 44.2, alignmentStatus: "moderate_mismatch", trend: "worsening", keyShortages: ["Precision Agriculture Specialists"],                             keyOversupply: ["General Agricultural Officers", "Extension Workers"] },
    { id: "sa-007", sector: "Social Sciences",                          alignmentScore: 22.8, alignmentStatus: "severe_mismatch",   trend: "worsening", keyShortages: [],                                                                 keyOversupply: ["Historians", "Sociologists", "Philosophers", "Political Scientists"] },
    { id: "sa-008", sector: "Manufacturing & Trades",                   alignmentScore: 38.4, alignmentStatus: "severe_mismatch",   trend: "stable",    keyShortages: ["Technicians", "Electricians", "Plumbers", "Welders"],            keyOversupply: [] },
    { id: "sa-009", sector: "Construction & Real Estate",               alignmentScore: 58.1, alignmentStatus: "moderate_mismatch", trend: "improving", keyShortages: ["Quantity Surveyors", "Project Managers"],                        keyOversupply: [] },
    { id: "sa-010", sector: "Tourism & Hospitality",                    alignmentScore: 67.4, alignmentStatus: "aligned",           trend: "stable",    keyShortages: ["Tourism Marketing Specialists"],                                 keyOversupply: ["General Hospitality Workers"] },
  ]);
});

router.get("/stats", (_req, res) => {
  res.json({
    sectorsAnalyzed: 14,
    severelyMisaligned: 4,
    criticalShortages: 8,
    criticalOversupply: 6,
    nationalAlignmentIndex: 61.8,
    totalDisciplinesTracked: 48,
    forecastHorizonYears: 5,
    lastSignalRefresh: "2024-11-15",
  });
});

// ─── New endpoints ────────────────────────────────────────────────────────────

router.get("/labour-signals", (_req, res) => {
  res.json({
    sources: [
      {
        id: "ls-001", name: "KNBS Quarterly Labour Force Survey",
        agency: "Kenya National Bureau of Statistics", type: "hard_data",
        frequency: "Quarterly", lastUpdated: "2024-Q3", coverage: "National",
        signalTypes: ["Employment by sector", "Unemployment rate", "Underemployment", "Wage levels"],
        status: "active", reliability: 92,
        sectors: ["ICT", "Health", "Education", "Finance", "Construction", "Agriculture", "Manufacturing", "Trade"],
      },
      {
        id: "ls-002", name: "KIPPRA Labour Market Intelligence Reports",
        agency: "Kenya Institute for Public Policy Research and Analysis", type: "hard_data",
        frequency: "Annual", lastUpdated: "2024-06", coverage: "National",
        signalTypes: ["Skills demand by sector", "Graduate absorption rate", "Salary benchmarks", "Sector growth projections"],
        status: "active", reliability: 88,
        sectors: ["All sectors — policy-weighted"],
      },
      {
        id: "ls-003", name: "Sector Skills Councils Demand Returns",
        agency: "Multiple — ICT Board, Engineering Board, Medical Board", type: "industry_signal",
        frequency: "Bi-annual", lastUpdated: "2024-09", coverage: "National + County",
        signalTypes: ["Occupation-level vacancies", "Skills certification demand", "Projected headcount growth"],
        status: "active", reliability: 79,
        sectors: ["ICT", "Engineering", "Health", "Finance", "Construction"],
      },
      {
        id: "ls-004", name: "Kenya Vision 2030 Sector Roadmaps",
        agency: "State Department of Planning / Vision 2030 Delivery Secretariat", type: "policy_document",
        frequency: "Ad hoc (plan cycles)", lastUpdated: "2023-12", coverage: "National",
        signalTypes: ["Sector workforce targets", "Priority occupation lists", "Skills investment priorities"],
        status: "active", reliability: 82,
        sectors: ["Manufacturing", "Tourism", "Agriculture", "ICT", "Housing & Infrastructure"],
      },
      {
        id: "ls-005", name: "Aggregated Job Posting Proxy (BrighterMonday / LinkedIn)",
        agency: "Replit Data Engineering — aggregated proxy", type: "proxy_indicator",
        frequency: "Monthly", lastUpdated: "2024-10", coverage: "Nairobi Metro + Major Towns",
        signalTypes: ["Job vacancy trends by discipline", "Top demanded qualifications", "Employer sector breakdown"],
        status: "limited", reliability: 61,
        sectors: ["ICT", "Finance", "FMCG", "Construction", "Education"],
        note: "Proxy indicator — urban bias, not legally authoritative. Used as directional signal only.",
      },
      {
        id: "ls-006", name: "TVET Authority Graduate Tracer Studies",
        agency: "Technical & Vocational Education and Training Authority (TVETA)", type: "hard_data",
        frequency: "Annual", lastUpdated: "2024-04", coverage: "National",
        signalTypes: ["TVET graduate employment outcomes", "Trade occupation demand", "Skills certification uptake"],
        status: "active", reliability: 74,
        sectors: ["Manufacturing", "Construction", "Agriculture", "Hospitality", "Artisan Trades"],
      },
    ],
    signalsByHorizon: [
      { horizon: "Current (0–1 yr)",   sectors: ["ICT", "Health", "Finance", "Construction"],           signalCount: 142, avgReliability: 86 },
      { horizon: "Short (1–3 yr)",     sectors: ["Engineering", "Manufacturing", "Education"],           signalCount: 84,  avgReliability: 78 },
      { horizon: "Medium (3–5 yr)",    sectors: ["Agriculture", "Tourism", "Social Services"],           signalCount: 56,  avgReliability: 67 },
      { horizon: "Strategic (5+ yr)",  sectors: ["All — Vision 2030 targets"],                           signalCount: 28,  avgReliability: 61 },
    ],
    demandByOccupationGroup: [
      { group: "ICT & Digital",            currentVacancies: 28400, projectedGrowth: "+34%",  urgency: "critical",  primarySignal: "KNBS + ICT Board" },
      { group: "Health Professionals",     currentVacancies: 21600, projectedGrowth: "+28%",  urgency: "critical",  primarySignal: "Medical Council + KNBS" },
      { group: "Engineers (Civil/Elec)",   currentVacancies: 14200, projectedGrowth: "+22%",  urgency: "high",      primarySignal: "Engineers Board + KIPPRA" },
      { group: "STEM Teachers",            currentVacancies: 8100,  projectedGrowth: "+18%",  urgency: "high",      primarySignal: "TSC vacancy data" },
      { group: "Finance / Actuaries",      currentVacancies: 4800,  projectedGrowth: "+12%",  urgency: "medium",    primarySignal: "ICPAK + KNBS" },
      { group: "Artisan / Technical",      currentVacancies: 18200, projectedGrowth: "+15%",  urgency: "high",      primarySignal: "TVETA Tracer + KIPPRA" },
      { group: "Arts & Social Science",    currentVacancies: 1200,  projectedGrowth: "-8%",   urgency: "oversupply",primarySignal: "KNBS QLFS" },
    ],
  });
});

router.get("/output-mapping", (_req, res) => {
  res.json([
    {
      id: "om-001", programme: "BSc Computer Science", institution: "Multiple (UoN, Strathmore, JKUAT, MU)",
      discipline: "Software Engineering / ICT", occupationCode: "ICT-001",
      occupationGroup: "ICT & Digital", alignedSector: "Information & Communications Technology",
      annualOutput: 4820, absorptionRate: 81.2, avgSalaryKES: 148000,
      demandRatio: 3.8, alignmentScore: 31, taxonomyVersion: "KSF-v2.1", lastValidated: "2024-03",
      keyEmployers: ["Safaricom", "Equity Bank Tech", "Andela Kenya", "KPLC IT", "Government ICT"],
      keyGap: "Graduate output covers only 26% of demand; bootcamp graduates fill remainder at lower qualification",
    },
    {
      id: "om-002", programme: "BSc Nursing", institution: "KNH, UoN School of Nursing, Moi University",
      discipline: "Nursing & Midwifery", occupationCode: "HLT-002",
      occupationGroup: "Health Professionals", alignedSector: "Health & Medicine",
      annualOutput: 8400, absorptionRate: 88.4, avgSalaryKES: 82000,
      demandRatio: 2.6, alignmentScore: 48, taxonomyVersion: "KSF-v2.1", lastValidated: "2024-03",
      keyEmployers: ["MoH Hospitals", "County Health Departments", "Mission Hospitals", "Private Clinics"],
      keyGap: "ASAL county deployment refusal drives urban concentration — 60% of graduates placed in 3 counties",
    },
    {
      id: "om-003", programme: "BSc Civil Engineering", institution: "UoN, JKUAT, TU-K, Dedan Kimathi",
      discipline: "Civil Engineering", occupationCode: "ENG-001",
      occupationGroup: "Engineers (Civil/Elec)", alignedSector: "Engineering",
      annualOutput: 3200, absorptionRate: 79.6, avgSalaryKES: 138000,
      demandRatio: 2.6, alignmentScore: 52, taxonomyVersion: "KSF-v2.1", lastValidated: "2024-03",
      keyEmployers: ["Roads Department", "NLC", "Private Contractors", "KENHA", "Water Boards"],
      keyGap: "Infrastructure boom creates demand surge — County devolution driving 47% of new demand",
    },
    {
      id: "om-004", programme: "BEd (Arts / Humanities)", institution: "Kenyatta University, Maasai Mara Univ.",
      discipline: "Secondary Teaching (Arts)", occupationCode: "EDU-003",
      occupationGroup: "Arts Teachers", alignedSector: "Education",
      annualOutput: 12400, absorptionRate: 34.2, avgSalaryKES: 48000,
      demandRatio: 0.34, alignmentScore: 22, taxonomyVersion: "KSF-v2.1", lastValidated: "2024-03",
      keyEmployers: ["TSC (limited)", "Private Schools"],
      keyGap: "Critical oversupply — 8,200 annual surplus. TSC hiring freeze on arts teachers since 2022",
    },
    {
      id: "om-005", programme: "BSc Data Science / Statistics", institution: "UoN, Strathmore, Masinde Muliro",
      discipline: "Data Science & Analytics", occupationCode: "ICT-004",
      occupationGroup: "ICT & Digital", alignedSector: "Information & Communications Technology",
      annualOutput: 1200, absorptionRate: 94.8, avgSalaryKES: 182000,
      demandRatio: 8.2, alignmentScore: 28, taxonomyVersion: "KSF-v2.1", lastValidated: "2024-03",
      keyEmployers: ["Banks", "Telcos", "Consulting Firms", "GoK Statistics"],
      keyGap: "Fastest growing gap — 8,600 shortage. Only 4 universities offering accredited programmes",
    },
    {
      id: "om-006", programme: "BA Arts (History/Sociology/Anthro)", institution: "Multiple",
      discipline: "Sociology / History / Government", occupationCode: "SOC-001",
      occupationGroup: "Arts & Social Science", alignedSector: "Social Sciences",
      annualOutput: 13600, absorptionRate: 18.4, avgSalaryKES: 32000,
      demandRatio: 0.14, alignmentScore: 18, taxonomyVersion: "KSF-v2.1", lastValidated: "2024-03",
      keyEmployers: ["NGOs (limited)", "County Governments (limited)", "Research Bodies"],
      keyGap: "Severe oversupply — 11,000+ annual surplus. Programme proliferation not matched by employer demand",
    },
    {
      id: "om-007", programme: "BSc Pharmacy", institution: "UoN, Egerton, Masinde Muliro",
      discipline: "Pharmacy", occupationCode: "HLT-005",
      occupationGroup: "Health Professionals", alignedSector: "Health & Medicine",
      annualOutput: 2100, absorptionRate: 82.6, avgSalaryKES: 94000,
      demandRatio: 1.8, alignmentScore: 62, taxonomyVersion: "KSF-v2.1", lastValidated: "2024-03",
      keyEmployers: ["Pharmacy & Poisons Board Outlets", "Hospitals", "MoH Supply Chain"],
      keyGap: "Moderate gap — rural posting disincentives limit county coverage despite adequate national output",
    },
    {
      id: "om-008", programme: "BSc Agricultural Engineering / TVET", institution: "Egerton, KARI, TVET Colleges",
      discipline: "Precision Agriculture / Agri-tech", occupationCode: "AGR-003",
      occupationGroup: "Agriculture Technical", alignedSector: "Agriculture",
      annualOutput: 620, absorptionRate: 88.2, avgSalaryKES: 72000,
      demandRatio: 3.4, alignmentScore: 44, taxonomyVersion: "KSF-v2.1", lastValidated: "2024-03",
      keyEmployers: ["Agri-tech Startups", "Irrigation Boards", "County Agriculture Depts"],
      keyGap: "Emerging gap in precision agriculture — traditional agri graduates not reskilled to new tech stack",
    },
  ]);
});

router.get("/regional", (_req, res) => {
  res.json([
    {
      id: "rg-001", county: "Nairobi", region: "Nairobi Metro",
      totalGraduates: 48200, jobsAvailable: 62400, absorptionRate: 84.2,
      topShortages: ["Software Engineers", "Data Scientists", "Nurses"],
      topOversupply: ["Arts Graduates", "Social Science Graduates"],
      alignmentScore: 74, regionalGDP: "KES 1.84T", employerDensity: "high",
      asal: false, keyChallenge: "High demand concentration creates housing and cost-of-living pressure for placed graduates",
    },
    {
      id: "rg-002", county: "Mombasa", region: "Coast",
      totalGraduates: 8400, jobsAvailable: 9200, absorptionRate: 72.6,
      topShortages: ["Tourism Marketing Specialists", "Marine Engineers", "ICT Officers"],
      topOversupply: ["Hospitality Generalists", "Arts Teachers"],
      alignmentScore: 58, regionalGDP: "KES 312B", employerDensity: "medium",
      asal: false, keyChallenge: "Tourism sector seasonal demand creates employment volatility; skills demand fluctuates 35% annually",
    },
    {
      id: "rg-003", county: "Kisumu", region: "Nyanza",
      totalGraduates: 6200, jobsAvailable: 5800, absorptionRate: 68.4,
      topShortages: ["Clinical Officers", "Electrical Engineers", "Finance Analysts"],
      topOversupply: ["Arts Teachers", "Social Science Graduates", "Agri Extension Workers"],
      alignmentScore: 51, regionalGDP: "KES 198B", employerDensity: "medium",
      asal: false, keyChallenge: "Regional employer base is NGO-heavy — misaligned with graduate specialisations",
    },
    {
      id: "rg-004", county: "Nakuru", region: "Rift Valley",
      totalGraduates: 5100, jobsAvailable: 4600, absorptionRate: 64.8,
      topShortages: ["Agri-tech Specialists", "Civil Engineers", "Nurses"],
      topOversupply: ["General Agriculture Graduates", "Secondary Arts Teachers"],
      alignmentScore: 48, regionalGDP: "KES 224B", employerDensity: "medium",
      asal: false, keyChallenge: "SGR corridor investment creates engineering demand spike not matched by local graduate supply",
    },
    {
      id: "rg-005", county: "Turkana", region: "ASAL North West",
      totalGraduates: 420, jobsAvailable: 1840, absorptionRate: 22.8,
      topShortages: ["Nurses", "Teachers (STEM)", "Water Engineers", "Clinical Officers"],
      topOversupply: [],
      alignmentScore: 18, regionalGDP: "KES 48B", employerDensity: "low",
      asal: true, keyChallenge: "Critical infrastructure gap — oil sector demand not met by local graduates; 94% deployment refusals from other counties",
    },
    {
      id: "rg-006", county: "Mandera", region: "ASAL North East",
      totalGraduates: 280, jobsAvailable: 1420, absorptionRate: 19.6,
      topShortages: ["Nurses", "Primary Teachers", "Clinical Officers", "Pharmacists"],
      topOversupply: [],
      alignmentScore: 14, regionalGDP: "KES 31B", employerDensity: "low",
      asal: true, keyChallenge: "Persistent border insecurity and lack of tertiary institutions compounds workforce crisis — total graduate output below 300/yr",
    },
    {
      id: "rg-007", county: "Garissa", region: "ASAL North East",
      totalGraduates: 360, jobsAvailable: 1640, absorptionRate: 21.2,
      topShortages: ["Nurses", "Engineers (Water/Civil)", "ICT Officers", "Accountants"],
      topOversupply: [],
      alignmentScore: 16, regionalGDP: "KES 42B", employerDensity: "low",
      asal: true, keyChallenge: "Garissa University limited programme range; demand for technical skills unmet — 78% of vacancies unfilled nationally",
    },
    {
      id: "rg-008", county: "Uasin Gishu", region: "Rift Valley",
      totalGraduates: 3800, jobsAvailable: 3600, absorptionRate: 71.4,
      topShortages: ["Agri-tech Specialists", "Veterinary Officers", "Engineers"],
      topOversupply: ["Arts & Humanities Graduates"],
      alignmentScore: 54, regionalGDP: "KES 186B", employerDensity: "medium",
      asal: false, keyChallenge: "Moi University graduates concentrated in arts programmes — mismatch with agribusiness employer base",
    },
  ]);
});

router.get("/forecast", (_req, res) => {
  res.json({
    years: [2024, 2025, 2026, 2027, 2028, 2029],
    nationalEnrollment: [682400, 714200, 748600, 786400, 824800, 864200],
    nationalGraduation: [182400, 191800, 201600, 212000, 222800, 234200],
    nationalEmployment: [148200, 158600, 170400, 183800, 198200, 214400],
    absorptionRate:    [81.2,   82.6,   84.6,   86.7,   88.9,   91.5],
    bySector: [
      {
        sector: "ICT & Digital", code: "ict",
        enrollment:   [28400, 34200, 40800, 48200, 56400, 64800],
        graduation:   [4820,  5820,  6940,  8200,  9600,  11000],
        demandSignal: [18400, 22400, 27200, 33000, 40000, 48200],
        gap:          [-13580,-16580,-20260,-24800,-30400,-37200],
        trend: "worsening_shortage",
        forecastNote: "AI/ML demand acceleration means gap widens even as output grows — projected 37,200 deficit by 2029",
      },
      {
        sector: "Health & Medicine", code: "health",
        enrollment:   [62400, 66200, 70600, 75400, 80200, 85400],
        graduation:   [14200, 15100, 16100, 17200, 18300, 19500],
        demandSignal: [22000, 23400, 24800, 26400, 28000, 29800],
        gap:          [-7800, -8300, -8700, -9200, -9700,-10300],
        trend: "stable_shortage",
        forecastNote: "Universal Health Coverage expansion will raise demand 28% by 2029 — production scale-up needed",
      },
      {
        sector: "Engineering", code: "eng",
        enrollment:   [38400, 40200, 42400, 44800, 47400, 50200],
        graduation:   [6000,  6300,  6640,  7020,  7440,  7900],
        demandSignal: [15600, 16400, 17400, 18600, 19900, 21400],
        gap:          [-9600,-10100,-10760,-11580,-12460,-13500],
        trend: "worsening_shortage",
        forecastNote: "Big infrastructure programme (KENHA, SGR Phase 2, Affordable Housing) is accelerating demand",
      },
      {
        sector: "Education (STEM)", code: "edu_stem",
        enrollment:   [24200, 25000, 25900, 26800, 27800, 28800],
        graduation:   [4800,  4960,  5130,  5310,  5500,  5700],
        demandSignal: [8100,  8400,  8700,  9000,  9300,  9600],
        gap:          [-3300, -3440, -3570, -3690, -3800, -3900],
        trend: "stable_shortage",
        forecastNote: "CBC rollout increases STEM teacher demand — without intervention gap reaches 3,900 by 2029",
      },
      {
        sector: "Social Sciences", code: "social",
        enrollment:   [84200, 82000, 80000, 78200, 76400, 74800],
        graduation:   [21600, 21000, 20400, 19900, 19400, 18900],
        demandSignal: [2600,  2700,  2800,  2900,  3000,  3100],
        gap:          [19000, 18300, 17600, 17000, 16400, 15800],
        trend: "improving_oversupply",
        forecastNote: "Natural enrollment decline as job market signals filter through; still 5+ years to equilibrium",
      },
      {
        sector: "Agriculture", code: "agri",
        enrollment:   [32400, 31200, 30200, 29400, 28800, 28400],
        graduation:   [7400,  7100,  6900,  6700,  6600,  6500],
        demandSignal: [3800,  4200,  4700,  5200,  5800,  6400],
        gap:          [3600,  2900,  2200,  1500,  800,   100],
        trend: "converging",
        forecastNote: "Traditional agri oversupply converging toward balance as agri-tech demand grows and output falls",
      },
    ],
    confidenceBands: {
      low: "±8% based on enrollment policy changes, economic shocks, or accelerated sector growth",
      medium: "±4% standard deviation assuming current trend continuity",
      high: "±2% near-term 12-month window with locked enrollment data",
    },
    keyAssumptions: [
      "Annual enrollment growth of 4.8% nationally (based on 2019–2024 CAGR)",
      "Graduation rates stable at ~26.7% of enrolled (current 5-year avg)",
      "Demand signals from KNBS QLFS Q3-2024, weighted 60% hard data / 40% proxy",
      "No major policy discontinuity assumed (programme caps, new institutions, etc.)",
      "Employer demand growth modelled on GDP sector growth forecasts + Vision 2030 targets",
    ],
  });
});

router.get("/scenarios", (_req, res) => {
  res.json([
    {
      id: "sc-001", name: "ICT Pipeline Expansion — 40% Seat Increase",
      category: "Capacity Adjustment", status: "proposed",
      lever: "Increase ICT programme capacity in 6 public universities by 40%",
      affectedSectors: ["ICT & Digital"], affectedInstitutions: ["UoN", "JKUAT", "MU", "Strathmore", "Kibabii", "Dedan Kimathi"],
      seatsAdded: 2400, implementationYears: 3, cost: 4800000000,
      projectedGapChange: -31, projectedNewGraduates: 2400, absorptionImpact: "+6.2pp in 3 years",
      confidence: "medium", tradeoffs: "Capital cost KES 4.8B; risk of lecturer shortage without parallel faculty expansion",
      alignment: "HIGH — directly addresses widening 13,580 deficit",
    },
    {
      id: "sc-002", name: "Nursing Fast-Track TVET Programme",
      category: "Curriculum Alignment", status: "proposed",
      lever: "Introduce 2-year diploma fast-track nursing at 20 TVET colleges in shortage counties",
      affectedSectors: ["Health & Medicine"], affectedInstitutions: ["20 TVET Colleges — ASAL priority"],
      seatsAdded: 3200, implementationYears: 2, cost: 1600000000,
      projectedGapChange: -23, projectedNewGraduates: 3200, absorptionImpact: "+8.4pp in 2 years",
      confidence: "high", tradeoffs: "Requires Kenya Medical and Nursing Council curriculum approval; quality risk if rushed",
      alignment: "HIGH — 13,600 deficit largest by volume; TVET route faster than university degree",
    },
    {
      id: "sc-003", name: "Arts/Social Sciences Programme Cap",
      category: "Capacity Reduction", status: "under review",
      lever: "Cap Arts & Social Sciences intake at 30% of current capacity across all public universities",
      affectedSectors: ["Social Sciences", "Education (Arts)"], affectedInstitutions: ["All public universities"],
      seatsAdded: -8400, implementationYears: 1, cost: -0,
      projectedGapChange: 0, projectedNewGraduates: -8400, absorptionImpact: "-2.8pp oversupply rate",
      confidence: "high", tradeoffs: "Political resistance from university councils; reduces overall enrollment numbers that attract capitation",
      alignment: "HIGH — addresses 11,000+ annual oversupply; recycles funding to shortage disciplines",
    },
    {
      id: "sc-004", name: "STEM Teacher Incentive Package — ASAL Counties",
      category: "Funding Prioritisation", status: "proposed",
      lever: "150% salary top-up for STEM teachers posted to ASAL counties for minimum 3 years",
      affectedSectors: ["Education (STEM)"], affectedInstitutions: ["TSC", "County Education Offices"],
      seatsAdded: 0, implementationYears: 1, cost: 2100000000,
      projectedGapChange: -18, projectedNewGraduates: 0, absorptionImpact: "+14pp ASAL deployment rate",
      confidence: "medium", tradeoffs: "Recurring cost ~KES 2.1B/yr; requires TSC payroll system integration",
      alignment: "MEDIUM — addresses regional mismatch rather than national supply gap",
    },
    {
      id: "sc-005", name: "Data Science Conversion Masters — 6-Month Track",
      category: "Curriculum Alignment", status: "proposed",
      lever: "Subsidise 6-month data science conversion masters for existing STEM graduates",
      affectedSectors: ["ICT & Digital"], affectedInstitutions: ["Strathmore, UoN, JKUAT"],
      seatsAdded: 1800, implementationYears: 1, cost: 720000000,
      projectedGapChange: -13, projectedNewGraduates: 1800, absorptionImpact: "+3.8pp in 1 year",
      confidence: "high", tradeoffs: "Fastest impact route — existing STEM base is reskillable; absorptionpredicted at 96%",
      alignment: "HIGH — addresses data science 8,600 shortage rapidly with existing talent pool",
    },
    {
      id: "sc-006", name: "Regional University Establishment — ASAL North East",
      category: "Capacity Adjustment", status: "long-term",
      lever: "Establish a new regional university in Wajir or Mandera with 5,000-seat capacity",
      affectedSectors: ["Health", "Education", "ICT"], affectedInstitutions: ["New institution"],
      seatsAdded: 5000, implementationYears: 7, cost: 18000000000,
      projectedGapChange: -8, projectedNewGraduates: 1200, absorptionImpact: "+32pp regional absorption in ASAL North East",
      confidence: "low", tradeoffs: "KES 18B capital cost; 7-year lead time; requires sustained political commitment across 2 election cycles",
      alignment: "HIGH (equity) — directly addresses worst equity gaps; low national gap impact but critical regional impact",
    },
  ]);
});

router.get("/advisory", (_req, res) => {
  res.json([
    {
      id: "adv-001", priority: 1, category: "urgent_action",
      title: "Accelerate ICT Graduate Pipeline — KES 4.8B Capacity Investment",
      summary: "ICT sector deficit of 13,580 is widening by ~2,000/yr. Without intervention, the 2029 gap exceeds 37,200. Recommend approving 40% capacity expansion in 6 universities (2,400 new seats) within the 2024/25 budget cycle.",
      affectedSectors: ["ICT & Digital", "Finance Tech", "Manufacturing Automation"],
      recommendedAction: "Approve capital budget for ICT expansion in UoN, JKUAT, MU, Strathmore (KES 4.8B over 3 years)",
      expectedImpact: "Reduces ICT gap by 31% within 4 years; unlocks KES 240B in tech sector GDP contribution",
      timeframe: "Short (1–2 years)", budgetRequired: 4800000000, confidence: "high",
      evidenceSources: ["KNBS QLFS Q3-2024", "ICT Board Sector Survey 2024", "Forecast Model v2.1"],
    },
    {
      id: "adv-002", priority: 2, category: "urgent_action",
      title: "Fast-Track Nursing Pipeline via TVET — ASAL & Rural Priority",
      summary: "Nursing deficit of 13,600 is the largest by volume. ASAL counties have nursing vacancy rates above 78%. A 2-year TVET fast-track diploma in 20 priority TVET colleges would deliver 3,200 nurses annually within 2 years.",
      affectedSectors: ["Health & Medicine"],
      recommendedAction: "Commission TVET nursing curriculum with KNCHN; allocate 20 TVET colleges in ASAL counties; KES 1.6B capital + KES 800M/yr operating",
      expectedImpact: "Reduces national nursing gap by 23%; ASAL healthcare access improvement for 2.1M residents",
      timeframe: "Short (1–2 years)", budgetRequired: 1600000000, confidence: "high",
      evidenceSources: ["Medical Board Vacancy Data", "County Health Department Returns", "MoH Service Delivery Report"],
    },
    {
      id: "adv-003", priority: 3, category: "structural_reform",
      title: "Cap Arts/Social Sciences Intake — Redirect Capitation to STEM",
      summary: "11,000+ annual oversupply in arts and social sciences is generating graduate unemployment, reducing the value of university education, and consuming capitation that could fund shortage disciplines. A 30% reduction in arts intake would redirect KES 2.4B to STEM.",
      affectedSectors: ["Social Sciences", "Education (Arts)"],
      recommendedAction: "Gazette Arts/Social Sciences programme caps at 30% of current intake; redirect capitation differential to ICT, Engineering, Health programmes",
      expectedImpact: "Reduces annual oversupply by 8,400; redirects KES 2.4B capitation to shortage disciplines annually",
      timeframe: "Medium (2–3 years)", budgetRequired: 0, confidence: "high",
      evidenceSources: ["KUCCPS Placement Data 2024", "KNBS Graduate Unemployment Survey", "Alignment Index Model v2.1"],
    },
    {
      id: "adv-004", priority: 4, category: "equity_intervention",
      title: "ASAL STEM Teacher Deployment Incentive — 150% Top-Up",
      summary: "ASAL counties have STEM teacher vacancy rates of 62–78% despite national STEM teacher output of 6,800/yr. Deployment refusal is the primary cause. A 150% salary top-up for ASAL postings would move 1,200+ teachers annually.",
      affectedSectors: ["Education (STEM)"],
      recommendedAction: "TSC policy update with 150% ASAL top-up; 3-year minimum commitment; housing allowance included",
      expectedImpact: "+14pp ASAL deployment rate; closes 1,200+ teacher vacancies within 18 months",
      timeframe: "Short (1–2 years)", budgetRequired: 2100000000, confidence: "medium",
      evidenceSources: ["TSC Vacancy Returns Q3-2024", "County Equity Analysis", "Regional Mismatch Model"],
    },
    {
      id: "adv-005", priority: 5, category: "quick_win",
      title: "Data Science Conversion Masters — Subsidised 6-Month Track",
      summary: "8,600 data science shortage cannot be filled by conventional 4-year pipeline fast enough. Kenya has 24,000+ STEM graduates annually who could be reskilled. A subsidised 6-month conversion masters would yield 1,800 job-ready data scientists within 12 months.",
      affectedSectors: ["ICT & Digital"],
      recommendedAction: "Commission Strathmore + UoN to run subsidised 6-month Data Science Conversion Masters for STEM graduates; KES 720M one-time cost",
      expectedImpact: "1,800 job-ready data scientists within 1 year; absorption rate projected 96%; KES 720M cost vs KES 8.6B value of gap",
      timeframe: "Immediate (6–12 months)", budgetRequired: 720000000, confidence: "high",
      evidenceSources: ["ICT Board Survey", "Tech Employer Absorption Study", "Forecast Model v2.1"],
    },
    {
      id: "adv-006", priority: 6, category: "monitoring",
      title: "Establish Regional Universities in ASAL North East — Long-Term Pipeline",
      summary: "Mandera and Wajir have zero public universities. This is the root cause of catastrophic regional inequity. A phased 7-year programme to establish a regional university with 5,000 seats in Wajir would transform the North East pipeline.",
      affectedSectors: ["Health", "Education", "ICT"],
      recommendedAction: "Commission feasibility study (2024/25); phase land acquisition (2025); construction (2026–2030); first intake 2031",
      expectedImpact: "+32pp regional graduate absorption in ASAL North East within 10 years; long-term equity transformation",
      timeframe: "Long (5–10 years)", budgetRequired: 18000000000, confidence: "low",
      evidenceSources: ["Regional Equity Analysis", "MoE Capital Investment Plan", "Vision 2030 Regional Equity Strategy"],
    },
  ]);
});

export default router;
