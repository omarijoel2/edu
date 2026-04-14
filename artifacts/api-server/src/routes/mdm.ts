import { Router } from "express";

const router = Router();

// ─── In-memory stores (mutable for PATCH actions) ────────────────────────────

const mdmStats = {
  totalInstitutions: 32847, activeInstitutions: 31204, pendingApprovals: 47,
  duplicateCandidates: 183, totalPrograms: 2840, pendingMerges: 12,
  avgDataCompleteness: 91.4, lastSyncDate: "2024-01-30",
  geographyUnits: 1787, taxonomies: 94,
};

const institutions = [
  {
    id: "inst-001", canonicalId: "MoE-KE-000001", name: "Kibera Primary School",
    type: "primary", county: "Nairobi", subCounty: "Langata", ward: "Kibera",
    status: "active", nemisCode: "NRB-04-001", kuccpsCode: null, tscRef: "TSC-NRB-00412", ifmisRef: "IFMIS-NRB-KPS-001",
    completeness: 97.2, lastUpdated: "2024-01-28", pendingChanges: 0,
    ownership: "Public", level: "Primary", enrolment: 2100,
  },
  {
    id: "inst-002", canonicalId: "MoE-KE-000002", name: "Alliance High School",
    type: "secondary", county: "Kiambu", subCounty: "Kikuyu", ward: "Muguga",
    status: "active", nemisCode: "KMB-01-002", kuccpsCode: null, tscRef: "TSC-KMB-00187", ifmisRef: "IFMIS-KMB-AHS-001",
    completeness: 99.1, lastUpdated: "2024-01-29", pendingChanges: 0,
    ownership: "Public", level: "Secondary", enrolment: 1080,
  },
  {
    id: "inst-003", canonicalId: "MoE-KE-000003", name: "University of Nairobi",
    type: "university", county: "Nairobi", subCounty: "Starehe", ward: "Ngara",
    status: "active", nemisCode: null, kuccpsCode: "KUC-UON-001", tscRef: null, ifmisRef: "IFMIS-NRB-UON-001",
    completeness: 95.8, lastUpdated: "2024-01-25", pendingChanges: 2,
    ownership: "Public", level: "University", enrolment: 84200,
  },
  {
    id: "inst-004", canonicalId: "MoE-KE-000004", name: "Kenya Medical Training College – Nairobi",
    type: "tvet", county: "Nairobi", subCounty: "Pumwani", ward: "Eastleigh North",
    status: "active", nemisCode: "NRB-TV-044", kuccpsCode: "KUC-KMTC-001", tscRef: null, ifmisRef: "IFMIS-NRB-KMTC-001",
    completeness: 91.3, lastUpdated: "2024-01-22", pendingChanges: 0,
    ownership: "Public", level: "TVET", enrolment: 3400,
  },
  {
    id: "inst-005", canonicalId: "MoE-KE-000005", name: "Lokichoggio Girls Secondary School",
    type: "secondary", county: "Turkana", subCounty: "Turkana West", ward: "Lokichoggio",
    status: "pending", nemisCode: "TRK-02-089", kuccpsCode: null, tscRef: "TSC-TRK-00088", ifmisRef: null,
    completeness: 62.4, lastUpdated: "2024-01-15", pendingChanges: 3,
    ownership: "Public", level: "Secondary", enrolment: 800,
  },
  {
    id: "inst-006", canonicalId: "MoE-KE-000006", name: "Strathmore University",
    type: "university", county: "Nairobi", subCounty: "Dagoretti North", ward: "Gatina",
    status: "active", nemisCode: null, kuccpsCode: "KUC-STR-001", tscRef: null, ifmisRef: "IFMIS-NRB-STR-001",
    completeness: 98.4, lastUpdated: "2024-01-29", pendingChanges: 0,
    ownership: "Private", level: "University", enrolment: 9800,
  },
  {
    id: "inst-007", canonicalId: "MoE-KE-000007", name: "Habaswein JSS",
    type: "jss", county: "Wajir", subCounty: "Wajir East", ward: "Habaswein",
    status: "draft", nemisCode: "WJR-03-211", kuccpsCode: null, tscRef: null, ifmisRef: null,
    completeness: 44.1, lastUpdated: "2024-01-10", pendingChanges: 1,
    ownership: "Public", level: "Junior Secondary", enrolment: 620,
  },
  {
    id: "inst-008", canonicalId: "MoE-KE-000008", name: "Mandera Teachers Training College",
    type: "tvet", county: "Mandera", subCounty: "Mandera West", ward: "Lagsure",
    status: "active", nemisCode: "MND-TV-012", kuccpsCode: "KUC-MTTC-001", tscRef: null, ifmisRef: "IFMIS-MND-MTTC-001",
    completeness: 83.7, lastUpdated: "2024-01-20", pendingChanges: 1,
    ownership: "Public", level: "TVET", enrolment: 1240,
  },
  {
    id: "inst-009", canonicalId: "MoE-KE-000009", name: "Kenyatta University",
    type: "university", county: "Kiambu", subCounty: "Ruiru", ward: "Kenyatta Road",
    status: "active", nemisCode: null, kuccpsCode: "KUC-KU-001", tscRef: null, ifmisRef: "IFMIS-KMB-KU-001",
    completeness: 96.2, lastUpdated: "2024-01-28", pendingChanges: 0,
    ownership: "Public", level: "University", enrolment: 68000,
  },
  {
    id: "inst-010", canonicalId: "MoE-KE-000010", name: "Garissa Township Primary School",
    type: "primary", county: "Garissa", subCounty: "Garissa Township", ward: "Township",
    status: "deprecated", nemisCode: "GRS-01-041", kuccpsCode: null, tscRef: "TSC-GRS-00112", ifmisRef: null,
    completeness: 71.0, lastUpdated: "2023-09-01", pendingChanges: 0,
    ownership: "Public", level: "Primary", enrolment: 0,
  },
];

