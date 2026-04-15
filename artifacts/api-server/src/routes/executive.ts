import { Router } from "express";

const router = Router();

// ─── In-memory decision store for PATCH ──────────────────────────────────────
const decisionStatusStore: Record<string, string> = {};

// ─── KPI Layer ───────────────────────────────────────────────────────────────

router.get("/kpis", (_req, res) => {
  res.json([
    {
      id: "kpi-01", module: "M01", moduleLabel: "Enrollment Integrity",
      name: "Enrollment Integrity Index", value: 82.1, unit: "score/100",
      threshold: { red: 60, amber: 75, green: 80 }, ragStatus: "green",
      trend: [76.4, 78.2, 80.4, 82.1], trendDirection: "improving",
      description: "Composite integrity score across NEMIS validation, duplicate detection, and capitation alignment",
      lastUpdated: "2024-01-29", version: "v2.1",
      sourceData: "NEMIS enrollment records + capitation reconciliation",
      priorValue: 80.4, change: +1.7,
    },
    {
      id: "kpi-02", module: "M02", moduleLabel: "Attrition & Transition",
      name: "National Attrition Rate", value: 7.1, unit: "%",
      threshold: { red: 12, amber: 9, green: 7 }, ragStatus: "green",
      trend: [8.4, 7.9, 7.4, 7.1], trendDirection: "improving",
      description: "Weighted national dropout and non-continuation rate across primary and secondary",
      lastUpdated: "2024-01-29", version: "v1.4",
      sourceData: "NEMIS cohort tracking + school leaver records",
      priorValue: 7.4, change: -0.3,
    },
    {
      id: "kpi-03", module: "M03", moduleLabel: "Capacity Utilization",
      name: "Capacity Utilization Index", value: 91.2, unit: "%",
      threshold: { red: 110, amber: 95, green: 90 }, ragStatus: "amber",
      trend: [84.2, 87.4, 89.8, 91.2], trendDirection: "worsening",
      description: "National average capacity utilization — masked by urban hotspots at 148–185%",
      lastUpdated: "2024-01-29", version: "v1.2",
      sourceData: "Infrastructure Module 03 + NEMIS enrollment",
      priorValue: 89.8, change: +1.4,
    },
    {
      id: "kpi-04", module: "M04", moduleLabel: "Ghost Detection",
      name: "Ghost School Exposure (KES)",
      value: 142.8, unit: "KES M",
      threshold: { red: 200, amber: 100, green: 50 }, ragStatus: "amber",
      trend: [284.2, 218.4, 182.8, 142.8], trendDirection: "improving",
      description: "Estimated capitation at risk from unverified enrollment and ghost school indicators",
      lastUpdated: "2024-01-29", version: "v2.0",
      sourceData: "NEMIS + physical verification returns",
      priorValue: 182.8, change: -40.0,
    },
    {
      id: "kpi-05", module: "M05", moduleLabel: "Funding Alignment",
      name: "Funding Alignment Variance", value: 14.8, unit: "%",
      threshold: { red: 20, amber: 15, green: 10 }, ragStatus: "amber",
      trend: [22.4, 19.2, 16.8, 14.8], trendDirection: "improving",
      description: "Variance between allocated and verified-enrollment-based capitation entitlement",
      lastUpdated: "2024-01-29", version: "v1.3",
      sourceData: "IFMIS disbursement data + NEMIS enrollment",
      priorValue: 16.8, change: -2.0,
    },
    {
      id: "kpi-06", module: "M06", moduleLabel: "Reconciliation",
      name: "Data Confidence Index", value: 78.4, unit: "score/100",
      threshold: { red: 60, amber: 70, green: 80 }, ragStatus: "amber",
      trend: [68.2, 72.4, 74.2, 78.4], trendDirection: "improving",
      description: "Cross-system data reliability composite — NEMIS, TSC, KUCCPS, and IFMIS alignment",
      lastUpdated: "2024-01-29", version: "v1.5",
      sourceData: "Module 06 reconciliation engine",
      priorValue: 74.2, change: +4.2,
    },
    {
      id: "kpi-07", module: "M07", moduleLabel: "University Placement",
      name: "Placement Fill Rate", value: 84.2, unit: "%",
      threshold: { red: 70, amber: 80, green: 85 }, ragStatus: "amber",
      trend: [78.4, 80.2, 82.8, 84.2], trendDirection: "improving",
      description: "National university and TVET placement fill rate — qualified applicants vs enrolled",
      lastUpdated: "2024-01-29", version: "v1.1",
      sourceData: "KUCCPS placement data + institutional enrollment",
      priorValue: 82.8, change: +1.4,
    },
    {
      id: "kpi-08", module: "M08", moduleLabel: "Skills & Workforce",
      name: "Skills Alignment Index", value: 61.8, unit: "score/100",
      threshold: { red: 55, amber: 65, green: 75 }, ragStatus: "amber",
      trend: [58.4, 59.8, 60.8, 61.8], trendDirection: "improving_slowly",
      description: "Composite alignment between education output and labour market demand — 14 sectors",
      lastUpdated: "2024-01-29", version: "v2.1",
      sourceData: "KNBS QLFS + Skills Module 08 + sector councils",
      priorValue: 60.8, change: +1.0,
    },
    {
      id: "kpi-09", module: "M09", moduleLabel: "Equity & Geography",
      name: "National Equity Index", value: 64.3, unit: "score/100",
      threshold: { red: 50, amber: 65, green: 75 }, ragStatus: "amber",
      trend: [60.4, 61.8, 63.2, 64.3], trendDirection: "improving_slowly",
      description: "Composite equity score across 284 regions — funding, teacher deployment, GPI, and NER",
      lastUpdated: "2024-01-29", version: "v1.0",
      sourceData: "Equity Module 09 — NEMIS + TSC + IFMIS",
      priorValue: 63.2, change: +1.1,
    },
  ]);
});

// ─── RAG Alert Feed ───────────────────────────────────────────────────────────

