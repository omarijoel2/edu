import { Router } from "express";

const router = Router();

// ─── In-memory stores ─────────────────────────────────────────────────────────
const userStatusStore: Record<string, string> = {};
const pendingOnboarding: any[] = [];

// ─── Users ────────────────────────────────────────────────────────────────────
const USERS = [
  { id: "u-001", name: "Dr. Amina Odhiambo", email: "a.odhiambo@education.go.ke", role: "national-admin", orgLevel: "National", county: "National", subCounty: null, institution: null, status: "active", mfaEnabled: true, lastLogin: "2024-01-29T07:42:00Z", createdDate: "2022-06-01", createdBy: "System", department: "State Department for Basic Education", failedAttempts: 0 },
  { id: "u-002", name: "James Kipchoge", email: "j.kipchoge@education.go.ke", role: "national-admin", orgLevel: "National", county: "National", subCounty: null, institution: null, status: "active", mfaEnabled: true, lastLogin: "2024-01-29T08:14:00Z", createdDate: "2022-06-01", createdBy: "System", department: "State Department for Technical Education", failedAttempts: 0 },
  { id: "u-003", name: "Grace Wanjiku Mwangi", email: "g.mwangi@nairobi.education.go.ke", role: "county-officer", orgLevel: "County", county: "Nairobi", subCounty: null, institution: null, status: "active", mfaEnabled: true, lastLogin: "2024-01-29T09:02:00Z", createdDate: "2022-09-15", createdBy: "u-001", department: "Nairobi County Education Department", failedAttempts: 0 },
  { id: "u-004", name: "Hassan Ali Mohamed", email: "h.mohamed@mandera.education.go.ke", role: "county-officer", orgLevel: "County", county: "Mandera", subCounty: null, institution: null, status: "active", mfaEnabled: false, lastLogin: "2024-01-26T14:30:00Z", createdDate: "2022-09-15", createdBy: "u-001", department: "Mandera County Education Department", failedAttempts: 2 },
  { id: "u-005", name: "Fatuma Adan Abdi", email: "f.abdi@turkana.education.go.ke", role: "county-officer", orgLevel: "County", county: "Turkana", subCounty: null, institution: null, status: "active", mfaEnabled: true, lastLogin: "2024-01-28T11:22:00Z", createdDate: "2022-09-15", createdBy: "u-001", department: "Turkana County Education Department", failedAttempts: 0 },
  { id: "u-006", name: "Peter Otieno Omollo", email: "p.omollo@kisumu.education.go.ke", role: "county-officer", orgLevel: "County", county: "Kisumu", subCounty: null, institution: null, status: "suspended", mfaEnabled: true, lastLogin: "2024-01-22T16:00:00Z", createdDate: "2022-09-15", createdBy: "u-001", department: "Kisumu County Education Department", failedAttempts: 5 },
  { id: "u-007", name: "Mary Njeri Kamau", email: "m.kamau@nakuru.education.go.ke", role: "county-officer", orgLevel: "County", county: "Nakuru", subCounty: null, institution: null, status: "active", mfaEnabled: true, lastLogin: "2024-01-29T08:45:00Z", createdDate: "2023-01-10", createdBy: "u-001", department: "Nakuru County Education Department", failedAttempts: 0 },
  { id: "u-008", name: "Ibrahim Warsame", email: "i.warsame@wajir.education.go.ke", role: "county-officer", orgLevel: "County", county: "Wajir", subCounty: null, institution: null, status: "active", mfaEnabled: false, lastLogin: "2024-01-25T10:00:00Z", createdDate: "2023-01-10", createdBy: "u-001", department: "Wajir County Education Department", failedAttempts: 1 },
  { id: "u-009", name: "Abdirahman Omar Hassan", email: "a.hassan@garissa.education.go.ke", role: "county-officer", orgLevel: "County", county: "Garissa", subCounty: null, institution: null, status: "active", mfaEnabled: true, lastLogin: "2024-01-28T09:30:00Z", createdDate: "2023-01-10", createdBy: "u-001", department: "Garissa County Education Department", failedAttempts: 0 },
  { id: "u-010", name: "Ann Wairimu Kimani", email: "a.kimani@nairobi.sc.education.go.ke", role: "subcounty-director", orgLevel: "Sub-County", county: "Nairobi", subCounty: "Westlands", institution: null, status: "active", mfaEnabled: true, lastLogin: "2024-01-29T08:00:00Z", createdDate: "2023-03-20", createdBy: "u-003", department: "Westlands Sub-County Education Office", failedAttempts: 0 },
  { id: "u-011", name: "Charles Mutua Mbua", email: "c.mbua@nairobi.sc.education.go.ke", role: "subcounty-director", orgLevel: "Sub-County", county: "Nairobi", subCounty: "Kasarani", institution: null, status: "active", mfaEnabled: false, lastLogin: "2024-01-28T15:00:00Z", createdDate: "2023-03-20", createdBy: "u-003", department: "Kasarani Sub-County Education Office", failedAttempts: 0 },
  { id: "u-012", name: "Roselyne Auma Ochieng", email: "r.ochieng@kisumu.sc.education.go.ke", role: "subcounty-director", orgLevel: "Sub-County", county: "Kisumu", subCounty: "Kisumu Central", institution: null, status: "active", mfaEnabled: true, lastLogin: "2024-01-27T12:00:00Z", createdDate: "2023-03-20", createdBy: "u-006", department: "Kisumu Central Sub-County Office", failedAttempts: 0 },
  { id: "u-013", name: "Francis Cheruiyot Kirui", email: "f.kirui@nakuru.sc.education.go.ke", role: "subcounty-director", orgLevel: "Sub-County", county: "Nakuru", subCounty: "Nakuru East", institution: null, status: "active", mfaEnabled: true, lastLogin: "2024-01-29T07:30:00Z", createdDate: "2023-03-20", createdBy: "u-007", department: "Nakuru East Sub-County Office", failedAttempts: 0 },
  { id: "u-014", name: "Halima Ismail Ahmed", email: "h.ahmed@mandera.sc.education.go.ke", role: "subcounty-director", orgLevel: "Sub-County", county: "Mandera", subCounty: "Mandera East", institution: null, status: "suspended", mfaEnabled: false, lastLogin: "2024-01-15T09:00:00Z", createdDate: "2023-05-01", createdBy: "u-004", department: "Mandera East Sub-County Office", failedAttempts: 8 },
  { id: "u-015", name: "Dr. Samuel Ndungu Waithaka", email: "s.waithaka@education.go.ke", role: "intelligence-analyst", orgLevel: "National", county: "National", subCounty: null, institution: null, status: "active", mfaEnabled: true, lastLogin: "2024-01-29T08:30:00Z", createdDate: "2023-07-01", createdBy: "u-001", department: "Intelligence Unit", failedAttempts: 0 },
  { id: "u-016", name: "Esther Waceke Njoroge", email: "e.njoroge@education.go.ke", role: "intelligence-analyst", orgLevel: "National", county: "National", subCounty: null, institution: null, status: "active", mfaEnabled: true, lastLogin: "2024-01-29T09:00:00Z", createdDate: "2023-07-01", createdBy: "u-001", department: "Intelligence Unit", failedAttempts: 0 },
  { id: "u-017", name: "George Mboya Akinyi", email: "g.akinyi@education.go.ke", role: "intelligence-analyst", orgLevel: "National", county: "National", subCounty: null, institution: null, status: "active", mfaEnabled: false, lastLogin: "2024-01-28T14:00:00Z", createdDate: "2023-07-01", createdBy: "u-001", department: "Intelligence Unit", failedAttempts: 0 },
  { id: "u-018", name: "Jacinta Muthoni Kariuki", email: "j.kariuki@nairobi.education.go.ke", role: "data-entry", orgLevel: "County", county: "Nairobi", subCounty: "Embakasi", institution: null, status: "active", mfaEnabled: false, lastLogin: "2024-01-29T09:15:00Z", createdDate: "2023-10-01", createdBy: "u-003", department: "Nairobi County Education", failedAttempts: 0 },
  { id: "u-019", name: "Mohamed Noor Abdi", email: "m.abdi@wajir.education.go.ke", role: "data-entry", orgLevel: "County", county: "Wajir", subCounty: "Wajir East", institution: null, status: "active", mfaEnabled: false, lastLogin: "2024-01-27T10:00:00Z", createdDate: "2023-10-01", createdBy: "u-008", department: "Wajir County Education", failedAttempts: 1 },
  { id: "u-020", name: "Beatrice Anyango Ondiek", email: "b.ondiek@kisumu.education.go.ke", role: "data-entry", orgLevel: "Sub-County", county: "Kisumu", subCounty: "Kisumu East", institution: null, status: "active", mfaEnabled: false, lastLogin: "2024-01-28T08:45:00Z", createdDate: "2023-10-01", createdBy: "u-012", department: "Kisumu East Sub-County", failedAttempts: 0 },
  { id: "u-021", name: "Stephen Kiplangat Bett", email: "s.bett@nakuru.education.go.ke", role: "data-entry", orgLevel: "County", county: "Nakuru", subCounty: "Rongai", institution: null, status: "active", mfaEnabled: false, lastLogin: "2024-01-29T07:00:00Z", createdDate: "2023-10-01", createdBy: "u-007", department: "Nakuru County Education", failedAttempts: 0 },
  { id: "u-022", name: "Dorothy Wanjiku Mwangi", email: "d.mwangi@kasarani.sc.education.go.ke", role: "data-entry", orgLevel: "Sub-County", county: "Nairobi", subCounty: "Kasarani", institution: null, status: "deactivated", mfaEnabled: false, lastLogin: "2023-11-15T10:00:00Z", createdDate: "2023-04-01", createdBy: "u-011", department: "Kasarani Sub-County", failedAttempts: 0 },
  { id: "u-023", name: "Alex Kipyegon Langat", email: "a.langat@turkana.education.go.ke", role: "data-entry", orgLevel: "County", county: "Turkana", subCounty: "Turkana Central", institution: null, status: "active", mfaEnabled: false, lastLogin: "2024-01-29T08:00:00Z", createdDate: "2023-10-01", createdBy: "u-005", department: "Turkana County Education", failedAttempts: 0 },
  { id: "u-024", name: "Zeinab Hassan Gabow", email: "z.gabow@garissa.education.go.ke", role: "data-entry", orgLevel: "County", county: "Garissa", subCounty: "Garissa Township", institution: null, status: "active", mfaEnabled: false, lastLogin: "2024-01-28T11:00:00Z", createdDate: "2023-10-01", createdBy: "u-009", department: "Garissa County Education", failedAttempts: 0 },
  { id: "u-025", name: "Emmanuel Ochieng Owuor", email: "e.owuor@kisumu.education.go.ke", role: "data-entry", orgLevel: "Sub-County", county: "Kisumu", subCounty: "Kisumu West", institution: null, status: "suspended", mfaEnabled: false, lastLogin: "2024-01-20T09:00:00Z", createdDate: "2023-08-15", createdBy: "u-012", department: "Kisumu West Sub-County", failedAttempts: 6 },
  { id: "u-026", name: "Principal Agnes Wambui", email: "a.wambui@kibera.school.ke", role: "principal", orgLevel: "Institution", county: "Nairobi", subCounty: "Langata", institution: "Kibera Primary School (NEMIS 14201)", status: "active", mfaEnabled: false, lastLogin: "2024-01-29T07:30:00Z", createdDate: "2023-12-01", createdBy: "u-010", department: "Kibera Primary School", failedAttempts: 0 },
  { id: "u-027", name: "Principal David Lekawada", email: "d.lekawada@lodwar.school.ke", role: "principal", orgLevel: "Institution", county: "Turkana", subCounty: "Turkana Central", institution: "Lodwar Primary School (NEMIS 42187)", status: "active", mfaEnabled: false, lastLogin: "2024-01-26T14:00:00Z", createdDate: "2023-12-01", createdBy: "u-005", department: "Lodwar Primary School", failedAttempts: 0 },
  { id: "u-028", name: "Principal Khadija Osman Ali", email: "k.ali@mandera.school.ke", role: "principal", orgLevel: "Institution", county: "Mandera", subCounty: "Mandera North", institution: "Elwak Girls Secondary (NEMIS 48291)", status: "active", mfaEnabled: false, lastLogin: "2024-01-23T08:00:00Z", createdDate: "2023-12-01", createdBy: "u-004", department: "Elwak Girls Secondary", failedAttempts: 1 },
  { id: "u-029", name: "Dr. Ruth Awino Odhiambo", email: "r.odhiambo@knbs.go.ke", role: "observer", orgLevel: "National", county: "National", subCounty: null, institution: null, status: "active", mfaEnabled: true, lastLogin: "2024-01-25T11:00:00Z", createdDate: "2023-11-01", createdBy: "u-001", department: "Kenya National Bureau of Statistics", failedAttempts: 0 },
  { id: "u-030", name: "Commissioner Paul Gitonga", email: "p.gitonga@oag.go.ke", role: "observer", orgLevel: "National", county: "National", subCounty: null, institution: null, status: "active", mfaEnabled: true, lastLogin: "2024-01-18T14:00:00Z", createdDate: "2023-11-01", createdBy: "u-001", department: "Office of the Auditor General", failedAttempts: 0 },
  { id: "u-031", name: "Daniel Kipng'eno Rotich", email: "d.rotich@treasury.go.ke", role: "observer", orgLevel: "National", county: "National", subCounty: null, institution: null, status: "active", mfaEnabled: false, lastLogin: "2024-01-15T09:30:00Z", createdDate: "2023-11-01", createdBy: "u-001", department: "National Treasury", failedAttempts: 0 },
];

