import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetEnrollmentAnomalies, useGetEnrollmentDuplicates,
  useGetEnrollmentIntegrityScores, useGetEnrollmentStats,
  useGetEnrollmentCrossSystem, useGetEnrollmentValidationRules,
  useGetEnrollmentTrends, useGetEnrollmentCohortProgression,
  useUpdateEnrollmentAnomalyStatus, useEscalateEnrollmentAnomaly,
  useResolveEnrollmentDuplicate, useCreateEnrollmentValidationRule,
  useUpdateEnrollmentValidationRule, useDeleteEnrollmentValidationRule,
  getGetEnrollmentAnomaliesQueryKey, getGetEnrollmentDuplicatesQueryKey,
  getGetEnrollmentIntegrityScoresQueryKey, getGetEnrollmentStatsQueryKey,
  getGetEnrollmentCrossSystemQueryKey, getGetEnrollmentValidationRulesQueryKey,
  getGetEnrollmentTrendsQueryKey, getGetEnrollmentCohortProgressionQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  ShieldAlert, Users, Percent, AlertCircle, Download, GitMerge,
  BookOpen, TrendingUp, TrendingDown, CheckCircle2, XCircle, AlertTriangle,
  Settings2, Activity, MoreHorizontal, ArrowUpRight, Trash2, Play, Pause,
  Plus, ClipboardList, ChevronDown, Loader2,
} from "lucide-react";
import { formatNumber } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

const METHOD_COLORS: Record<string, string> = {
  "z-score": "bg-blue-500/10 text-blue-400 border-blue-500/30",
  "iqr": "bg-purple-500/10 text-purple-400 border-purple-500/30",
  "rule-based": "bg-amber-500/10 text-amber-400 border-amber-500/30",
  "cross-system": "bg-cyan-500/10 text-cyan-400 border-cyan-500/30",
};

const STATUS_COLORS: Record<string, string> = {
  "flagged": "bg-red-500/10 text-red-400",
  "under-investigation": "bg-orange-500/10 text-orange-400",
  "under-review": "bg-amber-500/10 text-amber-400",
  "resolved": "bg-emerald-500/10 text-emerald-400",
  "escalated": "bg-rose-600/10 text-rose-400",
};

const RESOLUTION_COLORS: Record<string, string> = {
  "Confirmed Duplicate": "bg-red-500/10 text-red-400",
  "False Positive — Cleared": "bg-emerald-500/10 text-emerald-400",
  "Merged": "bg-blue-500/10 text-blue-400",
  "Needs Further Review": "bg-amber-500/10 text-amber-400",
  "Under Review": "bg-amber-500/10 text-amber-400",
  "Potential Duplicate": "bg-orange-500/10 text-orange-400",
};

const ANOMALY_STATUS_TRANSITIONS: Record<string, string[]> = {
  "flagged": ["under-investigation", "resolved"],
  "under-investigation": ["under-review", "escalated", "resolved"],
  "under-review": ["resolved", "escalated"],
  "escalated": ["resolved"],
  "resolved": [],
};

const RISK_FLAG_COLORS: Record<string, string> = {
  "none": "text-emerald-400", "low": "text-amber-400",
  "medium": "text-orange-400", "high": "text-destructive",
};

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

function StatusIcon({ status }: { status: "pass" | "warning" | "fail" }) {
  if (status === "pass") return <CheckCircle2 className="h-4 w-4 text-emerald-400" />;
  if (status === "warning") return <AlertTriangle className="h-4 w-4 text-amber-400" />;
  return <XCircle className="h-4 w-4 text-destructive" />;
}