router.get("/alerts", (_req, res) => {
  res.json([
    {
      id: "al-001", severity: "red", category: "financial",
      title: "Ghost School Capitation Exposure — KES 142.8M",
      summary: "247 schools remain flagged as high-risk ghost school indicators across Turkana, Mandera, and Kwale. Next capitation disbursement cycle is 14 February — 72 hours to verification deadline.",
      sourceModule: "M04 Ghost Detection", affectedUnits: "247 schools",
      financialExposure: 142800000, impactWeight: 98,
      recommendedAction: "Immediate field verification for top 25 cases; freeze capitation for NEMIS IDs in RED tier before 14 Feb disbursement.",
      timestamp: "2024-01-29T08:00:00Z", isNew: true,
    },
    {
      id: "al-002", severity: "red", category: "equity",
      title: "ASAL Gender Parity Crisis — Mandera Secondary Girls Enrollment",
      summary: "Female secondary enrollment in Mandera stands at 29.8% of male enrollment (GPI 0.42). Four consecutive years of no improvement. Worsening trend detected since Oct 2023.",
      sourceModule: "M09 Equity", affectedUnits: "Mandera County — 4 sub-counties",
      financialExposure: null, impactWeight: 96,
      recommendedAction: "Activate emergency girls boarding school programme; review ASAL gender targeting under Equity Module intervention targets.",
      timestamp: "2024-01-29T08:00:00Z", isNew: true,
    },
    {
      id: "al-003", severity: "red", category: "operational",
      title: "Urban Capacity Crisis — Nairobi & Mombasa 185% Utilization",
      summary: "23 urban schools operating at 148–185% capacity. Average class size 68 learners against 45-learner standard. TSC teacher-to-student ratio 52:1 in affected schools — 2× national guideline.",
      sourceModule: "M03 Capacity", affectedUnits: "23 schools — Nairobi & Mombasa",
      financialExposure: null, impactWeight: 94,
      recommendedAction: "Allocate emergency prefabricated classroom budget; declare infrastructure emergency in affected sub-counties.",
      timestamp: "2024-01-28T14:00:00Z", isNew: false,
    },
    {
      id: "al-004", severity: "amber", category: "financial",
      title: "Funding Overpayment — Nairobi East Sub-county KES 34.2M",
      summary: "Reconciliation identified KES 34.2M capitation disbursed against unverified enrollment in Nairobi East. 18 schools affected. Root cause: EMIS code duplication enabling double-claiming.",
      sourceModule: "M05 Funding + M06 Reconciliation", affectedUnits: "18 schools — Nairobi East",
      financialExposure: 34200000, impactWeight: 88,
      recommendedAction: "Initiate recovery proceedings against 18 schools; fix EMIS code duplication in NEMIS backend.",
      timestamp: "2024-01-27T10:00:00Z", isNew: false,
    },
    {
      id: "al-005", severity: "amber", category: "operational",
      title: "ICT Skills Gap Widening — 8,600 Graduate Shortfall Projected",
      summary: "Data science and ICT graduate shortfall projected at 8,600 annually by 2026. Current program capacity expanding at 2.8%/year vs 18.4% demand growth. Employer escalations from 3 major tech firms received.",
      sourceModule: "M08 Skills", affectedUnits: "National — 5 universities",
      financialExposure: null, impactWeight: 82,
      recommendedAction: "Approve ICT program expansion in top 5 public universities — 2,400 additional seats by Sep 2024.",
      timestamp: "2024-01-26T09:00:00Z", isNew: false,
    },
    {
      id: "al-006", severity: "amber", category: "equity",
      title: "ASAL Funding Deficit — KES 48.2B Annual Gap",
      summary: "ASAL counties receive KES 3,100–3,800 per learner annually vs high-equity county average of KES 7,600–8,200. Gap is widening at 6.2% per annum. 1.32M learners affected.",
      sourceModule: "M09 Equity + M05 Funding", affectedUnits: "7 ASAL counties",
      financialExposure: 48200000000, impactWeight: 90,
      recommendedAction: "Implement ASAL capitation premium of KES 4,600/learner in FY2024/25 budget.",
      timestamp: "2024-01-25T11:00:00Z", isNew: false,
    },
    {
      id: "al-007", severity: "amber", category: "operational",
      title: "University Placement Leakage — 7,420 Non-Enrollments",
      summary: "7,420 students placed via KUCCPS for 2023/24 intake did not register at assigned institution. Financial value: KES 148M in HELB disbursements at risk.",
      sourceModule: "M07 Placement", affectedUnits: "7,420 students — national",
      financialExposure: 148000000, impactWeight: 78,
      recommendedAction: "Establish KUCCPS–NEMIS real-time enrollment confirmation protocol before next placement cycle.",
      timestamp: "2024-01-24T08:00:00Z", isNew: false,
    },
    {
      id: "al-008", severity: "green", category: "operational",
      title: "Data Confidence Index Improved — 78.4% (+4.2pp)",
      summary: "Cross-system data confidence improved by 4.2 percentage points in Q4 2023, driven by NEMIS–TSC reconciliation completion and duplicate learner purge (4,218 records).",
      sourceModule: "M06 Reconciliation", affectedUnits: "National",
      financialExposure: null, impactWeight: 62,
      recommendedAction: "Continue quarterly reconciliation cadence; target 85% by Q2 2024.",
      timestamp: "2024-01-22T16:00:00Z", isNew: false,
    },
  ]);
});

// ─── Cross-module synthesis ───────────────────────────────────────────────────