// ─── RBAC Roles ───────────────────────────────────────────────────────────────
const ROLES = [
  {
    id: "national-admin", label: "National Administrator", level: "National",
    description: "Full system access — user management, all modules, system configuration",
    permissions: ["all_modules:read", "all_modules:write", "users:manage", "roles:manage", "audit:full", "export:full"],
    userCount: 2, mfaRequired: true, sessionTimeoutMin: 30,
    sensitiveModules: ["Ghost Detection", "Funding Alignment", "Executive Decision"],
  },
  {
    id: "county-officer", label: "County Education Officer", level: "County",
    description: "County-scoped read/write access — enrollment, capacity, equity for own county",
    permissions: ["enrollment:read", "enrollment:write", "capacity:read", "equity:read", "attrition:read", "data-entry:county"],
    userCount: 7, mfaRequired: false, sessionTimeoutMin: 60,
    sensitiveModules: ["Funding Alignment"],
  },
  {
    id: "subcounty-director", label: "Sub-County Director", level: "Sub-County",
    description: "Sub-county data entry, school registry access, and capacity reporting",
    permissions: ["enrollment:read", "capacity:read", "schools:write", "reports:sub-county"],
    userCount: 5, mfaRequired: false, sessionTimeoutMin: 90,
    sensitiveModules: [],
  },
  {
    id: "intelligence-analyst", label: "Intelligence Analyst", level: "National",
    description: "Cross-module read access with data export and intelligence brief preparation",
    permissions: ["all_modules:read", "briefs:create", "export:data", "scenarios:model"],
    userCount: 3, mfaRequired: true, sessionTimeoutMin: 45,
    sensitiveModules: ["Executive Decision", "Ghost Detection"],
  },
  {
    id: "data-entry", label: "Data Entry Officer", level: "Sub-County / County",
    description: "Limited data entry for enrollment, attendance, and school-level records",
    permissions: ["enrollment:write_own", "attendance:write", "school-records:write"],
    userCount: 8, mfaRequired: false, sessionTimeoutMin: 120,
    sensitiveModules: [],
  },
  {
    id: "principal", label: "School Principal / Head Teacher", level: "Institution",
    description: "Own institution data only — enrollment view, teacher roster, performance dashboard",
    permissions: ["enrollment:read_own", "teachers:read_own", "performance:read_own"],
    userCount: 3, mfaRequired: false, sessionTimeoutMin: 120,
    sensitiveModules: [],
  },
  {
    id: "observer", label: "Read-Only Observer", level: "National (External)",
    description: "Scoped read-only access for external partners (KNBS, OAG, Treasury) — no PII",
    permissions: ["summary_reports:read", "aggregate_data:read"],
    userCount: 3, mfaRequired: false, sessionTimeoutMin: 60,
    sensitiveModules: [],
  },
];

