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

// ═══════════════════════════════════════════════════════════════════════════════
// SYSTEM CONFIGURATION MODULE
// ═══════════════════════════════════════════════════════════════════════════════

// ─── Thresholds & Policies ────────────────────────────────────────────────────
const thresholdStore: Record<string, any> = {};
const THRESHOLDS_SEED = [
  // Enrollment
  { id: "th-01", group: "Enrollment Intelligence", label: "Fill Rate — Red Threshold",         key: "enrollment_fill_red",       value: 70,   unit: "%",    min: 40,  max: 80,  description: "Enrollment below this % triggers Critical (red) RAG status" },
  { id: "th-02", group: "Enrollment Intelligence", label: "Fill Rate — Amber Threshold",       key: "enrollment_fill_amber",     value: 85,   unit: "%",    min: 70,  max: 95,  description: "Enrollment between red and this % triggers Warning (amber) RAG" },
  { id: "th-03", group: "Enrollment Intelligence", label: "Max County Variance",               key: "enrollment_county_variance",value: 20,   unit: "%",    min: 5,   max: 40,  description: "Max acceptable % spread between highest and lowest county enrollment" },
  // Ghost Detection
  { id: "th-04", group: "Ghost Detection",         label: "Ghost Learner Flag Threshold",      key: "ghost_flag_pct",            value: 5,    unit: "%",    min: 1,   max: 15,  description: "Learners flagged as ghost when absent from cross-check exceed this %" },
  { id: "th-05", group: "Ghost Detection",         label: "Teacher Ghost Flag Threshold",      key: "ghost_teacher_pct",         value: 3,    unit: "%",    min: 1,   max: 10,  description: "Payroll teachers not found in NEMIS beyond this % triggers alert" },
  // Capacity
  { id: "th-06", group: "Capacity Utilisation",    label: "Capacity Over-Utilisation Alert",   key: "capacity_over_pct",         value: 110,  unit: "%",    min: 100, max: 150, description: "Institutions exceeding this % of designed capacity flagged as overcrowded" },
  { id: "th-07", group: "Capacity Utilisation",    label: "Capacity Under-Utilisation Alert",  key: "capacity_under_pct",        value: 60,   unit: "%",    min: 30,  max: 80,  description: "Institutions below this % of designed capacity flagged as underutilised" },
  // Attrition
  { id: "th-08", group: "Attrition & Transition",  label: "Attrition Rate — Red",              key: "attrition_red",             value: 15,   unit: "%",    min: 5,   max: 30,  description: "Annual attrition above this % triggers red RAG" },
  { id: "th-09", group: "Attrition & Transition",  label: "Attrition Rate — Amber",            key: "attrition_amber",           value: 8,    unit: "%",    min: 3,   max: 20,  description: "Annual attrition between amber and red threshold triggers amber" },
  // Funding
  { id: "th-10", group: "Funding & Capitation",    label: "Primary Capitation Rate",           key: "capitation_primary_kes",    value: 1420, unit: "KES",  min: 800, max: 3000,description: "Per-learner annual capitation grant for primary schools (KES)" },
  { id: "th-11", group: "Funding & Capitation",    label: "Secondary Capitation Rate",         key: "capitation_secondary_kes",  value: 2650, unit: "KES",  min: 1000,max: 5000,description: "Per-learner annual capitation grant for secondary schools (KES)" },
  { id: "th-12", group: "Funding & Capitation",    label: "Disbursement Delay Alert (days)",   key: "capitation_delay_days",     value: 45,   unit: "days", min: 14,  max: 120, description: "Alert raised when county capitation disbursement exceeds this delay" },
  // SLA
  { id: "th-13", group: "SLA & Response Times",    label: "Anomaly Resolution SLA",            key: "sla_anomaly_days",          value: 14,   unit: "days", min: 3,   max: 60,  description: "Max working days for flagged anomaly resolution before escalation" },
  { id: "th-14", group: "SLA & Response Times",    label: "Data Submission SLA",               key: "sla_submission_days",       value: 7,    unit: "days", min: 1,   max: 30,  description: "Days after deadline before county data submission is flagged" },
  // Equity
  { id: "th-15", group: "Equity & Geography",      label: "ASAL Minimum Allocation",           key: "equity_asal_min_pct",       value: 18,   unit: "%",    min: 10,  max: 35,  description: "Minimum % of national resource envelope ring-fenced for ASAL counties" },
  { id: "th-16", group: "Equity & Geography",      label: "Equity Index Red Threshold",        key: "equity_index_red",          value: 0.5,  unit: "index",min: 0.2, max: 0.8, description: "Counties with equity index below this value flagged as critically underserved" },
];

