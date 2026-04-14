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
  GitMerge, ShieldCheck, AlertOctagon, CheckSquare, Search,
  ArrowRight, AlertTriangle, TrendingUp, TrendingDown, Minus,
  User, Settings2, Clock, Activity, Zap, XCircle, CheckCircle,
  Play, PauseCircle,
} from "lucide-react";
import { formatNumber } from "@/lib/utils";
import { useSection } from "@/hooks/use-section";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

// ─── Types ───────────────────────────────────────────────────────────────────
interface ReconcStats {
  totalDiscrepancies: number; resolvedDiscrepancies: number; criticalDiscrepancies: number;
  overallConfidenceScore: number; systemsReconciled: number; lastRunDate: string;
  pendingCases: number; escalatedCases: number; avgResolutionDays: number;
  matchedEntities: number; unmatchedEntities: number; matchRate: number;
}
interface Discrepancy {
  id: string; sourceSystem: string; targetSystem: string; entityType: string;
  entityName: string; discrepancyType: string; severity: string; status: string;
  detectedDate: string; sourceValue: string; targetValue: string; delta: string;
  county: string; assignedTo: string | null; description: string;
}
interface ConfidenceRecord {
  system: string; confidenceScore: number; level: string;
  completeness: number; consistency: number; validationRate: number;
  lastReconciled: string; trend: string; issues: number;
}
interface EntityMatch {
  id: string; entityType: string; canonicalId: string | null;
  sourceSystem: string; targetSystem: string; matchType: string;
  confidence: number; matchBasis: string; nemisId: string | null;
  kuccpsId: string | null; status: string; county: string;
}
interface WorkspaceCase {
  id: string; title: string; discrepancyRef: string; priority: string;
  assignedTo: string | null; department: string; status: string;
  slaDate: string; openedDate: string; lastActivity: string; notes: string;
}
interface Rule {
  id: string; name: string; domain: string; description: string;
  threshold: string; status: string; severity: string;
  lastEvaluated: string; breachCount: number; evaluationFreq: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function SeverityBadge({ severity }: { severity: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    critical: { label: "Critical", cls: "bg-destructive/15 text-destructive border-destructive/30" },
    high:     { label: "High",     cls: "bg-orange-500/15 text-orange-400 border-orange-500/30" },
    medium:   { label: "Medium",   cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
    low:      { label: "Low",      cls: "bg-muted text-muted-foreground border-border" },
  };
  const cfg = map[severity] ?? map.low;
  return <Badge variant="outline" className={`text-[10px] font-mono uppercase tracking-wider ${cfg.cls}`}>{cfg.label}</Badge>;
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    detected:       { label: "Detected",      cls: "bg-destructive/15 text-destructive border-destructive/30" },
    under_review:   { label: "Under Review",  cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
    escalated:      { label: "Escalated",     cls: "bg-orange-500/15 text-orange-400 border-orange-500/30" },
    resolved:       { label: "Resolved",      cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
    confirmed:      { label: "Confirmed",     cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
    pending_review: { label: "Pending Review",cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
    unmatched:      { label: "Unmatched",     cls: "bg-destructive/15 text-destructive border-destructive/30" },
    open:           { label: "Open",          cls: "bg-destructive/15 text-destructive border-destructive/30" },
    in_progress:    { label: "In Progress",   cls: "bg-blue-500/15 text-blue-400 border-blue-500/30" },
    active:         { label: "Active",        cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
    paused:         { label: "Paused",        cls: "bg-muted text-muted-foreground border-border" },
  };
  const cfg = map[status] ?? { label: status, cls: "bg-muted text-muted-foreground border-border" };
  return <Badge variant="outline" className={`text-[10px] font-mono uppercase tracking-wider ${cfg.cls}`}>{cfg.label}</Badge>;
}

function ConfBar({ value, size = "sm" }: { value: number; size?: "sm" | "md" }) {
  const color = value >= 85 ? "bg-emerald-500" : value >= 70 ? "bg-amber-500" : "bg-destructive";
  const textColor = value >= 85 ? "text-emerald-400" : value >= 70 ? "text-amber-400" : "text-destructive";
  const width = size === "md" ? "w-24" : "w-16";
  return (
    <div className="flex items-center gap-2">
      <div className={`${width} h-1.5 bg-secondary rounded-full overflow-hidden`}>
        <div className={`h-full ${color} rounded-full`} style={{ width: `${value}%` }} />
      </div>
      <span className={`font-mono text-xs ${textColor}`}>{value}%</span>
    </div>
  );
}

function TrendIcon({ trend }: { trend: string }) {
  if (trend === "up")     return <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />;
  if (trend === "down")   return <TrendingDown className="h-3.5 w-3.5 text-destructive" />;
  return <Minus className="h-3.5 w-3.5 text-muted-foreground" />;
}

function PriorityDot({ priority }: { priority: string }) {
  const cls = priority === "critical" ? "bg-destructive" : priority === "high" ? "bg-orange-400" : priority === "medium" ? "bg-amber-400" : "bg-muted-foreground";
  return <span className={`inline-block h-2 w-2 rounded-full ${cls} shrink-0`} />;
}

function SlaDays({ slaDate }: { slaDate: string }) {
  const diff = Math.ceil((new Date(slaDate).getTime() - Date.now()) / 86400000);
  const cls = diff < 0 ? "text-destructive" : diff <= 3 ? "text-orange-400" : "text-muted-foreground";
  const label = diff < 0 ? `${Math.abs(diff)}d overdue` : diff === 0 ? "Due today" : `${diff}d left`;
  return <span className={`font-mono text-[10px] ${cls}`}>{label}</span>;
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function Reconciliation() {
  const [section, setSection] = useSection("overview");
  const queryClient = useQueryClient();
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Filters
  const [discSeverity, setDiscSeverity] = useState("all");
  const [discStatus, setDiscStatus]     = useState("all");
  const [discSource, setDiscSource]     = useState("all");
  const [matchType, setMatchType]       = useState("all");
  const [caseStatus, setCaseStatus]     = useState("all");
  const [casePriority, setCasePriority] = useState("all");
  const [expandedDisc, setExpandedDisc] = useState<string | null>(null);

  const { data: stats, isLoading: loadingStats } = useQuery<ReconcStats>({
    queryKey: ["recon-stats"],
    queryFn: () => fetch(`${BASE}/api/reconciliation/stats`).then(r => r.json()),
  });

  const discParams = new URLSearchParams();
  if (discSeverity !== "all") discParams.set("severity", discSeverity);
  if (discStatus !== "all") discParams.set("status", discStatus);
  if (discSource !== "all") discParams.set("source", discSource);
  const { data: discrepancies, isLoading: loadingDisc } = useQuery<Discrepancy[]>({
    queryKey: ["recon-discrepancies", discSeverity, discStatus, discSource],
    queryFn: () => fetch(`${BASE}/api/reconciliation/discrepancies?${discParams}`).then(r => r.json()),
  });

  const { data: confidence, isLoading: loadingConf } = useQuery<ConfidenceRecord[]>({
    queryKey: ["recon-confidence"],
    queryFn: () => fetch(`${BASE}/api/reconciliation/confidence-index`).then(r => r.json()),
  });

  const matchParams = new URLSearchParams();
  if (matchType !== "all") matchParams.set("status", matchType);
  const { data: entityMatches, isLoading: loadingMatches } = useQuery<EntityMatch[]>({
    queryKey: ["recon-matches", matchType],
    queryFn: () => fetch(`${BASE}/api/reconciliation/entity-matches?${matchParams}`).then(r => r.json()),
  });

  const caseParams = new URLSearchParams();
  if (caseStatus !== "all") caseParams.set("status", caseStatus);
  if (casePriority !== "all") caseParams.set("priority", casePriority);
  const { data: workspaceCases, isLoading: loadingCases } = useQuery<WorkspaceCase[]>({
    queryKey: ["recon-workspace", caseStatus, casePriority],
    queryFn: () => fetch(`${BASE}/api/reconciliation/workspace?${caseParams}`).then(r => r.json()),
  });

  const { data: rules, isLoading: loadingRules } = useQuery<Rule[]>({
    queryKey: ["recon-rules"],
    queryFn: () => fetch(`${BASE}/api/reconciliation/rules`).then(r => r.json()),
  });

  const advanceDisc = async (id: string, status: string) => {
    setActionLoading(id);
    try {
      await fetch(`${BASE}/api/reconciliation/discrepancies/${id}/status`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      await queryClient.invalidateQueries({ queryKey: ["recon-discrepancies"] });
      await queryClient.invalidateQueries({ queryKey: ["recon-stats"] });
    } finally { setActionLoading(null); }
  };

  const advanceCase = async (id: string, status: string) => {
    setActionLoading(id);
    try {
      await fetch(`${BASE}/api/reconciliation/workspace/${id}/status`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      await queryClient.invalidateQueries({ queryKey: ["recon-workspace"] });
    } finally { setActionLoading(null); }
  };

  const toggleRule = async (id: string, current: string) => {
    setActionLoading(id);
    try {
      await fetch(`${BASE}/api/reconciliation/rules/${id}/status`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: current === "active" ? "paused" : "active" }),
      });
      await queryClient.invalidateQueries({ queryKey: ["recon-rules"] });
    } finally { setActionLoading(null); }
  };

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":      { title: "Reconciliation Overview",   description: "Inter-system data integrity across NEMIS, TSC, KUCCPS, Treasury/IFMIS, and the School Registry — engine match rate, confidence, and critical discrepancies." },
    "discrepancies": { title: "Discrepancy Log",           description: "All active cross-system mismatches with lifecycle progression from Detected → Under Review → Resolved or Escalated." },
    "matching":      { title: "Entity Matching",           description: "Resolution diagnostics showing exact, probabilistic, and unmatched entity pairs across all six source systems." },
    "confidence":    { title: "Confidence Index",          description: "Weighted composite confidence scores per system measuring consistency, completeness, and validation success rates." },
    "workspace":     { title: "Reconciliation Workspace",  description: "Case management view for active discrepancy resolution — ownership, SLA tracking, and escalation controls." },
    "rules":         { title: "Rules Engine",              description: "Configurable reconciliation rules defining acceptable variance thresholds and validation policies per data domain." },
  };
  const currentMeta = sectionMeta[section] ?? { title: "Cross-System Reconciliation", description: "" };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <p className="text-xs font-mono text-muted-foreground tracking-widest mb-1">CROSS-SYSTEM RECONCILIATION ENGINE · MODULE 06</p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{currentMeta.title}</h1>
          <p className="text-muted-foreground mt-1">{currentMeta.description}</p>
        </div>
        {section === "overview" && stats && (
          <div className="text-right shrink-0">
            <div className="font-mono text-3xl font-bold text-primary">{stats.overallConfidenceScore}%</div>
            <div className="text-xs text-muted-foreground">Overall Data Confidence</div>
          </div>
        )}
      </div>

      {/* Stat cards — overview only */}
      {section === "overview" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {loadingStats ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full" />) : stats && (<>
            <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><GitMerge className="h-3 w-3" />Entity Match Rate</div>
              <div className="text-2xl font-bold">{stats.matchRate}%</div>
              <div className="text-xs mt-1"><span className="text-emerald-400 font-mono">{formatNumber(stats.matchedEntities)}</span><span className="text-muted-foreground"> matched</span></div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><AlertOctagon className="h-3 w-3 text-destructive" />Active Discrepancies</div>
              <div className="text-2xl font-bold text-destructive">{formatNumber(stats.totalDiscrepancies)}</div>
              <div className="text-xs text-destructive/80 mt-1 font-mono">{stats.criticalDiscrepancies} critical</div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-amber-500"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Clock className="h-3 w-3 text-amber-500" />Pending Cases</div>
              <div className="text-2xl font-bold text-amber-400">{stats.pendingCases}</div>
              <div className="text-xs text-muted-foreground mt-1">{stats.escalatedCases} escalated · avg {stats.avgResolutionDays}d resolution</div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-emerald-500"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><CheckSquare className="h-3 w-3 text-emerald-500" />Resolved</div>
              <div className="text-2xl font-bold text-emerald-500">{formatNumber(stats.resolvedDiscrepancies)}</div>
              <div className="text-xs text-muted-foreground mt-1">Current period</div>
            </CardContent></Card>
          </>)}
        </div>
      )}

      <Tabs value={section} onValueChange={setSection} className="space-y-4">

        {/* ─── OVERVIEW ─── */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Critical discrepancies */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><AlertOctagon className="h-4 w-4 text-destructive" />Critical & High Discrepancies</CardTitle>
                <CardDescription className="text-xs">Top active mismatches requiring immediate attention</CardDescription>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">Entity</TableHead>
                    <TableHead>Systems</TableHead>
                    <TableHead>Delta</TableHead>
                    <TableHead className="pr-6 text-right">Severity</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {(discrepancies || []).filter(d => ["critical","high"].includes(d.severity) && d.status !== "resolved").slice(0, 5).map(d => (
                      <TableRow key={d.id}>
                        <TableCell className="pl-6">
                          <div className="font-medium text-xs text-primary">{d.entityName}</div>
                          <div className="text-[10px] text-muted-foreground">{d.discrepancyType}</div>
                        </TableCell>
                        <TableCell className="text-[10px] text-muted-foreground font-mono">{d.sourceSystem} → {d.targetSystem}</TableCell>
                        <TableCell className="text-[10px] font-mono text-destructive">{d.delta}</TableCell>
                        <TableCell className="pr-6 text-right"><SeverityBadge severity={d.severity} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Confidence mini-table */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-500" />System Confidence Overview</CardTitle>
                <CardDescription className="text-xs">Composite score per source system — last reconciled timestamps</CardDescription>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">System</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Trend</TableHead>
                    <TableHead className="pr-6 text-right">Issues</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {(confidence || []).map(c => (
                      <TableRow key={c.system}>
                        <TableCell className="pl-6 font-mono text-xs">{c.system}</TableCell>
                        <TableCell><ConfBar value={c.confidenceScore} /></TableCell>
                        <TableCell><TrendIcon trend={c.trend} /></TableCell>
                        <TableCell className="pr-6 text-right font-mono text-xs text-muted-foreground">{c.issues}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          {/* Engine health summary cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Systems Reconciled", value: stats?.systemsReconciled?.toString() ?? "—", sub: "NEMIS · KUCCPS · TSC · IFMIS · MoE · CUE", color: "text-primary" },
              { label: "Unmatched Entities", value: stats ? formatNumber(stats.unmatchedEntities) : "—", sub: "Requiring identity resolution", color: "text-amber-400" },
              { label: "Rules Active", value: "7", sub: "1 rule paused · evaluated daily/weekly", color: "text-primary" },
              { label: "Last Engine Run", value: stats?.lastRunDate ?? "—", sub: "Full reconciliation cycle", color: "text-muted-foreground" },
            ].map(c => (
              <Card key={c.label}>
                <CardContent className="pt-4 pb-3">
                  <div className="text-xs text-muted-foreground mb-1">{c.label}</div>
                  <div className={`text-xl font-bold font-mono ${c.color}`}>{c.value}</div>
                  <div className="text-xs text-muted-foreground mt-1">{c.sub}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ─── DISCREPANCIES ─── */}
        <TabsContent value="discrepancies" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <Badge variant="destructive" className="text-xs">{discrepancies?.length || 0} Discrepancies</Badge>
            <div className="flex gap-2 flex-wrap">
              {[
                { value: discSeverity, set: setDiscSeverity, placeholder: "Severity", options: [["all","All Severities"],["critical","Critical"],["high","High"],["medium","Medium"]] },
                { value: discStatus, set: setDiscStatus, placeholder: "Status", options: [["all","All Statuses"],["detected","Detected"],["under_review","Under Review"],["escalated","Escalated"],["resolved","Resolved"]] },
                { value: discSource, set: setDiscSource, placeholder: "System", options: [["all","All Systems"],["NEMIS","NEMIS"],["KUCCPS","KUCCPS"],["TSC","TSC"],["Treasury/IFMIS","IFMIS"]] },
              ].map(f => (
                <Select key={f.placeholder} value={f.value} onValueChange={f.set}>
                  <SelectTrigger className="w-[140px] h-8 text-xs"><SelectValue placeholder={f.placeholder} /></SelectTrigger>
                  <SelectContent>{f.options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
                </Select>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            {loadingDisc ? Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-16 w-full" />) :
            discrepancies?.map(d => (
              <Card key={d.id} className={`cursor-pointer ${["critical","high"].includes(d.severity) && d.status !== "resolved" ? "border-destructive/20" : ""}`}
                onClick={() => setExpandedDisc(expandedDisc === d.id ? null : d.id)}>
                <CardContent className="py-3 px-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <SeverityBadge severity={d.severity} />
                        <StatusBadge status={d.status} />
                        <span className="font-mono text-[10px] text-muted-foreground">{d.sourceSystem} → {d.targetSystem}</span>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{d.entityType}</span>
                      </div>
                      <div className="font-medium text-sm mt-1">{d.entityName}</div>
                      <div className="text-xs text-muted-foreground">{d.discrepancyType} · <span className="font-mono text-destructive">{d.delta}</span></div>
                      {expandedDisc === d.id && (
                        <div className="mt-3 space-y-2">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="bg-secondary/50 rounded p-2 text-xs">
                              <div className="text-muted-foreground font-mono text-[10px] mb-0.5">Source: {d.sourceSystem}</div>
                              <div className="font-medium">{d.sourceValue}</div>
                            </div>
                            <div className="bg-secondary/50 rounded p-2 text-xs">
                              <div className="text-muted-foreground font-mono text-[10px] mb-0.5">Target: {d.targetSystem}</div>
                              <div className="font-medium">{d.targetValue}</div>
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground">{d.description}</p>
                          <div className="text-[10px] text-muted-foreground">County: {d.county} · Detected: {d.detectedDate} {d.assignedTo && `· Assigned: ${d.assignedTo}`}</div>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-1.5 shrink-0" onClick={e => e.stopPropagation()}>
                      {d.status === "detected" && (
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-amber-500/40 text-amber-400"
                          disabled={actionLoading === d.id} onClick={() => advanceDisc(d.id, "under_review")}>
                          <Search className="h-3 w-3" />Review
                        </Button>
                      )}
                      {d.status === "under_review" && (<>
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-emerald-500/40 text-emerald-400"
                          disabled={actionLoading === d.id} onClick={() => advanceDisc(d.id, "resolved")}>
                          <CheckSquare className="h-3 w-3" />Resolve
                        </Button>
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-orange-500/40 text-orange-400"
                          disabled={actionLoading === d.id} onClick={() => advanceDisc(d.id, "escalated")}>
                          <AlertTriangle className="h-3 w-3" />Escalate
                        </Button>
                      </>)}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ─── ENTITY MATCHING ─── */}
        <TabsContent value="matching" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-xs">{entityMatches?.length || 0} Entities Sampled</Badge>
              <span className="text-xs text-muted-foreground">Exact, probabilistic, and unmatched resolution diagnostics</span>
            </div>
            <Select value={matchType} onValueChange={setMatchType}>
              <SelectTrigger className="w-[160px] h-8 text-xs"><SelectValue placeholder="Filter Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="pending_review">Pending Review</SelectItem>
                <SelectItem value="unmatched">Unmatched</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Summary tiles */}
          {entityMatches && (
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Exact Matches", count: entityMatches.filter(e => e.matchType === "exact").length, cls: "border-l-emerald-500 text-emerald-400" },
                { label: "Probabilistic Matches", count: entityMatches.filter(e => e.matchType === "probabilistic").length, cls: "border-l-amber-500 text-amber-400" },
                { label: "Unmatched", count: entityMatches.filter(e => e.matchType === "unmatched").length, cls: "border-l-destructive text-destructive" },
              ].map(t => (
                <Card key={t.label} className={`border-l-4 ${t.cls.split(" ")[0]}`}>
                  <CardContent className="pt-3 pb-3">
                    <div className="text-xs text-muted-foreground mb-1">{t.label}</div>
                    <div className={`text-2xl font-bold ${t.cls.split(" ")[1]}`}>{t.count}</div>
                    <div className="text-xs text-muted-foreground">in this sample</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Canonical ID</TableHead>
                  <TableHead>Entity Type</TableHead>
                  <TableHead>Source → Target</TableHead>
                  <TableHead>Match Type</TableHead>
                  <TableHead>Confidence</TableHead>
                  <TableHead>Match Basis</TableHead>
                  <TableHead>County</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {loadingMatches ? Array(6).fill(0).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={8}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                  )) : entityMatches?.map(em => (
                    <TableRow key={em.id}>
                      <TableCell className="font-mono text-[10px] text-primary">{em.canonicalId ?? <span className="text-destructive">Unresolved</span>}</TableCell>
                      <TableCell className="text-xs">{em.entityType}</TableCell>
                      <TableCell className="font-mono text-[10px] text-muted-foreground">{em.sourceSystem} → {em.targetSystem}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-[10px] capitalize ${em.matchType === "exact" ? "text-emerald-400 border-emerald-500/30" : em.matchType === "probabilistic" ? "text-amber-400 border-amber-500/30" : "text-destructive border-destructive/30"}`}>
                          {em.matchType}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {em.confidence > 0 ? <ConfBar value={em.confidence} /> : <span className="text-destructive text-xs font-mono">—</span>}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-[200px]">{em.matchBasis}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{em.county}</TableCell>
                      <TableCell><StatusBadge status={em.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* ─── CONFIDENCE INDEX ─── */}
        <TabsContent value="confidence" className="space-y-4">
          <div className="flex items-center gap-3">
            <Badge className="text-xs bg-primary/20 text-primary border-primary/30">Data Confidence Index</Badge>
            <span className="text-xs text-muted-foreground">Weighted composite per system — completeness, consistency, validation rate</span>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>System</TableHead>
                  <TableHead>Composite Score</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Completeness</TableHead>
                  <TableHead>Consistency</TableHead>
                  <TableHead>Validation Rate</TableHead>
                  <TableHead>Trend</TableHead>
                  <TableHead className="text-right">Open Issues</TableHead>
                  <TableHead>Last Reconciled</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {loadingConf ? Array(6).fill(0).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={9}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                  )) : confidence?.map(c => (
                    <TableRow key={c.system}>
                      <TableCell className="font-mono font-medium text-sm">{c.system}</TableCell>
                      <TableCell><ConfBar value={c.confidenceScore} size="md" /></TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-[10px] uppercase ${c.level === "high" ? "text-emerald-400 border-emerald-500/30" : c.level === "medium" ? "text-amber-400 border-amber-500/30" : "text-destructive border-destructive/30"}`}>
                          {c.level}
                        </Badge>
                      </TableCell>
                      <TableCell><ConfBar value={c.completeness} /></TableCell>
                      <TableCell><ConfBar value={c.consistency} /></TableCell>
                      <TableCell><ConfBar value={c.validationRate} /></TableCell>
                      <TableCell><TrendIcon trend={c.trend} /></TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground">{c.issues}</TableCell>
                      <TableCell className="text-xs text-muted-foreground font-mono">{new Date(c.lastReconciled).toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          {/* Dimension breakdown cards */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Completeness", desc: "Proportion of expected fields populated across all records", icon: <Activity className="h-3.5 w-3.5 text-primary" />, score: confidence ? (confidence.reduce((s, c) => s + c.completeness, 0) / confidence.length).toFixed(1) : "—" },
              { label: "Consistency", desc: "Cross-system agreement on shared entities and shared fields", icon: <GitMerge className="h-3.5 w-3.5 text-amber-400" />, score: confidence ? (confidence.reduce((s, c) => s + c.consistency, 0) / confidence.length).toFixed(1) : "—" },
              { label: "Validation Rate", desc: "Proportion of records passing all defined reconciliation rules", icon: <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />, score: confidence ? (confidence.reduce((s, c) => s + c.validationRate, 0) / confidence.length).toFixed(1) : "—" },
            ].map(d => (
              <Card key={d.label}>
                <CardContent className="pt-4 pb-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">{d.icon}{d.label}</div>
                  <div className="text-2xl font-bold font-mono">{d.score}%</div>
                  <div className="text-xs text-muted-foreground mt-1">Avg across {confidence?.length || 0} systems</div>
                  <div className="text-[10px] text-muted-foreground mt-1">{d.desc}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ─── WORKSPACE ─── */}
        <TabsContent value="workspace" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-xs">{workspaceCases?.length || 0} Cases</Badge>
              <span className="text-xs text-muted-foreground">SLA-tracked case management with assignment and escalation</span>
            </div>
            <div className="flex gap-2">
              {[
                { value: casePriority, set: setCasePriority, placeholder: "Priority", options: [["all","All Priorities"],["critical","Critical"],["high","High"],["medium","Medium"]] },
                { value: caseStatus, set: setCaseStatus, placeholder: "Status", options: [["all","All Statuses"],["open","Open"],["in_progress","In Progress"],["escalated","Escalated"],["resolved","Resolved"]] },
              ].map(f => (
                <Select key={f.placeholder} value={f.value} onValueChange={f.set}>
                  <SelectTrigger className="w-[140px] h-8 text-xs"><SelectValue placeholder={f.placeholder} /></SelectTrigger>
                  <SelectContent>{f.options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
                </Select>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            {loadingCases ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full" />) :
            workspaceCases?.map(wc => (
              <Card key={wc.id} className={wc.priority === "critical" && wc.status !== "resolved" ? "border-destructive/20" : ""}>
                <CardContent className="py-3 px-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <PriorityDot priority={wc.priority} />
                        <span className="text-xs font-semibold">{wc.title}</span>
                        <StatusBadge status={wc.status} />
                      </div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-[10px] text-muted-foreground">{wc.department}</span>
                        {wc.assignedTo
                          ? <span className="text-[10px] text-muted-foreground flex items-center gap-1"><User className="h-3 w-3" />{wc.assignedTo}</span>
                          : <span className="text-[10px] text-destructive">Unassigned</span>}
                        <span className="text-[10px] text-muted-foreground">Opened: {wc.openedDate}</span>
                        <span className="text-[10px] text-muted-foreground">Last activity: {wc.lastActivity}</span>
                        <span className="text-[10px]">SLA: </span><SlaDays slaDate={wc.slaDate} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1.5 italic">{wc.notes}</p>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      {wc.status === "open" && (
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-blue-500/40 text-blue-400"
                          disabled={actionLoading === wc.id} onClick={() => advanceCase(wc.id, "in_progress")}>
                          <Search className="h-3 w-3" />Start
                        </Button>
                      )}
                      {wc.status === "in_progress" && (<>
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-emerald-500/40 text-emerald-400"
                          disabled={actionLoading === wc.id} onClick={() => advanceCase(wc.id, "resolved")}>
                          <CheckCircle className="h-3 w-3" />Resolve
                        </Button>
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-orange-500/40 text-orange-400"
                          disabled={actionLoading === wc.id} onClick={() => advanceCase(wc.id, "escalated")}>
                          <AlertTriangle className="h-3 w-3" />Escalate
                        </Button>
                      </>)}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ─── RULES ENGINE ─── */}
        <TabsContent value="rules" className="space-y-4">
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="text-xs">{rules?.length || 0} Rules Configured</Badge>
            <span className="text-xs text-muted-foreground">Click a rule to toggle active/paused · Breach counts from last evaluation</span>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Rule</TableHead>
                  <TableHead>Domain</TableHead>
                  <TableHead>Threshold</TableHead>
                  <TableHead>Frequency</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead className="text-right">Breaches</TableHead>
                  <TableHead>Last Evaluated</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Toggle</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {loadingRules ? Array(6).fill(0).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={9}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                  )) : rules?.map(rule => (
                    <TableRow key={rule.id} className="group">
                      <TableCell>
                        <div className="font-medium text-xs">{rule.name}</div>
                        <div className="text-[10px] text-muted-foreground hidden group-hover:block mt-0.5 max-w-[280px]">{rule.description}</div>
                      </TableCell>
                      <TableCell className="font-mono text-[10px] text-primary">{rule.domain}</TableCell>
                      <TableCell className="font-mono text-[10px] text-muted-foreground max-w-[120px]">{rule.threshold}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{rule.evaluationFreq}</TableCell>
                      <TableCell><SeverityBadge severity={rule.severity} /></TableCell>
                      <TableCell className="text-right">
                        <span className={`font-mono text-xs font-bold ${rule.breachCount > 0 ? "text-destructive" : "text-emerald-400"}`}>
                          {rule.breachCount > 0 ? formatNumber(rule.breachCount) : "0"}
                        </span>
                      </TableCell>
                      <TableCell className="text-[10px] text-muted-foreground font-mono">{rule.lastEvaluated}</TableCell>
                      <TableCell><StatusBadge status={rule.status} /></TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline"
                          className={`h-7 text-xs gap-1 ${rule.status === "active" ? "border-muted text-muted-foreground" : "border-emerald-500/40 text-emerald-400"}`}
                          disabled={actionLoading === rule.id} onClick={() => toggleRule(rule.id, rule.status)}>
                          {rule.status === "active" ? <PauseCircle className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                          {rule.status === "active" ? "Pause" : "Resume"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}