// ─── Permission Matrix ────────────────────────────────────────────────────────
// Each module row × role column — actions: view | edit | approve | export
type ActionSet = { view: boolean; edit: boolean; approve: boolean; export: boolean };
type MatrixRow = { module: string; code: string; permissions: Record<string, ActionSet> };

const PERMISSION_MATRIX: MatrixRow[] = [
  { module: "Enrollment Intelligence",     code: "M01", permissions: {
    "national-admin":       { view: true,  edit: true,  approve: true,  export: true  },
    "county-officer":       { view: true,  edit: true,  approve: false, export: true  },
    "subcounty-director":   { view: true,  edit: true,  approve: false, export: false },
    "intelligence-analyst": { view: true,  edit: false, approve: false, export: true  },
    "data-entry":           { view: true,  edit: true,  approve: false, export: false },
    "principal":            { view: true,  edit: false, approve: false, export: false },
    "observer":             { view: true,  edit: false, approve: false, export: false },
  }},
  { module: "Attrition & Transition",      code: "M02", permissions: {
    "national-admin":       { view: true,  edit: true,  approve: true,  export: true  },
    "county-officer":       { view: true,  edit: false, approve: false, export: true  },
    "subcounty-director":   { view: true,  edit: false, approve: false, export: false },
    "intelligence-analyst": { view: true,  edit: false, approve: false, export: true  },
    "data-entry":           { view: false, edit: false, approve: false, export: false },
    "principal":            { view: true,  edit: false, approve: false, export: false },
    "observer":             { view: true,  edit: false, approve: false, export: false },
  }},
  { module: "Capacity Utilisation",        code: "M03", permissions: {
    "national-admin":       { view: true,  edit: true,  approve: true,  export: true  },
    "county-officer":       { view: true,  edit: true,  approve: false, export: true  },
    "subcounty-director":   { view: true,  edit: true,  approve: false, export: false },
    "intelligence-analyst": { view: true,  edit: false, approve: false, export: true  },
    "data-entry":           { view: false, edit: false, approve: false, export: false },
    "principal":            { view: true,  edit: false, approve: false, export: false },
    "observer":             { view: true,  edit: false, approve: false, export: false },
  }},
  { module: "Ghost Detection",             code: "M04", permissions: {
    "national-admin":       { view: true,  edit: true,  approve: true,  export: true  },
    "county-officer":       { view: true,  edit: false, approve: false, export: false },
    "subcounty-director":   { view: false, edit: false, approve: false, export: false },
    "intelligence-analyst": { view: true,  edit: false, approve: false, export: true  },
    "data-entry":           { view: false, edit: false, approve: false, export: false },
    "principal":            { view: false, edit: false, approve: false, export: false },
    "observer":             { view: false, edit: false, approve: false, export: false },
  }},
  { module: "Funding Alignment",           code: "M05", permissions: {
    "national-admin":       { view: true,  edit: true,  approve: true,  export: true  },
    "county-officer":       { view: true,  edit: false, approve: false, export: false },
    "subcounty-director":   { view: false, edit: false, approve: false, export: false },
    "intelligence-analyst": { view: true,  edit: false, approve: false, export: true  },
    "data-entry":           { view: false, edit: false, approve: false, export: false },
    "principal":            { view: false, edit: false, approve: false, export: false },
    "observer":             { view: true,  edit: false, approve: false, export: false },
  }},
  { module: "Cross-System Reconciliation", code: "M06", permissions: {
    "national-admin":       { view: true,  edit: true,  approve: true,  export: true  },
    "county-officer":       { view: true,  edit: false, approve: false, export: false },
    "subcounty-director":   { view: false, edit: false, approve: false, export: false },
    "intelligence-analyst": { view: true,  edit: false, approve: false, export: true  },
    "data-entry":           { view: false, edit: false, approve: false, export: false },
    "principal":            { view: false, edit: false, approve: false, export: false },
    "observer":             { view: false, edit: false, approve: false, export: false },
  }},
  { module: "University Placement",        code: "M07", permissions: {
    "national-admin":       { view: true,  edit: true,  approve: true,  export: true  },
    "county-officer":       { view: true,  edit: false, approve: false, export: true  },
    "subcounty-director":   { view: true,  edit: false, approve: false, export: false },
    "intelligence-analyst": { view: true,  edit: false, approve: false, export: true  },
    "data-entry":           { view: false, edit: false, approve: false, export: false },
    "principal":            { view: false, edit: false, approve: false, export: false },
    "observer":             { view: true,  edit: false, approve: false, export: false },
  }},
  { module: "Skills Demand & Workforce",   code: "M08", permissions: {
    "national-admin":       { view: true,  edit: true,  approve: true,  export: true  },
    "county-officer":       { view: true,  edit: false, approve: false, export: false },
    "subcounty-director":   { view: false, edit: false, approve: false, export: false },
    "intelligence-analyst": { view: true,  edit: false, approve: false, export: true  },
    "data-entry":           { view: false, edit: false, approve: false, export: false },
    "principal":            { view: false, edit: false, approve: false, export: false },
    "observer":             { view: true,  edit: false, approve: false, export: false },
  }},
  { module: "Equity & Geographic",         code: "M09", permissions: {
    "national-admin":       { view: true,  edit: true,  approve: true,  export: true  },
    "county-officer":       { view: true,  edit: false, approve: false, export: true  },
    "subcounty-director":   { view: true,  edit: false, approve: false, export: false },
    "intelligence-analyst": { view: true,  edit: false, approve: false, export: true  },
    "data-entry":           { view: false, edit: false, approve: false, export: false },
    "principal":            { view: false, edit: false, approve: false, export: false },
    "observer":             { view: true,  edit: false, approve: false, export: false },
  }},
  { module: "Executive Decision Support",  code: "M10", permissions: {
    "national-admin":       { view: true,  edit: true,  approve: true,  export: true  },
    "county-officer":       { view: false, edit: false, approve: false, export: false },
    "subcounty-director":   { view: false, edit: false, approve: false, export: false },
    "intelligence-analyst": { view: true,  edit: true,  approve: false, export: true  },
    "data-entry":           { view: false, edit: false, approve: false, export: false },
    "principal":            { view: false, edit: false, approve: false, export: false },
    "observer":             { view: false, edit: false, approve: false, export: false },
  }},
  { module: "User Management",             code: "ADM", permissions: {
    "national-admin":       { view: true,  edit: true,  approve: true,  export: true  },
    "county-officer":       { view: true,  edit: false, approve: false, export: false },
    "subcounty-director":   { view: false, edit: false, approve: false, export: false },
    "intelligence-analyst": { view: false, edit: false, approve: false, export: false },
    "data-entry":           { view: false, edit: false, approve: false, export: false },
    "principal":            { view: false, edit: false, approve: false, export: false },
    "observer":             { view: false, edit: false, approve: false, export: false },
  }},
];