// ─── Feature Flags ────────────────────────────────────────────────────────────
const flagStore: Record<string, boolean> = {};
const FEATURE_FLAGS_SEED = [
  { id: "ff-01", label: "Ghost Detection Module",           key: "ghost_detection",           enabled: true,  environment: "all",  group: "Intelligence Modules",   description: "Enable cross-registry ghost learner and teacher detection", requiresApproval: false },
  { id: "ff-02", label: "Executive Decision Support",       key: "executive_decision",        enabled: true,  environment: "all",  group: "Intelligence Modules",   description: "Enable M10 scenario workspace and decision log for PS-level users", requiresApproval: false },
  { id: "ff-03", label: "Scenario Modelling (M07)",         key: "scenario_modelling",        enabled: true,  environment: "all",  group: "Intelligence Modules",   description: "University placement scenario builder and model runner", requiresApproval: false },
  { id: "ff-04", label: "Data Export (CSV/Excel/PDF)",      key: "data_export",               enabled: true,  environment: "prod", group: "Data & Reporting",       description: "Allow authorized roles to export module data — restricted to prod", requiresApproval: true  },
  { id: "ff-05", label: "Bulk User Onboarding",             key: "bulk_onboarding",           enabled: true,  environment: "all",  group: "User Management",        description: "Batch user creation via CSV or form — limited to national-admin", requiresApproval: false },
  { id: "ff-06", label: "Cross-System Reconciliation",      key: "cross_system_recon",        enabled: true,  environment: "all",  group: "Intelligence Modules",   description: "Enable M06 cross-registry reconciliation engine", requiresApproval: false },
  { id: "ff-07", label: "MFA Enforcement (National)",       key: "mfa_enforcement",           enabled: true,  environment: "prod", group: "Security",               description: "Enforce MFA for all national-level and analyst accounts in production", requiresApproval: true  },
  { id: "ff-08", label: "SMS Alert Notifications",          key: "sms_alerts",                enabled: false, environment: "prod", group: "Notifications",          description: "Send SMS alerts for anomalies to county officers (AfricasTalking API)", requiresApproval: true  },
  { id: "ff-09", label: "NEMIS API Live Sync",              key: "nemis_live_sync",           enabled: false, environment: "prod", group: "Integrations",           description: "Enable real-time NEMIS API polling (replaces nightly batch)", requiresApproval: true  },
  { id: "ff-10", label: "County Officer Self-Service",      key: "county_self_service",       enabled: false, environment: "staging", group: "User Management",     description: "Pilot: allow county officers to manage own sub-county user accounts", requiresApproval: false },
  { id: "ff-11", label: "AI Intelligence Briefs",           key: "ai_briefs",                 enabled: false, environment: "dev",  group: "Intelligence Modules",   description: "Auto-generate executive intelligence briefs using LLM summarisation", requiresApproval: true  },
  { id: "ff-12", label: "Audit & Compliance Module (M11)",  key: "audit_compliance",          enabled: true,  environment: "all",  group: "Intelligence Modules",   description: "M11 audit trail, compliance scorecard and inspection planning", requiresApproval: false },
];

// ─── Environment Settings ─────────────────────────────────────────────────────
const envValueStore: Record<string, string> = {};
const ENV_SETTINGS_SEED = [
  { id: "env-01", key: "NEMIS_API_ENDPOINT",     group: "Integrations",    env: "prod",    value: "https://nemis.education.go.ke/api/v2",  masked: false, editable: true,  description: "NEMIS live API base URL for registry sync" },
  { id: "env-02", key: "NEMIS_API_ENDPOINT",     group: "Integrations",    env: "staging", value: "https://staging.nemis.education.go.ke/api/v2", masked: false, editable: true, description: "NEMIS staging API base URL" },
  { id: "env-03", key: "KNBS_API_KEY",           group: "Integrations",    env: "prod",    value: "kn***************************",          masked: true,  editable: false, description: "KNBS data access API key (masked — set via secrets manager)" },
  { id: "env-04", key: "DATABASE_URL",           group: "Database",        env: "prod",    value: "postgres://***:***@db.eicil.go.ke:5432/eicil_prod", masked: true, editable: false, description: "Production PostgreSQL connection string" },
  { id: "env-05", key: "SESSION_SECRET",         group: "Security",        env: "prod",    value: "••••••••••••••••••",                     masked: true,  editable: false, description: "JWT/session signing secret — managed via Vault" },
  { id: "env-06", key: "MAX_EXPORT_ROWS",        group: "Data & Reporting",env: "all",     value: "50000",                                  masked: false, editable: true,  description: "Maximum rows per CSV/Excel export request" },
  { id: "env-07", key: "CAPITATION_FY",          group: "Policy",          env: "all",     value: "2024/2025",                              masked: false, editable: true,  description: "Active fiscal year for capitation calculations" },
  { id: "env-08", key: "ALERT_EMAIL_TO",         group: "Notifications",   env: "prod",    value: "anomaly-alerts@education.go.ke",         masked: false, editable: true,  description: "Primary recipient for automated anomaly alert emails" },
  { id: "env-09", key: "LOG_LEVEL",              group: "Observability",   env: "prod",    value: "info",                                   masked: false, editable: true,  description: "Application log verbosity (debug/info/warn/error)" },
  { id: "env-10", key: "LOG_LEVEL",              group: "Observability",   env: "dev",     value: "debug",                                  masked: false, editable: true,  description: "Development log verbosity" },
  { id: "env-11", key: "RATE_LIMIT_RPM",         group: "Security",        env: "prod",    value: "300",                                    masked: false, editable: true,  description: "Max API requests per minute per authenticated session" },
  { id: "env-12", key: "NEMIS_SYNC_CRON",        group: "Integrations",    env: "prod",    value: "0 2 * * *",                              masked: false, editable: true,  description: "Cron schedule for nightly NEMIS batch sync (Africa/Nairobi TZ)" },
];

// ─── Config Change History ────────────────────────────────────────────────────
let historyIdCounter = 100;
const configHistory: any[] = [
  { id: "ch-001", timestamp: "2024-01-29T08:14:00Z", changedBy: "Dr. Amina Odhiambo", category: "Thresholds", key: "enrollment_fill_red", oldValue: "65", newValue: "70", reason: "Aligned with MoE 2024 performance framework", approved: true, approvedBy: "James Kipchoge", status: "applied" },
  { id: "ch-002", timestamp: "2024-01-28T15:30:00Z", changedBy: "Dr. Amina Odhiambo", category: "Feature Flags", key: "audit_compliance", oldValue: "false", newValue: "true", reason: "M11 Audit module rollout — national level", approved: true, approvedBy: "James Kipchoge", status: "applied" },
  { id: "ch-003", timestamp: "2024-01-27T10:00:00Z", changedBy: "James Kipchoge", category: "Thresholds", key: "capitation_primary_kes", oldValue: "1220", newValue: "1420", reason: "FY 2024/2025 budget allocation increase — Treasury circular 14/2024", approved: true, approvedBy: "Dr. Amina Odhiambo", status: "applied" },
  { id: "ch-004", timestamp: "2024-01-25T11:00:00Z", changedBy: "Dr. Samuel Waithaka", category: "Feature Flags", key: "mfa_enforcement", oldValue: "false", newValue: "true", reason: "Security hardening — DCI recommendation post-security audit", approved: true, approvedBy: "Dr. Amina Odhiambo", status: "applied" },
  { id: "ch-005", timestamp: "2024-01-22T14:00:00Z", changedBy: "James Kipchoge", category: "Environment", key: "MAX_EXPORT_ROWS", oldValue: "25000", newValue: "50000", reason: "County officers reporting export truncation on large datasets", approved: true, approvedBy: "Dr. Amina Odhiambo", status: "applied" },
  { id: "ch-006", timestamp: "2024-01-20T09:00:00Z", changedBy: "Esther Njoroge", category: "Thresholds", key: "sla_anomaly_days", oldValue: "21", newValue: "14", reason: "Tighten anomaly resolution SLA per PS directive", approved: false, approvedBy: null, status: "pending_approval" },
  { id: "ch-007", timestamp: "2024-01-18T16:00:00Z", changedBy: "Dr. Amina Odhiambo", category: "Thresholds", key: "capitation_secondary_kes", oldValue: "2420", newValue: "2650", reason: "FY 2024/2025 secondary capitation increase", approved: true, approvedBy: "James Kipchoge", status: "applied" },
  { id: "ch-008", timestamp: "2024-01-15T08:30:00Z", changedBy: "Dr. Samuel Waithaka", category: "Feature Flags", key: "ai_briefs", oldValue: "false", newValue: "false", reason: "AI briefs feature deferred — model quality review pending", approved: true, approvedBy: "Dr. Amina Odhiambo", status: "applied" },
];