router.get("/cross-synthesis", (_req, res) => {
  res.json([
    {
      id: "cs-001",
      pattern: "Enrollment Anomaly + Funding Variance → Potential Leakage",
      modules: ["M01 Enrollment", "M05 Funding"],
      severity: "red",
      signal: "284 schools with anomalous enrollment growth (>22% YoY) are also receiving above-entitlement capitation. Combined financial exposure: KES 218.4M.",
      correlation: 0.84,
      affectedCounties: ["Kwale", "Kilifi", "Turkana", "Mandera"],
      recommendedAction: "Cross-reference NEMIS growth against physical count; hold capitation for 31 highest-correlation schools pending field verification.",
      dataConfidence: 88,
      linkedAlerts: ["al-001", "al-004"],
    },
    {
      id: "cs-002",
      pattern: "Capacity Strain + Attrition Spikes → Service Risk",
      modules: ["M03 Capacity", "M02 Attrition"],
      severity: "amber",
      signal: "18 schools operating above 150% capacity show 3.8× higher attrition rates than national average. Overcrowding is a leading indicator of learner dropout — confirmed over 3 school years.",
      correlation: 0.76,
      affectedCounties: ["Nairobi", "Mombasa", "Kisumu"],
      recommendedAction: "Prioritise infrastructure relief for high-attrition, high-capacity schools. Target 23 identified schools for emergency intervention.",
      dataConfidence: 82,
      linkedAlerts: ["al-003"],
    },
    {
      id: "cs-003",
      pattern: "Skills Mismatch + Placement Patterns → Policy Adjustment",
      modules: ["M08 Skills", "M07 Placement"],
      severity: "amber",
      signal: "ICT and engineering programs filling 98–100% of KUCCPS slots while nursing, data science, and agri-tech seats go 28–42% unfilled. Skills gap widening despite available placement capacity.",
      correlation: 0.71,
      affectedCounties: ["National"],
      recommendedAction: "Rebalance KUCCPS quotas; introduce incentivised placement into high-demand low-fill programs. Increase nursing and data science seats.",
      dataConfidence: 79,
      linkedAlerts: ["al-005"],
    },
    {
      id: "cs-004",
      pattern: "Equity Deficit + Ghost School Concentration → ASAL Double Disadvantage",
      modules: ["M09 Equity", "M04 Ghost Detection"],
      severity: "red",
      signal: "68% of high-risk ghost school indicators are concentrated in ASAL counties — the same counties with the lowest equity scores. ASAL learners face both under-resourced schools and potential fraud victimization.",
      correlation: 0.82,
      affectedCounties: ["Turkana", "Mandera", "Wajir", "Garissa", "Marsabit"],
      recommendedAction: "Deploy joint MoE-Audit team to ASAL counties before Feb disbursement. Suspend at-risk schools pending verification.",
      dataConfidence: 86,
      linkedAlerts: ["al-001", "al-002"],
    },
    {
      id: "cs-005",
      pattern: "Funding Gap + Teacher Vacancy + Equity Score → Compounding ASAL Crisis",
      modules: ["M05 Funding", "M09 Equity", "M08 Skills"],
      severity: "red",
      signal: "Three compounding deficits converging in 7 ASAL counties: 54% average teacher vacancy rate, KES 4,600/learner funding gap, and equity scores below 37. All three metrics have been worsening over 3 years.",
      correlation: 0.91,
      affectedCounties: ["Turkana", "Mandera", "Wajir", "Garissa", "Marsabit", "Isiolo", "Tana River"],
      recommendedAction: "Declare education emergency in 7 ASAL counties. Ring-fence KES 24.8B over 3 years for teacher deployment, infrastructure, and capitation premium.",
      dataConfidence: 91,
      linkedAlerts: ["al-002", "al-006"],
    },
  ]);
});

// ─── Briefs ───────────────────────────────────────────────────────────────────

router.get("/briefs", (_req, res) => {
  res.json([
    {
      id: "eb-001",
      title: "PS Weekly Brief — National Education Intelligence Summary",
      type: "weekly_ps",
      period: "Week 4, January 2024",
      status: "published",
      classification: "OFFICIAL SENSITIVE",
      preparedBy: "Education Intelligence Unit",
      keyFindings: [
        "247 schools remain flagged as high-risk ghost school indicators — KES 142.8M capitation exposure before 14 Feb disbursement deadline",
        "National data confidence index improved to 78.4% (+4.2pp) — driven by NEMIS-TSC reconciliation completion",
        "Skills alignment index at 61.8% — ICT and nursing shortages require urgent policy response in FY2024/25 budget",
        "Capacity utilization crisis in Nairobi (168%) and Mombasa (142%) — 23 schools operating at critical overload",
      ],
      topRisks: [
        "Ghost school disbursements in ASAL counties — KES 142.8M at risk if not frozen before 14 Feb",
        "Funding overpayment Nairobi East — KES 34.2M, root cause identified (EMIS duplication)",
        "Mandera female secondary GPI 0.42 — worsening trajectory for 4 consecutive years",
      ],
      recommendations: [
        "URGENT: Freeze capitation for 25 highest-risk ghost school cases before 14 February disbursement",
        "Approve KES 420M emergency classroom construction for Nairobi/Mombasa — 23 identified schools",
        "Mandate cross-ministry ASAL education emergency declaration — coordinate MoE, Treasury, and NG-CDF",
        "Commission KUCCPS-NEMIS real-time enrollment confirmation protocol before 2024 placement cycle",
      ],
      periodChanges: [
        "Ghost school exposure ↓ KES 40M from prior period (improvement)",
        "Data confidence index ↑ 4.2pp from Q3 (positive)",
        "Capacity utilization ↑ 1.4pp (worsening — structural issue)",
      ],
      createdDate: "2024-01-29",
      approvedBy: "Principal Secretary, State Department for Basic Education",
    },
    {
      id: "eb-002",
      title: "Monthly Performance Pack — December 2023",
      type: "monthly_pack",
      period: "December 2023",
      status: "approved",
      classification: "OFFICIAL",
      preparedBy: "Education Intelligence Unit",
      keyFindings: [
        "Enrollment integrity index improved to 82.1% from 79.8% in November — trend positive",
        "4,218 duplicate learner records confirmed and removed from capitation calculations — KES 88M overpayment prevented",
        "Capacity utilization national average 91.2% masks 185% in 23 urban hotspots",
        "Cross-system reconciliation resolved 1,284 of 1,842 flagged discrepancies (69.7% clearance rate)",
      ],
      topRisks: [
        "Persistent overcrowding in 23 urban institutions without infrastructure response in 3 budget cycles",
        "ICT skills mismatch widening — 8,600 data science graduate shortage projected by 2026",
        "University placement leakage — 7,420 KUCCPS-placed students did not register at assigned institution",
      ],
      recommendations: [
        "Priority budget allocation to classroom construction in Nairobi and Mombasa",
        "Establish KUCCPS-NEMIS reconciliation protocol for 2024 placement cycle",
        "ICT program capacity expansion in 3 priority universities — 2,400 additional seats",
      ],
      periodChanges: [
        "Enrollment integrity ↑ 2.3pp from November (positive)",
        "Duplicates removed: 4,218 records — largest monthly purge in 2023",
        "Reconciliation clearance rate ↑ 8.2pp from November (positive)",
      ],
      createdDate: "2024-01-05",
      approvedBy: "Director, Education Planning & Research",
    },
    {
      id: "eb-003",
      title: "Cabinet Note — Capitation Reform Proposal",
      type: "cabinet_note",
      period: "FY2023/24 Q2",
      status: "draft",
      classification: "CABINET IN CONFIDENCE",
      preparedBy: "Education Intelligence Unit + Treasury Liaison",
      keyFindings: [
        "Current enrollment-based capitation model creates systematic incentives for data inflation",
        "KES 4.28B estimated annual leakage from unverified enrollment claims — confirmed by cross-module analysis",
        "Transition to verified-enrollment capitation could recover KES 3.2B annually within 2 years",
      ],
      topRisks: [
        "Political resistance from counties benefiting from inflated figures — 14 counties identified",
        "Technical capacity required for real-time enrollment verification — 18-month implementation timeline",
      ],
      recommendations: [
        "Adopt verified-enrollment capitation model from FY2024/25 with 2-year parallel transition",
        "Establish joint MoE-Treasury reconciliation committee for oversight",
        "Ring-fence recovered funds for ASAL equity capitation premium programme",
      ],
      periodChanges: [],
      createdDate: "2024-01-22",
      approvedBy: null,
    },
    {
      id: "eb-004",
      title: "Treasury Funding Alignment Note — ASAL Capitation Gap",
      type: "treasury_note",
      period: "FY2024/25 Budget Input",
      status: "published",
      classification: "OFFICIAL",
      preparedBy: "Education Intelligence Unit",
      keyFindings: [
        "7 ASAL counties receive KES 3,100–3,800/learner — 53% below high-equity county average of KES 7,600+",
        "Annual funding gap of KES 48.2B across 1.32M ASAL learners — widening at 6.2%/year",
        "ASAL education outcomes track directly with funding deficit — correlation coefficient 0.89",
      ],
      topRisks: [
        "Continued widening of the funding gap risks reversing progress on ASAL NER (currently improving at 1.6pp/year)",
        "Teacher recruitment into ASAL counties effectively impossible without funding premium — 79% refusal rate",
      ],
      recommendations: [
        "Introduce KES 4,600/learner ASAL capitation premium — incremental annual cost KES 6.1B",
        "Earmark 30% of County Equalization Fund for education infrastructure in ASAL counties",
        "Treasury FY2024/25 budget envelope to include KES 3.8B for girls boarding schools in Mandera, Turkana, Wajir",
      ],
      periodChanges: [],
      createdDate: "2024-01-15",
      approvedBy: "Director, Budget and Economic Affairs, MoE",
    },
  ]);
});