// ─── Data Policies ────────────────────────────────────────────────────────────
const DATA_POLICIES = [
  { roleId: "national-admin",       label: "National Administrator",         jurisdiction: "National — All 47 Counties",  piiAccess: "Full PII",          rowLevel: "All records",       columnMasking: "None — full visibility",           exportFormat: "CSV / Excel / PDF" },
  { roleId: "county-officer",       label: "County Education Officer",       jurisdiction: "Own County only",             piiAccess: "Full PII (county)", rowLevel: "Own county records", columnMasking: "National ID last-4 masked",        exportFormat: "CSV / PDF (county)" },
  { roleId: "subcounty-director",   label: "Sub-County Director",            jurisdiction: "Own Sub-County only",         piiAccess: "Name only",         rowLevel: "Own sub-county",    columnMasking: "NID, DOB, contact masked",         exportFormat: "PDF only" },
  { roleId: "intelligence-analyst", label: "Intelligence Analyst",           jurisdiction: "National — read-only",        piiAccess: "Aggregated PII",    rowLevel: "All records",       columnMasking: "Individual NID masked",           exportFormat: "CSV / Excel / PDF" },
  { roleId: "data-entry",           label: "Data Entry Officer",             jurisdiction: "Own institution or sub-cty",  piiAccess: "No PII",            rowLevel: "Assigned records",  columnMasking: "NID, contact, DOB all masked",    exportFormat: "None" },
  { roleId: "principal",            label: "School Principal / Head Teacher",jurisdiction: "Own institution only",         piiAccess: "Own students",      rowLevel: "Own school",        columnMasking: "Contact, NID masked",             exportFormat: "None" },
  { roleId: "observer",             label: "Read-Only Observer",             jurisdiction: "National — aggregate only",   piiAccess: "None — aggregate",  rowLevel: "Summary rows only", columnMasking: "All PII columns hidden",           exportFormat: "PDF only" },
];