// ─── Config routes ────────────────────────────────────────────────────────────

// Thresholds
router.get("/config/thresholds", (_req, res) => {
  const result = THRESHOLDS_SEED.map(t => ({ ...t, value: thresholdStore[t.id] !== undefined ? thresholdStore[t.id] : t.value }));
  res.json(result);
});

router.patch("/config/thresholds/:id", (req, res) => {
  const { id } = req.params;
  const { value, reason } = req.body as { value: number; reason: string };
  const th = THRESHOLDS_SEED.find(t => t.id === id);
  if (!th) return res.status(404).json({ error: "Threshold not found" });
  const oldValue = thresholdStore[id] !== undefined ? thresholdStore[id] : th.value;
  thresholdStore[id] = value;
  const entry = { id: `ch-${++historyIdCounter}`, timestamp: new Date().toISOString(), changedBy: "Dr. Amina Odhiambo", category: "Thresholds", key: th.key, oldValue: String(oldValue), newValue: String(value), reason: reason ?? "Config update", approved: true, approvedBy: "System", status: "applied" };
  configHistory.unshift(entry);
  return res.json({ ...th, value });
});

// Feature flags
router.get("/config/feature-flags", (_req, res) => {
  const result = FEATURE_FLAGS_SEED.map(f => ({ ...f, enabled: flagStore[f.id] !== undefined ? flagStore[f.id] : f.enabled }));
  res.json(result);
});

router.patch("/config/feature-flags/:id", (req, res) => {
  const { id } = req.params;
  const { enabled, reason } = req.body as { enabled: boolean; reason?: string };
  const flag = FEATURE_FLAGS_SEED.find(f => f.id === id);
  if (!flag) return res.status(404).json({ error: "Flag not found" });
  const oldValue = flagStore[id] !== undefined ? flagStore[id] : flag.enabled;
  flagStore[id] = enabled;
  const entry = { id: `ch-${++historyIdCounter}`, timestamp: new Date().toISOString(), changedBy: "Dr. Amina Odhiambo", category: "Feature Flags", key: flag.key, oldValue: String(oldValue), newValue: String(enabled), reason: reason ?? "Flag toggled", approved: !flag.requiresApproval, approvedBy: flag.requiresApproval ? null : "Auto", status: flag.requiresApproval ? "pending_approval" : "applied" };
  configHistory.unshift(entry);
  return res.json({ ...flag, enabled });
});

// Environment settings
router.get("/config/environments", (_req, res) => {
  const result = ENV_SETTINGS_SEED.map(e => ({ ...e, value: envValueStore[e.id] !== undefined ? envValueStore[e.id] : e.value }));
  res.json(result);
});

router.patch("/config/environments/:id", (req, res) => {
  const { id } = req.params;
  const { value, reason } = req.body as { value: string; reason?: string };
  const env = ENV_SETTINGS_SEED.find(e => e.id === id);
  if (!env) return res.status(404).json({ error: "Env setting not found" });
  if (!env.editable) return res.status(403).json({ error: "This setting is read-only" });
  const oldValue = envValueStore[id] ?? env.value;
  envValueStore[id] = value;
  const entry = { id: `ch-${++historyIdCounter}`, timestamp: new Date().toISOString(), changedBy: "Dr. Amina Odhiambo", category: "Environment", key: env.key, oldValue, newValue: value, reason: reason ?? "Config update", approved: true, approvedBy: "System", status: "applied" };
  configHistory.unshift(entry);
  return res.json({ ...env, value });
});

// Change history
router.get("/config/history", (_req, res) => res.json([...configHistory]));

router.post("/config/history/:id/rollback", (req, res) => {
  const { id } = req.params;
  const entry = configHistory.find(h => h.id === id);
  if (!entry) return res.status(404).json({ error: "History entry not found" });
  const rollback = { id: `ch-${++historyIdCounter}`, timestamp: new Date().toISOString(), changedBy: "Dr. Amina Odhiambo", category: entry.category, key: entry.key, oldValue: entry.newValue, newValue: entry.oldValue, reason: `Rollback of ${entry.id} — restore to previous value`, approved: true, approvedBy: "System", status: "applied" };
  configHistory.unshift(rollback);
  return res.json(rollback);
});

// ═══════════════════════════════════════════════════════════════════════════════
// M05 — DATA GOVERNANCE & STEWARDSHIP
// ═══════════════════════════════════════════════════════════════════════════════
const issueStatusStore: Record<string, string> = {};
const certStore: Record<string, string> = {};

