import { Router } from "express";

const router = Router();

const integrationStats = {
  totalPipelines: 14,
  activePipelines: 11,
  failedPipelines: 2,
  warningPipelines: 1,
  avgSuccessRate: 94.3,
  datasetsIngested: 47,
  avgDataQualityScore: 87.2,
  totalRecordsProcessed: 4284700,
  slaBreaches: 3,
  lastFullRunDate: "2024-01-30T02:15:00Z",
};

const pipelines = [
  {
    id: "pip-001", name: "NEMIS Enrollment Daily Sync", source: "NEMIS", layer: "Bronze → Silver",
    schedule: "Daily 01:00 EAT", status: "success", lastRunAt: "2024-01-30T01:08:34Z",
    duration: 142, recordsProcessed: 1240000, recordsFailed: 312, successRate: 99.97,
    latencyMs: 142000, slaTargetMin: 180, slaStatus: "within_sla",
    description: "Full enrollment snapshot ingestion from NEMIS API and SFTP fallback. Includes learner records, grade transitions, and school codes.",
    owner: "Data Engineering – Enrollment",
  },
  {
    id: "pip-002", name: "NEMIS Cohort Tracker", source: "NEMIS", layer: "Silver → Gold",
    schedule: "Weekly Mon 03:00 EAT", status: "success", lastRunAt: "2024-01-29T03:22:11Z",
    duration: 88, recordsProcessed: 420000, recordsFailed: 0, successRate: 100,
    latencyMs: 88000, slaTargetMin: 120, slaStatus: "within_sla",
    description: "Cohort-level aggregation and transition rate computation. Feeds Attrition & Transition module.",
    owner: "Data Engineering – Transitions",
  },
  {
    id: "pip-003", name: "KUCCPS Placement API Ingestion", source: "KUCCPS", layer: "Bronze → Gold",
    schedule: "Post-cycle trigger", status: "success", lastRunAt: "2024-01-15T08:45:02Z",
    duration: 34, recordsProcessed: 96800, recordsFailed: 44, successRate: 99.95,
    latencyMs: 34000, slaTargetMin: 60, slaStatus: "within_sla",
    description: "Placement and offer-acceptance data from KUCCPS API. Feeds University Placement module.",
    owner: "Data Engineering – Placement",
  },
  {
    id: "pip-004", name: "TSC Teacher Deployment Sync", source: "TSC", layer: "Bronze → Silver",
    schedule: "Daily 02:30 EAT", status: "warning", lastRunAt: "2024-01-30T02:41:18Z",
    duration: 67, recordsProcessed: 312000, recordsFailed: 4820, successRate: 98.46,
    latencyMs: 67000, slaTargetMin: 90, slaStatus: "within_sla",
    description: "Teacher deployment records from TSC. High failure rate on Turkana and Wajir county sub-extracts due to schema drift. Under investigation.",
    owner: "Data Engineering – Staffing",
  },
  {
    id: "pip-005", name: "Treasury/IFMIS Disbursements", source: "IFMIS", layer: "Bronze → Silver",
    schedule: "Daily 04:00 EAT", status: "failed", lastRunAt: "2024-01-30T04:03:55Z",
    duration: 0, recordsProcessed: 0, recordsFailed: 0, successRate: 0,
    latencyMs: 0, slaTargetMin: 60, slaStatus: "sla_breached",
    description: "Capitation and grants disbursement data from Treasury IFMIS. Pipeline failed due to IFMIS API authentication token expiry. Ticket raised with Treasury ICT.",
    owner: "Data Engineering – Finance",
  },
  {
    id: "pip-006", name: "Institution MIS Nightly Sync", source: "Institution MIS", layer: "Bronze → Silver",
    schedule: "Nightly 23:30 EAT", status: "success", lastRunAt: "2024-01-29T23:48:00Z",
    duration: 211, recordsProcessed: 32847, recordsFailed: 0, successRate: 100,
    latencyMs: 211000, slaTargetMin: 300, slaStatus: "within_sla",
    description: "School capacity, infrastructure, and enrollment figures from institution-level MIS returns. Covers all 32,847 registered institutions.",
    owner: "Data Engineering – Capacity",
  },
  {
    id: "pip-007", name: "Geospatial Boundaries Refresh", source: "IEBC / KNBS", layer: "Bronze → Gold",
    schedule: "Monthly 1st 00:00 EAT", status: "success", lastRunAt: "2024-01-01T00:14:22Z",
    duration: 18, recordsProcessed: 47, recordsFailed: 0, successRate: 100,
    latencyMs: 18000, slaTargetMin: 30, slaStatus: "within_sla",
    description: "County, sub-county, and ward boundary shapefiles from IEBC. Used for equity mapping and geospatial analysis.",
    owner: "Data Engineering – Geospatial",
  },
  {
    id: "pip-008", name: "School GPS Coordinates Sync", source: "MoE Registry", layer: "Bronze → Gold",
    schedule: "Weekly Sun 01:00 EAT", status: "success", lastRunAt: "2024-01-28T01:33:07Z",
    duration: 12, recordsProcessed: 32847, recordsFailed: 214, successRate: 99.35,
    latencyMs: 12000, slaTargetMin: 20, slaStatus: "within_sla",
    description: "GPS coordinates for all registered schools from MoE school registry. Missing coordinates flagged for field data collection.",
    owner: "Data Engineering – Geospatial",
  },
  {
    id: "pip-009", name: "Enrollment Anomaly Detector", source: "NEMIS / Gold", layer: "Gold → Intelligence",
    schedule: "Daily 06:00 EAT", status: "success", lastRunAt: "2024-01-30T06:10:44Z",
    duration: 55, recordsProcessed: 1240000, recordsFailed: 0, successRate: 100,
    latencyMs: 55000, slaTargetMin: 90, slaStatus: "within_sla",
    description: "Business-rule engine applying 47 anomaly detection rules to Gold enrollment layer. Outputs anomaly flags to Module 01.",
    owner: "Data Science – Integrity",
  },
  {
    id: "pip-010", name: "Cross-System Reconciliation Job", source: "Gold Layer", layer: "Gold → Intelligence",
    schedule: "Daily 07:00 EAT", status: "success", lastRunAt: "2024-01-30T07:22:19Z",
    duration: 92, recordsProcessed: 2840000, recordsFailed: 0, successRate: 100,
    latencyMs: 92000, slaTargetMin: 120, slaStatus: "within_sla",
    description: "Cross-system entity matching and confidence scoring across NEMIS, KUCCPS, TSC, and IFMIS. Feeds Module 06.",
    owner: "Data Science – Reconciliation",
  },
  {
    id: "pip-011", name: "Funding Variance Compute", source: "IFMIS / NEMIS Gold", layer: "Gold → Intelligence",
    schedule: "Daily 07:30 EAT", status: "failed", lastRunAt: "2024-01-30T07:31:02Z",
    duration: 0, recordsProcessed: 0, recordsFailed: 0, successRate: 0,
    latencyMs: 0, slaTargetMin: 60, slaStatus: "sla_breached",
    description: "Blocked by pip-005 (IFMIS failure). Capitation variance computation suspended until IFMIS disbursement data is available.",
    owner: "Data Engineering – Finance",
  },
  {
    id: "pip-012", name: "Ghost Detection Scoring", source: "Gold Layer", layer: "Gold → Intelligence",
    schedule: "Daily 06:45 EAT", status: "success", lastRunAt: "2024-01-30T06:58:33Z",
    duration: 38, recordsProcessed: 32847, recordsFailed: 0, successRate: 100,
    latencyMs: 38000, slaTargetMin: 60, slaStatus: "within_sla",
    description: "Composite ghost-school risk scoring using enrollment, teacher presence, GPS, and activity signals. Feeds Module 04.",
    owner: "Data Science – Ghost Detection",
  },
  {
    id: "pip-013", name: "Skills & Labor Signal Ingestion", source: "KNBS / KIPPRA", layer: "Bronze → Silver",
    schedule: "Monthly 5th 02:00 EAT", status: "success", lastRunAt: "2024-01-05T02:44:18Z",
    duration: 24, recordsProcessed: 1840, recordsFailed: 0, successRate: 100,
    latencyMs: 24000, slaTargetMin: 45, slaStatus: "within_sla",
    description: "Labor market demand signals from KNBS surveys and KIPPRA economic reports. Feeds Skills & Workforce module.",
    owner: "Data Engineering – Skills",
  },
  {
    id: "pip-014", name: "Data Quality Scoring Engine", source: "All Gold Layers", layer: "Gold → Catalog",
    schedule: "Daily 08:00 EAT", status: "success", lastRunAt: "2024-01-30T08:04:51Z",
    duration: 29, recordsProcessed: 47, recordsFailed: 0, successRate: 100,
    latencyMs: 29000, slaTargetMin: 45, slaStatus: "within_sla",
    description: "Automated computation of completeness, accuracy, timeliness, and consistency scores for all 47 datasets in the Gold catalog.",
    owner: "Data Governance",
  },
];