// ─── Policy Enforcement Rules ─────────────────────────────────────────────────
const POLICY_RULES = [
  { id: "pol-01", rule: "Mandatory MFA for national-level accounts",        appliesTo: ["national-admin", "intelligence-analyst"], enforcement: "Hard block",   status: "active",   lastReviewed: "2024-01-15" },
  { id: "pol-02", rule: "County officer access locked to own county data",  appliesTo: ["county-officer"],                          enforcement: "Row filter",  status: "active",   lastReviewed: "2024-01-15" },
  { id: "pol-03", rule: "Ghost detection module restricted to admin/analyst",appliesTo: ["national-admin", "intelligence-analyst"], enforcement: "Route guard", status: "active",   lastReviewed: "2024-01-15" },
  { id: "pol-04", rule: "Funding data blocked for non-national roles",       appliesTo: ["subcounty-director", "data-entry", "principal"], enforcement: "Column mask", status: "active", lastReviewed: "2024-01-15" },
  { id: "pol-05", rule: "Session timeout ≤45 min for sensitive analysts",    appliesTo: ["intelligence-analyst"],                   enforcement: "Session mgmt",status: "active",   lastReviewed: "2024-01-10" },
  { id: "pol-06", rule: "Export audit trail required for all exports",       appliesTo: ["national-admin", "county-officer", "intelligence-analyst"], enforcement: "Audit log", status: "active", lastReviewed: "2024-01-15" },
  { id: "pol-07", rule: "Segregation: data-entry cannot approve own records",appliesTo: ["data-entry"],                             enforcement: "Workflow rule",status: "active",  lastReviewed: "2024-01-15" },
  { id: "pol-08", rule: "Observer accounts expire after 12 months",          appliesTo: ["observer"],                               enforcement: "Account TTL", status: "review",   lastReviewed: "2023-11-01" },
];