const DATASETS = [
  { id: "ds-01", domain: "Enrollment",  label: "NEMIS Learner Registry",          source: "NEMIS",    owner: "Dir. Basic Education", steward: "Dr. Samuel Waithaka",    quality: { completeness: 94, accuracy: 88, consistency: 91, timeliness: 79 }, certification: "certified",   lastCertified: "2024-01-15", recordCount: 12840000, lastSync: "2024-01-29T02:00:00Z" },
  { id: "ds-02", domain: "Funding",     label: "Capitation Disbursement Records",  source: "Treasury", owner: "Dir. Finance",          steward: "Esther Njoroge",         quality: { completeness: 97, accuracy: 95, consistency: 93, timeliness: 88 }, certification: "certified",   lastCertified: "2024-01-10", recordCount: 47320,    lastSync: "2024-01-28T06:00:00Z" },
  { id: "ds-03", domain: "Teachers",   label: "TSC Teacher Payroll Register",      source: "TSC",      owner: "Dir. Teacher Service",  steward: "George Akinyi",          quality: { completeness: 89, accuracy: 82, consistency: 86, timeliness: 71 }, certification: "provisional", lastCertified: "2023-11-20", recordCount: 362500,   lastSync: "2024-01-27T04:00:00Z" },
  { id: "ds-04", domain: "Placement",  label: "KUCCPS Placement Outcomes",        source: "KUCCPS",   owner: "Dir. University Educ.", steward: "Dr. Samuel Waithaka",    quality: { completeness: 92, accuracy: 90, consistency: 88, timeliness: 95 }, certification: "certified",   lastCertified: "2024-01-05", recordCount: 174000,   lastSync: "2024-01-26T08:00:00Z" },
  { id: "ds-05", domain: "Enrollment", label: "EMIS County Attendance Records",   source: "EMIS",     owner: "County Officers",       steward: "Roselyne Auma Ochieng",  quality: { completeness: 71, accuracy: 74, consistency: 68, timeliness: 62 }, certification: "draft",       lastCertified: null,         recordCount: 28400000, lastSync: "2024-01-22T12:00:00Z" },
  { id: "ds-06", domain: "Funding",    label: "CDF School Grants Register",       source: "NG-CDF",   owner: "Dir. Finance",          steward: "Esther Njoroge",         quality: { completeness: 85, accuracy: 80, consistency: 78, timeliness: 84 }, certification: "provisional", lastCertified: "2023-12-01", recordCount: 22180,    lastSync: "2024-01-25T10:00:00Z" },
  { id: "ds-07", domain: "Teachers",  label: "TPAD Performance Appraisal Data",  source: "TPAD",     owner: "Dir. Teacher Service",  steward: "George Akinyi",          quality: { completeness: 78, accuracy: 85, consistency: 80, timeliness: 55 }, certification: "draft",       lastCertified: null,         recordCount: 341000,   lastSync: "2024-01-20T06:00:00Z" },
];

const GOV_POLICIES = [
  { id: "gp-01", title: "Dataset Naming Convention Standard", category: "Naming",     version: "2.1", status: "active",   lastReviewed: "2024-01-10", owner: "Data Office", summary: "All dataset identifiers must follow domain_source_entity_vYYMM pattern" },
  { id: "gp-02", title: "Enrollment Data Quality SLA",        category: "Quality",    version: "1.3", status: "active",   lastReviewed: "2024-01-15", owner: "Dir. Basic Education", summary: "Completeness ≥90%, Accuracy ≥85%, Timeliness ≤7 days for NEMIS datasets" },
  { id: "gp-03", title: "Financial Data Certification Policy",category: "Certification",version:"1.0",status: "active",   lastReviewed: "2023-12-01", owner: "Dir. Finance", summary: "Treasury and CDF datasets require dual approval before certification" },
  { id: "gp-04", title: "Data Correction Approval Workflow",  category: "Workflow",   version: "1.2", status: "active",   lastReviewed: "2024-01-05", owner: "Data Office", summary: "All corrections to certified datasets require steward + owner co-approval" },
  { id: "gp-05", title: "Schema Versioning & Migration Policy",category:"Schema",     version: "1.1", status: "review",   lastReviewed: "2023-10-15", owner: "Data Office", summary: "Breaking schema changes require 30-day notice and parallel migration" },
  { id: "gp-06", title: "Timeliness Threshold by Domain",    category: "Quality",    version: "1.0", status: "active",   lastReviewed: "2024-01-15", owner: "Data Office", summary: "NEMIS: 24h | Treasury: 72h | TSC: 7 days | EMIS county submissions: 14 days" },
];

let issueCounter = 100;
const GOV_ISSUES: any[] = [
  { id: "gi-001", datasetId: "ds-05", dataset: "EMIS County Attendance", dimension: "Completeness", severity: "high",     title: "37 sub-county attendance records missing for Turkana — Dec 2023",   steward: "Roselyne Auma Ochieng", opened: "2024-01-15", slaDeadline: "2024-01-29", status: "in_progress", resolution: null },
  { id: "gi-002", datasetId: "ds-03", dataset: "TSC Teacher Payroll",    dimension: "Accuracy",     severity: "critical", title: "4,820 payroll entries lack matching NEMIS institution codes",         steward: "George Akinyi",         opened: "2024-01-10", slaDeadline: "2024-01-24", status: "open",         resolution: null },
  { id: "gi-003", datasetId: "ds-07", dataset: "TPAD Appraisal Data",    dimension: "Timeliness",   severity: "medium",   title: "TPAD Q3 2023 appraisals not synced — 89,000 records pending",       steward: "George Akinyi",         opened: "2024-01-18", slaDeadline: "2024-02-01", status: "open",         resolution: null },
  { id: "gi-004", datasetId: "ds-06", dataset: "CDF Grants Register",    dimension: "Consistency",  severity: "medium",   title: "12 schools appear in CDF register but absent from NEMIS registry",   steward: "Esther Njoroge",        opened: "2024-01-12", slaDeadline: "2024-01-26", status: "in_progress", resolution: null },
  { id: "gi-005", datasetId: "ds-01", dataset: "NEMIS Learner Registry", dimension: "Timeliness",   severity: "low",      title: "Coast Region NEMIS sync delayed >48h on 2024-01-22",               steward: "Dr. Samuel Waithaka",   opened: "2024-01-22", slaDeadline: "2024-02-05", status: "resolved",     resolution: "Sync resumed — ISP outage in Mombasa confirmed and resolved" },
  { id: "gi-006", datasetId: "ds-02", dataset: "Capitation Records",     dimension: "Accuracy",     severity: "high",     title: "Garissa County FY24 capitation disbursement figures inconsistent with Treasury ledger", steward: "Esther Njoroge", opened: "2024-01-20", slaDeadline: "2024-02-03", status: "open", resolution: null },
];