const catalog = [
  {
    id: "cat-001", name: "Learner (Canonical)", source: "NEMIS", layer: "Gold",
    description: "Tokenized canonical learner record. De-identified, deduplicated, and standardized from NEMIS enrollment extracts.",
    owner: "Data Governance – Enrollment", totalFields: 34, keyFields: ["learner_token_id", "school_code", "grade", "gender", "county_code"],
    refreshFrequency: "Daily", lastUpdated: "2024-01-30", qualityScore: 94.1,
    lineage: "NEMIS API → Bronze (raw_learners) → Silver (std_learners) → Gold (learner)",
    steward: "J. Kamau, Data Integrity",
    tags: ["PII-tokenized", "enrollment", "NEMIS"],
  },
  {
    id: "cat-002", name: "Institution Registry", source: "MoE Registry", layer: "Gold",
    description: "Master list of all 32,847 registered institutions with GPS, type, ownership, and operational status.",
    owner: "Data Governance – Infrastructure", totalFields: 28, keyFields: ["nemis_school_code", "name", "county", "type", "gps_lat", "gps_lon"],
    refreshFrequency: "Weekly", lastUpdated: "2024-01-28", qualityScore: 97.3,
    lineage: "MoE Registry SFTP → Bronze (raw_institutions) → Gold (institution_registry)",
    steward: "A. Wanjiru, Infrastructure Data",
    tags: ["school-registry", "geospatial", "reference"],
  },
  {
    id: "cat-003", name: "Program Taxonomy", source: "KUCCPS / MoE", layer: "Gold",
    description: "Standardized program and qualification taxonomy across TVET, university, and secondary levels.",
    owner: "Data Governance – Placement", totalFields: 19, keyFields: ["program_code", "name", "level", "sector", "qualification_type"],
    refreshFrequency: "Quarterly", lastUpdated: "2024-01-15", qualityScore: 92.4,
    lineage: "KUCCPS API → Bronze (raw_programs) → Silver (std_programs) → Gold (program_taxonomy)",
    steward: "M. Odhiambo, Placement Data",
    tags: ["KUCCPS", "programs", "TVET", "university"],
  },
  {
    id: "cat-004", name: "Cohort (Annual)", source: "NEMIS", layer: "Gold",
    description: "Annual learner cohort snapshots tracking progression from Grade 1 through secondary completion.",
    owner: "Data Governance – Transitions", totalFields: 22, keyFields: ["cohort_year", "school_code", "grade", "county", "gender", "count"],
    refreshFrequency: "Weekly", lastUpdated: "2024-01-29", qualityScore: 89.6,
    lineage: "NEMIS Cohort Extract → Bronze → Silver (std_cohorts) → Gold (cohort_annual)",
    steward: "F. Otieno, Transitions Data",
    tags: ["cohorts", "attrition", "transitions"],
  },
  {
    id: "cat-005", name: "Funding Event (Capitation)", source: "Treasury/IFMIS", layer: "Silver",
    description: "Term-by-term capitation disbursement events per institution. Currently in Silver (blocked from Gold by IFMIS outage).",
    owner: "Data Governance – Finance", totalFields: 16, keyFields: ["school_code", "term", "year", "amount_disbursed", "disbursement_date"],
    refreshFrequency: "Per disbursement", lastUpdated: "2024-01-29", qualityScore: 76.2,
    lineage: "IFMIS API → Bronze (raw_disbursements) → Silver (std_funding_events) → [Gold: BLOCKED]",
    steward: "P. Njoroge, Finance Data",
    tags: ["funding", "IFMIS", "capitation", "stale"],
  },
  {
    id: "cat-006", name: "Teacher Deployment", source: "TSC", layer: "Silver",
    description: "TSC teacher deployment records by school, subject, and term. Partial schema drift in ASAL counties flagged for remediation.",
    owner: "Data Governance – Staffing", totalFields: 24, keyFields: ["tsc_number", "school_code", "subject", "grade_band", "county", "deployment_date"],
    refreshFrequency: "Daily", lastUpdated: "2024-01-30", qualityScore: 82.1,
    lineage: "TSC SFTP → Bronze (raw_teachers) → Silver (std_teacher_deployment)",
    steward: "G. Muthoni, Staffing Data",
    tags: ["teachers", "TSC", "staffing"],
  },
  {
    id: "cat-007", name: "Geospatial Boundaries", source: "IEBC / KNBS", layer: "Gold",
    description: "Administrative boundary geometries for all 47 counties, 290 constituencies, and 1,450 wards.",
    owner: "Data Governance – Geospatial", totalFields: 8, keyFields: ["boundary_code", "name", "level", "parent_code", "geometry_wkt"],
    refreshFrequency: "Monthly", lastUpdated: "2024-01-01", qualityScore: 99.1,
    lineage: "IEBC Shapefile → Bronze (raw_boundaries) → Gold (geospatial_boundaries)",
    steward: "R. Chelimo, Geospatial Data",
    tags: ["geospatial", "boundaries", "reference"],
  },
  {
    id: "cat-008", name: "Placement Outcome", source: "KUCCPS / Institutions", layer: "Gold",
    description: "Post-placement outcomes: whether offered candidates enrolled, course changes, and deferral rates.",
    owner: "Data Governance – Placement", totalFields: 18, keyFields: ["kuccps_ref", "program_code", "institution_code", "outcome_status", "year"],
    refreshFrequency: "Post-cycle", lastUpdated: "2024-01-15", qualityScore: 88.7,
    lineage: "KUCCPS API + Institution Returns → Bronze → Gold (placement_outcome)",
    steward: "M. Odhiambo, Placement Data",
    tags: ["KUCCPS", "placements", "outcomes"],
  },
];

const qualityScores = [
  {
    id: "qs-001", dataset: "Learner (Canonical)", source: "NEMIS", layer: "Gold",
    completeness: 97.2, accuracy: 94.1, timeliness: 99.8, consistency: 95.4,
    overall: 94.1, trend: "stable", lastAssessed: "2024-01-30",
    issues: ["4.2k learner records missing valid county code", "0.8% DOB outside plausible range"],
    issueCount: 2,
  },
  {
    id: "qs-002", dataset: "Institution Registry", source: "MoE Registry", layer: "Gold",
    completeness: 99.1, accuracy: 97.8, timeliness: 97.3, consistency: 98.4,
    overall: 97.3, trend: "improving", lastAssessed: "2024-01-28",
    issues: ["214 institutions missing GPS coordinates"],
    issueCount: 1,
  },
  {
    id: "qs-003", dataset: "Teacher Deployment", source: "TSC", layer: "Silver",
    completeness: 84.2, accuracy: 81.9, timeliness: 82.1, consistency: 80.3,
    overall: 82.1, trend: "degrading", lastAssessed: "2024-01-30",
    issues: ["4,820 Turkana/Wajir records failed schema validation", "Subject field null for 12% of ASAL records", "Deployment dates inconsistent in 3.4% of records"],
    issueCount: 3,
  },
  {
    id: "qs-004", dataset: "Funding Event (Capitation)", source: "IFMIS", layer: "Silver",
    completeness: 72.3, accuracy: 79.1, timeliness: 58.4, consistency: 80.8,
    overall: 76.2, trend: "degrading", lastAssessed: "2024-01-30",
    issues: ["IFMIS pipeline failure — data stale by 1 day", "Term 3 2023 disbursements missing for 14 ASAL schools", "Amount precision mismatch between IFMIS and Treasury confirmation"],
    issueCount: 3,
  },
  {
    id: "qs-005", dataset: "Cohort (Annual)", source: "NEMIS", layer: "Gold",
    completeness: 91.2, accuracy: 90.4, timeliness: 93.8, consistency: 88.2,
    overall: 89.6, trend: "stable", lastAssessed: "2024-01-29",
    issues: ["Cohort 2020 Mandera data under-reported by ~8%", "1,240 transition records with mismatched grade sequences"],
    issueCount: 2,
  },
  {
    id: "qs-006", dataset: "Program Taxonomy", source: "KUCCPS", layer: "Gold",
    completeness: 94.8, accuracy: 93.2, timeliness: 88.4, consistency: 93.2,
    overall: 92.4, trend: "stable", lastAssessed: "2024-01-15",
    issues: ["18 TVET program codes not yet mapped to MoE taxonomy"],
    issueCount: 1,
  },
  {
    id: "qs-007", dataset: "Geospatial Boundaries", source: "IEBC/KNBS", layer: "Gold",
    completeness: 100, accuracy: 98.4, timeliness: 100, consistency: 98.8,
    overall: 99.1, trend: "stable", lastAssessed: "2024-01-01",
    issues: [],
    issueCount: 0,
  },
  {
    id: "qs-008", dataset: "Placement Outcome", source: "KUCCPS", layer: "Gold",
    completeness: 88.9, accuracy: 89.2, timeliness: 86.4, consistency: 90.4,
    overall: 88.7, trend: "improving", lastAssessed: "2024-01-15",
    issues: ["11% of deferred candidates missing final outcome flag", "2 institutions yet to submit cycle-3 confirmation"],
    issueCount: 2,
  },
];

router.get("/stats", (_req, res) => {
  res.json(integrationStats);
});

router.get("/pipelines", (_req, res) => {
  const { status, source } = _req.query;
  let result = [...pipelines];
  if (status && status !== "all") result = result.filter(p => p.status === status);
  if (source && source !== "all") result = result.filter(p => p.source === source);
  res.json(result);
});

router.patch("/pipelines/:id/rerun", (req, res) => {
  const pipeline = pipelines.find(p => p.id === req.params.id);
  if (!pipeline) return res.status(404).json({ error: "Pipeline not found" });
  pipeline.status = "running";
  setTimeout(() => { pipeline.status = "success"; pipeline.lastRunAt = new Date().toISOString(); }, 3000);
  res.json({ message: "Rerun triggered", pipeline });
});

router.get("/catalog", (_req, res) => {
  const { layer } = _req.query;
  let result = [...catalog];
  if (layer && layer !== "all") result = result.filter(c => c.layer.toLowerCase() === (layer as string).toLowerCase());
  res.json(result);
});

router.get("/quality", (_req, res) => {
  const { trend } = _req.query;
  let result = [...qualityScores];
  if (trend && trend !== "all") result = result.filter(q => q.trend === trend);
  result.sort((a, b) => a.overall - b.overall);
  res.json(result);
});

// ─── KUCCPS ───────────────────────────────────────────────────────────────────