const programs = [
  {
    id: "prog-001", canonicalId: "PRG-KE-00001", name: "Bachelor of Medicine and Surgery (MBChB)",
    level: "degree", sector: "Health", discipline: "Medicine",
    accreditationBody: "Kenya Medical Practitioners & Dentists Council", accreditationStatus: "accredited",
    kuccpsCode: "MSC-001", cueRef: "CUE/MED/001/2019", institutionCount: 12,
    status: "active", lastUpdated: "2024-01-15", pendingChanges: 0,
    duration: "6 years", minimumGrade: "A (Minus)",
  },
  {
    id: "prog-002", canonicalId: "PRG-KE-00002", name: "Bachelor of Laws (LLB)",
    level: "degree", sector: "Legal", discipline: "Law",
    accreditationBody: "Council for Legal Education", accreditationStatus: "accredited",
    kuccpsCode: "LAW-001", cueRef: "CUE/LAW/002/2018", institutionCount: 14,
    status: "active", lastUpdated: "2024-01-20", pendingChanges: 0,
    duration: "4 years", minimumGrade: "B (Plain)",
  },
  {
    id: "prog-003", canonicalId: "PRG-KE-00003", name: "Diploma in Education (Secondary)",
    level: "diploma", sector: "Education", discipline: "Teacher Training",
    accreditationBody: "Teachers Service Commission", accreditationStatus: "accredited",
    kuccpsCode: "EDU-DIP-001", cueRef: "CUE/EDU/003/2020", institutionCount: 31,
    status: "active", lastUpdated: "2024-01-18", pendingChanges: 1,
    duration: "2 years", minimumGrade: "C (Plain)",
  },
  {
    id: "prog-004", canonicalId: "PRG-KE-00004", name: "Certificate in Electrical Engineering (Power Option)",
    level: "certificate", sector: "Engineering", discipline: "Electrical Engineering",
    accreditationBody: "Kenya National Qualifications Authority", accreditationStatus: "accredited",
    kuccpsCode: "ENG-CERT-012", cueRef: "KNQA/ENG/012/2021", institutionCount: 48,
    status: "active", lastUpdated: "2024-01-12", pendingChanges: 0,
    duration: "2 years", minimumGrade: "D+ (Plus)",
  },
  {
    id: "prog-005", canonicalId: "PRG-KE-00005", name: "Bachelor of Science in Computer Science",
    level: "degree", sector: "ICT", discipline: "Computer Science",
    accreditationBody: "Commission for University Education", accreditationStatus: "accredited",
    kuccpsCode: "ICT-CS-001", cueRef: "CUE/ICT/005/2017", institutionCount: 42,
    status: "active", lastUpdated: "2024-01-25", pendingChanges: 0,
    duration: "4 years", minimumGrade: "B (Plain)",
  },
  {
    id: "prog-006", canonicalId: "PRG-KE-00006", name: "Bachelor of Science in Nursing",
    level: "degree", sector: "Health", discipline: "Nursing",
    accreditationBody: "Nursing Council of Kenya", accreditationStatus: "pending_renewal",
    kuccpsCode: "NUR-001", cueRef: "CUE/NUR/006/2016", institutionCount: 22,
    status: "pending", lastUpdated: "2024-01-08", pendingChanges: 2,
    duration: "4 years", minimumGrade: "B- (Minus)",
  },
  {
    id: "prog-007", canonicalId: "PRG-KE-00007", name: "Masters of Business Administration (MBA)",
    level: "postgraduate", sector: "Business", discipline: "Business Administration",
    accreditationBody: "Commission for University Education", accreditationStatus: "accredited",
    kuccpsCode: null, cueRef: "CUE/BUS/007/2018", institutionCount: 28,
    status: "active", lastUpdated: "2024-01-22", pendingChanges: 0,
    duration: "2 years", minimumGrade: "First Degree",
  },
  {
    id: "prog-008", canonicalId: "PRG-KE-00008", name: "Diploma in Agricultural Technology",
    level: "diploma", sector: "Agriculture", discipline: "Agriculture",
    accreditationBody: "Kenya National Qualifications Authority", accreditationStatus: "accredited",
    kuccpsCode: "AGR-DIP-002", cueRef: "KNQA/AGR/008/2019", institutionCount: 64,
    status: "active", lastUpdated: "2024-01-14", pendingChanges: 0,
    duration: "2 years", minimumGrade: "C- (Minus)",
  },
  {
    id: "prog-009", canonicalId: "PRG-KE-00009", name: "Bachelor of Education (Arts)",
    level: "degree", sector: "Education", discipline: "Education",
    accreditationBody: "Commission for University Education", accreditationStatus: "deprecated",
    kuccpsCode: "EDU-BA-001", cueRef: "CUE/EDU/009/2015", institutionCount: 0,
    status: "deprecated", lastUpdated: "2023-06-30", pendingChanges: 0,
    duration: "4 years", minimumGrade: "C+ (Plus)",
  },
];