// ─── Access Reviews ───────────────────────────────────────────────────────────
const accessReviewStore: Record<string, string> = {};
const ACCESS_REVIEWS = [
  { id: "ar-001", userId: "u-004", userName: "Hassan Ali Mohamed",    role: "county-officer",       county: "Mandera",  lastReview: "2023-07-15", daysSinceReview: 198, riskFlag: "MFA disabled + 2 failed logins", recommendation: "Enforce MFA",    status: "pending" },
  { id: "ar-002", userId: "u-008", userName: "Ibrahim Warsame",       role: "county-officer",       county: "Wajir",    lastReview: "2023-08-01", daysSinceReview: 181, riskFlag: "MFA disabled — ASAL high-risk county", recommendation: "Enforce MFA", status: "pending" },
  { id: "ar-003", userId: "u-014", userName: "Halima Ismail Ahmed",   role: "subcounty-director",   county: "Mandera",  lastReview: "2023-06-01", daysSinceReview: 242, riskFlag: "Suspended — 8 failed attempts", recommendation: "Deactivate",     status: "pending" },
  { id: "ar-004", userId: "u-017", userName: "George Mboya Akinyi",   role: "intelligence-analyst", county: "National", lastReview: "2023-09-15", daysSinceReview: 136, riskFlag: "MFA disabled — analyst with export rights", recommendation: "Enforce MFA", status: "pending" },
  { id: "ar-005", userId: "u-025", userName: "Emmanuel Ochieng Owuor",role: "data-entry",           county: "Kisumu",   lastReview: "2023-06-15", daysSinceReview: 228, riskFlag: "Suspended — 6 failed logins", recommendation: "Deactivate",         status: "pending" },
  { id: "ar-006", userId: "u-031", userName: "Daniel Kipng'eno Rotich",role: "observer",            county: "National", lastReview: "2023-11-01", daysSinceReview: 89,  riskFlag: "MFA disabled — external Treasury access", recommendation: "Enable MFA", status: "pending" },
];