const kuccpsStatus = {
  connectionName: "KUCCPS Placement API v2.1",
  endpoint: "https://api.kuccps.net/v2/placement",
  authMethod: "OAuth 2.0 Client Credentials",
  status: "connected",
  lastSync: "2024-11-14T08:45:02Z",
  nextScheduled: "Post-cycle trigger (Dec 2024)",
  totalRecordsIngested: 96844,
  recordsRejected: 44,
  dataFreshnessHours: 18,
  qualityScore: 94.8,
  pipeline: "pip-003",
  activeCycle: "2024 Main Admissions",
  cycleStatus: "Closed — Acceptance Phase",
  dataVersion: "2024.v3",
  fieldMapping: { sourceFields: 42, mappedFields: 41, unmapped: 1 },
  schemaDrift: false,
  schemaDriftFields: [],
  lastErrorDate: null,
  lastError: null,
};

const kuccpsPlacementByCounty = [
  { county: "Nairobi",   applicants: 42800, placed: 38240, unplaced: 4560,  placementRate: 89.3, acceptanceRate: 91.2, avgCutoff: 412, capacityUsed: 96.4 },
  { county: "Kiambu",    applicants: 18400, placed: 15820, unplaced: 2580,  placementRate: 86.0, acceptanceRate: 88.7, avgCutoff: 408, capacityUsed: 93.1 },
  { county: "Mombasa",   applicants: 14200, placed: 11940, unplaced: 2260,  placementRate: 84.1, acceptanceRate: 87.4, avgCutoff: 401, capacityUsed: 89.6 },
  { county: "Nakuru",    applicants: 13600, placed: 11420, unplaced: 2180,  placementRate: 83.9, acceptanceRate: 85.2, avgCutoff: 398, capacityUsed: 88.4 },
  { county: "Kisumu",    applicants: 12800, placed: 10480, unplaced: 2320,  placementRate: 81.9, acceptanceRate: 84.6, avgCutoff: 394, capacityUsed: 86.8 },
  { county: "Machakos",  applicants: 11200, placed:  9140, unplaced: 2060,  placementRate: 81.6, acceptanceRate: 83.9, avgCutoff: 391, capacityUsed: 85.2 },
  { county: "Kakamega",  applicants: 10800, placed:  8640, unplaced: 2160,  placementRate: 80.0, acceptanceRate: 82.1, avgCutoff: 388, capacityUsed: 84.0 },
  { county: "Garissa",   applicants:  4200, placed:  2940, unplaced: 1260,  placementRate: 70.0, acceptanceRate: 74.2, avgCutoff: 361, capacityUsed: 68.4 },
  { county: "Wajir",     applicants:  3600, placed:  2376, unplaced: 1224,  placementRate: 66.0, acceptanceRate: 70.8, avgCutoff: 354, capacityUsed: 62.1 },
  { county: "Mandera",   applicants:  3200, placed:  1984, unplaced: 1216,  placementRate: 62.0, acceptanceRate: 67.4, avgCutoff: 348, capacityUsed: 58.8 },
  { county: "Turkana",   applicants:  3800, placed:  2318, unplaced: 1482,  placementRate: 61.0, acceptanceRate: 65.9, avgCutoff: 342, capacityUsed: 56.2 },
  { county: "Samburu",   applicants:  1800, placed:  1044, unplaced:  756,  placementRate: 58.0, acceptanceRate: 63.1, avgCutoff: 338, capacityUsed: 52.4 },
];

const kuccpsPrograms = [
  { category: "Medicine & Health Sciences",    offered: 8420,  accepted: 7902,  acceptanceRate: 93.9, avgCutoff: 428, demandRatio: 3.4, counties: ["Nairobi", "Kiambu", "Mombasa"] },
  { category: "Engineering & Technology",      offered: 14800, accepted: 13580, acceptanceRate: 91.8, avgCutoff: 418, demandRatio: 2.8, counties: ["Nairobi", "Nakuru", "Kisumu"] },
  { category: "Education & Teacher Training",  offered: 22400, accepted: 20160, acceptanceRate: 90.0, avgCutoff: 391, demandRatio: 1.6, counties: ["Kakamega", "Kisumu", "Machakos"] },
  { category: "Business & Commerce",           offered: 18600, accepted: 16182, acceptanceRate: 87.0, avgCutoff: 382, demandRatio: 2.1, counties: ["Nairobi", "Mombasa", "Kiambu"] },
  { category: "Law & Governance",             offered:  4200, accepted:  3654, acceptanceRate: 87.0, avgCutoff: 421, demandRatio: 4.2, counties: ["Nairobi", "Kisumu"] },
  { category: "Agriculture & Veterinary",      offered:  9600, accepted:  7680, acceptanceRate: 80.0, avgCutoff: 374, demandRatio: 1.2, counties: ["Machakos", "Nakuru", "Meru"] },
  { category: "Arts & Social Sciences",        offered: 12400, accepted:  8680, acceptanceRate: 70.0, avgCutoff: 362, demandRatio: 0.9, counties: ["Nairobi", "Mombasa"] },
  { category: "Science & Pure Sciences",       offered:  6800, accepted:  4420, acceptanceRate: 65.0, avgCutoff: 396, demandRatio: 1.1, counties: ["Nairobi", "Kiambu"] },
];

const kuccpsReconciliation = [
  { issue: "Learners placed but KCSE record absent in NEMIS", count: 218, severity: "critical", status: "under_review" },
  { issue: "Placement county differs from NEMIS school county (cross-county movement)", count: 4842, severity: "info", status: "expected" },
  { issue: "Acceptance recorded but no Form 4 exit in NEMIS (timing lag)", count: 1124, severity: "warning", status: "investigating" },
  { issue: "Duplicate KUCCPS ref — same learner placed in two programs", count: 44, severity: "critical", status: "corrected" },
  { issue: "Accepted placement without verified KCSE grade match", count: 382, severity: "high", status: "under_review" },
];

// ─── TSC ─────────────────────────────────────────────────────────────────────

const tscStatus = {
  connectionName: "TSC Human Resource Management System v3.4",
  endpoint: "https://hrms.tsc.go.ke/api/v3/deployment",
  authMethod: "API Key + IP Whitelist",
  status: "warning",
  warningMessage: "Schema drift detected in Turkana & Wajir county sub-extracts (field: `station_code` → null for 1,240 records). Ticket TSC-ICT-2024-0891 open.",
  lastSync: "2024-11-14T02:41:18Z",
  nextScheduled: "Daily 02:30 EAT",
  totalRecordsIngested: 312000,
  recordsRejected: 4820,
  dataFreshnessHours: 2,
  qualityScore: 91.4,
  pipeline: "pip-004",
  schemaDrift: true,
  schemaDriftFields: ["station_code (Turkana)", "station_code (Wajir)", "posting_ref (Mandera)"],
  lastError: "NULL station_code for 1,240 records — counties: Turkana (842), Wajir (398)",
  lastErrorDate: "2024-11-14T02:41:18Z",
  fieldMapping: { sourceFields: 58, mappedFields: 55, unmapped: 3 },
};

const tscDeploymentByCounty = [
  { county: "Nairobi",   approved: 32400, deployed: 31820, gap:   580, gapPct:  1.8, ptr: 28.4, requiredPtr: 40, shortfall:     0, subject_gaps: [] },
  { county: "Kiambu",    approved: 18200, deployed: 17940, gap:   260, gapPct:  1.4, ptr: 30.1, requiredPtr: 40, shortfall:     0, subject_gaps: [] },
  { county: "Nakuru",    approved: 14400, deployed: 14040, gap:   360, gapPct:  2.5, ptr: 32.8, requiredPtr: 40, shortfall:     0, subject_gaps: ["Mathematics"] },
  { county: "Mombasa",   approved: 12600, deployed: 12180, gap:   420, gapPct:  3.3, ptr: 33.6, requiredPtr: 40, shortfall:     0, subject_gaps: ["Sciences"] },
  { county: "Kisumu",    approved: 11800, deployed: 11240, gap:   560, gapPct:  4.7, ptr: 35.2, requiredPtr: 40, shortfall:     0, subject_gaps: ["Mathematics", "Sciences"] },
  { county: "Kakamega",  approved: 14200, deployed: 12920, gap:  1280, gapPct:  9.0, ptr: 38.1, requiredPtr: 40, shortfall:   482, subject_gaps: ["Mathematics", "English"] },
  { county: "Machakos",  approved: 10800, deployed:  9720, gap:  1080, gapPct: 10.0, ptr: 39.8, requiredPtr: 40, shortfall:   420, subject_gaps: ["Sciences"] },
  { county: "Garissa",   approved:  4800, deployed:  3552, gap:  1248, gapPct: 26.0, ptr: 48.2, requiredPtr: 40, shortfall:  1248, subject_gaps: ["Mathematics", "Sciences", "English", "Kiswahili"] },
  { county: "Wajir",     approved:  4200, deployed:  2940, gap:  1260, gapPct: 30.0, ptr: 52.4, requiredPtr: 40, shortfall:  1260, subject_gaps: ["Mathematics", "Sciences", "English", "ICT"] },
  { county: "Mandera",   approved:  3800, deployed:  2508, gap:  1292, gapPct: 34.0, ptr: 56.8, requiredPtr: 40, shortfall:  1292, subject_gaps: ["Mathematics", "Sciences", "English", "Kiswahili", "ICT"] },
  { county: "Turkana",   approved:  4400, deployed:  2860, gap:  1540, gapPct: 35.0, ptr: 58.1, requiredPtr: 40, shortfall:  1540, subject_gaps: ["Mathematics", "Sciences", "English", "ICT", "Agriculture"] },
  { county: "Samburu",   approved:  2200, deployed:  1320, gap:   880, gapPct: 40.0, ptr: 62.4, requiredPtr: 40, shortfall:   880, subject_gaps: ["All Core Subjects"] },
];