// ─── Scenario Options (dropdowns) ────────────────────────────────────────────

router.get("/scenario-options", (_req, res) => {
  res.json({
    interventionTypes: [
      {
        id: "classroom-build",
        label: "Classroom Construction Programme",
        description: "Build new classrooms in targeted counties to relieve capacity pressure",
        icon: "building",
        scales: [
          { id: "100", label: "100 Classrooms" },
          { id: "250", label: "250 Classrooms" },
          { id: "500", label: "500 Classrooms" },
          { id: "1000", label: "1,000 Classrooms" },
          { id: "2000", label: "2,000 Classrooms" },
        ],
      },
      {
        id: "teacher-redeployment",
        label: "Teacher Redeployment Campaign",
        description: "Redeploy TSC teachers from surplus to high-vacancy counties, with hardship allowances",
        icon: "users",
        scales: [
          { id: "200", label: "200 Teachers" },
          { id: "500", label: "500 Teachers" },
          { id: "1000", label: "1,000 Teachers" },
          { id: "2500", label: "2,500 Teachers" },
          { id: "5000", label: "5,000 Teachers" },
        ],
      },
      {
        id: "enrollment-growth",
        label: "Enrollment Growth Management",
        description: "NEMIS verification-gated enrollment caps to reduce data inflation and ghost school exposure",
        icon: "trending-down",
        scales: [
          { id: "5", label: "5% Reduction Target" },
          { id: "10", label: "10% Reduction Target" },
          { id: "15", label: "15% Reduction Target" },
          { id: "20", label: "20% Reduction Target" },
        ],
      },
      {
        id: "capitation-premium",
        label: "ASAL Capitation Premium",
        description: "Top-up per-learner capitation in ASAL counties to close the funding equity gap",
        icon: "banknote",
        scales: [
          { id: "2000", label: "KES 2,000 Premium/Learner" },
          { id: "4600", label: "KES 4,600 Premium/Learner (Target)" },
          { id: "7000", label: "KES 7,000 Premium/Learner (Full)" },
        ],
      },
      {
        id: "girls-bursary",
        label: "Girls Retention Bursary",
        description: "Unconditional term-based bursary for secondary school girls in ASAL sub-counties",
        icon: "graduation",
        scales: [
          { id: "50000", label: "50,000 Girls" },
          { id: "100000", label: "100,000 Girls" },
          { id: "284000", label: "284,000 Girls (All ASAL)" },
        ],
      },
    ],
    regions: [
      { id: "national", label: "National (All Counties)", enrolled: 17234567, utilization: 91.2, ner: 84.2 },
      { id: "nairobi", label: "Nairobi County", enrolled: 1842000, utilization: 168.0, ner: 91.4 },
      { id: "mombasa", label: "Mombasa County", enrolled: 487000, utilization: 142.0, ner: 88.7 },
      { id: "kisumu", label: "Kisumu County", enrolled: 312000, utilization: 98.4, ner: 82.1 },
      { id: "nakuru", label: "Nakuru County", enrolled: 428000, utilization: 94.2, ner: 83.8 },
      { id: "asal-all", label: "All ASAL Counties (7)", enrolled: 1842000, utilization: 62.4, ner: 64.8 },
      { id: "turkana", label: "Turkana County (ASAL)", enrolled: 284000, utilization: 58.2, ner: 61.4 },
      { id: "mandera", label: "Mandera County (ASAL)", enrolled: 198000, utilization: 54.8, ner: 52.8 },
      { id: "wajir", label: "Wajir County (ASAL)", enrolled: 176000, utilization: 56.4, ner: 57.2 },
      { id: "garissa", label: "Garissa County (ASAL)", enrolled: 214000, utilization: 59.8, ner: 63.4 },
    ],
    timelines: [
      { id: "6m", label: "6 Months", years: 0.5, implementationMultiplier: 0.30 },
      { id: "1yr", label: "1 Year", years: 1.0, implementationMultiplier: 0.60 },
      { id: "2yr", label: "2 Years", years: 2.0, implementationMultiplier: 0.85 },
      { id: "3yr", label: "3 Years", years: 3.0, implementationMultiplier: 1.00 },
    ],
  });
});