const geography = [
  { id: "geo-001", code: "047", name: "Nairobi City County", level: "county", parentCode: null, subUnits: 17, wards: 85, institutions: 4284, population: 4397073, completeness: 99.8 },
  { id: "geo-002", code: "022", name: "Kiambu County", level: "county", parentCode: null, subUnits: 12, wards: 60, institutions: 2841, population: 2417735, completeness: 98.4 },
  { id: "geo-003", code: "023", name: "Turkana County", level: "county", parentCode: null, subUnits: 6, wards: 45, institutions: 842, population: 926976, completeness: 71.2 },
  { id: "geo-004", code: "009", name: "Garissa County", level: "county", parentCode: null, subUnits: 6, wards: 30, institutions: 1024, population: 841353, completeness: 74.8 },
  { id: "geo-005", code: "011", name: "Wajir County", level: "county", parentCode: null, subUnits: 6, wards: 30, institutions: 987, population: 781263, completeness: 73.1 },
  { id: "geo-006", code: "010", name: "Mandera County", level: "county", parentCode: null, subUnits: 6, wards: 30, institutions: 1104, population: 867457, completeness: 72.4 },
  { id: "geo-007", code: "039", name: "Mombasa County", level: "county", parentCode: null, subUnits: 6, wards: 30, institutions: 1422, population: 1208333, completeness: 96.1 },
  { id: "geo-008", code: "036", name: "Kisumu County", level: "county", parentCode: null, subUnits: 7, wards: 35, institutions: 1814, population: 1155574, completeness: 95.2 },
  { id: "geo-009", code: "001", name: "Mombasa – Kisauni Sub-County", level: "sub-county", parentCode: "039", subUnits: 6, wards: 6, institutions: 241, population: 201388, completeness: 94.1 },
  { id: "geo-010", code: "023-001", name: "Turkana West Sub-County", level: "sub-county", parentCode: "023", subUnits: 8, wards: 8, institutions: 142, population: 154496, completeness: 68.4 },
];