const tscSubjectShortfalls = [
  { subject: "Mathematics",          national_gap: 8420, worstCounty: "Turkana", worstCountyGap: 1240, requiredTeachers: 48200, deployed: 39780, pctGap: 17.5 },
  { subject: "Sciences (Integrated)",national_gap: 7180, worstCounty: "Mandera", worstCountyGap: 980,  requiredTeachers: 41600, deployed: 34420, pctGap: 17.3 },
  { subject: "ICT / Computing",      national_gap: 6840, worstCounty: "Wajir",   worstCountyGap: 820,  requiredTeachers: 32400, deployed: 25560, pctGap: 21.1 },
  { subject: "English Language",     national_gap: 4220, worstCounty: "Samburu", worstCountyGap: 620,  requiredTeachers: 48200, deployed: 43980, pctGap:  8.8 },
  { subject: "Kiswahili",            national_gap: 3640, worstCounty: "Mandera", worstCountyGap: 740,  requiredTeachers: 48200, deployed: 44560, pctGap:  7.6 },
  { subject: "Agriculture",          national_gap: 3180, worstCounty: "Turkana", worstCountyGap: 560,  requiredTeachers: 28800, deployed: 25620, pctGap: 11.0 },
  { subject: "History & Government", national_gap: 2840, worstCounty: "Garissa", worstCountyGap: 480,  requiredTeachers: 32400, deployed: 29560, pctGap:  8.8 },
  { subject: "Art & Craft / Music",  national_gap: 5620, worstCounty: "Wajir",   worstCountyGap: 620,  requiredTeachers: 24800, deployed: 19180, pctGap: 22.7 },
];

const tscNemisReconciliation = [
  { issue: "Teacher in TSC deployment records but absent in NEMIS school staff list", count: 2840, severity: "warning", action: "Verify school assignment code — possible outdated station mapping", status: "investigating" },
  { issue: "Teacher in NEMIS school record but not in TSC active deployment list", count: 1620, severity: "warning", action: "Possible voluntary transfer, retirement, or data lag — verify against TSC personal file", status: "investigating" },
  { issue: "TSC station_code NULL for deployed teachers (schema drift — Turkana & Wajir)", count: 1240, severity: "critical", action: "Schema migration in progress. Ticket TSC-ICT-2024-0891 open with TSC ICT", status: "open" },
  { issue: "Duplicate TSC registration numbers (multiple records per teacher)", count: 184, severity: "high", action: "Deduplicate using full name + ID number match — flag for TSC Registry verification", status: "resolved" },
  { issue: "PTR > 60 in NEMIS but teacher count sourced from TSC shows adequate staffing", count: 88, severity: "medium", action: "Cross-check with physical head count — TSC data may reference undeployed approvals", status: "under_review" },
];

// ─── NEMIS ────────────────────────────────────────────────────────────────────

const nemisStatus = {
  connectionName: "NEMIS Core API v4.6 (National Education Management Information System)",
  endpoint: "https://nemis.education.go.ke/api/v4",
  authMethod: "mTLS Certificate + API Gateway Token",
  status: "connected",
  lastSync: "2024-11-14T01:08:34Z",
  nextScheduled: "Daily 01:00 EAT",
  totalRecordsIngested: 1240000,
  recordsRejected: 312,
  dataFreshnessHours: 3,
  qualityScore: 88.6,
  pipelines: ["pip-001", "pip-002"],
  fieldMapping: { sourceFields: 124, mappedFields: 121, unmapped: 3 },
  schemaDrift: false,
  schemaDriftFields: [],
  lastError: null,
  lastErrorDate: null,
  modules: {
    enrollment: { active: true, records: 8420000, lastUpdated: "2024-11-14" },
    schoolRegistry: { active: true, records: 38400, lastUpdated: "2024-11-14" },
    gradeTransitions: { active: true, records: 1240000, lastUpdated: "2024-11-14" },
    staffRecords: { active: true, records: 312000, lastUpdated: "2024-11-13" },
    examResults: { active: true, records: 2180000, lastUpdated: "2024-11-10" },
    capitation: { active: false, records: 0, lastUpdated: null },
  },
  apiVersion: "4.6.2",
  environment: "Production",
  slaTarget: "180 min",
  avgLatencyMs: 142000,
};

const nemisEnrollmentByCounty = [
  { county: "Nairobi",   totalSchools: 2840, enrolledLearners: 1248000, publicSchools: 1820, privateSchools: 1020, genderRatio: 0.98, erpRate: 97.2, completionRate: 88.4, dataCompleteness: 98.4 },
  { county: "Kiambu",   totalSchools: 2120, enrolledLearners: 824000,  publicSchools: 1640, privateSchools:  480, genderRatio: 0.99, erpRate: 96.8, completionRate: 87.2, dataCompleteness: 97.8 },
  { county: "Mombasa",  totalSchools: 1180, enrolledLearners: 486000,  publicSchools:  880, privateSchools:  300, genderRatio: 0.97, erpRate: 94.2, completionRate: 82.6, dataCompleteness: 96.1 },
  { county: "Nakuru",   totalSchools: 1840, enrolledLearners: 612000,  publicSchools: 1540, privateSchools:  300, genderRatio: 1.01, erpRate: 93.8, completionRate: 84.1, dataCompleteness: 95.8 },
  { county: "Kisumu",   totalSchools: 1420, enrolledLearners: 524000,  publicSchools: 1180, privateSchools:  240, genderRatio: 1.02, erpRate: 91.4, completionRate: 80.8, dataCompleteness: 94.6 },
  { county: "Machakos", totalSchools: 1640, enrolledLearners: 488000,  publicSchools: 1480, privateSchools:  160, genderRatio: 1.00, erpRate: 90.6, completionRate: 81.4, dataCompleteness: 94.2 },
  { county: "Kakamega", totalSchools: 2080, enrolledLearners: 642000,  publicSchools: 1900, privateSchools:  180, genderRatio: 1.01, erpRate: 89.4, completionRate: 79.2, dataCompleteness: 93.8 },
  { county: "Garissa",  totalSchools:  680, enrolledLearners: 184000,  publicSchools:  580, privateSchools:  100, genderRatio: 0.81, erpRate: 62.4, completionRate: 54.8, dataCompleteness: 82.4 },
  { county: "Wajir",    totalSchools:  540, enrolledLearners: 148000,  publicSchools:  480, privateSchools:   60, genderRatio: 0.76, erpRate: 58.8, completionRate: 49.6, dataCompleteness: 79.8 },
  { county: "Mandera",  totalSchools:  480, enrolledLearners: 128000,  publicSchools:  440, privateSchools:   40, genderRatio: 0.72, erpRate: 54.2, completionRate: 44.8, dataCompleteness: 77.4 },
  { county: "Turkana",  totalSchools:  620, enrolledLearners: 162000,  publicSchools:  580, privateSchools:   40, genderRatio: 0.78, erpRate: 56.4, completionRate: 46.2, dataCompleteness: 78.6 },
  { county: "Samburu",  totalSchools:  280, enrolledLearners:  68000,  publicSchools:  262, privateSchools:   18, genderRatio: 0.74, erpRate: 51.8, completionRate: 41.4, dataCompleteness: 74.2 },
];

const nemisDataQuality = [
  { dimension: "Enrollment completeness",        score: 94.2, trend: "stable",    description: "Proportion of learner records with all mandatory fields populated", affected: "ASAL counties — 12,400 records with missing subcounty codes" },
  { dimension: "School registry accuracy",       score: 91.8, trend: "improving", description: "NEMIS school records validated against physical registry (GPS + MoE database)", affected: "214 schools with unverified GPS coordinates" },
  { dimension: "Grade transition consistency",   score: 88.4, trend: "stable",    description: "Learners correctly advanced through grade levels year-on-year", affected: "1,840 records with grade anomalies (skipped or repeated without record)" },
  { dimension: "Gender data completeness",       score: 97.6, trend: "stable",    description: "Proportion of learner records with gender field populated", affected: "124 records missing gender field" },
  { dimension: "NEMIS-ID uniqueness",            score: 99.1, trend: "stable",    description: "Uniqueness check on NEMIS learner identifier", affected: "2,184 potential duplicates flagged for review" },
  { dimension: "Staff record linkage",           score: 84.8, trend: "degrading", description: "Proportion of school records where NEMIS staff matches TSC deployment list", affected: "4,460 staff records unmatched (schema drift in TSC feed)" },
  { dimension: "Capitation module availability", score: 0.0,  trend: "degrading", description: "Capitation sub-module currently inactive — data sourced from IFMIS directly", affected: "Module disabled pending API upgrade agreement (NEMIS v5.0)" },
  { dimension: "Exam result linkage",            score: 89.4, trend: "improving", description: "NEMIS learner records successfully linked to KNEC exam result entries", affected: "11,240 learners without matched KNEC entry (ASAL absenteeism)" },
];

const nemisSchoolRegistry = [
  { issue: "Schools in NEMIS with no GPS coordinates on file",                        count: 214,  severity: "high",     status: "open",         action: "Field verification required — cannot confirm physical existence" },
  { issue: "Schools in NEMIS registry absent from Ministry of Education official list", count:  88,  severity: "critical", status: "under_review",  action: "Cross-reference with county education offices — possible ghost school risk" },
  { issue: "Schools with NEMIS code but no TSC teacher deployment record",             count: 1840, severity: "high",     status: "investigating", action: "Verify against TSC station records and KNEC exam participation" },
  { issue: "Duplicate school NEMIS codes detected (same code, different institution)", count:  42,  severity: "critical", status: "resolved",      action: "Deduplicated — 42 codes reassigned with new unique identifiers" },
  { issue: "Schools with enrollment data but no capitation disbursement record",       count: 628,  severity: "medium",   status: "under_review",  action: "Verify against IFMIS — possible underfunding or code mismatch" },
  { issue: "Schools reporting enrollment but zero exam entries for 2+ consecutive years", count: 184, severity: "high",  status: "investigating", action: "Cross-reference with ghost detection module — flagged for field audit" },
];