// Governance routes
router.get("/governance/datasets", (_req, res) => {
  const ds = DATASETS.map(d => ({ ...d, certification: certStore[d.id] ?? d.certification }));
  res.json(ds);
});
router.patch("/governance/datasets/:id/certification", (req, res) => {
  const { status } = req.body as { status: string };
  certStore[req.params.id] = status;
  const ds = DATASETS.find(d => d.id === req.params.id);
  res.json({ ...(ds ?? { id: req.params.id }), certification: status });
});
router.get("/governance/issues", (req, res) => {
  const { status, severity } = req.query as Record<string, string>;
  let issues = GOV_ISSUES.map(i => ({ ...i, status: issueStatusStore[i.id] ?? i.status }));
  if (status && status !== "all") issues = issues.filter(i => i.status === status);
  if (severity && severity !== "all") issues = issues.filter(i => i.severity === severity);
  res.json(issues);
});
router.patch("/governance/issues/:id", (req, res) => {
  const { status, resolution } = req.body as any;
  const issue = GOV_ISSUES.find(i => i.id === req.params.id);
  if (status) issueStatusStore[req.params.id] = status;
  res.json({ ...(issue ?? { id: req.params.id }), status: status ?? issueStatusStore[req.params.id], resolution });
});
router.post("/governance/issues", (req, res) => {
  const body = req.body as any;
  const issue = { id: `gi-${++issueCounter}`, ...body, opened: new Date().toISOString().split("T")[0], status: "open", resolution: null };
  GOV_ISSUES.push(issue);
  res.status(201).json(issue);
});
router.get("/governance/policies", (_req, res) => res.json(GOV_POLICIES));