// ─── Auth Logs ────────────────────────────────────────────────────────────────
const AUTH_LOGS = [
  { id: "al-001", userId: "u-003", userName: "Grace Wanjiku Mwangi", event: "login_success", ip: "41.90.64.22", county: "Nairobi", mfaUsed: true, timestamp: "2024-01-29T09:02:18Z", sessionId: "sess-a1b2", details: "Standard login with MFA OTP verification" },
  { id: "al-002", userId: "u-002", userName: "James Kipchoge", event: "login_success", ip: "196.201.212.8", county: "National", mfaUsed: true, timestamp: "2024-01-29T08:14:04Z", sessionId: "sess-c3d4", details: "Standard login with MFA OTP verification" },
  { id: "al-003", userId: "u-021", userName: "Stephen Kiplangat Bett", event: "login_success", ip: "105.163.2.87", county: "Nakuru", mfaUsed: false, timestamp: "2024-01-29T07:01:42Z", sessionId: "sess-e5f6", details: "Password-only login — MFA not configured" },
  { id: "al-004", userId: "u-004", userName: "Hassan Ali Mohamed", event: "login_failure", ip: "41.88.143.12", county: "Mandera", mfaUsed: false, timestamp: "2024-01-29T06:55:10Z", sessionId: null, details: "Incorrect password — attempt 3 of 5 before lockout" },
  { id: "al-005", userId: "u-014", userName: "Halima Ismail Ahmed", event: "account_locked", ip: "41.89.218.6", county: "Mandera", mfaUsed: false, timestamp: "2024-01-29T06:42:00Z", sessionId: null, details: "Account locked after 8 consecutive failed attempts" },
  { id: "al-006", userId: "u-006", userName: "Peter Otieno Omollo", event: "login_failure", ip: "197.232.80.14", county: "Kisumu", mfaUsed: false, timestamp: "2024-01-28T17:12:00Z", sessionId: null, details: "Login attempted on suspended account — access denied" },
  { id: "al-007", userId: "u-015", userName: "Dr. Samuel Ndungu Waithaka", event: "mfa_success", ip: "41.90.11.8", county: "National", mfaUsed: true, timestamp: "2024-01-29T08:30:00Z", sessionId: "sess-g7h8", details: "MFA TOTP verification successful on step 2" },
  { id: "al-008", userId: "u-016", userName: "Esther Waceke Njoroge", event: "session_expired", ip: "196.201.214.5", county: "National", mfaUsed: true, timestamp: "2024-01-29T04:15:00Z", sessionId: "sess-k9l0", details: "Session timeout after 45 minutes of inactivity" },
  { id: "al-009", userId: "u-001", userName: "Dr. Amina Odhiambo", event: "password_change", ip: "196.200.148.22", county: "National", mfaUsed: true, timestamp: "2024-01-28T14:00:00Z", sessionId: "sess-m1n2", details: "Password rotated by user — previous hash invalidated" },
  { id: "al-010", userId: "u-018", userName: "Jacinta Muthoni Kariuki", event: "login_success", ip: "41.90.64.55", county: "Nairobi", mfaUsed: false, timestamp: "2024-01-29T09:15:00Z", sessionId: "sess-o3p4", details: "Password-only login — MFA not configured" },
  { id: "al-011", userId: "u-029", userName: "Dr. Ruth Awino Odhiambo", event: "login_success", ip: "196.216.2.112", county: "National", mfaUsed: true, timestamp: "2024-01-28T11:00:00Z", sessionId: "sess-q5r6", details: "External observer login with MFA" },
  { id: "al-012", userId: "u-019", userName: "Mohamed Noor Abdi", event: "login_failure", ip: "197.156.92.8", county: "Wajir", mfaUsed: false, timestamp: "2024-01-28T10:45:00Z", sessionId: null, details: "Incorrect password — attempt 1" },
  { id: "al-013", userId: "u-025", userName: "Emmanuel Ochieng Owuor", event: "account_suspended", ip: null, county: "Kisumu", mfaUsed: false, timestamp: "2024-01-20T16:00:00Z", sessionId: null, details: "Account suspended by county admin after 6 failed login attempts" },
  { id: "al-014", userId: "u-022", userName: "Dorothy Wanjiku Mwangi", event: "account_deactivated", ip: null, county: "Nairobi", mfaUsed: false, timestamp: "2023-11-15T12:00:00Z", sessionId: null, details: "Account deactivated — staff member left organisation" },
  { id: "al-015", userId: "u-013", userName: "Francis Cheruiyot Kirui", event: "login_success", ip: "41.90.220.4", county: "Nakuru", mfaUsed: true, timestamp: "2024-01-29T07:30:00Z", sessionId: "sess-s7t8", details: "Standard login with MFA OTP" },
  { id: "al-016", userId: "u-001", userName: "Dr. Amina Odhiambo", event: "user_created", ip: "196.200.148.22", county: "National", mfaUsed: true, timestamp: "2024-01-28T10:00:00Z", sessionId: "sess-m1n2", details: "New user account created: ibrahim.warsame@wajir — role: county-officer" },
  { id: "al-017", userId: "u-017", userName: "George Mboya Akinyi", event: "export", ip: "41.90.12.88", county: "National", mfaUsed: false, timestamp: "2024-01-28T15:30:00Z", sessionId: "sess-u9v0", details: "Data export: Equity Module county summary — 18 counties" },
  { id: "al-018", userId: "u-004", userName: "Hassan Ali Mohamed", event: "mfa_bypass_attempt", ip: "41.88.143.99", county: "Mandera", mfaUsed: false, timestamp: "2024-01-26T08:00:00Z", sessionId: null, details: "MFA bypass attempt detected — OTP skipped on step 2 — session blocked" },
  { id: "al-019", userId: "u-005", userName: "Fatuma Adan Abdi", event: "login_success", ip: "197.232.112.4", county: "Turkana", mfaUsed: true, timestamp: "2024-01-28T11:22:00Z", sessionId: "sess-w1x2", details: "Standard MFA login — ASAL county access profile loaded" },
  { id: "al-020", userId: "u-030", userName: "Commissioner Paul Gitonga", event: "login_success", ip: "196.200.89.12", county: "National", mfaUsed: true, timestamp: "2024-01-18T14:00:00Z", sessionId: "sess-y3z4", details: "External observer — OAG read-only session opened" },
];

// ─── Stats endpoint ───────────────────────────────────────────────────────────
router.get("/stats", (_req, res) => {
  const allUsers = USERS.map(u => ({ ...u, status: userStatusStore[u.id] ?? u.status }));
  const active = allUsers.filter(u => u.status === "active").length;
  const suspended = allUsers.filter(u => u.status === "suspended").length;
  const deactivated = allUsers.filter(u => u.status === "deactivated").length;
  const mfaEnabled = allUsers.filter(u => u.mfaEnabled).length;
  const failedLogins7d = AUTH_LOGS.filter(l => ["login_failure", "account_locked", "mfa_bypass_attempt"].includes(l.event)).length;
  const sessionsTodayCount = AUTH_LOGS.filter(l => l.event === "login_success" && l.timestamp.startsWith("2024-01-29")).length;
  res.json({
    totalUsers: allUsers.length, active, suspended, deactivated,
    mfaEnabled, mfaPct: Math.round(mfaEnabled / allUsers.length * 100),
    failedLogins7d, sessionsTodayCount,
    roleBreakdown: ROLES.map(r => ({ role: r.label, id: r.id, count: r.userCount })),
    orgLevelBreakdown: [
      { level: "National",     count: allUsers.filter(u => u.orgLevel === "National").length },
      { level: "County",       count: allUsers.filter(u => u.orgLevel === "County").length },
      { level: "Sub-County",   count: allUsers.filter(u => u.orgLevel === "Sub-County").length },
      { level: "Institution",  count: allUsers.filter(u => u.orgLevel === "Institution").length },
    ],
    securityAlerts: [
      { type: "mfa_bypass_attempt", count: AUTH_LOGS.filter(l => l.event === "mfa_bypass_attempt").length, severity: "red" },
      { type: "account_locked", count: AUTH_LOGS.filter(l => l.event === "account_locked").length, severity: "amber" },
      { type: "suspended_login_attempt", count: AUTH_LOGS.filter(l => l.event === "login_failure" && l.details.includes("suspended")).length, severity: "amber" },
    ],
  });
});