const nemisPipelines = [
  { name: "Enrollment Daily Snapshot", schedule: "Daily 01:00 EAT", status: "success", lastRun: "2024-11-14T01:08:34Z", records: 1240000, failed: 312, latency: "2m 22s" },
  { name: "School Registry Weekly", schedule: "Weekly Mon 02:00 EAT", status: "success", lastRun: "2024-11-11T02:14:10Z", records: 38400, failed: 0, latency: "0m 44s" },
  { name: "Grade Transition Cohort", schedule: "Weekly Mon 03:00 EAT", status: "success", lastRun: "2024-11-11T03:22:11Z", records: 420000, failed: 0, latency: "1m 28s" },
  { name: "Staff Records Sync", schedule: "Daily 03:30 EAT", status: "warning", lastRun: "2024-11-13T03:34:44Z", records: 312000, failed: 4460, latency: "1m 07s" },
  { name: "Exam Results Annual Load", schedule: "Post-KNEC release", status: "success", lastRun: "2024-11-10T08:20:00Z", records: 2180000, failed: 11240, latency: "14m 12s" },
  { name: "Capitation Module", schedule: "Disabled", status: "disabled", lastRun: null, records: 0, failed: 0, latency: "—" },
];

// ─── Connection Management ────────────────────────────────────────────────────

const connections = [
  {
    id: "conn-nemis",
    name: "NEMIS",
    fullName: "National Education Management Information System",
    category: "Core Education Data",
    owner: "Ministry of Education",
    type: "REST API",
    status: "connected",
    health: 98.4,
    endpoint: "https://nemis.education.go.ke/api/v4",
    authMethod: "mTLS Certificate + API Gateway Token",
    authExpiry: "2025-03-31",
    certExpiry: "2025-06-14",
    environment: "Production",
    apiVersion: "4.6.2",
    lastSync: "2024-11-14T01:08:34Z",
    nextSync: "2024-11-15T01:00:00Z",
    schedule: "Daily 01:00 EAT",
    avgLatencyMs: 142000,
    slaTarget: 180,
    uptime30d: 99.7,
    pipelinesCount: 5,
    dependentModules: ["Enrollment Integrity", "Ghost Detection", "Capacity Utilization", "Attrition & Transition", "Integration & Data"],
    dataVolume: "1.24M records/day",
    contactTeam: "MoE ICT Directorate",
    contactEmail: "ict@education.go.ke",
    ipWhitelist: true,
    rateLimit: "10,000 req/hour",
    lastIncident: null,
    alerts: { latencyThresholdMs: 180000, failureNotify: true, slaBreachNotify: true },
    tags: ["primary", "enrollment", "registry", "critical"],
  },
  {
    id: "conn-tsc",
    name: "TSC",
    fullName: "Teachers Service Commission HRMS",
    category: "Human Resources",
    owner: "Teachers Service Commission",
    type: "REST API",
    status: "warning",
    health: 81.2,
    endpoint: "https://hrms.tsc.go.ke/api/v3/deployment",
    authMethod: "API Key + IP Whitelist",
    authExpiry: "2025-01-15",
    certExpiry: null,
    environment: "Production",
    apiVersion: "3.4",
    lastSync: "2024-11-14T02:41:18Z",
    nextSync: "2024-11-15T02:30:00Z",
    schedule: "Daily 02:30 EAT",
    avgLatencyMs: 67000,
    slaTarget: 90,
    uptime30d: 97.8,
    pipelinesCount: 1,
    dependentModules: ["Ghost Detection", "Capacity Utilization", "Integration & Data"],
    dataVolume: "312,000 records/day",
    contactTeam: "TSC ICT Department",
    contactEmail: "ict@tsc.go.ke",
    ipWhitelist: true,
    rateLimit: "5,000 req/hour",
    lastIncident: "Schema drift detected — station_code NULL for 1,240 records (Turkana & Wajir). Ticket TSC-ICT-2024-0891 open.",
    alerts: { latencyThresholdMs: 90000, failureNotify: true, slaBreachNotify: true },
    tags: ["teachers", "deployment", "staffing", "schema-drift"],
  },
  {
    id: "conn-kuccps",
    name: "KUCCPS",
    fullName: "Kenya Universities & Colleges Central Placement Service",
    category: "Tertiary Placement",
    owner: "KUCCPS",
    type: "REST API",
    status: "connected",
    health: 96.1,
    endpoint: "https://api.kuccps.net/v2/placement",
    authMethod: "OAuth 2.0 Client Credentials",
    authExpiry: "2025-02-28",
    certExpiry: null,
    environment: "Production",
    apiVersion: "2.1",
    lastSync: "2024-11-14T08:45:02Z",
    nextSync: "Post-cycle trigger (Dec 2024)",
    schedule: "Post-cycle trigger",
    avgLatencyMs: 34000,
    slaTarget: 60,
    uptime30d: 99.1,
    pipelinesCount: 1,
    dependentModules: ["University Placement", "Integration & Data"],
    dataVolume: "96,844 records/cycle",
    contactTeam: "KUCCPS Data & Systems",
    contactEmail: "data@kuccps.net",
    ipWhitelist: false,
    rateLimit: "2,000 req/hour",
    lastIncident: null,
    alerts: { latencyThresholdMs: 60000, failureNotify: true, slaBreachNotify: false },
    tags: ["placement", "tertiary", "cycle-based"],
  },
  {
    id: "conn-ifmis",
    name: "IFMIS",
    fullName: "Integrated Financial Management Information System (National Treasury)",
    category: "Financial Data",
    owner: "National Treasury",
    type: "SFTP + REST API",
    status: "error",
    health: 0,
    endpoint: "https://ifmis.treasury.go.ke/api/v2/education",
    authMethod: "OAuth 2.0 + IP Whitelist",
    authExpiry: "2024-10-31",
    certExpiry: null,
    environment: "Production",
    apiVersion: "2.0",
    lastSync: "2024-11-14T04:03:55Z",
    nextSync: "2024-11-15T04:00:00Z",
    schedule: "Daily 04:00 EAT",
    avgLatencyMs: 0,
    slaTarget: 60,
    uptime30d: 91.4,
    pipelinesCount: 2,
    dependentModules: ["Funding Alignment", "Ghost Detection", "Cross-System Reconciliation"],
    dataVolume: "Capitation + grants disbursements",
    contactTeam: "Treasury ICT Division",
    contactEmail: "ict@treasury.go.ke",
    ipWhitelist: true,
    rateLimit: "1,000 req/hour",
    lastIncident: "API authentication token expired 2024-10-31. Renewal request submitted to Treasury ICT — awaiting response. SLA breach: 11 days.",
    alerts: { latencyThresholdMs: 60000, failureNotify: true, slaBreachNotify: true },
    tags: ["finance", "capitation", "treasury", "critical", "down"],
  },
  {
    id: "conn-institution-mis",
    name: "Institution MIS",
    fullName: "University & School Institution Management Information Systems",
    category: "Institutional Data",
    owner: "Multiple Institutions",
    type: "REST API (federated)",
    status: "warning",
    health: 74.8,
    endpoint: "https://gateway.education.go.ke/institution-mis/v1",
    authMethod: "API Gateway Key (per institution)",
    authExpiry: null,
    certExpiry: null,
    environment: "Production",
    apiVersion: "1.2",
    lastSync: "2024-11-13T22:18:44Z",
    nextSync: "2024-11-14T22:00:00Z",
    schedule: "Nightly 22:00 EAT",
    avgLatencyMs: 198000,
    slaTarget: 240,
    uptime30d: 88.2,
    pipelinesCount: 1,
    dependentModules: ["University Placement", "Capacity Utilization", "Skills & Workforce"],
    dataVolume: "~140 institutions · 2.8M records/night",
    contactTeam: "MoE Institutional Data Team",
    contactEmail: "institutional.data@education.go.ke",
    ipWhitelist: false,
    rateLimit: "Variable per institution",
    lastIncident: "18 institutions failed to respond within timeout during last nightly run. Partial data loaded.",
    alerts: { latencyThresholdMs: 240000, failureNotify: true, slaBreachNotify: false },
    tags: ["institutions", "capacity", "federated", "partial-outage"],
  },
  {
    id: "conn-moe-registry",
    name: "MoE Registry",
    fullName: "Ministry of Education School Registry & GPS Database",
    category: "Registry",
    owner: "Ministry of Education",
    type: "Database Snapshot (SFTP)",
    status: "connected",
    health: 92.6,
    endpoint: "sftp://registry.education.go.ke/exports/schools",
    authMethod: "SFTP Key Pair + VPN",
    authExpiry: null,
    certExpiry: "2025-04-30",
    environment: "Production",
    apiVersion: "N/A — file-based",
    lastSync: "2024-11-13T03:15:00Z",
    nextSync: "2024-11-20T03:00:00Z",
    schedule: "Weekly Wed 03:00 EAT",
    avgLatencyMs: 44000,
    slaTarget: 120,
    uptime30d: 99.2,
    pipelinesCount: 2,
    dependentModules: ["Ghost Detection", "Equity & Geography", "Capacity Utilization"],
    dataVolume: "38,400 school records/week",
    contactTeam: "MoE Data Directorate",
    contactEmail: "registry@education.go.ke",
    ipWhitelist: true,
    rateLimit: "N/A — file transfer",
    lastIncident: null,
    alerts: { latencyThresholdMs: 120000, failureNotify: true, slaBreachNotify: false },
    tags: ["registry", "gps", "schools", "weekly"],
  },
  {
    id: "conn-knbs",
    name: "KNBS / KIPPRA",
    fullName: "Kenya National Bureau of Statistics & Kenya Institute for Public Policy Research and Analysis",
    category: "Statistical Data",
    owner: "KNBS + KIPPRA",
    type: "REST API + File Transfer",
    status: "connected",
    health: 88.4,
    endpoint: "https://open.knbs.or.ke/api/v1 + sftp://kippra.or.ke/datasets",
    authMethod: "API Key (KNBS) + SFTP Key (KIPPRA)",
    authExpiry: "2025-06-30",
    certExpiry: null,
    environment: "Production",
    apiVersion: "1.0",
    lastSync: "2024-11-12T06:30:00Z",
    nextSync: "2024-11-19T06:00:00Z",
    schedule: "Weekly Tue 06:00 EAT",
    avgLatencyMs: 88000,
    slaTarget: 180,
    uptime30d: 95.4,
    pipelinesCount: 1,
    dependentModules: ["Skills & Workforce", "Equity & Geography"],
    dataVolume: "Labour market + socioeconomic indicators",
    contactTeam: "KNBS Data Dissemination",
    contactEmail: "data@knbs.or.ke",
    ipWhitelist: false,
    rateLimit: "500 req/hour (KNBS)",
    lastIncident: null,
    alerts: { latencyThresholdMs: 180000, failureNotify: false, slaBreachNotify: false },
    tags: ["statistics", "labour", "socioeconomic", "weekly"],
  },
  {
    id: "conn-iebc-knbs-geo",
    name: "IEBC / KNBS GIS",
    fullName: "Independent Electoral & Boundaries Commission + KNBS Geospatial Boundaries",
    category: "Geospatial",
    owner: "IEBC + KNBS",
    type: "File Transfer (GeoJSON / Shapefile)",
    status: "connected",
    health: 99.8,
    endpoint: "sftp://gis.iebc.or.ke/boundaries + https://open.knbs.or.ke/gis",
    authMethod: "SFTP Key + API Key",
    authExpiry: null,
    certExpiry: null,
    environment: "Production",
    apiVersion: "2022 Boundaries Edition",
    lastSync: "2024-11-08T01:00:00Z",
    nextSync: "On boundary change event",
    schedule: "On-demand / post-delimitation",
    avgLatencyMs: 52000,
    slaTarget: 300,
    uptime30d: 99.9,
    pipelinesCount: 1,
    dependentModules: ["Equity & Geography", "Ghost Detection", "Enrollment Integrity"],
    dataVolume: "County / sub-county / ward boundaries",
    contactTeam: "IEBC GIS Division",
    contactEmail: "gis@iebc.or.ke",
    ipWhitelist: false,
    rateLimit: "N/A — file transfer",
    lastIncident: null,
    alerts: { latencyThresholdMs: 300000, failureNotify: false, slaBreachNotify: false },
    tags: ["geospatial", "boundaries", "gis", "on-demand"],
  },
];

