import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  FolderKanban, Building, ShieldCheck, AlertTriangle, Clock,
  CheckCircle, XCircle, Merge, GitBranch, MapPinned, ArrowRight,
  User, Tag, History, ChevronRight,
} from "lucide-react";
import { formatNumber } from "@/lib/utils";
import { useSection } from "@/hooks/use-section";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

// ─── Types ───────────────────────────────────────────────────────────────────
interface MdmStats {
  totalInstitutions: number; activeInstitutions: number; pendingApprovals: number;
  duplicateCandidates: number; totalPrograms: number; pendingMerges: number;
  avgDataCompleteness: number; lastSyncDate: string;
  geographyUnits: number; taxonomies: number;
}
interface Institution {
  id: string; canonicalId: string; name: string; type: string; county: string;
  subCounty: string; ward: string; status: string; nemisCode: string | null;
  kuccpsCode: string | null; tscRef: string | null; ifmisRef: string | null;
  completeness: number; lastUpdated: string; pendingChanges: number;
  ownership: string; level: string; enrolment: number;
}
interface Program {
  id: string; canonicalId: string; name: string; level: string; sector: string;
  discipline: string; accreditationBody: string; accreditationStatus: string;
  kuccpsCode: string | null; cueRef: string; institutionCount: number;
  status: string; lastUpdated: string; pendingChanges: number;
  duration: string; minimumGrade: string;
}
interface GeoUnit {
  id: string; code: string; name: string; level: string; parentCode: string | null;
  subUnits: number; wards: number; institutions: number; population: number; completeness: number;
}
interface DuplicateCandidate {
  id: string; entityType: string; confidence: number; status: string;
  entity1: Record<string, string>; entity2: Record<string, string>;
  matchBasis: string[]; assignedTo: string; raisedAt: string;
}
interface QualityIssue {
  id: string; entity: string; entityType: string; issue: string;
  severity: string; assignedTo: string; status: string; raisedAt: string;
}
interface PendingApproval {
  id: string; action: string; entityType: string; entity: string;
  requestedBy: string; field: string; oldValue: string; newValue: string;
  requestedAt: string; urgency: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    active:          { label: "Active",          cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
    pending:         { label: "Pending",         cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
    draft:           { label: "Draft",           cls: "bg-muted text-muted-foreground border-border" },
    deprecated:      { label: "Deprecated",      cls: "bg-secondary text-muted-foreground border-border line-through" },
    pending_renewal: { label: "Renewal Due",     cls: "bg-orange-500/15 text-orange-400 border-orange-500/30" },
    accredited:      { label: "Accredited",      cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
    pending_review:  { label: "Pending Review",  cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
    under_review:    { label: "Under Review",    cls: "bg-blue-500/15 text-blue-400 border-blue-500/30" },
    resolved:        { label: "Resolved",        cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
    open:            { label: "Open",            cls: "bg-destructive/15 text-destructive border-destructive/30" },
    in_progress:     { label: "In Progress",     cls: "bg-blue-500/15 text-blue-400 border-blue-500/30" },
  };
  const cfg = map[status] ?? { label: status, cls: "bg-muted text-muted-foreground border-border" };
  return <Badge variant="outline" className={`text-[10px] font-mono uppercase tracking-wider ${cfg.cls}`}>{cfg.label}</Badge>;
}

function CompletenessBar({ value }: { value: number }) {
  const color = value >= 90 ? "bg-emerald-500" : value >= 70 ? "bg-amber-500" : "bg-destructive";
  const textColor = value >= 90 ? "text-emerald-400" : value >= 70 ? "text-amber-400" : "text-destructive";
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full`} style={{ width: `${value}%` }} />
      </div>
      <span className={`font-mono text-xs ${textColor}`}>{value}%</span>
    </div>
  );
}

function TypeBadge({ type }: { type: string }) {
  const map: Record<string, string> = {
    primary: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    secondary: "bg-violet-500/10 text-violet-400 border-violet-500/20",
    university: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    tvet: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    jss: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  };
  return <Badge variant="outline" className={`text-[10px] capitalize ${map[type] ?? "bg-muted text-muted-foreground border-border"}`}>{type}</Badge>;
}

function LevelBadge({ level }: { level: string }) {
  const map: Record<string, string> = {
    certificate:  "bg-slate-500/10 text-slate-400 border-slate-500/20",
    diploma:      "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    degree:       "bg-primary/10 text-primary border-primary/20",
    postgraduate: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  };
  return <Badge variant="outline" className={`text-[10px] capitalize ${map[level] ?? "bg-muted text-muted-foreground border-border"}`}>{level}</Badge>;
}

function UrgencyDot({ urgency }: { urgency: string }) {
  const cls = urgency === "high" ? "bg-destructive" : urgency === "normal" ? "bg-amber-500" : "bg-muted-foreground";
  return <span className={`inline-block h-2 w-2 rounded-full ${cls} shrink-0`} />;
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function Mdm() {
  const [section, setSection] = useSection("overview");
  const queryClient = useQueryClient();
  const [instStatusFilter, setInstStatusFilter] = useState("all");
  const [instTypeFilter, setInstTypeFilter] = useState("all");
  const [progLevelFilter, setProgLevelFilter] = useState("all");
  const [geoLevelFilter, setGeoLevelFilter] = useState("all");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const { data: stats, isLoading: loadingStats } = useQuery<MdmStats>({
    queryKey: ["mdm-stats"],
    queryFn: () => fetch(`${BASE}/api/mdm/stats`).then(r => r.json()),
  });

  const instParams = new URLSearchParams();
  if (instStatusFilter !== "all") instParams.set("status", instStatusFilter);
  if (instTypeFilter !== "all") instParams.set("type", instTypeFilter);
  const { data: institutions, isLoading: loadingInstitutions } = useQuery<Institution[]>({
    queryKey: ["mdm-institutions", instStatusFilter, instTypeFilter],
    queryFn: () => fetch(`${BASE}/api/mdm/institutions?${instParams}`).then(r => r.json()),
  });

  const progParams = new URLSearchParams();
  if (progLevelFilter !== "all") progParams.set("level", progLevelFilter);
  const { data: programs, isLoading: loadingPrograms } = useQuery<Program[]>({
    queryKey: ["mdm-programs", progLevelFilter],
    queryFn: () => fetch(`${BASE}/api/mdm/programs?${progParams}`).then(r => r.json()),
  });

  const geoParams = new URLSearchParams();
  if (geoLevelFilter !== "all") geoParams.set("level", geoLevelFilter);
  const { data: geoUnits, isLoading: loadingGeo } = useQuery<GeoUnit[]>({
    queryKey: ["mdm-geography", geoLevelFilter],
    queryFn: () => fetch(`${BASE}/api/mdm/geography?${geoParams}`).then(r => r.json()),
  });

  const { data: duplicates, isLoading: loadingDuplicates } = useQuery<DuplicateCandidate[]>({
    queryKey: ["mdm-duplicates"],
    queryFn: () => fetch(`${BASE}/api/mdm/steward/duplicates`).then(r => r.json()),
  });

  const { data: qualityIssues, isLoading: loadingIssues } = useQuery<QualityIssue[]>({
    queryKey: ["mdm-issues"],
    queryFn: () => fetch(`${BASE}/api/mdm/steward/issues`).then(r => r.json()),
  });

  const { data: approvals, isLoading: loadingApprovals } = useQuery<PendingApproval[]>({
    queryKey: ["mdm-approvals"],
    queryFn: () => fetch(`${BASE}/api/mdm/approvals`).then(r => r.json()),
  });

  const decide = async (id: string, decision: "approved" | "rejected") => {
    setActionLoading(id);
    try {
      await fetch(`${BASE}/api/mdm/approvals/${id}/decision`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      await queryClient.invalidateQueries({ queryKey: ["mdm-approvals"] });
      await queryClient.invalidateQueries({ queryKey: ["mdm-stats"] });
    } finally { setActionLoading(null); }
  };

  const resolveIssue = async (id: string) => {
    setActionLoading(id);
    try {
      await fetch(`${BASE}/api/mdm/steward/issues/${id}/status`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "resolved" }),
      });
      await queryClient.invalidateQueries({ queryKey: ["mdm-issues"] });
    } finally { setActionLoading(null); }
  };

  const resolveDuplicate = async (id: string, action: "merge" | "dismiss") => {
    setActionLoading(id + action);
    try {
      await fetch(`${BASE}/api/mdm/steward/duplicates/${id}/status`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: action === "merge" ? "merged" : "dismissed" }),
      });
      await queryClient.invalidateQueries({ queryKey: ["mdm-duplicates"] });
    } finally { setActionLoading(null); }
  };

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":     { title: "MDM Overview",         description: "Authoritative master registry for 32,847 institutions, 2,840 programs, and all 47 counties — single source of truth for the intelligence platform." },
    "institutions": { title: "Institution Registry",  description: "Canonical institution records with crosswalks to NEMIS, KUCCPS, TSC, and IFMIS identifiers. Create, update, and approve lifecycle changes." },
    "programs":     { title: "Program Registry",      description: "Accredited programs across TVET, university, and secondary levels with CUE reference, level, sector, and institution coverage." },
    "geography":    { title: "Geographic Hierarchy",  description: "Administrative hierarchy from county to ward level — institution and population counts with data completeness per unit." },
    "steward":      { title: "Steward Workspace",     description: "Duplicate candidates, open data quality issues, and change approval queue requiring steward action before records are finalized." },
  };
  const currentMeta = sectionMeta[section] ?? { title: "MDM & Registry", description: "" };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <p className="text-xs font-mono text-muted-foreground tracking-widest mb-1">MASTER DATA MANAGEMENT & REGISTRY · MODULE 13</p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{currentMeta.title}</h1>
          <p className="text-muted-foreground mt-1">{currentMeta.description}</p>
        </div>
        {section === "steward" && (
          <div className="shrink-0">
            <Badge variant="destructive" className="text-xs gap-1.5">
              <Clock className="h-3 w-3" />{approvals?.length || 0} awaiting approval
            </Badge>
          </div>
        )}
      </div>

      {/* Stat cards — overview only */}
      {section === "overview" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {loadingStats ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full" />) : stats && (<>
            <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Building className="h-3 w-3" />Institutions</div>
              <div className="text-2xl font-bold">{formatNumber(stats.totalInstitutions)}</div>
              <div className="text-xs mt-1"><span className="text-emerald-400 font-mono">{formatNumber(stats.activeInstitutions)} active</span></div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-primary"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><FolderKanban className="h-3 w-3 text-primary" />Programs</div>
              <div className="text-2xl font-bold text-primary">{formatNumber(stats.totalPrograms)}</div>
              <div className="text-xs text-muted-foreground mt-1">{stats.taxonomies} taxonomies active</div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-amber-500"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Clock className="h-3 w-3 text-amber-500" />Pending Approvals</div>
              <div className="text-2xl font-bold text-amber-400">{stats.pendingApprovals}</div>
              <div className="text-xs text-muted-foreground mt-1">{stats.pendingMerges} merges queued</div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Merge className="h-3 w-3 text-destructive" />Duplicate Candidates</div>
              <div className="text-2xl font-bold text-destructive">{stats.duplicateCandidates}</div>
              <div className="text-xs text-muted-foreground mt-1">Avg completeness: {stats.avgDataCompleteness}%</div>
            </CardContent></Card>
          </>)}
        </div>
      )}

      <Tabs value={section} onValueChange={setSection} className="space-y-4">

        {/* ─── OVERVIEW ─── */}
        <TabsContent value="overview" className="space-y-4">
          {/* Pending approvals widget */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><Clock className="h-4 w-4 text-amber-400" />Pending Approval Queue</CardTitle>
              <CardDescription className="text-xs">Changes awaiting domain owner or data steward sign-off before activation</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <Table>
                <TableHeader><TableRow>
                  <TableHead className="pl-6">Action / Entity</TableHead>
                  <TableHead>Change</TableHead>
                  <TableHead>Requested By</TableHead>
                  <TableHead>Urgency</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="pr-6">Decision</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {loadingApprovals ? Array(3).fill(0).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={6}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                  )) : !approvals?.length ? (
                    <TableRow><TableCell colSpan={6} className="py-6 text-center text-muted-foreground text-sm">No pending approvals.</TableCell></TableRow>
                  ) : approvals.map(a => (
                    <TableRow key={a.id}>
                      <TableCell className="pl-6">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-[10px] uppercase">{a.action}</Badge>
                          <span className="text-xs text-muted-foreground">{a.entityType}</span>
                        </div>
                        <div className="font-medium text-xs mt-0.5">{a.entity}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-xs text-muted-foreground font-mono">{a.field}</div>
                        <div className="flex items-center gap-1 mt-0.5">
                          <span className="text-[10px] text-muted-foreground line-through">{a.oldValue}</span>
                          <ArrowRight className="h-2.5 w-2.5 text-muted-foreground shrink-0" />
                          <span className="text-[10px] text-primary font-medium">{a.newValue}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground flex items-center gap-1.5"><User className="h-3 w-3" />{a.requestedBy}</TableCell>
                      <TableCell><div className="flex items-center gap-1.5"><UrgencyDot urgency={a.urgency} /><span className="text-xs capitalize">{a.urgency}</span></div></TableCell>
                      <TableCell className="text-xs text-muted-foreground font-mono">{a.requestedAt}</TableCell>
                      <TableCell className="pr-6">
                        <div className="flex gap-1.5">
                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-emerald-500/40 text-emerald-400"
                            disabled={actionLoading === a.id} onClick={() => decide(a.id, "approved")}>
                            <CheckCircle className="h-3 w-3" />Approve
                          </Button>
                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-destructive/40 text-destructive"
                            disabled={actionLoading === a.id} onClick={() => decide(a.id, "rejected")}>
                            <XCircle className="h-3 w-3" />Reject
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Registry coverage grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: "Institutions", count: "32,847", sub: "31,204 active · 1,643 other", icon: <Building className="h-3.5 w-3.5 text-primary" />, cls: "border-l-primary/40" },
              { label: "Programs", count: "2,840", sub: "2,791 active · 49 pending/deprecated", icon: <FolderKanban className="h-3.5 w-3.5 text-amber-400" />, cls: "border-l-amber-500/40" },
              { label: "Geography Units", count: "1,787", sub: "47 counties · 290 sub-counties · 1,450 wards", icon: <MapPinned className="h-3.5 w-3.5 text-cyan-400" />, cls: "border-l-cyan-500/40" },
              { label: "Taxonomies", count: "94", sub: "Disciplines, sectors, qualification types", icon: <Tag className="h-3.5 w-3.5 text-violet-400" />, cls: "border-l-violet-500/40" },
            ].map(r => (
              <Card key={r.label} className={`border-l-4 ${r.cls}`}>
                <CardContent className="pt-4 pb-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">{r.icon}{r.label}</div>
                  <div className="text-2xl font-bold">{r.count}</div>
                  <div className="text-xs text-muted-foreground mt-1">{r.sub}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ─── INSTITUTIONS ─── */}
        <TabsContent value="institutions" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-xs">{institutions?.length || 0} Records</Badge>
              <span className="text-xs text-muted-foreground">Crosswalks shown per institution · Hover for sub-county and ward detail</span>
            </div>
            <div className="flex gap-2">
              <Select value={instTypeFilter} onValueChange={setInstTypeFilter}>
                <SelectTrigger className="w-[130px] h-8 text-xs"><SelectValue placeholder="Type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="primary">Primary</SelectItem>
                  <SelectItem value="secondary">Secondary</SelectItem>
                  <SelectItem value="jss">JSS</SelectItem>
                  <SelectItem value="tvet">TVET</SelectItem>
                  <SelectItem value="university">University</SelectItem>
                </SelectContent>
              </Select>
              <Select value={instStatusFilter} onValueChange={setInstStatusFilter}>
                <SelectTrigger className="w-[130px] h-8 text-xs"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="deprecated">Deprecated</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Canonical ID / Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>County</TableHead>
                    <TableHead>NEMIS</TableHead>
                    <TableHead>KUCCPS</TableHead>
                    <TableHead>IFMIS</TableHead>
                    <TableHead>Completeness</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Enrolment</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingInstitutions ? Array(6).fill(0).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={9}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                  )) : !institutions?.length ? (
                    <TableRow><TableCell colSpan={9} className="py-8 text-center text-muted-foreground text-sm">No institutions match current filters.</TableCell></TableRow>
                  ) : institutions.map(inst => (
                    <TableRow key={inst.id} className="group">
                      <TableCell>
                        <div className="font-mono text-[10px] text-muted-foreground">{inst.canonicalId}</div>
                        <div className="font-medium text-xs">{inst.name}</div>
                        <div className="text-[10px] text-muted-foreground hidden group-hover:block">{inst.subCounty} · {inst.ward}</div>
                        {inst.pendingChanges > 0 && <div className="text-[10px] text-amber-400">{inst.pendingChanges} pending change{inst.pendingChanges > 1 ? "s" : ""}</div>}
                      </TableCell>
                      <TableCell><TypeBadge type={inst.type} /></TableCell>
                      <TableCell className="text-xs text-muted-foreground">{inst.county}</TableCell>
                      <TableCell className="font-mono text-[10px] text-muted-foreground">{inst.nemisCode ?? <span className="text-destructive">—</span>}</TableCell>
                      <TableCell className="font-mono text-[10px] text-muted-foreground">{inst.kuccpsCode ?? <span className="text-muted-foreground/40">—</span>}</TableCell>
                      <TableCell className="font-mono text-[10px] text-muted-foreground">{inst.ifmisRef ?? <span className="text-destructive">—</span>}</TableCell>
                      <TableCell><CompletenessBar value={inst.completeness} /></TableCell>
                      <TableCell><StatusBadge status={inst.status} /></TableCell>
                      <TableCell className="text-right font-mono text-xs">{inst.enrolment > 0 ? formatNumber(inst.enrolment) : <span className="text-muted-foreground">—</span>}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* ─── PROGRAMS ─── */}
        <TabsContent value="programs" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-xs">{programs?.length || 0} Programs</Badge>
              <span className="text-xs text-muted-foreground">Accreditation status, CUE references, and institution coverage</span>
            </div>
            <Select value={progLevelFilter} onValueChange={setProgLevelFilter}>
              <SelectTrigger className="w-[150px] h-8 text-xs"><SelectValue placeholder="Filter Level" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="certificate">Certificate</SelectItem>
                <SelectItem value="diploma">Diploma</SelectItem>
                <SelectItem value="degree">Degree</SelectItem>
                <SelectItem value="postgraduate">Postgraduate</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Canonical ID / Program</TableHead>
                    <TableHead>Level</TableHead>
                    <TableHead>Sector</TableHead>
                    <TableHead>Accreditation</TableHead>
                    <TableHead>KUCCPS Code</TableHead>
                    <TableHead>CUE Ref</TableHead>
                    <TableHead className="text-right">Institutions</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingPrograms ? Array(6).fill(0).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={8}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                  )) : programs?.map(prog => (
                    <TableRow key={prog.id} className="group">
                      <TableCell>
                        <div className="font-mono text-[10px] text-muted-foreground">{prog.canonicalId}</div>
                        <div className="font-medium text-xs max-w-[220px]">{prog.name}</div>
                        <div className="text-[10px] text-muted-foreground hidden group-hover:block mt-0.5">{prog.duration} · Min: {prog.minimumGrade}</div>
                        {prog.pendingChanges > 0 && <div className="text-[10px] text-amber-400">{prog.pendingChanges} pending change{prog.pendingChanges > 1 ? "s" : ""}</div>}
                      </TableCell>
                      <TableCell><LevelBadge level={prog.level} /></TableCell>
                      <TableCell className="text-xs text-muted-foreground">{prog.sector}</TableCell>
                      <TableCell>
                        <StatusBadge status={prog.accreditationStatus} />
                        <div className="text-[10px] text-muted-foreground mt-0.5 hidden group-hover:block">{prog.accreditationBody}</div>
                      </TableCell>
                      <TableCell className="font-mono text-[10px] text-muted-foreground">{prog.kuccpsCode ?? <span className="text-muted-foreground/40">—</span>}</TableCell>
                      <TableCell className="font-mono text-[10px] text-muted-foreground">{prog.cueRef}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{prog.institutionCount}</TableCell>
                      <TableCell><StatusBadge status={prog.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* ─── GEOGRAPHY ─── */}
        <TabsContent value="geography" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-xs">{geoUnits?.length || 0} Units</Badge>
              <span className="text-xs text-muted-foreground">Administrative hierarchy from county to ward — institution and population counts</span>
            </div>
            <Select value={geoLevelFilter} onValueChange={setGeoLevelFilter}>
              <SelectTrigger className="w-[150px] h-8 text-xs"><SelectValue placeholder="Filter Level" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="county">County</SelectItem>
                <SelectItem value="sub-county">Sub-County</SelectItem>
                <SelectItem value="ward">Ward</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Level</TableHead>
                    <TableHead>Parent</TableHead>
                    <TableHead className="text-right">Sub-Units</TableHead>
                    <TableHead className="text-right">Wards</TableHead>
                    <TableHead className="text-right">Institutions</TableHead>
                    <TableHead className="text-right">Population</TableHead>
                    <TableHead>Completeness</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingGeo ? Array(6).fill(0).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={9}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                  )) : geoUnits?.map(g => (
                    <TableRow key={g.id}>
                      <TableCell className="font-mono text-xs text-primary">{g.code}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          {g.level === "county" && <MapPinned className="h-3.5 w-3.5 text-primary shrink-0" />}
                          {g.level === "sub-county" && <ChevronRight className="h-3.5 w-3.5 text-muted-foreground ml-2 shrink-0" />}
                          <span className="font-medium text-xs">{g.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-[10px] capitalize ${g.level === "county" ? "text-primary border-primary/30" : "text-muted-foreground border-border"}`}>
                          {g.level}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-[10px] text-muted-foreground">{g.parentCode ?? "—"}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{g.subUnits}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{g.wards}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{formatNumber(g.institutions)}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{formatNumber(g.population)}</TableCell>
                      <TableCell><CompletenessBar value={g.completeness} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* ─── STEWARD WORKSPACE ─── */}
        <TabsContent value="steward" className="space-y-6">

          {/* Duplicate candidates */}
          <div>
            <div className="flex items-center gap-3 mb-3">
              <h3 className="font-semibold text-sm flex items-center gap-2"><Merge className="h-4 w-4 text-destructive" />Duplicate Candidates</h3>
              <Badge variant="outline" className="text-xs text-amber-400 border-amber-500/30">{(duplicates || []).filter(d => d.status === "pending_review").length} pending review</Badge>
            </div>
            <div className="space-y-2">
              {loadingDuplicates ? Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full" />) :
              duplicates?.map(d => (
                <Card key={d.id} className={`${["pending_review", "under_review"].includes(d.status) ? "border-amber-500/20" : "border-emerald-500/20 opacity-60"}`}>
                  <CardContent className="pt-3 pb-3">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className="text-[10px] capitalize">{d.entityType}</Badge>
                          <span className="font-mono text-[10px] text-amber-400">{d.confidence}% match confidence</span>
                          <StatusBadge status={d.status} />
                        </div>
                        {/* Side-by-side entity comparison */}
                        <div className="grid grid-cols-2 gap-3 mb-2">
                          {[d.entity1, d.entity2].map((ent, i) => (
                            <div key={i} className={`bg-secondary/50 rounded p-2 border ${i === 0 ? "border-primary/20" : "border-amber-500/20"}`}>
                              <div className="text-[10px] font-mono text-muted-foreground mb-1">Entity {i + 1}</div>
                              {Object.entries(ent).filter(([k]) => k !== "id").map(([k, v]) => (
                                <div key={k} className="flex gap-1 text-[10px]">
                                  <span className="text-muted-foreground capitalize">{k}:</span>
                                  <span className="font-medium">{v}</span>
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                        {/* Match basis */}
                        <div className="flex flex-wrap gap-1">
                          {d.matchBasis.map((b, i) => (
                            <span key={i} className="text-[10px] bg-secondary/60 px-1.5 py-0.5 rounded text-muted-foreground">{b}</span>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5 items-end shrink-0">
                        <div className="text-[10px] text-muted-foreground flex items-center gap-1"><User className="h-3 w-3" />{d.assignedTo}</div>
                        <div className="text-[10px] text-muted-foreground">Raised: {d.raisedAt}</div>
                        {["pending_review", "under_review"].includes(d.status) && (
                          <div className="flex gap-1.5 mt-1">
                            <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-primary/40 text-primary"
                              disabled={actionLoading === d.id + "merge"} onClick={() => resolveDuplicate(d.id, "merge")}>
                              <Merge className="h-3 w-3" />Merge
                            </Button>
                            <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-destructive/40 text-destructive"
                              disabled={actionLoading === d.id + "dismiss"} onClick={() => resolveDuplicate(d.id, "dismiss")}>
                              <XCircle className="h-3 w-3" />Dismiss
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Quality issues */}
          <div>
            <div className="flex items-center gap-3 mb-3">
              <h3 className="font-semibold text-sm flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-400" />Data Quality Issues</h3>
              <Badge variant="outline" className="text-xs text-destructive border-destructive/30">{(qualityIssues || []).filter(q => q.status === "open").length} open</Badge>
            </div>
            <Card>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead>Entity</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Issue</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Assigned</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {loadingIssues ? Array(4).fill(0).map((_, i) => (
                      <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                    )) : qualityIssues?.map(q => (
                      <TableRow key={q.id}>
                        <TableCell className="font-medium text-xs">{q.entity}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[10px] capitalize text-muted-foreground">{q.entityType}</Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-[280px]">{q.issue}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`text-[10px] capitalize ${q.severity === "high" ? "text-destructive border-destructive/30" : q.severity === "medium" ? "text-amber-400 border-amber-500/30" : "text-muted-foreground border-border"}`}>
                            {q.severity}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground flex items-center gap-1"><User className="h-3 w-3" />{q.assignedTo}</TableCell>
                        <TableCell><StatusBadge status={q.status} /></TableCell>
                        <TableCell>
                          {q.status !== "resolved" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-emerald-500/40 text-emerald-400"
                              disabled={actionLoading === q.id} onClick={() => resolveIssue(q.id)}>
                              <CheckCircle className="h-3 w-3" />Resolve
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </div>
        </TabsContent>

      </Tabs>
    </div>
  );
}