// ═══════════════════════════════════════════════════════════════════════════════
// M06 — AUDIT LOGGING & ACTIVITY TRACKING
// ═══════════════════════════════════════════════════════════════════════════════
const AUDIT_EVENTS = [
  { id: "ae-001", timestamp: "2024-01-29T09:02:18Z", actor: "Grace Wanjiku Mwangi",   role: "county-officer",       action: "VIEW",     resource: "enrollment.county_summary",      resourceId: "Nairobi-2024",    outcome: "success", ip: "41.90.64.22",   sessionId: "sess-a1b2", module: "M01", county: "Nairobi",  beforeValue: null, afterValue: null, details: "County enrollment dashboard accessed" },
  { id: "ae-002", timestamp: "2024-01-29T08:30:00Z", actor: "Dr. Samuel Waithaka",    role: "intelligence-analyst", action: "VIEW",     resource: "ghost_detection.flags",          resourceId: "batch-2024-01",   outcome: "success", ip: "41.90.11.8",    sessionId: "sess-g7h8", module: "M04", county: "National", beforeValue: null, afterValue: null, details: "Ghost detection flag list accessed — 2,847 records" },
  { id: "ae-003", timestamp: "2024-01-29T08:14:04Z", actor: "James Kipchoge",         role: "national-admin",       action: "EXPORT",   resource: "funding.disbursement_report",    resourceId: "FY2024-Q3",       outcome: "success", ip: "196.201.212.8", sessionId: "sess-c3d4", module: "M05", county: "National", beforeValue: null, afterValue: null, details: "Exported FY2024 Q3 disbursement report — 47,320 rows, CSV" },
  { id: "ae-004", timestamp: "2024-01-29T08:00:00Z", actor: "Ann Wairimu Kimani",     role: "subcounty-director",   action: "VIEW",     resource: "enrollment.school_detail",       resourceId: "NEMIS-14201",     outcome: "success", ip: "41.90.64.55",   sessionId: "sess-x1y2", module: "M01", county: "Nairobi",  beforeValue: null, afterValue: null, details: "Kibera Primary School enrollment detail viewed" },
  { id: "ae-005", timestamp: "2024-01-29T07:42:00Z", actor: "Dr. Amina Odhiambo",    role: "national-admin",       action: "UPDATE",   resource: "config.threshold",               resourceId: "th-01",           outcome: "success", ip: "196.200.148.22",sessionId: "sess-m1n2", module: "ADM", county: "National", beforeValue: "70", afterValue: "72", details: "Fill rate red threshold updated from 70 to 72" },
  { id: "ae-006", timestamp: "2024-01-29T07:30:00Z", actor: "Francis Cheruiyot Kirui",role: "subcounty-director",  action: "VIEW",     resource: "capacity.school_capacity",       resourceId: "Nakuru-East-batch",outcome: "success",ip: "41.90.220.4",  sessionId: "sess-s7t8", module: "M03", county: "Nakuru",   beforeValue: null, afterValue: null, details: "Nakuru East sub-county capacity dashboard" },
  { id: "ae-007", timestamp: "2024-01-29T07:01:42Z", actor: "Stephen Kiplangat Bett", role: "data-entry",          action: "CREATE",   resource: "enrollment.school_record",       resourceId: "NEMIS-38821",     outcome: "success", ip: "105.163.2.87",  sessionId: "sess-e5f6", module: "M01", county: "Nakuru",   beforeValue: null, afterValue: "{enrolled:142,grade:PP1}", details: "New enrollment record created for Rongai North Primary" },
  { id: "ae-008", timestamp: "2024-01-28T17:12:00Z", actor: "Peter Otieno Omollo",    role: "county-officer",       action: "VIEW",     resource: "ghost_detection.flags",          resourceId: "Kisumu-batch",    outcome: "denied",  ip: "197.232.80.14", sessionId: null,        module: "M04", county: "Kisumu",   beforeValue: null, afterValue: null, details: "Access denied — account suspended" },
  { id: "ae-009", timestamp: "2024-01-28T15:30:00Z", actor: "George Mboya Akinyi",    role: "intelligence-analyst", action: "EXPORT",   resource: "equity.county_summary",          resourceId: "all-counties",    outcome: "success", ip: "41.90.12.88",   sessionId: "sess-u9v0", module: "M09", county: "National", beforeValue: null, afterValue: null, details: "Equity module county summary exported — 18 counties" },
  { id: "ae-010", timestamp: "2024-01-28T14:00:00Z", actor: "Dr. Amina Odhiambo",    role: "national-admin",       action: "UPDATE",   resource: "users.status",                   resourceId: "u-025",           outcome: "success", ip: "196.200.148.22",sessionId: "sess-m1n2", module: "ADM", county: "National", beforeValue: "active", afterValue: "suspended", details: "User Emmanuel Ochieng status changed to suspended" },
  { id: "ae-011", timestamp: "2024-01-28T11:00:00Z", actor: "Dr. Ruth Awino Odhiambo",role: "observer",            action: "VIEW",     resource: "executive.summary_report",       resourceId: "nat-2024-Q4",     outcome: "success", ip: "196.216.2.112", sessionId: "sess-q5r6", module: "M10", county: "National", beforeValue: null, afterValue: null, details: "KNBS external observer — aggregate summary view" },
  { id: "ae-012", timestamp: "2024-01-27T10:00:00Z", actor: "James Kipchoge",         role: "national-admin",       action: "UPDATE",   resource: "config.threshold",               resourceId: "th-10",           outcome: "success", ip: "196.201.212.8", sessionId: "sess-c3d4", module: "ADM", county: "National", beforeValue: "1220", afterValue: "1420", details: "Primary capitation rate updated per FY2024/2025 budget" },
  { id: "ae-013", timestamp: "2024-01-26T08:00:00Z", actor: "Hassan Ali Mohamed",     role: "county-officer",       action: "LOGIN",    resource: "auth.session",                   resourceId: "mfa-bypass",      outcome: "failed",  ip: "41.88.143.99",  sessionId: null,        module: "AUTH",county: "Mandera",  beforeValue: null, afterValue: null, details: "MFA bypass attempt detected — session blocked" },
  { id: "ae-014", timestamp: "2024-01-25T11:00:00Z", actor: "Dr. Ruth Awino Odhiambo",role: "observer",            action: "EXPORT",   resource: "funding.aggregate_report",       resourceId: "nat-2024",        outcome: "success", ip: "196.216.2.112", sessionId: "sess-q5r6", module: "M05", county: "National", beforeValue: null, afterValue: null, details: "Aggregate funding data exported by KNBS observer" },
  { id: "ae-015", timestamp: "2024-01-22T14:00:00Z", actor: "Dr. Amina Odhiambo",    role: "national-admin",       action: "APPROVE",  resource: "governance.issue",               resourceId: "gi-005",          outcome: "success", ip: "196.200.148.22",sessionId: "sess-m1n2", module: "ADM", county: "National", beforeValue: "open", afterValue: "resolved", details: "Governance issue gi-005 resolved and closed" },
  { id: "ae-016", timestamp: "2024-01-20T09:00:00Z", actor: "Esther Waceke Njoroge",  role: "intelligence-analyst", action: "UPDATE",   resource: "config.threshold",               resourceId: "th-13",           outcome: "pending", ip: "196.201.214.5", sessionId: "sess-k9l0", module: "ADM", county: "National", beforeValue: "21", afterValue: "14", details: "SLA anomaly days update — pending approval" },
  { id: "ae-017", timestamp: "2024-01-18T16:00:00Z", actor: "Dr. Amina Odhiambo",    role: "national-admin",       action: "EXPORT",   resource: "users.bulk_export",              resourceId: "all-users",       outcome: "success", ip: "196.200.148.22",sessionId: "sess-m1n2", module: "ADM", county: "National", beforeValue: null, afterValue: null, details: "Full user registry exported — 31 users" },
  { id: "ae-018", timestamp: "2024-01-15T08:30:00Z", actor: "Dr. Samuel Waithaka",    role: "intelligence-analyst", action: "VIEW",     resource: "attrition.national_summary",     resourceId: "nat-2023",        outcome: "success", ip: "41.90.11.8",    sessionId: "sess-g7h8", module: "M02", county: "National", beforeValue: null, afterValue: null, details: "National attrition summary — 2023 full year" },
  { id: "ae-019", timestamp: "2024-01-12T10:00:00Z", actor: "Jacinta Muthoni Kariuki",role: "data-entry",           action: "CREATE",   resource: "enrollment.bulk_upload",         resourceId: "Nairobi-jan24",   outcome: "success", ip: "41.90.64.55",   sessionId: "sess-o3p4", module: "M01", county: "Nairobi",  beforeValue: null, afterValue: null, details: "280 enrollment records bulk uploaded — Embakasi sub-county" },
  { id: "ae-020", timestamp: "2024-01-10T14:00:00Z", actor: "Dr. Amina Odhiambo",    role: "national-admin",       action: "DELETE",   resource: "users.account",                  resourceId: "u-depr-09",       outcome: "success", ip: "196.200.148.22",sessionId: "sess-m1n2", module: "ADM", county: "National", beforeValue: "{status:deactivated}", afterValue: null, details: "Deactivated account permanently purged per retention policy" },
];