// ─── Scenario Projection Engine ───────────────────────────────────────────────

router.post("/scenarios/project", (req, res) => {
  const { interventionType, regionId, scaleId, timelineId } = req.body as {
    interventionType: string; regionId: string; scaleId: string; timelineId: string;
  };

  const regionData: Record<string, { enrolled: number; utilization: number; ner: number; label: string }> = {
    national:  { enrolled: 17234567, utilization: 91.2, ner: 84.2, label: "National" },
    nairobi:   { enrolled: 1842000,  utilization: 168.0, ner: 91.4, label: "Nairobi" },
    mombasa:   { enrolled: 487000,   utilization: 142.0, ner: 88.7, label: "Mombasa" },
    kisumu:    { enrolled: 312000,   utilization: 98.4,  ner: 82.1, label: "Kisumu" },
    nakuru:    { enrolled: 428000,   utilization: 94.2,  ner: 83.8, label: "Nakuru" },
    "asal-all":{ enrolled: 1842000,  utilization: 62.4,  ner: 64.8, label: "All ASAL Counties" },
    turkana:   { enrolled: 284000,   utilization: 58.2,  ner: 61.4, label: "Turkana" },
    mandera:   { enrolled: 198000,   utilization: 54.8,  ner: 52.8, label: "Mandera" },
    wajir:     { enrolled: 176000,   utilization: 56.4,  ner: 57.2, label: "Wajir" },
    garissa:   { enrolled: 214000,   utilization: 59.8,  ner: 63.4, label: "Garissa" },
  };

  const timelineMultiplier: Record<string, number> = { "6m": 0.30, "1yr": 0.60, "2yr": 0.85, "3yr": 1.00 };
  const timelineYears: Record<string, number> = { "6m": 0.5, "1yr": 1.0, "2yr": 2.0, "3yr": 3.0 };
  const timelineLabel: Record<string, string> = { "6m": "6 months", "1yr": "1 year", "2yr": "2 years", "3yr": "3 years" };

  const region = regionData[regionId] ?? regionData["national"];
  const mult = timelineMultiplier[timelineId] ?? 1;
  const years = timelineYears[timelineId] ?? 1;
  const scale = parseFloat(scaleId);

  let result: any = {};

  if (interventionType === "classroom-build") {
    const learnersRelieved = Math.round(scale * 45 * mult);
    const capacityChange = -parseFloat(((scale * 45) / region.enrolled * 100 * mult).toFixed(1));
    const budgetKes = Math.round(scale * 2_500_000);
    const attritionChange = -parseFloat((scale / 500 * 0.4 * mult).toFixed(2));
    const newUtilization = Math.max(45, parseFloat((region.utilization + capacityChange).toFixed(1)));
    result = {
      headline: `${scale.toLocaleString()} classrooms relieve capacity pressure across ${region.label}`,
      metrics: [
        { label: "Capacity Utilization", before: `${region.utilization}%`, after: `${newUtilization}%`, change: capacityChange, unit: "pp", direction: capacityChange < 0 ? "positive" : "negative" },
        { label: "Learners Relieved", before: "—", after: learnersRelieved.toLocaleString(), change: learnersRelieved, unit: "", direction: "positive" },
        { label: "Attrition Rate", before: "7.1%", after: `${(7.1 + attritionChange).toFixed(2)}%`, change: attritionChange, unit: "pp", direction: "positive" },
        { label: "Budget Required", before: "—", after: `KES ${(budgetKes / 1e9).toFixed(2)}B`, change: budgetKes, unit: "KES", direction: "negative" },
      ],
      budgetKes,
      learnersBenefited: learnersRelieved,
      riskLevel: scale >= 1000 ? "medium" : "low",
      confidence: scale <= 500 ? "high" : "medium",
      assumptions: [
        `Standard classroom cost: KES 2.5M per unit (BoQ-based)`,
        `Each classroom services 45 learners at standard load`,
        `Implementation at ${(mult * 100).toFixed(0)}% completion by ${timelineLabel[timelineId]}`,
        `Procurement via Ministry of Public Works — county co-funding of 15%`,
      ],
      keyRisks: [
        scale >= 1000 ? "Large-scale procurement requires competitive tendering — 9-month lead time" : "Standard procurement timeline applies",
        "Teacher supply must increase proportionally to avoid hollow infrastructure gains",
        "Utilisation relief concentrated where new classrooms are sited — county-level targeting critical",
      ],
    };
  } else if (interventionType === "teacher-redeployment") {
    const attritionChange = -parseFloat((scale / 1000 * 0.3 * mult).toFixed(2));
    const nerChange = parseFloat((scale / 2800 * 12 * mult).toFixed(1));
    const vacancyChange = -parseFloat((scale / 2800 * 54 * mult).toFixed(1));
    const budgetKes = Math.round(scale * 280_000 * years);
    const learnersBenefited = Math.round(scale * 45);
    result = {
      headline: `${scale.toLocaleString()} teachers redeployed to high-vacancy areas of ${region.label}`,
      metrics: [
        { label: "Teacher Vacancy Rate (ASAL)", before: "54%", after: `${Math.max(0, 54 + vacancyChange).toFixed(1)}%`, change: vacancyChange, unit: "pp", direction: "positive" },
        { label: "NER Improvement", before: `${region.ner}%`, after: `${Math.min(100, region.ner + nerChange).toFixed(1)}%`, change: nerChange, unit: "pp", direction: "positive" },
        { label: "Attrition Rate", before: "7.1%", after: `${(7.1 + attritionChange).toFixed(2)}%`, change: attritionChange, unit: "pp", direction: "positive" },
        { label: "Annual Salary Budget", before: "—", after: `KES ${(budgetKes / 1e9).toFixed(2)}B`, change: budgetKes, unit: "KES", direction: "negative" },
      ],
      budgetKes,
      learnersBenefited,
      riskLevel: scale >= 2500 ? "high" : "medium",
      confidence: "medium",
      assumptions: [
        `TSC average basic salary KES 280,000/year — hardship allowance not included in baseline`,
        `ASAL hardship allowance: additional KES 84,000/year recommended to achieve redeployment consent`,
        `79% historical refusal rate — consent mechanism and incentive package required`,
        `${(mult * 100).toFixed(0)}% of teachers deployed and operational within ${timelineLabel[timelineId]}`,
      ],
      keyRisks: [
        "79% historical refusal rate requires compulsory redeployment powers or substantial incentive uplift",
        "Housing provision in ASAL counties critical for teacher retention post-redeployment",
        scale >= 2500 ? "Mass redeployment may destabilise surplus-region staffing if not carefully phased" : "Phased approach manageable within TSC deployment capacity",
      ],
    };
  } else if (interventionType === "enrollment-growth") {
    const capacityChange = -parseFloat((scale * 0.62 * mult).toFixed(1));
    const ghostSchoolsCleared = Math.round(scale * 2.47 * mult);
    const financialRecovery = Math.round((scale / 100) * 428_000_000 * mult);
    const newUtilization = Math.max(45, parseFloat((region.utilization + capacityChange).toFixed(1)));
    result = {
      headline: `${scale}% enrollment verification target reduces ghost school exposure and capacity inflation`,
      metrics: [
        { label: "Capacity Utilization", before: `${region.utilization}%`, after: `${newUtilization}%`, change: capacityChange, unit: "pp", direction: capacityChange < 0 ? "positive" : "negative" },
        { label: "Ghost Schools Cleared", before: "247", after: `${Math.max(0, 247 - ghostSchoolsCleared)}`, change: -ghostSchoolsCleared, unit: "", direction: "positive" },
        { label: "Capitation Recovery", before: "—", after: `KES ${(financialRecovery / 1e6).toFixed(0)}M`, change: financialRecovery, unit: "KES", direction: "positive" },
        { label: "Implementation Cost", before: "—", after: `KES ${(scale * 12_000_000 / 1e6).toFixed(0)}M`, change: scale * 12_000_000, unit: "KES", direction: "negative" },
      ],
      budgetKes: scale * 12_000_000,
      learnersBenefited: Math.round((scale / 100) * region.enrolled),
      riskLevel: scale >= 15 ? "high" : "medium",
      confidence: scale <= 10 ? "high" : "medium",
      assumptions: [
        `NEMIS verification capacity scaled to handle ${(scale / 100 * region.enrolled).toFixed(0)} additional record reviews`,
        `Graduated phase-in: ${scale}% reduction target over ${timelineLabel[timelineId]}`,
        `County education officers trained and equipped for verification rounds`,
        `Legal framework for de-registration of confirmed ghost schools in place`,
      ],
      keyRisks: [
        "Political resistance from counties with high ghost school concentration — 14 counties at risk",
        scale >= 15 ? "Aggressive target may affect legitimate small schools misidentified as ghosts" : "Targeted approach minimises misidentification risk",
        "Capitation freeze may disrupt genuine learner services during transition period",
      ],
    };
  } else if (interventionType === "capitation-premium") {
    const learnersTargeted = regionId === "national" ? 1842000 : region.enrolled;
    const budgetKes = Math.round(scale * learnersTargeted);
    const nerChange = parseFloat((scale / 4600 * 12 * mult).toFixed(1));
    const attritionChange = -parseFloat((scale / 4600 * 2.1 * mult).toFixed(2));
    const gpiChange = parseFloat((scale / 4600 * 0.18 * mult).toFixed(3));
    result = {
      headline: `KES ${scale.toLocaleString()} capitation premium per ASAL learner — ${region.label}`,
      metrics: [
        { label: "NER Improvement (ASAL)", before: `${region.ner}%`, after: `${Math.min(100, region.ner + nerChange).toFixed(1)}%`, change: nerChange, unit: "pp", direction: "positive" },
        { label: "GPI Change", before: "0.42", after: (0.42 + gpiChange).toFixed(3), change: gpiChange, unit: "", direction: "positive" },
        { label: "Attrition Change", before: "7.1%", after: `${(7.1 + attritionChange).toFixed(2)}%`, change: attritionChange, unit: "pp", direction: "positive" },
        { label: "Annual Budget Required", before: "—", after: `KES ${(budgetKes / 1e9).toFixed(2)}B`, change: budgetKes, unit: "KES", direction: "negative" },
      ],
      budgetKes,
      learnersBenefited: learnersTargeted,
      riskLevel: "low",
      confidence: scale === 4600 ? "high" : "medium",
      assumptions: [
        `ASAL learner count: ${learnersTargeted.toLocaleString()} (NEMIS verified)`,
        `Premium paid annually via IFMIS direct to county schools`,
        `County education departments as implementing agents with quarterly reporting`,
        `Equalization Fund legislative amendment required for sustainable premium`,
      ],
      keyRisks: [
        "Treasury budget envelope constraint — requires KES " + (budgetKes / 1e9).toFixed(1) + "B incremental in FY2024/25",
        "County-level fiduciary risk — robust accountability mechanism required",
        "Premium must be sustained for 3+ years to achieve NER and attrition impact",
      ],
    };
  } else if (interventionType === "girls-bursary") {
    const girls = scale;
    const budgetKes = Math.round(girls * 15_000 * years);
    const gpiChange = parseFloat((girls / 284000 * 0.40 * mult).toFixed(3));
    const transitionChange = parseFloat((girls / 284000 * 26 * mult).toFixed(1));
    const attritionChange = -parseFloat((girls / 284000 * 8 * mult).toFixed(2));
    result = {
      headline: `KES 15,000/year bursary for ${girls.toLocaleString()} ASAL girls — ${region.label}`,
      metrics: [
        { label: "GPI Improvement", before: "0.42", after: Math.min(1.0, 0.42 + gpiChange).toFixed(3), change: gpiChange, unit: "", direction: "positive" },
        { label: "Transition Rate Gain", before: "42%", after: `${Math.min(100, 42 + transitionChange).toFixed(1)}%`, change: transitionChange, unit: "pp", direction: "positive" },
        { label: "Attrition Change", before: "7.1%", after: `${(7.1 + attritionChange).toFixed(2)}%`, change: attritionChange, unit: "pp", direction: "positive" },
        { label: "Total Programme Cost", before: "—", after: `KES ${(budgetKes / 1e9).toFixed(2)}B`, change: budgetKes, unit: "KES", direction: "negative" },
      ],
      budgetKes,
      learnersBenefited: girls,
      riskLevel: "low",
      confidence: "high",
      assumptions: [
        `KES 15,000/girl/year — disbursed per term via M-Pesa to household`,
        `School coordinator verification mechanism in place — quarterly audits`,
        `Conditionality: continued enrollment and 80% attendance threshold`,
        `${(mult * 100).toFixed(0)}% rollout achieved within ${timelineLabel[timelineId]}`,
      ],
      keyRisks: [
        "Bursary diversion risk — requires M-Pesa-to-household direct payment protocol",
        girls < 284000 ? "Partial coverage may create inequity between targeted and non-targeted girls in same sub-county" : "Full ASAL coverage eliminates targeting inequity",
        "Conditionality design requires careful M&E to avoid punitive unintended consequences",
      ],
    };
  }

  res.json({
    interventionType, regionId, scaleId, timelineId,
    regionLabel: region.label,
    ...result,
    generatedAt: new Date().toISOString(),
  });
});