const connectionTestResults: Record<string, any> = {};

router.get("/connections", (_req, res) => {
  res.json(connections.sort((a, b) => {
    const order = { error: 0, warning: 1, connected: 2 };
    return (order[a.status as keyof typeof order] ?? 3) - (order[b.status as keyof typeof order] ?? 3);
  }));
});

router.post("/connections/:id/test", (req, res) => {
  const conn = connections.find(c => c.id === req.params.id);
  if (!conn) return res.status(404).json({ error: "Not found" });
  const success = conn.status !== "error";
  connectionTestResults[conn.id] = {
    tested: new Date().toISOString(),
    success,
    latencyMs: success ? Math.floor(Math.random() * conn.avgLatencyMs * 0.4 + conn.avgLatencyMs * 0.6) : null,
    message: success ? "Connection test passed — endpoint reachable, auth validated." : "Connection test FAILED — authentication token expired or endpoint unreachable.",
  };
  res.json(connectionTestResults[conn.id]);
});

router.patch("/connections/:id/alerts", (req, res) => {
  const conn = connections.find(c => c.id === req.params.id);
  if (!conn) return res.status(404).json({ error: "Not found" });
  Object.assign(conn.alerts, req.body);
  res.json(conn);
});

router.get("/connections/:id/test-result", (req, res) => {
  res.json(connectionTestResults[req.params.id] ?? null);
});

router.get("/nemis/status", (_req, res) => res.json(nemisStatus));
router.get("/nemis/enrollment-by-county", (_req, res) => res.json(nemisEnrollmentByCounty));
router.get("/nemis/data-quality", (_req, res) => res.json(nemisDataQuality));
router.get("/nemis/school-registry", (_req, res) => res.json(nemisSchoolRegistry));
router.get("/nemis/pipelines", (_req, res) => res.json(nemisPipelines));

router.get("/kuccps/status", (_req, res) => res.json(kuccpsStatus));
router.get("/kuccps/placement-by-county", (_req, res) => res.json(kuccpsPlacementByCounty));
router.get("/kuccps/programs", (_req, res) => res.json(kuccpsPrograms));
router.get("/kuccps/reconciliation", (_req, res) => res.json(kuccpsReconciliation));

router.get("/tsc/status", (_req, res) => res.json(tscStatus));
router.get("/tsc/deployment-by-county", (_req, res) => res.json(tscDeploymentByCounty));
router.get("/tsc/subject-shortfalls", (_req, res) => res.json(tscSubjectShortfalls));
router.get("/tsc/reconciliation", (_req, res) => res.json(tscNemisReconciliation));

// ─── IFMIS / National Treasury ────────────────────────────────────────────────

const ifmisStatus = {
  system: "IFMIS (Integrated Financial Management Information System)",
  owner: "National Treasury",
  environment: "Production",
  apiVersion: "2.0",
  status: "error",
  health: 0,
  endpoint: "https://ifmis.treasury.go.ke/api/v2/education",
  authMethod: "OAuth 2.0 + IP Whitelist",
  lastSuccessfulSync: "2024-10-29T04:02:18Z",
  tokenExpiredAt: "2024-10-31T00:00:00Z",
  tokenRenewalSubmitted: "2024-11-02T09:14:00Z",
  daysSinceBreach: 11,
  pendingTicket: "TREASURY-ICT-2024-1142",
  escalatedTo: "Director, ICT — National Treasury",
  incidentTimeline: [
    { date: "2024-10-29", event: "Last successful capitation data sync (03:02 EAT)", severity: "info" },
    { date: "2024-10-31", event: "OAuth 2.0 token expired — not auto-renewed (no refresh token configured)", severity: "critical" },
    { date: "2024-11-01", event: "Automated pipeline began failing silently — alert fired at 06:14 EAT", severity: "high" },
    { date: "2024-11-02", event: "MoE ICT submitted token renewal request to Treasury ICT (Ticket TREASURY-ICT-2024-1142)", severity: "info" },
    { date: "2024-11-05", event: "Treasury ICT acknowledged — awaiting Director sign-off for new client credentials", severity: "info" },
    { date: "2024-11-10", event: "SLA breach confirmed — 10 days without financial data sync", severity: "critical" },
    { date: "2024-11-14", event: "No resolution — manual data fallback activated (county officer Excel uploads)", severity: "high" },
  ],
};

const ifmisDisbursements = [
  { county: "Nairobi",       primaryCap: 284200000, secondaryCap: 142800000, tvetCap: 18400000, infraGrant: 42000000, equityBursary: 38400000, lastSynced: "2024-10-29", status: "stale" },
  { county: "Kiambu",        primaryCap: 198400000, secondaryCap: 98200000,  tvetCap: 12400000, infraGrant: 28000000, equityBursary: 24200000, lastSynced: "2024-10-29", status: "stale" },
  { county: "Nakuru",        primaryCap: 182000000, secondaryCap: 84200000,  tvetCap: 10800000, infraGrant: 24000000, equityBursary: 28400000, lastSynced: "2024-10-29", status: "stale" },
  { county: "Uasin Gishu",   primaryCap: 148400000, secondaryCap: 72400000,  tvetCap: 9200000,  infraGrant: 20000000, equityBursary: 22400000, lastSynced: "2024-10-29", status: "stale" },
  { county: "Kisumu",        primaryCap: 164200000, secondaryCap: 78400000,  tvetCap: 10200000, infraGrant: 22000000, equityBursary: 26800000, lastSynced: "2024-10-29", status: "stale" },
  { county: "Mombasa",       primaryCap: 142800000, secondaryCap: 68400000,  tvetCap: 8800000,  infraGrant: 18000000, equityBursary: 24400000, lastSynced: "2024-10-29", status: "stale" },
  { county: "Turkana",       primaryCap: 88400000,  secondaryCap: 28400000,  tvetCap: 4200000,  infraGrant: 42000000, equityBursary: 68400000, lastSynced: "2024-10-29", status: "stale" },
  { county: "Mandera",       primaryCap: 72400000,  secondaryCap: 22400000,  tvetCap: 3200000,  infraGrant: 36000000, equityBursary: 58400000, lastSynced: "2024-10-29", status: "stale" },
  { county: "Wajir",         primaryCap: 68400000,  secondaryCap: 20400000,  tvetCap: 3000000,  infraGrant: 34000000, equityBursary: 54400000, lastSynced: "2024-10-29", status: "stale" },
  { county: "Garissa",       primaryCap: 64200000,  secondaryCap: 18400000,  tvetCap: 2800000,  infraGrant: 32000000, equityBursary: 48400000, lastSynced: "2024-10-29", status: "stale" },
  { county: "Marsabit",      primaryCap: 58400000,  secondaryCap: 14400000,  tvetCap: 2400000,  infraGrant: 28000000, equityBursary: 42400000, lastSynced: "2024-10-29", status: "stale" },
  { county: "Samburu",       primaryCap: 48400000,  secondaryCap: 12400000,  tvetCap: 2000000,  infraGrant: 24000000, equityBursary: 38400000, lastSynced: "2024-10-29", status: "stale" },
];