const AUDIT_ALERTS = [
  { id: "aa-001", rule: "Excessive Export Volume",       actor: "George Mboya Akinyi",    event: "EXPORT", count: 4, window: "24h", severity: "medium", timestamp: "2024-01-28T16:00:00Z", status: "open",     detail: "4 exports in 24h — analyst role threshold is 3" },
  { id: "aa-002", rule: "MFA Bypass Attempt",            actor: "Hassan Ali Mohamed",     event: "LOGIN",  count: 1, window: "1h",  severity: "critical",timestamp: "2024-01-26T08:00:00Z", status: "resolved", detail: "Session blocked — security team notified" },
  { id: "aa-003", rule: "Suspended Account Login",       actor: "Peter Otieno Omollo",    event: "LOGIN",  count: 2, window: "48h", severity: "high",    timestamp: "2024-01-28T17:12:00Z", status: "open",     detail: "Suspended user attempting login from Kisumu ISP" },
  { id: "aa-004", rule: "After-Hours Admin Action",      actor: "Esther Waceke Njoroge",  event: "UPDATE", count: 1, window: "1h",  severity: "low",     timestamp: "2024-01-29T04:15:00Z", status: "dismissed",detail: "Session expiry recorded during off-hours (02:15 EAT)" },
  { id: "aa-005", rule: "Observer Data Export Anomaly",  actor: "Dr. Ruth Awino Odhiambo",event: "EXPORT", count: 2, window: "48h", severity: "medium",  timestamp: "2024-01-25T11:00:00Z", status: "open",     detail: "Observer role exported funding aggregate twice in 48h" },
];

const RETENTION_POLICIES = [
  { id: "rp-01", logClass: "Authentication Events", retention: "7 years",   storage: "hot→cold after 1y", regulation: "Kenya Data Protection Act §20", status: "active" },
  { id: "rp-02", logClass: "Data Access Events",    retention: "5 years",   storage: "hot→warm→cold", regulation: "Public Finance Management Act", status: "active" },
  { id: "rp-03", logClass: "Financial Data Changes",retention: "10 years",  storage: "hot 1y, archive 9y", regulation: "Public Finance Management Act §96", status: "active" },
  { id: "rp-04", logClass: "Config Changes",        retention: "7 years",   storage: "hot→cold after 2y", regulation: "Gov. Records Act", status: "active" },
  { id: "rp-05", logClass: "System Events",         retention: "3 years",   storage: "hot 90d, warm 2.75y", regulation: "Internal Policy", status: "active" },
  { id: "rp-06", logClass: "Workflow Approvals",    retention: "10 years",  storage: "hot 2y, archive 8y", regulation: "Anti-Corruption Act", status: "active" },
];

// Audit routes
router.get("/audit/events", (req, res) => {
  const { action, module: mod, actor, outcome } = req.query as Record<string, string>;
  let events = [...AUDIT_EVENTS];
  if (action && action !== "all") events = events.filter(e => e.action === action);
  if (mod && mod !== "all") events = events.filter(e => e.module === mod);
  if (actor) { const s = actor.toLowerCase(); events = events.filter(e => e.actor.toLowerCase().includes(s)); }
  if (outcome && outcome !== "all") events = events.filter(e => e.outcome === outcome);
  res.json(events.sort((a, b) => b.timestamp.localeCompare(a.timestamp)));
});
router.get("/audit/events/:id", (req, res) => {
  const ev = AUDIT_EVENTS.find(e => e.id === req.params.id);
  if (!ev) return res.status(404).json({ error: "Event not found" });
  return res.json(ev);
});
router.get("/audit/alerts", (_req, res) => res.json(AUDIT_ALERTS));
router.get("/audit/retention", (_req, res) => res.json(RETENTION_POLICIES));

// ═══════════════════════════════════════════════════════════════════════════════
// M07 — COMPLIANCE & DATA PROTECTION
// ═══════════════════════════════════════════════════════════════════════════════
const incidentStatusStore: Record<string, string> = {};
const dsrStatusStore: Record<string, string> = {};

const DATA_INVENTORY = [
  { id: "di-01", dataset: "NEMIS Learner Registry",        domain: "Enrollment", classification: "Sensitive/PII", fields: ["Full Name","DOB","National ID","Parent Contact","Special Needs"], masking: "NID masked, DOB partial", recordCount: 12840000, legalBasis: "Legal Obligation (Education Act 2013)", retentionYears: 25, lastReviewed: "2024-01-15" },
  { id: "di-02", dataset: "TSC Teacher Payroll Register",   domain: "Teachers",   classification: "Sensitive/PII", fields: ["Full Name","National ID","Salary Grade","Bank Account","TSC No."], masking: "NID + Bank masked",    recordCount: 362500,   legalBasis: "Legal Obligation (TSC Act)", retentionYears: 15, lastReviewed: "2023-11-20" },
  { id: "di-03", dataset: "Capitation Disbursement Records",domain: "Funding",    classification: "Internal/Restricted", fields: ["School NEMIS","County","Amount KES","Disbursement Date"], masking: "None — no direct PII", recordCount: 47320, legalBasis: "Public Finance Management Act", retentionYears: 10, lastReviewed: "2024-01-10" },
  { id: "di-04", dataset: "KUCCPS Placement Outcomes",      domain: "Placement",  classification: "Internal/Restricted", fields: ["KCSE Index No.","Programme","Institution","County"], masking: "Index No. masked for observers", recordCount: 174000, legalBasis: "Legal Obligation (Universities Act)", retentionYears: 10, lastReviewed: "2024-01-05" },
  { id: "di-05", dataset: "EMIS County Attendance",         domain: "Enrollment", classification: "Internal/Restricted", fields: ["School NEMIS","Grade","Attendance %","Teacher Count"], masking: "None — aggregate only", recordCount: 28400000, legalBasis: "Legal Obligation (Education Act 2013)", retentionYears: 7, lastReviewed: "2024-01-18" },
  { id: "di-06", dataset: "Audit Event Log",                domain: "System",     classification: "Sensitive/PII", fields: ["Actor Name","IP Address","Action","Resource ID","Timestamp"], masking: "IP partially masked in exports", recordCount: 580000, legalBasis: "Government Records Act", retentionYears: 7, lastReviewed: "2024-01-29" },
  { id: "di-07", dataset: "User Identity Registry",         domain: "Admin",      classification: "Sensitive/PII", fields: ["Full Name","Email","NID","Role","County","MFA Status"], masking: "NID masked, email partial for non-admin", recordCount: 31, legalBasis: "Legal Obligation (Cybersecurity Act)", retentionYears: 7, lastReviewed: "2024-01-29" },
];