const duplicateCandidates = [
  {
    id: "dup-001", entityType: "institution", confidence: 97.4, status: "pending_review",
    entity1: { id: "inst-A", name: "Nairobi Primary School (Westlands)", nemisCode: "NRB-04-881", county: "Nairobi" },
    entity2: { id: "inst-B", name: "Nairobi Westlands Primary Sch.", nemisCode: "NRB-04-881A", county: "Nairobi" },
    matchBasis: ["Name similarity 94.2%", "Same NEMIS sub-code", "Same GPS ±40m"],
    assignedTo: "J. Kamau", raisedAt: "2024-01-28",
  },
  {
    id: "dup-002", entityType: "institution", confidence: 89.1, status: "pending_review",
    entity1: { id: "inst-C", name: "Takaba Community Secondary School", nemisCode: "MND-02-044", county: "Mandera" },
    entity2: { id: "inst-D", name: "Takaba Sec. School", nemisCode: "MND-02-044B", county: "Mandera" },
    matchBasis: ["Name similarity 91.3%", "Overlapping TSC deployment records", "Same ward"],
    assignedTo: "G. Muthoni", raisedAt: "2024-01-25",
  },
  {
    id: "dup-003", entityType: "program", confidence: 82.7, status: "pending_review",
    entity1: { id: "prog-A", name: "BSc Information Technology", kuccpsCode: "ICT-IT-001", level: "degree" },
    entity2: { id: "prog-B", name: "Bachelor of Science (Information Technology)", kuccpsCode: "ICT-IT-001A", level: "degree" },
    matchBasis: ["Name normalization match", "Identical KUCCPS cluster", "Same CUE reference"],
    assignedTo: "M. Odhiambo", raisedAt: "2024-01-26",
  },
  {
    id: "dup-004", entityType: "institution", confidence: 76.3, status: "under_review",
    entity1: { id: "inst-E", name: "Dadaab Secondary School", nemisCode: "GRS-03-078", county: "Garissa" },
    entity2: { id: "inst-F", name: "Dadaab Girls Secondary", nemisCode: "GRS-03-078B", county: "Garissa" },
    matchBasis: ["Name similarity 78.4%", "Same ward", "IFMIS disbursement to same account"],
    assignedTo: "J. Kamau", raisedAt: "2024-01-20",
  },
  {
    id: "dup-005", entityType: "program", confidence: 71.8, status: "resolved",
    entity1: { id: "prog-C", name: "Diploma in Business Management", kuccpsCode: "BUS-DIP-001", level: "diploma" },
    entity2: { id: "prog-D", name: "Diploma in Business Administration", kuccpsCode: "BUS-DIP-002", level: "diploma" },
    matchBasis: ["Name similarity 83.1%", "Overlapping curriculum units"],
    assignedTo: "A. Wanjiru", raisedAt: "2024-01-10",
  },
];

const qualityIssues = [
  { id: "qi-001", entity: "Lokichoggio Girls Secondary School", entityType: "institution", issue: "IFMIS reference missing — cannot reconcile capitation disbursements", severity: "high", assignedTo: "P. Njoroge", status: "open", raisedAt: "2024-01-15" },
  { id: "qi-002", entity: "Habaswein JSS", entityType: "institution", issue: "Record in Draft status for 20+ days — pending steward approval", severity: "high", assignedTo: "J. Kamau", status: "open", raisedAt: "2024-01-10" },
  { id: "qi-003", entity: "Mandera Teachers Training College", entityType: "institution", issue: "GPS coordinates deviate 2.4km from field survey — possible data entry error", severity: "medium", assignedTo: "R. Chelimo", status: "open", raisedAt: "2024-01-20" },
  { id: "qi-004", entity: "BSc Nursing", entityType: "program", issue: "Accreditation renewal overdue — CUE reference expired Dec 2023", severity: "high", assignedTo: "M. Odhiambo", status: "open", raisedAt: "2024-01-08" },
  { id: "qi-005", entity: "Turkana West Sub-County", entityType: "geography", issue: "Institutions count mismatch: registry=142, NEMIS extract=184", severity: "medium", assignedTo: "G. Muthoni", status: "in_progress", raisedAt: "2024-01-22" },
  { id: "qi-006", entity: "Diploma in Education (Secondary)", entityType: "program", issue: "Pending curriculum update — TSC approval required before record can be finalized", severity: "medium", assignedTo: "F. Otieno", status: "in_progress", raisedAt: "2024-01-18" },
  { id: "qi-007", entity: "Garissa Township Primary School", entityType: "institution", issue: "Record deprecated but NEMIS still reporting active enrolment — source sync needed", severity: "low", assignedTo: "J. Kamau", status: "resolved", raisedAt: "2023-09-01" },
];