const ifmisManualFallback = [
  { county: "Nairobi",     uploadedBy: "Nairobi County Director of Education",      uploadDate: "2024-11-08", period: "Oct 2024", records: 1842, verified: true,  note: "Excel export from county IFMIS dashboard — incomplete (missing TVET capitation)" },
  { county: "Kiambu",      uploadedBy: "Kiambu County Director of Education",       uploadDate: "2024-11-09", period: "Oct 2024", records: 1284, verified: true,  note: "Manual reconciliation complete" },
  { county: "Turkana",     uploadedBy: "Turkana County Director of Education",      uploadDate: "2024-11-11", period: "Oct 2024", records: 648,  verified: false, note: "Awaiting county director sign-off — infrastructure grant figures disputed" },
  { county: "Mandera",     uploadedBy: "Mandera County Director of Education",      uploadDate: null,         period: "Oct 2024", records: 0,    verified: false, note: "No upload received — county office notified 2024-11-10" },
  { county: "Wajir",       uploadedBy: "Wajir County Director of Education",        uploadDate: null,         period: "Oct 2024", records: 0,    verified: false, note: "No upload received — county office notified 2024-11-10" },
];

router.get("/ifmis/status",      (_req, res) => res.json(ifmisStatus));
router.get("/ifmis/disbursements",(_req, res) => res.json(ifmisDisbursements));
router.get("/ifmis/fallback",    (_req, res) => res.json(ifmisManualFallback));

// ─── Institution MIS ──────────────────────────────────────────────────────────

const institutionMisStatus = {
  system: "Institution Management Information Systems (Federated)",
  owner: "Multiple Institutions via MoE API Gateway",
  environment: "Production",
  apiVersion: "1.2",
  status: "warning",
  health: 74.8,
  gateway: "https://gateway.education.go.ke/institution-mis/v1",
  authMethod: "API Gateway Key (per institution)",
  lastRun: "2024-11-13T22:18:44Z",
  schedule: "Nightly 22:00 EAT",
  totalInstitutions: 140,
  responded: 122,
  failed: 18,
  partialData: 12,
  avgResponseTimeMs: 198000,
  slaMs: 240000,
  uptime30d: 88.2,
};

const institutionMisConnections = [
  { id: "im-001", name: "University of Nairobi",           type: "Public University",    status: "connected", responseMs: 142000, records: 18420, lastSync: "2024-11-13T22:04:12Z", completeness: 98.4 },
  { id: "im-002", name: "Kenyatta University",             type: "Public University",    status: "connected", responseMs: 168000, records: 22840, lastSync: "2024-11-13T22:06:18Z", completeness: 96.8 },
  { id: "im-003", name: "Jomo Kenyatta University",        type: "Public University",    status: "connected", responseMs: 182000, records: 14280, lastSync: "2024-11-13T22:08:42Z", completeness: 97.2 },
  { id: "im-004", name: "Moi University",                  type: "Public University",    status: "connected", responseMs: 214000, records: 16840, lastSync: "2024-11-13T22:10:04Z", completeness: 94.4 },
  { id: "im-005", name: "Egerton University",              type: "Public University",    status: "timeout",   responseMs: null,   records: 0,     lastSync: "2024-11-12T22:08:14Z", completeness: null },
  { id: "im-006", name: "Maseno University",               type: "Public University",    status: "connected", responseMs: 228000, records: 9640,  lastSync: "2024-11-13T22:12:28Z", completeness: 91.2 },
  { id: "im-007", name: "Strathmore University",           type: "Private University",   status: "connected", responseMs: 84000,  records: 3680,  lastSync: "2024-11-13T22:02:44Z", completeness: 99.4 },
  { id: "im-008", name: "Catholic University of EA",       type: "Private University",   status: "connected", responseMs: 98000,  records: 2840,  lastSync: "2024-11-13T22:03:12Z", completeness: 96.2 },
  { id: "im-009", name: "Technical University of Kenya",   type: "Technical University", status: "timeout",   responseMs: null,   records: 0,     lastSync: "2024-11-11T22:14:08Z", completeness: null },
  { id: "im-010", name: "Pwani University",                type: "Public University",    status: "timeout",   responseMs: null,   records: 0,     lastSync: "2024-11-10T22:18:42Z", completeness: null },
  { id: "im-011", name: "Dedan Kimathi University",        type: "Technical University", status: "connected", responseMs: 196000, records: 7240,  lastSync: "2024-11-13T22:14:18Z", completeness: 93.8 },
  { id: "im-012", name: "Chuka University",                type: "Public University",    status: "connected", responseMs: 248000, records: 4280,  lastSync: "2024-11-13T22:16:28Z", completeness: 88.4 },
  { id: "im-013", name: "Garissa University",              type: "Public University",    status: "timeout",   responseMs: null,   records: 0,     lastSync: "2024-11-08T22:22:14Z", completeness: null },
  { id: "im-014", name: "South Eastern Kenya University",  type: "Public University",    status: "partial",   responseMs: 312000, records: 2840,  lastSync: "2024-11-13T22:18:44Z", completeness: 62.4 },
  { id: "im-015", name: "Kibabii University",              type: "Public University",    status: "connected", responseMs: 224000, records: 4840,  lastSync: "2024-11-13T22:15:08Z", completeness: 90.4 },
];

const institutionMisDataTypes = [
  { dataType: "Student Enrollment",        covered: 138, partial: 2, missing: 0, freshness: "24h", criticalGap: false },
  { dataType: "Programme Registration",    covered: 132, partial: 6, missing: 2, freshness: "24h", criticalGap: false },
  { dataType: "Faculty Headcount",         covered: 118, partial: 14, missing: 8, freshness: "Weekly", criticalGap: false },
  { dataType: "Graduation Records",        covered: 108, partial: 18, missing: 14, freshness: "Annual", criticalGap: false },
  { dataType: "Financial Aid Recipients",  covered: 98, partial: 22, missing: 20, freshness: "Monthly", criticalGap: true },
  { dataType: "Infrastructure Inventory",  covered: 72, partial: 28, missing: 40, freshness: "Annual", criticalGap: true },
  { dataType: "Research Output",           covered: 64, partial: 32, missing: 44, freshness: "Quarterly", criticalGap: false },
];

router.get("/institution-mis/status",      (_req, res) => res.json(institutionMisStatus));
router.get("/institution-mis/connections", (_req, res) => res.json(institutionMisConnections));
router.get("/institution-mis/data-types",  (_req, res) => res.json(institutionMisDataTypes));

// ─── MoE Registry ─────────────────────────────────────────────────────────────

const moeRegistryStatus = {
  system: "MoE School Registry & GPS Database",
  owner: "Ministry of Education — Data Directorate",
  environment: "Production",
  connectionType: "SFTP File Transfer",
  authMethod: "SFTP Key Pair + VPN Tunnel",
  status: "connected",
  health: 92.6,
  sftpHost: "sftp://registry.education.go.ke/exports/schools",
  lastExport: "2024-11-13T03:15:00Z",
  nextExport: "2024-11-20T03:00:00Z",
  schedule: "Weekly Wednesday 03:00 EAT",
  lastFileSize: "18.4 MB",
  lastFileName: "moe_school_registry_20241113.csv",
  totalSchools: 38400,
  certExpiry: "2025-04-30",
  uptime30d: 99.2,
};

const moeRegistrySchoolTypes = [
  { type: "Public Primary Schools",      count: 18420, withGPS: 16840, gpsCompleteness: 91.4, nemisLinked: 18412, lastVerified: "2024-11-13" },
  { type: "Public Secondary Schools",    count: 7840,  withGPS: 7420,  gpsCompleteness: 94.6, nemisLinked: 7836,  lastVerified: "2024-11-13" },
  { type: "Private Primary Schools",     count: 5820,  withGPS: 4640,  gpsCompleteness: 79.7, nemisLinked: 5814,  lastVerified: "2024-11-13" },
  { type: "Private Secondary Schools",   count: 2840,  withGPS: 2280,  gpsCompleteness: 80.3, nemisLinked: 2836,  lastVerified: "2024-11-13" },
  { type: "TVET Institutions",           count: 2480,  withGPS: 1980,  gpsCompleteness: 79.8, nemisLinked: 2474,  lastVerified: "2024-11-13" },
  { type: "ECD / Pre-Primary",           count: 1000,  withGPS: 680,   gpsCompleteness: 68.0, nemisLinked: 842,   lastVerified: "2024-11-13" },
];

const moeRegistryCountyCoverage = [
  { county: "Nairobi",      total: 2840, registered: 2840, gpsComplete: 2780, registryScore: 99.4 },
  { county: "Kiambu",       total: 2180, registered: 2180, gpsComplete: 2100, registryScore: 98.8 },
  { county: "Nakuru",       total: 1920, registered: 1918, gpsComplete: 1840, registryScore: 97.2 },
  { county: "Mombasa",      total: 1240, registered: 1240, gpsComplete: 1200, registryScore: 98.4 },
  { county: "Kisumu",       total: 1480, registered: 1478, gpsComplete: 1420, registryScore: 97.8 },
  { county: "Uasin Gishu",  total: 1180, registered: 1180, gpsComplete: 1140, registryScore: 98.2 },
  { county: "Turkana",      total: 840,  registered: 828,  gpsComplete: 640,  registryScore: 82.4 },
  { county: "Mandera",      total: 720,  registered: 698,  gpsComplete: 480,  registryScore: 78.8 },
  { county: "Wajir",        total: 680,  registered: 664,  gpsComplete: 440,  registryScore: 79.4 },
  { county: "Garissa",      total: 640,  registered: 624,  gpsComplete: 420,  registryScore: 80.2 },
  { county: "Marsabit",     total: 480,  registered: 462,  gpsComplete: 320,  registryScore: 76.8 },
  { county: "Samburu",      total: 420,  registered: 404,  gpsComplete: 284,  registryScore: 74.2 },
];