// ─── Policy Scenarios ─────────────────────────────────────────────────────────

router.get("/scenarios", (_req, res) => {
  res.json([
    {
      id: "sc-001",
      name: "Verified Enrollment Capitation Model",
      description: "Transition capitation basis from self-reported enrollment to NEMIS-verified figures only",
      lever: "Funding Policy",
      category: "funding",
      parameterChange: "Replace enrollment self-reporting with NEMIS-verified figures from Jan 2025",
      projectedImpact: "Recovery of KES 3.2B annually; 94.8% reduction in ghost school capitation exposure",
      affectedLearners: 10234567,
      budgetImpact: -4280000000,
      confidence: "high",
      implementationYears: 2,
      tradeoffs: "2-year transition cost; political resistance from 14 benefiting counties",
      impactMetrics: [
        { label: "Annual Recovery", value: "KES 3.2B", direction: "positive" },
        { label: "Ghost Exposure Reduction", value: "94.8%", direction: "positive" },
        { label: "Transition Cost", value: "KES 420M", direction: "negative" },
      ],
      assumptions: "NEMIS data quality maintained at ≥82%; field verification capacity scaled up",
      createdDate: "2024-01-15",
    },
    {
      id: "sc-002",
      name: "ASAL Infrastructure Emergency Package",
      description: "Targeted classroom construction and teacher deployment in 84 underserved ASAL sub-counties",
      lever: "Infrastructure + Deployment",
      category: "equity",
      parameterChange: "1,240 new classrooms + 2,800 additional teachers in ASAL counties over 3 years",
      projectedImpact: "Reduce ASAL overcrowding by 48%; improve NER by 12pp; reduce dropout by 8pp",
      affectedLearners: 1842000,
      budgetImpact: -18400000000,
      confidence: "medium",
      implementationYears: 3,
      tradeoffs: "High capital requirement; teacher recruitment against 79% refusal rate requires incentive package",
      impactMetrics: [
        { label: "NER Improvement", value: "+12pp", direction: "positive" },
        { label: "Dropout Reduction", value: "-8pp", direction: "positive" },
        { label: "Beneficiaries", value: "1.84M", direction: "positive" },
        { label: "3-Year Cost", value: "KES 18.4B", direction: "negative" },
      ],
      assumptions: "NG-CDF co-funding of 30%; teacher hardship allowance increased to 75% of basic salary",
      createdDate: "2024-01-18",
    },
    {
      id: "sc-003",
      name: "ICT Graduate Pipeline Expansion",
      description: "Expand ICT and data science program capacity in top 5 public universities by 40%",
      lever: "Capacity Expansion",
      category: "skills",
      parameterChange: "Add 2,400 ICT/data science seats annually across 5 universities from Sep 2024",
      projectedImpact: "Close 31% of ICT skills gap within 4 years; reduce annual software shortage by 3,800",
      affectedLearners: 9600,
      budgetImpact: -4800000000,
      confidence: "medium",
      implementationYears: 4,
      tradeoffs: "4-year lead time before graduates enter workforce; faculty recruitment bottleneck",
      impactMetrics: [
        { label: "Skills Gap Closure", value: "31%", direction: "positive" },
        { label: "Annual Grad Addition", value: "2,400", direction: "positive" },
        { label: "4-Year Cost", value: "KES 4.8B", direction: "negative" },
      ],
      assumptions: "Industry co-funding of 20% via tech sector levy; curricula updated to meet SAI standards",
      createdDate: "2024-01-20",
    },
    {
      id: "sc-004",
      name: "Girls Retention Bursary — ASAL Focus",
      description: "Universal secondary bursary for all girls in ASAL counties — unconditional, term-based",
      lever: "Equity Targeting",
      category: "equity",
      parameterChange: "KES 15,000/girl/year bursary in 47 ASAL sub-counties from Jan 2025",
      projectedImpact: "Girls' secondary transition rate: 42% → 68% over 3 years in ASAL",
      affectedLearners: 284000,
      budgetImpact: -4260000000,
      confidence: "high",
      implementationYears: 3,
      tradeoffs: "Requires robust M&E to prevent bursary diversion; conditionality debate",
      impactMetrics: [
        { label: "GPI Improvement (ASAL)", value: "0.58 → 0.82", direction: "positive" },
        { label: "Transition Rate Gain", value: "+26pp", direction: "positive" },
        { label: "Annual Cost", value: "KES 4.26B", direction: "negative" },
        { label: "Beneficiaries", value: "284,000 girls", direction: "positive" },
      ],
      assumptions: "Payment via M-Pesa to household; school coordinator verification mechanism in place",
      createdDate: "2024-01-25",
    },
    {
      id: "sc-005",
      name: "NEMIS-KUCCPS Real-Time Enrollment Link",
      description: "Establish real-time API linkage between KUCCPS placement system and NEMIS enrollment confirmation",
      lever: "System Integration",
      category: "integrity",
      parameterChange: "Bi-directional API integration — enrollment confirmation within 72h of placement acceptance",
      projectedImpact: "Eliminate 7,420 placement leakage cases; recover KES 148M HELB disbursements",
      affectedLearners: 7420,
      budgetImpact: -48000000,
      confidence: "high",
      implementationYears: 1,
      tradeoffs: "Requires KUCCPS API upgrade; data sharing MoU between MoE and HE department",
      impactMetrics: [
        { label: "Leakage Eliminated", value: "7,420 cases", direction: "positive" },
        { label: "HELB Recovery", value: "KES 148M", direction: "positive" },
        { label: "Integration Cost", value: "KES 48M", direction: "negative" },
      ],
      assumptions: "KUCCPS API available within 6 months; NEMIS enrollment module upgraded",
      createdDate: "2024-01-28",
    },
    {
      id: "sc-006",
      name: "ASAL Capitation Premium — FY2024/25",
      description: "Introduce KES 4,600/learner top-up for all ASAL school learners in annual capitation cycle",
      lever: "Funding Equity",
      category: "equity",
      parameterChange: "ASAL capitation rate: current KES 3,100–3,800 → target KES 7,700–8,400 with premium",
      projectedImpact: "Close 56% of ASAL-high-equity funding gap; improve ASAL equity index by 12 points",
      affectedLearners: 1320000,
      budgetImpact: -6072000000,
      confidence: "high",
      implementationYears: 1,
      tradeoffs: "Requires Equalization Fund legislative change; Treasury approval for KES 6.1B incremental",
      impactMetrics: [
        { label: "Funding Gap Closure", value: "56%", direction: "positive" },
        { label: "Equity Index Gain", value: "+12 pts", direction: "positive" },
        { label: "Beneficiaries", value: "1.32M learners", direction: "positive" },
        { label: "Annual Cost", value: "KES 6.1B", direction: "negative" },
      ],
      assumptions: "Disbursement via IFMIS; county education departments as implementing agents",
      createdDate: "2024-01-26",
    },
  ]);
});