const pendingApprovals = [
  { id: "pa-001", action: "Update", entityType: "institution", entity: "University of Nairobi", requestedBy: "M. Abubakar", field: "IFMIS Reference", oldValue: "IFMIS-NRB-UON-001", newValue: "IFMIS-NRB-UON-002", requestedAt: "2024-01-29", urgency: "normal" },
  { id: "pa-002", action: "Merge", entityType: "institution", entity: "Nairobi Primary School (Westlands) + Nairobi Westlands Primary Sch.", requestedBy: "J. Kamau", field: "Entity merge (dup-001)", oldValue: "2 separate records", newValue: "1 canonical record — MoE-KE-000001-A", requestedAt: "2024-01-28", urgency: "high" },
  { id: "pa-003", action: "Create", entityType: "institution", entity: "Habaswein JSS (draft)", requestedBy: "G. Muthoni", field: "New institution registration", oldValue: "—", newValue: "Draft → Active", requestedAt: "2024-01-10", urgency: "normal" },
  { id: "pa-004", action: "Deprecate", entityType: "program", entity: "Bachelor of Education (Arts)", requestedBy: "F. Otieno", field: "Status change", oldValue: "active", newValue: "deprecated", requestedAt: "2024-01-22", urgency: "low" },
  { id: "pa-005", action: "Update", entityType: "program", entity: "BSc Nursing", requestedBy: "M. Odhiambo", field: "Accreditation status", oldValue: "pending_renewal", newValue: "accredited", requestedAt: "2024-01-27", urgency: "high" },
];

// ─── Routes ──────────────────────────────────────────────────────────────────

router.get("/stats", (_req, res) => res.json(mdmStats));

router.get("/institutions", (req, res) => {
  const { status, type } = req.query;
  let result = [...institutions];
  if (status && status !== "all") result = result.filter(i => i.status === status);
  if (type && type !== "all") result = result.filter(i => i.type === type);
  res.json(result);
});

router.patch("/institutions/:id/status", (req, res) => {
  const inst = institutions.find(i => i.id === req.params.id);
  if (!inst) return res.status(404).json({ error: "Not found" });
  inst.status = req.body.status;
  inst.lastUpdated = new Date().toISOString().split("T")[0];
  res.json(inst);
});

router.get("/programs", (req, res) => {
  const { status, level } = req.query;
  let result = [...programs];
  if (status && status !== "all") result = result.filter(p => p.status === status);
  if (level && level !== "all") result = result.filter(p => p.level === level);
  res.json(result);
});

router.patch("/programs/:id/status", (req, res) => {
  const prog = programs.find(p => p.id === req.params.id);
  if (!prog) return res.status(404).json({ error: "Not found" });
  prog.status = req.body.status;
  prog.lastUpdated = new Date().toISOString().split("T")[0];
  res.json(prog);
});

router.get("/geography", (req, res) => {
  const { level } = req.query;
  let result = [...geography];
  if (level && level !== "all") result = result.filter(g => g.level === level);
  res.json(result);
});

router.get("/steward/duplicates", (_req, res) => res.json(duplicateCandidates));

router.patch("/steward/duplicates/:id/status", (req, res) => {
  const dup = duplicateCandidates.find(d => d.id === req.params.id);
  if (!dup) return res.status(404).json({ error: "Not found" });
  dup.status = req.body.status;
  res.json(dup);
});

router.get("/steward/issues", (_req, res) => res.json(qualityIssues));

router.patch("/steward/issues/:id/status", (req, res) => {
  const issue = qualityIssues.find(i => i.id === req.params.id);
  if (!issue) return res.status(404).json({ error: "Not found" });
  issue.status = req.body.status;
  res.json(issue);
});

router.get("/approvals", (_req, res) => res.json(pendingApprovals));

router.patch("/approvals/:id/decision", (req, res) => {
  const appr = pendingApprovals.find(a => a.id === req.params.id);
  if (!appr) return res.status(404).json({ error: "Not found" });
  const idx = pendingApprovals.indexOf(appr);
  if (req.body.decision === "approved") {
    pendingApprovals.splice(idx, 1);
    mdmStats.pendingApprovals = Math.max(0, mdmStats.pendingApprovals - 1);
  }
  res.json({ message: `Decision: ${req.body.decision}`, id: req.params.id });
});

export default router;