// ─── Users list ───────────────────────────────────────────────────────────────
router.get("/users", (req, res) => {
  const { role, status, county, orgLevel, search } = req.query as Record<string, string>;
  let users = USERS.map(u => ({ ...u, status: userStatusStore[u.id] ?? u.status }));
  if (role && role !== "all") users = users.filter(u => u.role === role);
  if (status && status !== "all") users = users.filter(u => u.status === status);
  if (county && county !== "all") users = users.filter(u => u.county === county);
  if (orgLevel && orgLevel !== "all") users = users.filter(u => u.orgLevel === orgLevel);
  if (search) { const s = search.toLowerCase(); users = users.filter(u => u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s)); }
  res.json(users);
});

// ─── Update user status ───────────────────────────────────────────────────────
router.patch("/users/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body as { status: string };
  userStatusStore[id] = status;
  const user = USERS.find(u => u.id === id);
  res.json({ ...(user ?? { id }), status });
});

// ─── Custom roles store ────────────────────────────────────────────────────────
const customRoles: any[] = [];

// ─── Roles ────────────────────────────────────────────────────────────────────
router.get("/roles", (_req, res) => res.json([...ROLES, ...customRoles]));

router.post("/roles", (req, res) => {
  const { label, level, description, mfaRequired, sessionTimeoutMin } = req.body as any;
  const id = `custom-${Date.now()}`;
  const newRole = { id, label, level: level ?? "Custom", description, permissions: [], userCount: 0, mfaRequired: !!mfaRequired, sessionTimeoutMin: sessionTimeoutMin ?? 60, sensitiveModules: [], isCustom: true };
  customRoles.push(newRole);
  res.status(201).json(newRole);
});

// ─── Permission Matrix ────────────────────────────────────────────────────────
router.get("/permission-matrix", (_req, res) => res.json(PERMISSION_MATRIX));

// ─── Data Policies ────────────────────────────────────────────────────────────
router.get("/data-policies", (_req, res) => res.json(DATA_POLICIES));

// ─── Policy Rules ─────────────────────────────────────────────────────────────
router.get("/policy-rules", (_req, res) => res.json(POLICY_RULES));

// ─── Access Reviews ───────────────────────────────────────────────────────────
router.get("/access-reviews", (_req, res) => {
  const reviews = ACCESS_REVIEWS.map(r => ({
    ...r,
    status: accessReviewStore[r.id] ?? r.status,
  }));
  res.json(reviews);
});

router.patch("/access-reviews/:id", (req, res) => {
  const { id } = req.params;
  const { status } = req.body as { status: string };
  accessReviewStore[id] = status;
  const review = ACCESS_REVIEWS.find(r => r.id === id);
  res.json({ ...(review ?? { id }), status });
});

// ─── Auth logs ────────────────────────────────────────────────────────────────
router.get("/auth-logs", (req, res) => {
  const { event, county } = req.query as Record<string, string>;
  let logs = [...AUTH_LOGS];
  if (event && event !== "all") logs = logs.filter(l => l.event === event);
  if (county && county !== "all") logs = logs.filter(l => l.county === county);
  res.json(logs.sort((a, b) => b.timestamp.localeCompare(a.timestamp)));
});

// ─── Bulk onboarding ──────────────────────────────────────────────────────────
router.post("/onboarding/preview", (req, res) => {
  const { county, role, batchSize } = req.body as { county: string; role: string; batchSize: number };
  const roleObj = ROLES.find(r => r.id === role);
  const preview = Array.from({ length: Math.min(batchSize, 20) }, (_, i) => ({
    name: `${county} ${roleObj?.label ?? role} User ${String(i + 1).padStart(2, "0")}`,
    email: `${county.toLowerCase().replace(/ /g, ".")}.${role.replace(/-/g, ".")}.${String(i + 1).padStart(2, "0")}@education.go.ke`,
    role, county, status: "pending",
  }));
  res.json({ preview, totalUsers: batchSize, estimatedMinutes: Math.ceil(batchSize / 5) });
});

router.post("/onboarding/confirm", (req, res) => {
  const { county, role, batchSize } = req.body as { county: string; role: string; batchSize: number };
  pendingOnboarding.push({ county, role, batchSize, submittedAt: new Date().toISOString(), status: "queued" });
  res.status(201).json({ message: `${batchSize} user accounts queued for creation in ${county} — role: ${role}`, jobId: `job-${Date.now()}` });
});

export default router;