function MiniTrendChart({ data }: { data: Array<{ period: string; totalEnrollment: number; integrityScore: number }> }) {
  if (!data.length) return null;
  const maxEnr = Math.max(...data.map(d => d.totalEnrollment));
  const minEnr = Math.min(...data.map(d => d.totalEnrollment));
  const range = maxEnr - minEnr || 1;
  const w = 560; const h = 80; const p = 8;
  const pts = data.map((d, i) => `${p + (i / (data.length - 1)) * (w - p * 2)},${h - p - ((d.totalEnrollment - minEnr) / range) * (h - p * 2)}`);
  const sPts = data.map((d, i) => `${p + (i / (data.length - 1)) * (w - p * 2)},${h - p - ((d.integrityScore - 60) / 40) * (h - p * 2)}`);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-20">
      <polyline points={pts.join(" ")} fill="none" stroke="hsl(var(--primary))" strokeWidth="2" strokeLinejoin="round" />
      <polyline points={sPts.join(" ")} fill="none" stroke="#10b981" strokeWidth="1.5" strokeDasharray="4 2" strokeLinejoin="round" />
      {data.map((d, i) => { const x = p + (i / (data.length - 1)) * (w - p * 2); const y = h - p - ((d.totalEnrollment - minEnr) / range) * (h - p * 2); return <circle key={i} cx={x} cy={y} r="3" fill="hsl(var(--primary))" />; })}
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Anomaly inline actions
// ─────────────────────────────────────────────────────────────────────────────

function AnomalyActions({ anomaly, onMutate }: { anomaly: any; onMutate: () => void }) {
  const [escalateOpen, setEscalateOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [priority, setPriority] = useState<"high" | "critical">("high");
  const [assignedTo, setAssignedTo] = useState("");

  const updateStatus = useUpdateEnrollmentAnomalyStatus();
  const escalate = useEscalateEnrollmentAnomaly();

  const nextStatuses = ANOMALY_STATUS_TRANSITIONS[anomaly.status] || [];

  const handleStatusChange = (newStatus: string) => {
    updateStatus.mutate(
      { id: anomaly.id, data: { status: newStatus as any, updatedBy: "Principal Secretary" } },
      {
        onSuccess: () => { toast({ title: "Status updated", description: `${anomaly.schoolName} → ${newStatus.replace("-", " ")}` }); onMutate(); },
        onError: () => toast({ title: "Update failed", variant: "destructive" }),
      }
    );
  };

  const handleEscalate = () => {
    if (!reason.trim()) return;
    escalate.mutate(
      { id: anomaly.id, data: { reason, priority, assignedTo: assignedTo || undefined } },
      {
        onSuccess: (data) => {
          toast({ title: "Escalated to Audit", description: `Case ${data.caseId} created.` });
          setEscalateOpen(false); setReason(""); setAssignedTo("");
          onMutate();
        },
        onError: () => toast({ title: "Escalation failed", variant: "destructive" }),
      }
    );
  };

  if (anomaly.status === "resolved") {
    return <Badge variant="outline" className="text-xs text-emerald-400 border-emerald-400/30">Resolved</Badge>;
  }

  return (
    <div className="flex items-center gap-1">
      {/* Quick status transitions */}
      {nextStatuses.filter(s => s !== "escalated").map(s => (
        <Button
          key={s} variant="ghost" size="sm"
          className="h-6 text-xs px-2 text-muted-foreground hover:text-foreground"
          disabled={updateStatus.isPending}
          onClick={() => handleStatusChange(s)}
        >
          {updateStatus.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : s.replace("-", " ")}
        </Button>
      ))}
      {/* Escalate via dialog */}
      {anomaly.status !== "escalated" && anomaly.riskLevel === "high" && (
        <Dialog open={escalateOpen} onOpenChange={setEscalateOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="sm" className="h-6 text-xs px-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10">
              <ArrowUpRight className="h-3 w-3 mr-1" />Escalate
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Escalate to Audit Module</DialogTitle>
              <DialogDescription>
                This will raise a formal investigation case for <strong>{anomaly.schoolName}</strong> ({anomaly.nemisCode}).
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label>Reason for escalation <span className="text-destructive">*</span></Label>
                <Textarea placeholder="Describe the reason for escalation..." value={reason} onChange={e => setReason(e.target.value)} rows={3} />
              </div>
              <div className="space-y-1.5">
                <Label>Priority</Label>
                <Select value={priority} onValueChange={(v) => setPriority(v as any)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Assign to (optional)</Label>
                <Input placeholder="Name or team..." value={assignedTo} onChange={e => setAssignedTo(e.target.value)} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEscalateOpen(false)}>Cancel</Button>
              <Button
                className="bg-rose-600 hover:bg-rose-700"
                disabled={!reason.trim() || escalate.isPending}
                onClick={handleEscalate}
              >
                {escalate.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ArrowUpRight className="h-4 w-4 mr-2" />}
                Escalate
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Duplicate inline resolution
// ─────────────────────────────────────────────────────────────────────────────

function DuplicateActions({ duplicate, onMutate }: { duplicate: any; onMutate: () => void }) {
  const resolve = useResolveEnrollmentDuplicate();
  const isResolved = ["False Positive — Cleared", "Merged"].includes(duplicate.status);

  const handleResolve = (resolution: string) => {
    resolve.mutate(
      { id: duplicate.id, data: { resolution: resolution as any, resolvedBy: "Principal Secretary" } },
      {
        onSuccess: () => { toast({ title: "Record resolved", description: `${duplicate.learnerName} marked as ${resolution}.` }); onMutate(); },
        onError: () => toast({ title: "Resolution failed", variant: "destructive" }),
      }
    );
  };

  if (isResolved) {
    return <Badge variant="outline" className="text-xs text-muted-foreground">Closed</Badge>;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" disabled={resolve.isPending}>
          {resolve.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MoreHorizontal className="h-3.5 w-3.5" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => handleResolve("confirmed")} className="text-destructive focus:text-destructive">
          Confirm as Duplicate
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleResolve("merged")}>
          Mark as Merged
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => handleResolve("false-positive")} className="text-emerald-400 focus:text-emerald-400">
          Dismiss — False Positive
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleResolve("needs-review")}>
          Flag for Further Review
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Rule create dialog
// ─────────────────────────────────────────────────────────────────────────────

function CreateRuleDialog({ onMutate }: { onMutate: () => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ ruleName: "", ruleCategory: "growth", description: "", threshold: "", detectionMethod: "rule-based" });
  const create = useCreateEnrollmentValidationRule();

  const handleCreate = () => {
    if (!form.ruleName || !form.description || !form.threshold) return;
    create.mutate(
      { data: form as any },
      {
        onSuccess: (rule: any) => {
          toast({ title: "Rule created", description: `${rule.ruleName} added as draft.` });
          setOpen(false);
          setForm({ ruleName: "", ruleCategory: "growth", description: "", threshold: "", detectionMethod: "rule-based" });
          onMutate();
        },
        onError: () => toast({ title: "Create failed", variant: "destructive" }),
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-2 h-8"><Plus className="h-3.5 w-3.5" />New Rule</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Validation Rule</DialogTitle>
          <DialogDescription>Define a new rule for enrollment anomaly detection. New rules are created in Draft status and must be activated manually.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <Label>Rule Name <span className="text-destructive">*</span></Label>
            <Input placeholder="e.g. Maximum Term Growth — ASAL Counties" value={form.ruleName} onChange={e => setForm(f => ({ ...f, ruleName: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={form.ruleCategory} onValueChange={v => setForm(f => ({ ...f, ruleCategory: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="growth">Growth</SelectItem>
                  <SelectItem value="capacity">Capacity</SelectItem>
                  <SelectItem value="teacher">Teacher</SelectItem>
                  <SelectItem value="registry">Registry</SelectItem>
                  <SelectItem value="duplication">Duplication</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Detection Method</Label>
              <Select value={form.detectionMethod} onValueChange={v => setForm(f => ({ ...f, detectionMethod: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="rule-based">Rule-Based</SelectItem>
                  <SelectItem value="z-score">Z-Score</SelectItem>
                  <SelectItem value="iqr">IQR</SelectItem>
                  <SelectItem value="cross-system">Cross-System</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Threshold <span className="text-destructive">*</span></Label>
            <Input placeholder="e.g. > 200% term-on-term growth in ASAL counties" value={form.threshold} onChange={e => setForm(f => ({ ...f, threshold: e.target.value }))} />
          </div>
          <div className="space-y-1.5">
            <Label>Description <span className="text-destructive">*</span></Label>
            <Textarea placeholder="Describe what this rule detects and why..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button disabled={!form.ruleName || !form.description || !form.threshold || create.isPending} onClick={handleCreate}>
            {create.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
            Create Rule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Rule row actions
// ─────────────────────────────────────────────────────────────────────────────

function RuleActions({ rule, onMutate }: { rule: any; onMutate: () => void }) {
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const updateRule = useUpdateEnrollmentValidationRule();
  const deleteRule = useDeleteEnrollmentValidationRule();

  const handleToggle = () => {
    const newStatus = rule.status === "active" ? "paused" : "active";
    updateRule.mutate(
      { id: rule.ruleId, data: { status: newStatus } },
      {
        onSuccess: () => { toast({ title: `Rule ${newStatus}`, description: rule.ruleName }); onMutate(); },
        onError: () => toast({ title: "Update failed", variant: "destructive" }),
      }
    );
  };

  const handleActivate = () => {
    updateRule.mutate(
      { id: rule.ruleId, data: { status: "active" } },
      {
        onSuccess: () => { toast({ title: "Rule activated", description: rule.ruleName }); onMutate(); },
        onError: () => toast({ title: "Activation failed", variant: "destructive" }),
      }
    );
  };

  const handleDelete = () => {
    deleteRule.mutate(
      { id: rule.ruleId },
      {
        onSuccess: () => { toast({ title: "Rule deleted", description: `${rule.ruleName} has been archived.` }); setDeleteConfirmOpen(false); onMutate(); },
        onError: () => toast({ title: "Delete failed", variant: "destructive" }),
      }
    );
  };

  return (
    <div className="flex items-center gap-1">
      {rule.status === "draft" ? (
        <Button variant="ghost" size="sm" className="h-7 text-xs px-2 text-emerald-400 hover:bg-emerald-500/10" onClick={handleActivate} disabled={updateRule.isPending}>
          {updateRule.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Play className="h-3 w-3 mr-1" />}
          Activate
        </Button>
      ) : (
        <Button
          variant="ghost" size="sm"
          className={`h-7 text-xs px-2 ${rule.status === "active" ? "text-amber-400 hover:bg-amber-500/10" : "text-emerald-400 hover:bg-emerald-500/10"}`}
          onClick={handleToggle}
          disabled={updateRule.isPending}
        >
          {updateRule.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : rule.status === "active" ? <Pause className="h-3 w-3 mr-1" /> : <Play className="h-3 w-3 mr-1" />}
          {rule.status === "active" ? "Pause" : "Resume"}
        </Button>
      )}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10">
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Validation Rule</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete <strong>{rule.ruleName}</strong>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
            <Button variant="destructive" disabled={deleteRule.isPending} onClick={handleDelete}>
              {deleteRule.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────────────────────────────────────

export default function Enrollment() {
  const qc = useQueryClient();
  const [anomalyRiskLevel, setAnomalyRiskLevel] = useState("all");
  const [anomalyStatus, setAnomalyStatus] = useState("all");
  const [anomalyMethod, setAnomalyMethod] = useState("all");
  const [crossSystemStatus, setCrossSystemStatus] = useState("all");
  const [scoreEntityType, setScoreEntityType] = useState("all");

  const invalidateAll = () => {
    qc.invalidateQueries({ queryKey: getGetEnrollmentAnomaliesQueryKey() });
    qc.invalidateQueries({ queryKey: getGetEnrollmentDuplicatesQueryKey() });
    qc.invalidateQueries({ queryKey: getGetEnrollmentValidationRulesQueryKey() });
    qc.invalidateQueries({ queryKey: getGetEnrollmentStatsQueryKey() });
  };

  const anomaliesParams: Record<string, string> = {};
  if (anomalyRiskLevel !== "all") anomaliesParams.riskLevel = anomalyRiskLevel;
  if (anomalyStatus !== "all") anomaliesParams.status = anomalyStatus;
  if (anomalyMethod !== "all") anomaliesParams.detectionMethod = anomalyMethod;

  const { data: stats, isLoading: loadingStats } = useGetEnrollmentStats({ query: { queryKey: getGetEnrollmentStatsQueryKey() } });
  const { data: anomalies, isLoading: loadingAnomalies } = useGetEnrollmentAnomalies(Object.keys(anomaliesParams).length ? anomaliesParams as any : undefined, { query: { queryKey: getGetEnrollmentAnomaliesQueryKey(Object.keys(anomaliesParams).length ? anomaliesParams as any : undefined) } });
  const { data: duplicates, isLoading: loadingDuplicates } = useGetEnrollmentDuplicates({ query: { queryKey: getGetEnrollmentDuplicatesQueryKey() } });
  const scoresParams = scoreEntityType !== "all" ? { entityType: scoreEntityType as any } : undefined;
  const { data: integrityScores, isLoading: loadingScores } = useGetEnrollmentIntegrityScores(scoresParams, { query: { queryKey: getGetEnrollmentIntegrityScoresQueryKey(scoresParams) } });
  const crossParams = crossSystemStatus !== "all" ? { status: crossSystemStatus as any } : undefined;
  const { data: crossSystem, isLoading: loadingCrossSystem } = useGetEnrollmentCrossSystem(crossParams, { query: { queryKey: getGetEnrollmentCrossSystemQueryKey(crossParams) } });
  const { data: validationRules, isLoading: loadingRules } = useGetEnrollmentValidationRules({ query: { queryKey: getGetEnrollmentValidationRulesQueryKey() } });
  const { data: trends, isLoading: loadingTrends } = useGetEnrollmentTrends(undefined, { query: { queryKey: getGetEnrollmentTrendsQueryKey() } });
  const { data: cohortProgression, isLoading: loadingCohorts } = useGetEnrollmentCohortProgression({ query: { queryKey: getGetEnrollmentCohortProgressionQueryKey() } });

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ anomalies, duplicates, integrityScores, crossSystem, validationRules }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `enrollment-audit-${new Date().toISOString().split("T")[0]}.json`; a.click();
    URL.revokeObjectURL(url);
  };

  const activeRules = validationRules?.filter(r => r.status === "active").length || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <div className="text-xs text-muted-foreground mb-1 uppercase tracking-widest font-semibold">MODULE 01</div>
          <h1 className="text-3xl font-bold tracking-tight">Enrollment Integrity</h1>
          <p className="text-muted-foreground mt-1">Anomaly detection, duplicate resolution, cohort validation, and cross-system integrity for the national education dataset.</p>
        </div>
        <div className="flex items-center gap-3">
          {stats && <div className="text-xs text-muted-foreground text-right hidden md:block">Last run: {new Date(stats.lastRunTimestamp!).toLocaleString()}</div>}
          <Button variant="outline" size="sm" onClick={handleExport} className="gap-2"><Download className="h-4 w-4" />Export Audit Data</Button>
        </div>
      </div>

      {/* Stats Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {loadingStats ? Array(7).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full" />) : stats && (<>
          <Card className="border-l-4 border-l-destructive"><CardHeader className="pb-1 pt-3 px-3"><CardDescription className="text-xs font-semibold tracking-wider flex items-center gap-1.5 uppercase"><AlertCircle className="h-3.5 w-3.5 text-destructive" />Anomalies</CardDescription></CardHeader><CardContent className="px-3 pb-3"><div className="text-2xl font-bold">{formatNumber(stats.totalAnomalies)}</div><p className="text-xs text-destructive/80 mt-0.5 font-mono">{formatNumber(stats.highRisk)} High Risk</p></CardContent></Card>
          <Card className="border-l-4 border-l-amber-500"><CardHeader className="pb-1 pt-3 px-3"><CardDescription className="text-xs font-semibold tracking-wider flex items-center gap-1.5 uppercase"><Users className="h-3.5 w-3.5 text-amber-500" />Duplicates</CardDescription></CardHeader><CardContent className="px-3 pb-3"><div className="text-2xl font-bold">{formatNumber(stats.duplicateRecords)}</div><p className="text-xs text-muted-foreground mt-0.5">Pending resolution</p></CardContent></Card>
          <Card className="border-l-4 border-l-cyan-500"><CardHeader className="pb-1 pt-3 px-3"><CardDescription className="text-xs font-semibold tracking-wider flex items-center gap-1.5 uppercase"><GitMerge className="h-3.5 w-3.5 text-cyan-500" />Cross-System</CardDescription></CardHeader><CardContent className="px-3 pb-3"><div className="text-2xl font-bold">{formatNumber(stats.crossSystemFlags)}</div><p className="text-xs text-muted-foreground mt-0.5">Flags raised</p></CardContent></Card>
          <Card className="border-l-4 border-l-orange-500"><CardHeader className="pb-1 pt-3 px-3"><CardDescription className="text-xs font-semibold tracking-wider flex items-center gap-1.5 uppercase"><BookOpen className="h-3.5 w-3.5 text-orange-500" />Cohort Issues</CardDescription></CardHeader><CardContent className="px-3 pb-3"><div className="text-2xl font-bold">{formatNumber(stats.cohortIssues)}</div><p className="text-xs text-muted-foreground mt-0.5">Transitions flagged</p></CardContent></Card>
          <Card className="border-l-4 border-l-primary"><CardHeader className="pb-1 pt-3 px-3"><CardDescription className="text-xs font-semibold tracking-wider flex items-center gap-1.5 uppercase"><ShieldAlert className="h-3.5 w-3.5 text-primary" />Integrity</CardDescription></CardHeader><CardContent className="px-3 pb-3"><div className="text-2xl font-bold">{stats.avgIntegrityScore.toFixed(1)}</div><p className="text-xs text-muted-foreground mt-0.5">National avg /100</p></CardContent></Card>
          <Card className="border-l-4 border-l-emerald-500"><CardHeader className="pb-1 pt-3 px-3"><CardDescription className="text-xs font-semibold tracking-wider flex items-center gap-1.5 uppercase"><Percent className="h-3.5 w-3.5 text-emerald-500" />Validated</CardDescription></CardHeader><CardContent className="px-3 pb-3"><div className="text-2xl font-bold">{(stats.schoolsValidated / 1000).toFixed(1)}k</div><p className="text-xs text-muted-foreground mt-0.5">Schools checked</p></CardContent></Card>
          <Card className="border-l-4 border-l-violet-500"><CardHeader className="pb-1 pt-3 px-3"><CardDescription className="text-xs font-semibold tracking-wider flex items-center gap-1.5 uppercase"><Settings2 className="h-3.5 w-3.5 text-violet-500" />Rules</CardDescription></CardHeader><CardContent className="px-3 pb-3"><div className="text-2xl font-bold">{stats.rulesActive}</div><p className="text-xs text-muted-foreground mt-0.5">Active rules</p></CardContent></Card>
        </>)}
      </div>

      <Tabs defaultValue="anomalies" className="space-y-4">
        <TabsList className="bg-muted flex-wrap h-auto gap-1">
          <TabsTrigger value="anomalies">Anomalies ({anomalies?.length || 0})</TabsTrigger>
          <TabsTrigger value="duplicates">Duplicates ({duplicates?.length || 0})</TabsTrigger>
          <TabsTrigger value="cross-system">Cross-System ({crossSystem?.length || 0})</TabsTrigger>
          <TabsTrigger value="cohorts">Cohort Progression</TabsTrigger>
          <TabsTrigger value="trends">Enrollment Trends</TabsTrigger>
          <TabsTrigger value="rules">Rules Engine ({activeRules} active)</TabsTrigger>
          <TabsTrigger value="scores">Integrity Scores</TabsTrigger>
          <TabsTrigger value="audit-log" className="flex items-center gap-1.5"><ClipboardList className="h-3.5 w-3.5" />Audit Log</TabsTrigger>
        </TabsList>

        {/* ─── ANOMALIES ─── */}
        <TabsContent value="anomalies" className="space-y-4">
          <Card>
            <div className="p-4 border-b flex flex-wrap justify-between items-center gap-3 bg-card/50">
              <div>
                <h3 className="font-semibold">Flagged Anomalies</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Use the action controls on each row to advance status or escalate to the Audit module.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Select value={anomalyMethod} onValueChange={setAnomalyMethod}><SelectTrigger className="w-[150px] h-8 text-xs"><SelectValue placeholder="Method" /></SelectTrigger><SelectContent><SelectItem value="all">All Methods</SelectItem><SelectItem value="z-score">Z-Score</SelectItem><SelectItem value="iqr">IQR</SelectItem><SelectItem value="rule-based">Rule-Based</SelectItem><SelectItem value="cross-system">Cross-System</SelectItem></SelectContent></Select>
                <Select value={anomalyStatus} onValueChange={setAnomalyStatus}><SelectTrigger className="w-[160px] h-8 text-xs"><SelectValue placeholder="Status" /></SelectTrigger><SelectContent><SelectItem value="all">All Statuses</SelectItem><SelectItem value="flagged">Flagged</SelectItem><SelectItem value="under-investigation">Under Investigation</SelectItem><SelectItem value="under-review">Under Review</SelectItem><SelectItem value="escalated">Escalated</SelectItem><SelectItem value="resolved">Resolved</SelectItem></SelectContent></Select>
                <Select value={anomalyRiskLevel} onValueChange={setAnomalyRiskLevel}><SelectTrigger className="w-[130px] h-8 text-xs"><SelectValue placeholder="Risk" /></SelectTrigger><SelectContent><SelectItem value="all">All Risks</SelectItem><SelectItem value="high">High Risk</SelectItem><SelectItem value="medium">Medium Risk</SelectItem><SelectItem value="low">Low Risk</SelectItem></SelectContent></Select>
              </div>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Institution / NEMIS</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead className="text-right">Current</TableHead>
                    <TableHead className="text-right">Change</TableHead>
                    <TableHead className="text-right">Z-Score</TableHead>
                    <TableHead>Risk</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingAnomalies ? Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={10}><Skeleton className="h-6 w-full" /></TableCell></TableRow>) :
                    anomalies?.length === 0 ? <TableRow><TableCell colSpan={10} className="text-center py-6 text-muted-foreground">No anomalies match the selected filters.</TableCell></TableRow> :
                    anomalies?.map(anomaly => (
                      <TableRow key={anomaly.id} className={anomaly.status === "resolved" ? "opacity-60" : anomaly.status === "escalated" ? "bg-rose-500/5" : ""}>
                        <TableCell>
                          <div className="font-medium text-primary text-sm">{anomaly.schoolName}</div>
                          {anomaly.nemisCode && <div className="text-xs font-mono text-muted-foreground">{anomaly.nemisCode}</div>}
                          {(anomaly as any).escalatedCaseId && <div className="text-xs text-rose-400 font-mono">Case: {(anomaly as any).escalatedCaseId}</div>}
                        </TableCell>
                        <TableCell><div className="text-sm">{anomaly.county}</div><div className="text-xs text-muted-foreground">{anomaly.subcounty}</div></TableCell>
                        <TableCell className="text-xs">{anomaly.anomalyType}</TableCell>
                        <TableCell><span className={`text-xs font-mono px-1.5 py-0.5 rounded border ${METHOD_COLORS[anomaly.detectionMethod] || ""}`}>{anomaly.detectionMethod}</span></TableCell>
                        <TableCell className="text-right font-mono text-sm">{formatNumber(anomaly.currentEnrollment)}</TableCell>
                        <TableCell className="text-right"><span className={`font-mono text-xs font-semibold px-2 py-0.5 rounded-sm ${anomaly.changePercent > 0 ? "bg-emerald-500/10 text-emerald-400" : "bg-destructive/10 text-destructive"}`}>{anomaly.changePercent > 0 ? "+" : ""}{anomaly.changePercent}%</span></TableCell>
                        <TableCell className="text-right font-mono text-xs">{anomaly.zScore != null ? (Math.abs(anomaly.zScore) > 3 ? <span className="text-destructive font-bold">{anomaly.zScore?.toFixed(2)}</span> : <span className="text-muted-foreground">{anomaly.zScore?.toFixed(2)}</span>) : "—"}</TableCell>
                        <TableCell><StatusBadge status={anomaly.riskLevel as any} /></TableCell>
                        <TableCell><span className={`text-xs px-2 py-0.5 rounded-sm capitalize ${STATUS_COLORS[anomaly.status] || ""}`}>{anomaly.status.replace(/-/g, " ")}</span></TableCell>
                        <TableCell><AnomalyActions anomaly={anomaly} onMutate={invalidateAll} /></TableCell>
                      </TableRow>
                    ))
                  }
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* ─── DUPLICATES ─── */}
        <TabsContent value="duplicates" className="space-y-4">
          <Card>
            <div className="p-4 border-b bg-card/50">
              <h3 className="font-semibold">Duplicate Learner Records</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Resolve each match using the action menu — confirm, dismiss, or merge duplicate learner records.</p>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Learner Name</TableHead>
                    <TableHead>School A</TableHead>
                    <TableHead>School B</TableHead>
                    <TableHead>County</TableHead>
                    <TableHead>Match Basis</TableHead>
                    <TableHead>Confidence</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Resolved By</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingDuplicates ? Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={9}><Skeleton className="h-6 w-full" /></TableCell></TableRow>) :
                    duplicates?.map(dup => (
                      <TableRow key={dup.id} className={["False Positive — Cleared", "Merged"].includes(dup.status) ? "opacity-60" : ""}>
                        <TableCell className="font-medium text-sm">{dup.learnerName}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{dup.schoolA}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{dup.schoolB}</TableCell>
                        <TableCell className="text-sm">{dup.county}</TableCell>
                        <TableCell className="text-xs">{dup.matchBasis}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-14 h-1.5 bg-secondary rounded-full overflow-hidden"><div className={`h-full ${dup.confidenceScore >= 90 ? "bg-destructive" : dup.confidenceScore >= 75 ? "bg-amber-500" : "bg-primary"}`} style={{ width: `${dup.confidenceScore}%` }} /></div>
                            <span className="text-xs font-mono">{dup.confidenceScore}%</span>
                          </div>
                        </TableCell>
                        <TableCell><span className={`text-xs px-2 py-0.5 rounded-sm ${RESOLUTION_COLORS[dup.status] || "bg-muted text-muted-foreground"}`}>{dup.status}</span></TableCell>
                        <TableCell className="text-xs text-muted-foreground">{(dup as any).resolvedBy || "—"}</TableCell>
                        <TableCell><DuplicateActions duplicate={dup} onMutate={invalidateAll} /></TableCell>
                      </TableRow>
                    ))
                  }
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* ─── CROSS-SYSTEM ─── */}
        <TabsContent value="cross-system" className="space-y-4">
          <Card>
            <div className="p-4 border-b flex flex-wrap justify-between items-center gap-3 bg-card/50">
              <div><h3 className="font-semibold">Cross-System Validation</h3><p className="text-xs text-muted-foreground mt-0.5">NEMIS enrollment vs TSC teacher deployment, school registry status, and infrastructure capacity.</p></div>
              <Select value={crossSystemStatus} onValueChange={setCrossSystemStatus}><SelectTrigger className="w-[150px] h-8 text-xs"><SelectValue placeholder="Overall Status" /></SelectTrigger><SelectContent><SelectItem value="all">All Statuses</SelectItem><SelectItem value="fail">Fail</SelectItem><SelectItem value="warning">Warning</SelectItem><SelectItem value="pass">Pass</SelectItem></SelectContent></Select>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>School / NEMIS Code</TableHead><TableHead>Location</TableHead><TableHead className="text-right">Enrollment</TableHead><TableHead className="text-right">Teachers</TableHead><TableHead className="text-right">Ratio</TableHead><TableHead>Teacher Check</TableHead><TableHead>Registry</TableHead><TableHead className="text-right">Utilization</TableHead><TableHead>Capacity Check</TableHead><TableHead>Overall</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingCrossSystem ? Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={10}><Skeleton className="h-6 w-full" /></TableCell></TableRow>) :
                    crossSystem?.map(v => (
                      <TableRow key={v.schoolId}>
                        <TableCell><div className="font-medium text-sm">{v.schoolName}</div><div className="text-xs font-mono text-muted-foreground">{v.schoolId}</div></TableCell>
                        <TableCell><div className="text-sm">{v.county}</div><div className="text-xs text-muted-foreground">{v.subcounty}</div></TableCell>
                        <TableCell className="text-right font-mono text-sm">{formatNumber(v.nemisEnrollment)}</TableCell>
                        <TableCell className="text-right font-mono text-sm">{v.teacherCount}</TableCell>
                        <TableCell className="text-right font-mono text-sm"><span className={v.teacherRatio > 100 ? "text-destructive font-bold" : v.teacherRatio > 50 ? "text-amber-400" : ""}>1:{v.teacherRatio.toFixed(0)}</span></TableCell>
                        <TableCell><StatusIcon status={v.teacherRatioStatus as any} /></TableCell>
                        <TableCell><span className={`text-xs capitalize font-medium ${v.registryStatus === "active" ? "text-emerald-400" : v.registryStatus === "pending" ? "text-amber-400" : "text-destructive"}`}>{v.registryStatus}</span></TableCell>
                        <TableCell className="text-right font-mono text-sm"><span className={v.capacityUtilization > 120 ? "text-destructive font-bold" : v.capacityUtilization > 100 ? "text-amber-400" : "text-emerald-400"}>{v.capacityUtilization.toFixed(1)}%</span></TableCell>
                        <TableCell><StatusIcon status={v.capacityStatus as any} /></TableCell>
                        <TableCell><div className="flex items-center gap-1.5"><StatusIcon status={v.overallStatus as any} /><span className={`text-xs font-semibold capitalize ${v.overallStatus === "pass" ? "text-emerald-400" : v.overallStatus === "warning" ? "text-amber-400" : "text-destructive"}`}>{v.overallStatus}</span></div></TableCell>
                      </TableRow>
                    ))
                  }
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* ─── COHORT PROGRESSION ─── */}
        <TabsContent value="cohorts" className="space-y-4">
          <Card>
            <div className="p-4 border-b bg-card/50"><h3 className="font-semibold">Cohort Progression Validation</h3><p className="text-xs text-muted-foreground mt-0.5">Tracking learner cohorts across grade transitions. Flags abnormal shrinkage, growth anomalies, and missing transition records.</p></div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow><TableHead>Cohort</TableHead><TableHead>County</TableHead><TableHead className="text-right">Start</TableHead><TableHead className="text-right">Current</TableHead><TableHead className="text-right">Retention</TableHead><TableHead>Missing</TableHead><TableHead>Shrinkage</TableHead><TableHead>Growth Alert</TableHead><TableHead>Risk</TableHead></TableRow></TableHeader>
                <TableBody>
                  {loadingCohorts ? Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={9}><Skeleton className="h-6 w-full" /></TableCell></TableRow>) :
                    cohortProgression?.map(cohort => (
                      <TableRow key={cohort.id}>
                        <TableCell><div className="font-medium text-sm">{cohort.cohortLabel}</div><div className="text-xs text-muted-foreground">{cohort.startGrade} → {cohort.currentGrade}</div></TableCell>
                        <TableCell>{cohort.county}</TableCell>
                        <TableCell className="text-right font-mono text-sm">{formatNumber(cohort.initialCount)}</TableCell>
                        <TableCell className="text-right font-mono text-sm">{formatNumber(cohort.currentCount)}</TableCell>
                        <TableCell className="text-right"><span className={`font-mono text-sm font-semibold ${cohort.retentionRate >= 90 ? "text-emerald-400" : cohort.retentionRate >= 70 ? "text-amber-400" : cohort.retentionRate > 105 ? "text-orange-400" : "text-destructive"}`}>{cohort.retentionRate.toFixed(1)}%{cohort.retentionRate > 105 && " ↑"}</span></TableCell>
                        <TableCell className="text-center">{cohort.missingTransitions > 0 ? <span className="text-destructive font-mono text-sm font-bold">{cohort.missingTransitions}</span> : <span className="text-muted-foreground text-sm">—</span>}</TableCell>
                        <TableCell>{cohort.abnormalShrinkage ? <span className="flex items-center gap-1 text-destructive text-xs"><TrendingDown className="h-3.5 w-3.5" />Yes</span> : <span className="text-muted-foreground text-xs">No</span>}</TableCell>
                        <TableCell>{cohort.abnormalGrowth ? <span className="flex items-center gap-1 text-orange-400 text-xs"><TrendingUp className="h-3.5 w-3.5" />Yes</span> : <span className="text-muted-foreground text-xs">No</span>}</TableCell>
                        <TableCell><span className={`text-xs font-semibold uppercase ${RISK_FLAG_COLORS[cohort.riskFlag] || ""}`}>{cohort.riskFlag}</span></TableCell>
                      </TableRow>
                    ))
                  }
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* ─── TRENDS ─── */}
        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">National Enrollment Trend (2021–2024)</CardTitle><CardDescription>Primary enrollment (blue) and Integrity Index (green dashed) over 10 terms.</CardDescription></CardHeader>
            <CardContent>{loadingTrends ? <Skeleton className="h-24 w-full" /> : trends && <MiniTrendChart data={trends} />}</CardContent>
          </Card>
          <Card>
            <div className="p-4 border-b bg-card/50"><h3 className="font-semibold">Term-by-Term Data</h3></div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow><TableHead>Period</TableHead><TableHead className="text-right">Total</TableHead><TableHead className="text-right">Primary</TableHead><TableHead className="text-right">Secondary</TableHead><TableHead className="text-right">Anomalies</TableHead><TableHead className="text-right">Integrity</TableHead><TableHead>Trend</TableHead></TableRow></TableHeader>
                <TableBody>
                  {loadingTrends ? Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-6 w-full" /></TableCell></TableRow>) :
                    trends?.map((t, i) => {
                      const prev = trends[i - 1];
                      const delta = prev ? t.totalEnrollment - prev.totalEnrollment : 0;
                      return (
                        <TableRow key={t.period}>
                          <TableCell className="font-mono font-medium">{t.period}</TableCell>
                          <TableCell className="text-right font-mono text-sm">{formatNumber(t.totalEnrollment)}</TableCell>
                          <TableCell className="text-right font-mono text-sm text-muted-foreground">{formatNumber(t.primaryEnrollment)}</TableCell>
                          <TableCell className="text-right font-mono text-sm text-muted-foreground">{formatNumber(t.secondaryEnrollment)}</TableCell>
                          <TableCell className="text-right"><span className={`font-mono text-sm ${t.anomalyCount > 300 ? "text-destructive" : t.anomalyCount > 250 ? "text-amber-400" : "text-muted-foreground"}`}>{t.anomalyCount}</span></TableCell>
                          <TableCell className="text-right"><div className="flex items-center justify-end gap-2"><div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden"><div className={`h-full ${t.integrityScore > 80 ? "bg-emerald-500" : t.integrityScore > 70 ? "bg-amber-500" : "bg-destructive"}`} style={{ width: `${t.integrityScore}%` }} /></div><span className="font-mono text-sm">{t.integrityScore.toFixed(1)}</span></div></TableCell>
                          <TableCell>{i > 0 && <span className={`flex items-center gap-1 text-xs ${delta > 0 ? "text-emerald-400" : "text-destructive"}`}>{delta > 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}{delta > 0 ? "+" : ""}{(delta / 1000).toFixed(1)}k</span>}</TableCell>
                        </TableRow>
                      );
                    })
                  }
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* ─── RULES ENGINE ─── */}
        <TabsContent value="rules" className="space-y-4">
          <Card>
            <div className="p-4 border-b flex flex-wrap justify-between items-center gap-3 bg-card/50">
              <div><h3 className="font-semibold">Validation Rules Engine</h3><p className="text-xs text-muted-foreground mt-0.5">Activate, pause, edit thresholds, or delete rules. Create new rules in Draft status for review before activation.</p></div>
              <CreateRuleDialog onMutate={invalidateAll} />
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Rule Name</TableHead><TableHead>Category</TableHead><TableHead>Threshold</TableHead><TableHead>Method</TableHead><TableHead className="text-right">Triggers</TableHead><TableHead>Status</TableHead><TableHead>Last Triggered</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {loadingRules ? Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={9}><Skeleton className="h-6 w-full" /></TableCell></TableRow>) :
                    validationRules?.map(rule => (
                      <TableRow key={rule.ruleId} className={rule.status === "paused" ? "opacity-60" : rule.status === "draft" ? "opacity-50 bg-muted/20" : ""}>
                        <TableCell className="font-mono text-xs text-muted-foreground">{rule.ruleId}</TableCell>
                        <TableCell>
                          <div className="font-medium text-sm">{rule.ruleName}</div>
                          <div className="text-xs text-muted-foreground mt-0.5 max-w-[220px] truncate" title={rule.description}>{rule.description}</div>
                        </TableCell>
                        <TableCell><Badge variant="outline" className="text-xs capitalize">{rule.ruleCategory}</Badge></TableCell>
                        <TableCell className="text-xs font-mono text-amber-400 max-w-[160px]">{rule.threshold}</TableCell>
                        <TableCell><span className={`text-xs font-mono px-1.5 py-0.5 rounded border ${METHOD_COLORS[rule.detectionMethod] || ""}`}>{rule.detectionMethod}</span></TableCell>
                        <TableCell className="text-right font-mono"><span className={rule.triggerCount > 1000 ? "text-destructive font-bold" : rule.triggerCount > 100 ? "text-amber-400" : ""}>{formatNumber(rule.triggerCount)}</span></TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <Activity className={`h-3 w-3 ${rule.status === "active" ? "text-emerald-400" : rule.status === "paused" ? "text-amber-400" : "text-muted-foreground"}`} />
                            <span className={`text-xs capitalize ${rule.status === "active" ? "text-emerald-400" : rule.status === "paused" ? "text-amber-400" : "text-muted-foreground"}`}>{rule.status}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{rule.lastTriggered ? new Date(rule.lastTriggered).toLocaleDateString() : "—"}</TableCell>
                        <TableCell><RuleActions rule={rule} onMutate={invalidateAll} /></TableCell>
                      </TableRow>
                    ))
                  }
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* ─── INTEGRITY SCORES ─── */}
        <TabsContent value="scores" className="space-y-4">
          <Card>
            <div className="p-4 border-b flex flex-wrap justify-between items-center gap-3 bg-card/50">
              <h3 className="font-semibold">Integrity Score Dashboard</h3>
              <Select value={scoreEntityType} onValueChange={setScoreEntityType}><SelectTrigger className="w-[160px] h-8 text-xs"><SelectValue placeholder="Entity Type" /></SelectTrigger><SelectContent><SelectItem value="all">All Entities</SelectItem><SelectItem value="county">County Level</SelectItem><SelectItem value="school">School Level</SelectItem></SelectContent></Select>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow><TableHead>Entity</TableHead><TableHead>Type</TableHead><TableHead>Score (0–100)</TableHead><TableHead className="text-right">Anomalies</TableHead><TableHead>Confidence</TableHead><TableHead>Last Validated</TableHead></TableRow></TableHeader>
                <TableBody>
                  {loadingScores ? Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={6}><Skeleton className="h-6 w-full" /></TableCell></TableRow>) :
                    integrityScores?.map(score => (
                      <TableRow key={score.entityId}>
                        <TableCell className="font-medium">{score.entityName}</TableCell>
                        <TableCell><Badge variant="outline" className="text-xs uppercase">{score.entityType}</Badge></TableCell>
                        <TableCell><div className="flex items-center gap-2"><div className="w-28 h-2 bg-secondary rounded-full overflow-hidden"><div className={`h-full rounded-full ${score.score > 80 ? "bg-emerald-500" : score.score > 50 ? "bg-amber-500" : "bg-destructive"}`} style={{ width: `${score.score}%` }} /></div><span className={`font-mono font-bold text-sm ${score.score > 80 ? "text-emerald-400" : score.score > 50 ? "text-amber-400" : "text-destructive"}`}>{score.score}</span></div></TableCell>
                        <TableCell className="text-right font-mono text-sm">{(score as any).anomalyCount ?? "—"}</TableCell>
                        <TableCell><StatusBadge status={score.confidence as any} /></TableCell>
                        <TableCell className="text-sm text-muted-foreground">{new Date(score.lastValidated).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))
                  }
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* ─── AUDIT LOG ─── */}
        <TabsContent value="audit-log" className="space-y-4">
          <AuditLogTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Audit log tab — live feed of all write operations
// ─────────────────────────────────────────────────────────────────────────────

function AuditLogTab() {
  const { data: log, isLoading } = useGetEnrollmentAnomalies(undefined, {
    query: {
      queryKey: ["enrollment-audit-log"],
      queryFn: async () => {
        const res = await fetch("/api/enrollment/audit-log");
        return res.json();
      },
      refetchInterval: 5000,
    }
  }) as any;

  const [auditData, setAuditData] = React.useState<any[]>([]);
  React.useEffect(() => {
    const poll = () => fetch("/api/enrollment/audit-log").then(r => r.json()).then(setAuditData).catch(() => {});
    poll();
    const id = setInterval(poll, 5000);
    return () => clearInterval(id);
  }, []);

  const OPERATION_LABELS: Record<string, { label: string; color: string }> = {
    "PATCH_STATUS": { label: "Status Updated", color: "text-amber-400" },
    "ESCALATE": { label: "Escalated to Audit", color: "text-rose-400" },
    "RESOLVE_DUPLICATE": { label: "Duplicate Resolved", color: "text-blue-400" },
    "CREATE_RULE": { label: "Rule Created", color: "text-emerald-400" },
    "UPDATE_RULE": { label: "Rule Updated", color: "text-amber-400" },
    "DELETE_RULE": { label: "Rule Deleted", color: "text-destructive" },
  };

  return (
    <Card>
      <div className="p-4 border-b bg-card/50">
        <h3 className="font-semibold">Audit Log</h3>
        <p className="text-xs text-muted-foreground mt-0.5">Real-time record of all write operations performed in this module. Auto-refreshes every 5 seconds.</p>
      </div>
      {auditData.length === 0 ? (
        <div className="p-12 text-center text-muted-foreground text-sm">
          <ClipboardList className="h-8 w-8 mx-auto mb-3 opacity-30" />
          <p>No write operations recorded yet.</p>
          <p className="text-xs mt-1">Update an anomaly status, resolve a duplicate, or create a rule to see entries here.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>Timestamp</TableHead><TableHead>Operation</TableHead><TableHead>Entity Type</TableHead><TableHead>Entity ID</TableHead><TableHead>Performed By</TableHead><TableHead>Change Summary</TableHead></TableRow></TableHeader>
            <TableBody>
              {auditData.map((entry: any) => {
                const opMeta = OPERATION_LABELS[entry.operation] || { label: entry.operation, color: "text-muted-foreground" };
                const beforeStatus = (entry.before as any)?.status;
                const afterStatus = (entry.after as any)?.status;
                return (
                  <TableRow key={entry.id}>
                    <TableCell className="text-xs font-mono text-muted-foreground whitespace-nowrap">{new Date(entry.timestamp).toLocaleString()}</TableCell>
                    <TableCell><span className={`text-xs font-semibold ${opMeta.color}`}>{opMeta.label}</span></TableCell>
                    <TableCell><Badge variant="outline" className="text-xs capitalize">{entry.entityType}</Badge></TableCell>
                    <TableCell className="font-mono text-xs">{entry.entityId}</TableCell>
                    <TableCell className="text-sm">{entry.changedBy}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {beforeStatus && afterStatus && beforeStatus !== afterStatus
                        ? <span>{beforeStatus.replace(/-/g, " ")} → <strong className={`${STATUS_COLORS[afterStatus] || ""} px-1 rounded`}>{afterStatus.replace(/-/g, " ")}</strong></span>
                        : entry.operation === "CREATE_RULE" ? `Created: ${(entry.after as any)?.ruleName}`
                        : entry.operation === "DELETE_RULE" ? `Deleted: ${(entry.before as any)?.ruleName}`
                        : entry.operation === "RESOLVE_DUPLICATE" ? `Resolution: ${(entry.after as any)?.resolution}`
                        : entry.operation === "ESCALATE" ? `Case created: ${(entry.after as any)?.escalatedCaseId || (entry.after as any)?.caseId}`
                        : "—"
                      }
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </Card>
  );
}