const moeRegistryAnomalies = [
  { type: "Schools in MoE Registry but absent from NEMIS", count: 88,  severity: "critical", action: "Cross-validation with NEMIS School Registry team — potential ghost schools" },
  { type: "Duplicate NEMIS codes in registry export",      count: 42,  severity: "medium",   action: "Resolved in Oct 2024 export — monitoring" },
  { type: "Missing GPS coordinates (primary schools)",     count: 214, severity: "medium",   action: "County directors tasked with field GPS collection by Dec 2024" },
  { type: "Schools with zero enrollment in registry",      count: 124, severity: "high",     action: "Ghost school investigation — 18 confirmed closed, 106 under review" },
  { type: "County code mismatch with IEBC boundaries",     count: 34,  severity: "low",      action: "IEBC 2022 delimitation not yet reflected — update scheduled" },
  { type: "School type misclassification (audit sample)",  count: 18,  severity: "low",      action: "Manual correction in progress" },
];

router.get("/moe-registry/status",          (_req, res) => res.json(moeRegistryStatus));
router.get("/moe-registry/school-types",    (_req, res) => res.json(moeRegistrySchoolTypes));
router.get("/moe-registry/county-coverage", (_req, res) => res.json(moeRegistryCountyCoverage));
router.get("/moe-registry/anomalies",       (_req, res) => res.json(moeRegistryAnomalies));

// ─── KNBS / KIPPRA ────────────────────────────────────────────────────────────

const knbsStatus = {
  system: "KNBS + KIPPRA Labour & Socioeconomic Intelligence",
  ownerKnbs: "Kenya National Bureau of Statistics",
  ownerKippra: "Kenya Institute for Public Policy Research and Analysis",
  environment: "Production",
  status: "connected",
  health: 88.4,
  knbsEndpoint: "https://open.knbs.or.ke/api/v1",
  kippraEndpoint: "sftp://kippra.or.ke/datasets",
  authMethodKnbs: "API Key",
  authMethodKippra: "SFTP Key Pair",
  apiKeyExpiry: "2025-06-30",
  lastSync: "2024-11-12T06:30:00Z",
  nextSync: "2024-11-19T06:00:00Z",
  schedule: "Weekly Tuesday 06:00 EAT",
  uptime30d: 95.4,
};

const knbsLabourData = [
  { sector: "Education & Training",          employed: 328400, unemployed: 42800, absorptionRate: 88.4, avgSalaryKES: 68400,  demand: "high",    trend: "rising" },
  { sector: "Health & Medical",              employed: 184200, unemployed: 14200, absorptionRate: 92.8, avgSalaryKES: 84200,  demand: "high",    trend: "rising" },
  { sector: "ICT & Digital",                 employed: 142800, unemployed: 18400, absorptionRate: 88.6, avgSalaryKES: 124800, demand: "critical", trend: "rising" },
  { sector: "Engineering & Construction",    employed: 248400, unemployed: 38400, absorptionRate: 86.6, avgSalaryKES: 94200,  demand: "high",    trend: "stable" },
  { sector: "Agriculture & Food",            employed: 412800, unemployed: 84200, absorptionRate: 83.1, avgSalaryKES: 42400,  demand: "medium",  trend: "declining" },
  { sector: "Business & Finance",            employed: 284200, unemployed: 48200, absorptionRate: 85.5, avgSalaryKES: 78400,  demand: "medium",  trend: "stable" },
  { sector: "Arts, Humanities & Social Sci", employed: 98400,  unemployed: 42400, absorptionRate: 69.9, avgSalaryKES: 38200,  demand: "low",     trend: "declining" },
  { sector: "Law & Paralegal",               employed: 64200,  unemployed: 14800, absorptionRate: 81.3, avgSalaryKES: 108400, demand: "medium",  trend: "stable" },
];

const knbsSkillsGap = [
  { skill: "Software Engineering / Development",  demandScore: 98, supplyScore: 42, gapScore: 56, linkedProgram: "BSc Computer Science", urgency: "critical" },
  { skill: "Nursing & Midwifery",                 demandScore: 94, supplyScore: 48, gapScore: 46, linkedProgram: "BSc Nursing",          urgency: "critical" },
  { skill: "Data Science / Analytics",            demandScore: 92, supplyScore: 28, gapScore: 64, linkedProgram: "BSc Statistics/CS",    urgency: "critical" },
  { skill: "Civil & Structural Engineering",      demandScore: 88, supplyScore: 54, gapScore: 34, linkedProgram: "BSc Civil Engineering", urgency: "high" },
  { skill: "Secondary Mathematics Teaching",      demandScore: 86, supplyScore: 62, gapScore: 24, linkedProgram: "BEd (Science)",        urgency: "high" },
  { skill: "Medical Laboratory Science",          demandScore: 84, supplyScore: 38, gapScore: 46, linkedProgram: "BSc Medical Lab",      urgency: "high" },
  { skill: "Agribusiness Management",             demandScore: 72, supplyScore: 64, gapScore: 8,  linkedProgram: "BSc Agribusiness",     urgency: "medium" },
  { skill: "Arts & Humanities (General)",         demandScore: 22, supplyScore: 84, gapScore: -62, linkedProgram: "BA Arts (Various)",   urgency: "oversupply" },
];

router.get("/knbs/status",      (_req, res) => res.json(knbsStatus));
router.get("/knbs/labour-data", (_req, res) => res.json(knbsLabourData));
router.get("/knbs/skills-gap",  (_req, res) => res.json(knbsSkillsGap));

// ─── IEBC / KNBS GIS ─────────────────────────────────────────────────────────

const gisStatus = {
  system: "IEBC + KNBS Geospatial Boundaries Service",
  ownerIebc: "Independent Electoral & Boundaries Commission",
  ownerKnbs: "Kenya National Bureau of Statistics",
  environment: "Production",
  status: "connected",
  health: 99.8,
  iebcEndpoint: "sftp://gis.iebc.or.ke/boundaries",
  knbsGisEndpoint: "https://open.knbs.or.ke/gis",
  authMethodIebc: "SFTP Key Pair",
  authMethodKnbs: "API Key",
  lastSync: "2024-11-08T01:00:00Z",
  nextSync: "On boundary change event",
  schedule: "On-demand / post-delimitation",
  boundaryEdition: "2022 Delimitation (Post-Election)",
  coordinateSystem: "WGS84 (EPSG:4326)",
  projectionLocal: "Arc 1960 / UTM Zone 37S",
  uptime30d: 99.9,
};

const gisCoverage = [
  { level: "County",            total: 47,    mapped: 47,    schoolsLinked: 38400, pctLinked: 100.0, lastUpdated: "2022-10-14", note: "Complete — 2022 delimitation applied" },
  { level: "Sub-County",        total: 290,   mapped: 290,   schoolsLinked: 38400, pctLinked: 100.0, lastUpdated: "2022-10-14", note: "Complete" },
  { level: "Ward",              total: 1450,  mapped: 1448,  schoolsLinked: 37840, pctLinked: 98.5,  lastUpdated: "2022-10-14", note: "2 wards missing boundary polygon — pending IEBC correction" },
  { level: "School Catchment",  total: 38400, mapped: 31480, schoolsLinked: 31480, pctLinked: 82.0,  lastUpdated: "2024-06-01", note: "Catchment zones computed from GPS — 17.8% of schools missing GPS" },
  { level: "Village / Sublocation", total: 6612, mapped: 6208, schoolsLinked: 36840, pctLinked: 96.0, lastUpdated: "2022-10-14", note: "Sublocation boundaries from 1999 census — under review" },
];

const gisDatasets = [
  { dataset: "County Boundaries (GeoJSON)",         version: "2022-v3.1", fileSize: "4.2 MB",  records: 47,   status: "current", lastVerified: "2024-11-08" },
  { dataset: "Sub-County Boundaries (GeoJSON)",     version: "2022-v3.1", fileSize: "12.8 MB", records: 290,  status: "current", lastVerified: "2024-11-08" },
  { dataset: "Ward Boundaries (GeoJSON)",           version: "2022-v3.1", fileSize: "28.4 MB", records: 1450, status: "current", lastVerified: "2024-11-08" },
  { dataset: "School GPS Points (KMZ)",             version: "2024-v2.1", fileSize: "8.4 MB",  records: 38400, status: "partial", lastVerified: "2024-11-13" },
  { dataset: "Population Density Grid (KNBS)",      version: "2019 Census", fileSize: "142 MB", records: null, status: "outdated", lastVerified: "2024-01-15" },
  { dataset: "Urban-Rural Classification (KNBS)",   version: "2019 Census", fileSize: "2.4 MB", records: 47,   status: "outdated", lastVerified: "2024-01-15" },
  { dataset: "Road Network (Major Roads)",          version: "2023-v1.2",  fileSize: "84 MB",  records: null, status: "current", lastVerified: "2024-08-20" },
];

const gisSchoolMapping = [
  { county: "Nairobi",      schools: 2840, geoLinked: 2840, wardCovered: 85, pct: 100.0 },
  { county: "Kiambu",       schools: 2180, geoLinked: 2172, wardCovered: 60, pct: 99.6 },
  { county: "Nakuru",       schools: 1920, geoLinked: 1884, wardCovered: 55, pct: 98.1 },
  { county: "Turkana",      schools: 840,  geoLinked: 694,  wardCovered: 42, pct: 82.6 },
  { county: "Mandera",      schools: 720,  geoLinked: 556,  wardCovered: 38, pct: 77.2 },
  { county: "Wajir",        schools: 680,  geoLinked: 524,  wardCovered: 32, pct: 77.1 },
  { county: "Garissa",      schools: 640,  geoLinked: 504,  wardCovered: 30, pct: 78.8 },
  { county: "Marsabit",     schools: 480,  geoLinked: 362,  wardCovered: 28, pct: 75.4 },
];

router.get("/gis/status",         (_req, res) => res.json(gisStatus));
router.get("/gis/coverage",       (_req, res) => res.json(gisCoverage));
router.get("/gis/datasets",       (_req, res) => res.json(gisDatasets));
router.get("/gis/school-mapping", (_req, res) => res.json(gisSchoolMapping));

export default router;