const INCIDENTS: any[] = [
  { id: "ic-001", title: "Unauthorized observer export of learner aggregate data",   severity: "high",     phase: "Resolved",   reportedBy: "Dr. Amina Odhiambo", reportedDate: "2024-01-25", dataset: "NEMIS Learner Registry", affectedRecords: 0, containedDate: "2024-01-25", notifiedDate: "2024-01-26", resolvedDate: "2024-01-27", description: "KNBS observer exported aggregate twice in 48h — investigation confirmed no PII exposed. Export rate rule added.", actionsTaken: ["Session reviewed", "Export logs verified", "Rate limit applied", "Observer briefed"] },
  { id: "ic-002", title: "MFA bypass attempt on Mandera county-officer account",     severity: "critical", phase: "Contained",  reportedBy: "System (Automated)", reportedDate: "2024-01-26", dataset: "Auth System",             affectedRecords: 0, containedDate: "2024-01-26", notifiedDate: "2024-01-26", resolvedDate: null,           description: "Account hassan.ali.mohamed attempted to skip MFA step — session blocked by auth middleware.", actionsTaken: ["Session terminated", "Account flagged", "Security team notified", "DCI liaison alerted"] },
  { id: "ic-003", title: "Stale TSC payroll data discrepancy — 4,820 ghost teachers",severity: "high",     phase: "Assessing",  reportedBy: "Dr. Samuel Waithaka",reportedDate: "2024-01-10", dataset: "TSC Teacher Payroll",     affectedRecords: 4820, containedDate: null, notifiedDate: "2024-01-12", resolvedDate: null,           description: "Ghost detection module identified 4,820 payroll teachers with no NEMIS institution match. Potential payroll fraud under assessment.", actionsTaken: ["Ghost flags raised", "TSC notified", "Steward assigned", "Finance Ministry alerted"] },
  { id: "ic-004", title: "Delayed county data submission — EMIS Turkana gap",        severity: "medium",   phase: "Resolving",  reportedBy: "Roselyne Auma Ochieng",reportedDate:"2024-01-15",dataset: "EMIS County Attendance",  affectedRecords: 37, containedDate: null, notifiedDate: "2024-01-16", resolvedDate: null,           description: "37 Turkana sub-county attendance records missing from Dec 2023 submission window.", actionsTaken: ["County officer contacted", "Extension granted", "Escalated to PS office"] },
];

const SUBJECT_RIGHTS: any[] = [
  { id: "dsr-001", type: "Access Request",       subject: "Agnes Wambui (Principal)", email: "a.wambui@kibera.school.ke", dataset: "NEMIS Learner Registry", submitted: "2024-01-20", slaDeadline: "2024-02-03", status: "in_progress", assignedTo: "Dr. Samuel Waithaka" },
  { id: "dsr-002", type: "Correction Request",   subject: "Hassan Ali Mohamed",       email: "h.mohamed@mandera.education.go.ke", dataset: "User Identity Registry", submitted: "2024-01-24", slaDeadline: "2024-02-07", status: "pending",     assignedTo: null },
  { id: "dsr-003", type: "Restriction Request",  subject: "Dorothy Wanjiku Mwangi",   email: "d.mwangi@kasarani.sc.education.go.ke", dataset: "Audit Event Log", submitted: "2024-01-15", slaDeadline: "2024-01-29", status: "completed",   assignedTo: "Dr. Amina Odhiambo" },
];

const COMPLIANCE_CONTROLS = [
  { id: "cc-01", control: "Data Classification Coverage",     target: "100%",  current: "87%",  status: "amber", lastChecked: "2024-01-29" },
  { id: "cc-02", control: "PII Masking — All Sensitive Fields",target: "100%", current: "94%",  status: "amber", lastChecked: "2024-01-29" },
  { id: "cc-03", control: "Audit Log Coverage (critical paths)",target:"100%", current: "100%", status: "green", lastChecked: "2024-01-29" },
  { id: "cc-04", control: "Open Incidents — Critical/High",    target: "0",    current: "2",    status: "red",   lastChecked: "2024-01-29" },
  { id: "cc-05", control: "Data Subject Rights SLA (30d)",     target: "100%", current: "100%", status: "green", lastChecked: "2024-01-29" },
  { id: "cc-06", control: "Retention Policy Coverage",         target: "100%", current: "100%", status: "green", lastChecked: "2024-01-29" },
  { id: "cc-07", control: "MFA — National/Analyst Roles",      target: "100%", current: "83%",  status: "red",   lastChecked: "2024-01-29" },
  { id: "cc-08", control: "Legal Basis — All Datasets",        target: "100%", current: "100%", status: "green", lastChecked: "2024-01-29" },
];

// Compliance routes
router.get("/compliance/inventory", (_req, res) => res.json(DATA_INVENTORY));
router.get("/compliance/incidents", (req, res) => {
  const { severity, phase } = req.query as Record<string, string>;
  let incs = INCIDENTS.map(i => ({ ...i, phase: incidentStatusStore[i.id] ?? i.phase }));
  if (severity && severity !== "all") incs = incs.filter(i => i.severity === severity);
  if (phase && phase !== "all") incs = incs.filter(i => i.phase === phase);
  res.json(incs);
});
router.patch("/compliance/incidents/:id", (req, res) => {
  const { phase } = req.body as { phase: string };
  incidentStatusStore[req.params.id] = phase;
  const inc = INCIDENTS.find(i => i.id === req.params.id);
  res.json({ ...(inc ?? { id: req.params.id }), phase });
});
router.get("/compliance/subject-rights", (_req, res) => {
  res.json(SUBJECT_RIGHTS.map(r => ({ ...r, status: dsrStatusStore[r.id] ?? r.status })));
});
router.patch("/compliance/subject-rights/:id", (req, res) => {
  const { status } = req.body as { status: string };
  dsrStatusStore[req.params.id] = status;
  const r = SUBJECT_RIGHTS.find(r => r.id === req.params.id);
  res.json({ ...(r ?? { id: req.params.id }), status });
});
router.get("/compliance/scorecard", (_req, res) => res.json(COMPLIANCE_CONTROLS));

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