// ─── Decision Log ─────────────────────────────────────────────────────────────

const decisions = [
  {
    id: "ed-001", title: "Freeze Capitation — Kwale Ghost School (NEMIS 14729)",
    briefId: "eb-001", decisionTaken: "Immediate freeze of capitation for NEMIS ID 14729 pending field investigation and audit",
    decidedBy: "PS, Basic Education", decidedByTitle: "Principal Secretary",
    decisionDate: "2024-01-30", implementationStatus: "in_progress",
    expectedOutcome: "Prevent KES 2.3M disbursement; establish precedent for fraud response protocol",
    auditTrail: [
      { timestamp: "2024-01-29T08:00Z", actor: "Intelligence Unit", action: "Alert generated — ghost school flag" },
      { timestamp: "2024-01-30T10:30Z", actor: "PS, Basic Education", action: "Decision taken — freeze issued" },
      { timestamp: "2024-01-30T14:00Z", actor: "Capitation Dept", action: "IFMIS disbursement hold applied" },
    ],
    linkedKPIs: ["kpi-04"], linkedScenario: null,
  },
  {
    id: "ed-002", title: "Ghost School Field Verification Campaign — Top 25 Cases",
    briefId: "eb-001", decisionTaken: "Commission county-level field teams to verify top 25 flagged ghost school cases before March disbursement",
    decidedBy: "Director, Education Planning", decidedByTitle: "Director General",
    decisionDate: "2024-01-31", implementationStatus: "in_progress",
    expectedOutcome: "Verify or clear 25 cases; recover or prevent KES 84M in fraudulent payments",
    auditTrail: [
      { timestamp: "2024-01-31T09:00Z", actor: "Director, Education Planning", action: "Decision issued — field verification mandate" },
      { timestamp: "2024-02-01T11:00Z", actor: "County Education Directors", action: "Field teams assigned — 47 counties notified" },
    ],
    linkedKPIs: ["kpi-04"], linkedScenario: null,
  },
  {
    id: "ed-003", title: "Mombasa Infrastructure Emergency Response",
    briefId: "eb-002", decisionTaken: "Allocate emergency infrastructure fund of KES 420M for prefabricated classrooms in top 23 overcrowded Mombasa schools",
    decidedBy: "Cabinet Secretary, Education", decidedByTitle: "Cabinet Secretary",
    decisionDate: "2024-01-15", implementationStatus: "completed",
    expectedOutcome: "Reduce average class size from 68 to 45 within 6 months",
    auditTrail: [
      { timestamp: "2024-01-14T14:00Z", actor: "Intelligence Unit", action: "Capacity crisis brief circulated" },
      { timestamp: "2024-01-15T11:00Z", actor: "CS, Education", action: "Emergency allocation approved — KES 420M" },
      { timestamp: "2024-01-18T09:00Z", actor: "Infrastructure Dept", action: "BoQ completed — procurement initiated" },
      { timestamp: "2024-03-02T16:00Z", actor: "Infrastructure Dept", action: "Construction completed — 23 schools" },
    ],
    linkedKPIs: ["kpi-03"], linkedScenario: null,
  },
  {
    id: "ed-004", title: "Approve ASAL Girls Retention Bursary Programme",
    briefId: "eb-004", decisionTaken: "Direct Treasury to include KES 4.26B/year ASAL girls bursary in FY2024/25 budget envelope",
    decidedBy: "PS, Basic Education", decidedByTitle: "Principal Secretary",
    decisionDate: "2024-01-20", implementationStatus: "pending",
    expectedOutcome: "Girls' ASAL secondary transition rate from 42% to 68% over 3 years",
    auditTrail: [
      { timestamp: "2024-01-15T10:00Z", actor: "Intelligence Unit", action: "Treasury note circulated — ASAL funding gap" },
      { timestamp: "2024-01-20T14:00Z", actor: "PS, Basic Education", action: "Decision to submit budget request to Treasury" },
    ],
    linkedKPIs: ["kpi-09"], linkedScenario: "sc-004",
  },
];

router.get("/decisions", (_req, res) => {
  const enriched = decisions.map(d => ({
    ...d,
    implementationStatus: decisionStatusStore[d.id] ?? d.implementationStatus,
  }));
  res.json(enriched);
});

router.patch("/decisions/:id/status", (req, res) => {
  const { id } = req.params;
  const { implementationStatus } = req.body as { implementationStatus: string };
  decisionStatusStore[id] = implementationStatus;
  const decision = decisions.find(d => d.id === id);
  res.json({ ...(decision ?? { id }), implementationStatus });
});

export default router;
