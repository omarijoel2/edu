import React, { useState, useEffect } from "react";
import { useSection } from "@/hooks/use-section";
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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  ShieldAlert, Users, Percent, AlertCircle, Download, GitMerge,
  BookOpen, TrendingUp, TrendingDown, CheckCircle2, XCircle, AlertTriangle,
  Settings2, Activity, MoreHorizontal, ArrowUpRight, Trash2, Play, Pause,
  Plus, ClipboardList, Loader2, Eye, Search, Filter, RefreshCw,
  ChevronDown, ChevronRight, MapPin, Calendar, Fingerprint, Zap,
  ArrowRight, Circle, CheckCircle, Clock, FileSearch,
} from "lucide-react";
import { formatNumber } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers & constants
// ─────────────────────────────────────────────────────────────────────────────

const RISK_CONFIG = {
  high:   { color: "text-red-400",     bg: "bg-red-500/10",    border: "border-red-500/30",   dot: "bg-red-400" },
  medium: { color: "text-amber-400",   bg: "bg-amber-500/10",  border: "border-amber-500/30", dot: "bg-amber-400" },
  low:    { color: "text-emerald-400", bg: "bg-emerald-500/10",border: "border-emerald-500/30",dot: "bg-emerald-400" },
};

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  "flagged":              { label: "Flagged",             color: "text-red-400",     bg: "bg-red-500/10",     icon: <AlertCircle className="h-3 w-3" /> },
  "under-investigation":  { label: "Investigating",       color: "text-orange-400",  bg: "bg-orange-500/10",  icon: <FileSearch className="h-3 w-3" /> },
  "under-review":         { label: "Under Review",        color: "text-amber-400",   bg: "bg-amber-500/10",   icon: <Eye className="h-3 w-3" /> },
  "resolved":             { label: "Resolved",            color: "text-emerald-400", bg: "bg-emerald-500/10", icon: <CheckCircle className="h-3 w-3" /> },
  "escalated":            { label: "Escalated",           color: "text-rose-400",    bg: "bg-rose-500/10",    icon: <ArrowUpRight className="h-3 w-3" /> },
};

const METHOD_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  "z-score":     { label: "Z-Score",      color: "text-blue-400",   bg: "bg-blue-500/10 border border-blue-500/30" },
  "iqr":         { label: "IQR",          color: "text-purple-400", bg: "bg-purple-500/10 border border-purple-500/30" },
  "rule-based":  { label: "Rule-Based",   color: "text-amber-400",  bg: "bg-amber-500/10 border border-amber-500/30" },
  "cross-system":{ label: "Cross-System", color: "text-cyan-400",   bg: "bg-cyan-500/10 border border-cyan-500/30" },
};

const RESOLUTION_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  "Confirmed Duplicate":        { label: "Confirmed Duplicate",   color: "text-red-400",     bg: "bg-red-500/10" },
  "False Positive — Cleared":   { label: "False Positive",        color: "text-emerald-400", bg: "bg-emerald-500/10" },
  "Merged":                     { label: "Merged",                color: "text-blue-400",    bg: "bg-blue-500/10" },
  "Needs Further Review":       { label: "Needs Review",          color: "text-amber-400",   bg: "bg-amber-500/10" },
  "Under Review":               { label: "Under Review",          color: "text-amber-400",   bg: "bg-amber-500/10" },
  "Potential Duplicate":        { label: "Potential Duplicate",   color: "text-orange-400",  bg: "bg-orange-500/10" },
};

const STATUS_TRANSITIONS: Record<string, { label: string; value: string; className: string }[]> = {
  "flagged":             [{ label: "Begin Investigation", value: "under-investigation", className: "text-orange-400" }, { label: "Mark Resolved",  value: "resolved", className: "text-emerald-400" }],
  "under-investigation": [{ label: "Move to Review",     value: "under-review",        className: "text-amber-400" },  { label: "Mark Resolved",  value: "resolved", className: "text-emerald-400" }],
  "under-review":        [{ label: "Mark Resolved",       value: "resolved",            className: "text-emerald-400" }],
  "escalated":           [{ label: "Mark Resolved",       value: "resolved",            className: "text-emerald-400" }],
  "resolved":            [],
};

// ─────────────────────────────────────────────────────────────────────────────
// StatusPill
// ─────────────────────────────────────────────────────────────────────────────

function StatusPill({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] ?? { label: status, color: "text-muted-foreground", bg: "bg-muted", icon: null };
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full", cfg.bg, cfg.color)}>
      {cfg.icon}{cfg.label}
    </span>
  );
}

function MethodPill({ method }: { method: string }) {
  const cfg = METHOD_CONFIG[method] ?? { label: method, color: "text-muted-foreground", bg: "bg-muted" };
  return <span className={cn("text-xs font-mono px-1.5 py-0.5 rounded", cfg.bg, cfg.color)}>{cfg.label}</span>;
}

function RiskDot({ risk }: { risk: string }) {
  const cfg = RISK_CONFIG[risk as keyof typeof RISK_CONFIG] ?? { dot: "bg-muted", color: "text-muted-foreground" };
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide", cfg.color)}>
      <span className={cn("h-2 w-2 rounded-full", cfg.dot)} />{risk}
    </span>
  );
}

function CrossIcon({ status }: { status: string }) {
  if (status === "pass") return <div className="flex items-center gap-1 text-emerald-400"><CheckCircle2 className="h-4 w-4" /><span className="text-xs font-medium">Pass</span></div>;
  if (status === "warning") return <div className="flex items-center gap-1 text-amber-400"><AlertTriangle className="h-4 w-4" /><span className="text-xs font-medium">Warning</span></div>;
  return <div className="flex items-center gap-1 text-red-400"><XCircle className="h-4 w-4" /><span className="text-xs font-medium">Fail</span></div>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Anomaly row — expandable detail panel
// ─────────────────────────────────────────────────────────────────────────────

function AnomalyRow({ anomaly, onMutate }: { anomaly: any; onMutate: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [escalateOpen, setEscalateOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [priority, setPriority] = useState("high");
  const [assignedTo, setAssignedTo] = useState("");

  const updateStatus = useUpdateEnrollmentAnomalyStatus();
  const escalate = useEscalateEnrollmentAnomaly();

  const transitions = STATUS_TRANSITIONS[anomaly.status] ?? [];
  const canEscalate = anomaly.riskLevel === "high" && !["escalated", "resolved"].includes(anomaly.status);

  const handleStatusChange = (newStatus: string) => {
    updateStatus.mutate(
      { id: anomaly.id, data: { status: newStatus as any, updatedBy: "Principal Secretary" } },
      {
        onSuccess: () => { toast({ title: "Status updated", description: `${anomaly.schoolName} → ${STATUS_CONFIG[newStatus]?.label ?? newStatus}` }); onMutate(); },
        onError: () => toast({ title: "Update failed", variant: "destructive" }),
      }
    );
  };

  const handleEscalate = () => {
    if (!reason.trim()) return;
    escalate.mutate(
      { id: anomaly.id, data: { reason, priority: priority as any, assignedTo: assignedTo || undefined } },
      {
        onSuccess: (data: any) => {
          toast({ title: "Escalated to Audit Module", description: `Case ${data.caseId} created.` });
          setEscalateOpen(false); setReason(""); setAssignedTo(""); onMutate();
        },
        onError: () => toast({ title: "Escalation failed", variant: "destructive" }),
      }
    );
  };

  const riskCfg = RISK_CONFIG[anomaly.riskLevel as keyof typeof RISK_CONFIG] ?? RISK_CONFIG.low;

  return (
    <>
      <TableRow
        className={cn(
          "group cursor-pointer transition-colors",
          anomaly.status === "resolved" ? "opacity-50" : "",
          anomaly.status === "escalated" ? "bg-rose-500/5" : "",
          anomaly.riskLevel === "high" && anomaly.status !== "resolved" ? "border-l-2 border-l-red-500" : "",
          expanded ? "bg-muted/30" : "hover:bg-muted/20"
        )}
        onClick={() => setExpanded(e => !e)}
      >
        {/* Expand chevron */}
        <TableCell className="w-8 pr-0 pl-3">
          <ChevronRight className={cn("h-3.5 w-3.5 text-muted-foreground transition-transform", expanded && "rotate-90")} />
        </TableCell>

        {/* School */}
        <TableCell>
          <div className="font-medium text-sm leading-tight">{anomaly.schoolName}</div>
          <div className="flex items-center gap-2 mt-0.5">
            {anomaly.nemisCode && <span className="text-xs font-mono text-muted-foreground">{anomaly.nemisCode}</span>}
            {anomaly.escalatedCaseId && <span className="text-xs font-mono text-rose-400">↗ {anomaly.escalatedCaseId}</span>}
          </div>
        </TableCell>

        {/* Location */}
        <TableCell>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3 w-3 shrink-0" />{anomaly.county}
          </div>
          <div className="text-xs text-muted-foreground/60 mt-0.5 pl-4">{anomaly.subcounty}</div>
        </TableCell>

        {/* Type */}
        <TableCell className="text-xs text-muted-foreground max-w-[140px]">{anomaly.anomalyType}</TableCell>

        {/* Method */}
        <TableCell><MethodPill method={anomaly.detectionMethod} /></TableCell>

        {/* Change */}
        <TableCell>
          <div className="flex flex-col items-end gap-0.5">
            <span className={cn("text-sm font-bold font-mono", anomaly.changePercent > 0 ? "text-emerald-400" : "text-red-400")}>
              {anomaly.changePercent > 0 ? "+" : ""}{anomaly.changePercent}%
            </span>
            {anomaly.zScore != null && (
              <span className={cn("text-xs font-mono", Math.abs(anomaly.zScore) > 3 ? "text-red-400 font-bold" : "text-muted-foreground")}>
                z={anomaly.zScore?.toFixed(2)}
              </span>
            )}
          </div>
        </TableCell>

        {/* Risk */}
        <TableCell><RiskDot risk={anomaly.riskLevel} /></TableCell>

        {/* Status */}
        <TableCell><StatusPill status={anomaly.status} /></TableCell>

        {/* Actions — stop row click propagation */}
        <TableCell onClick={e => e.stopPropagation()}>
          {anomaly.status === "resolved" ? (
            <span className="text-xs text-muted-foreground">—</span>
          ) : (
            <div className="flex items-center gap-1">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100" disabled={updateStatus.isPending}>
                    {updateStatus.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MoreHorizontal className="h-3.5 w-3.5" />}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuLabel className="text-xs text-muted-foreground">Change Status</DropdownMenuLabel>
                  {transitions.map(t => (
                    <DropdownMenuItem key={t.value} onClick={() => handleStatusChange(t.value)} className={t.className}>
                      <ArrowRight className="h-3.5 w-3.5 mr-2 opacity-60" />{t.label}
                    </DropdownMenuItem>
                  ))}
                  {canEscalate && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setEscalateOpen(true)} className="text-rose-400 focus:text-rose-400 focus:bg-rose-500/10">
                        <ArrowUpRight className="h-3.5 w-3.5 mr-2" />Escalate to Audit
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </TableCell>
      </TableRow>

      {/* Expanded detail row */}
      {expanded && (
        <TableRow className="bg-muted/20 hover:bg-muted/20">
          <TableCell colSpan={9} className="py-0">
            <div className="py-3 pl-8 pr-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                <div>
                  <div className="text-muted-foreground uppercase tracking-wider mb-1 font-semibold">Enrollment</div>
                  <div className="font-mono">{formatNumber(anomaly.currentEnrollment)} <span className="text-muted-foreground">(current)</span></div>
                  <div className="font-mono text-muted-foreground">{formatNumber(anomaly.previousEnrollment)} (prior)</div>
                </div>
                <div>
                  <div className="text-muted-foreground uppercase tracking-wider mb-1 font-semibold">Rule Triggered</div>
                  <div className="font-mono text-amber-400">{anomaly.ruleTriggered || "—"}</div>
                </div>
                <div>
                  <div className="text-muted-foreground uppercase tracking-wider mb-1 font-semibold">Flagged Date</div>
                  <div className="flex items-center gap-1"><Calendar className="h-3 w-3 text-muted-foreground" />{anomaly.flaggedDate}</div>
                </div>
                <div>
                  <div className="text-muted-foreground uppercase tracking-wider mb-1 font-semibold">Assigned To</div>
                  <div>{anomaly.assignee || <span className="text-muted-foreground italic">Unassigned</span>}</div>
                  {anomaly.notes && <div className="mt-1 text-muted-foreground italic">"{anomaly.notes}"</div>}
                </div>
              </div>
              {anomaly.updatedAt && (
                <div className="mt-2 pt-2 border-t border-border/50 text-xs text-muted-foreground">
                  Last updated {new Date(anomaly.updatedAt).toLocaleString()} by {anomaly.updatedBy}
                </div>
              )}
            </div>
          </TableCell>
        </TableRow>
      )}

      {/* Escalate dialog */}
      <Dialog open={escalateOpen} onOpenChange={setEscalateOpen}>
        <DialogContent className="max-w-md" onClick={e => e.stopPropagation()}>
          <DialogHeader>
            <div className="flex items-center gap-2 text-rose-400 mb-1">
              <ArrowUpRight className="h-5 w-5" />
              <span className="text-sm font-semibold uppercase tracking-wider">Escalate to Audit Module</span>
            </div>
            <DialogTitle className="text-base">{anomaly.schoolName}</DialogTitle>
            <DialogDescription className="text-xs">
              {anomaly.nemisCode} · {anomaly.county}, {anomaly.subcounty} · {anomaly.anomalyType}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Reason for escalation <span className="text-destructive">*</span></Label>
              <Textarea placeholder="Describe why this requires formal investigation..." value={reason} onChange={e => setReason(e.target.value)} rows={3} className="text-sm resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Priority</Label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Assign to</Label>
                <Input className="h-8 text-xs" placeholder="Name or team..." value={assignedTo} onChange={e => setAssignedTo(e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" onClick={() => setEscalateOpen(false)}>Cancel</Button>
            <Button size="sm" className="bg-rose-600 hover:bg-rose-700 gap-2" disabled={!reason.trim() || escalate.isPending} onClick={handleEscalate}>
              {escalate.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowUpRight className="h-3.5 w-3.5" />}
              Escalate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Duplicate resolution
// ─────────────────────────────────────────────────────────────────────────────

function DuplicateRow({ dup, onMutate }: { dup: any; onMutate: () => void }) {
  const resolve = useResolveEnrollmentDuplicate();
  const isClosed = ["False Positive — Cleared", "Merged"].includes(dup.status);

  const handleResolve = (resolution: string) => {
    resolve.mutate(
      { id: dup.id, data: { resolution: resolution as any, resolvedBy: "Principal Secretary" } },
      {
        onSuccess: () => { toast({ title: "Record resolved", description: `${dup.learnerName} — ${resolution}` }); onMutate(); },
        onError: () => toast({ title: "Resolution failed", variant: "destructive" }),
      }
    );
  };

  const cfg = RESOLUTION_CONFIG[dup.status] ?? { color: "text-muted-foreground", bg: "bg-muted", label: dup.status };

  return (
    <TableRow className={cn("group", isClosed && "opacity-50")}>
      <TableCell>
        <div className="font-medium text-sm">{dup.learnerName}</div>
        <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1"><Fingerprint className="h-3 w-3" />{dup.matchBasis}</div>
      </TableCell>
      <TableCell>
        <div className="text-xs">{dup.schoolA}</div>
        <div className="text-xs text-muted-foreground">↓</div>
        <div className="text-xs">{dup.schoolB}</div>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" />{dup.county}</div>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
            <div
              className={cn("h-full", dup.confidenceScore >= 90 ? "bg-red-500" : dup.confidenceScore >= 75 ? "bg-amber-500" : "bg-primary")}
              style={{ width: `${dup.confidenceScore}%` }}
            />
          </div>
          <span className="text-xs font-mono font-bold">{dup.confidenceScore}%</span>
        </div>
      </TableCell>
      <TableCell>
        <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", cfg.bg, cfg.color)}>{cfg.label}</span>
      </TableCell>
      <TableCell className="text-xs text-muted-foreground">{dup.resolvedBy || "—"}</TableCell>
      <TableCell>
        {isClosed ? (
          <CheckCircle className="h-4 w-4 text-emerald-400/50" />
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-7 text-xs gap-1 opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100" disabled={resolve.isPending}>
                {resolve.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : "Resolve"}
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel className="text-xs text-muted-foreground">Select resolution</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleResolve("confirmed")} className="text-red-400 focus:text-red-400 focus:bg-red-500/10">
                Confirm as Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleResolve("merged")}>
                Merge Records
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleResolve("false-positive")} className="text-emerald-400 focus:text-emerald-400 focus:bg-emerald-500/10">
                Dismiss — False Positive
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleResolve("needs-review")}>
                Flag for Further Review
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </TableCell>
    </TableRow>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Create rule dialog
// ─────────────────────────────────────────────────────────────────────────────

function CreateRuleDialog({ onMutate }: { onMutate: () => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ ruleName: "", ruleCategory: "growth", description: "", threshold: "", detectionMethod: "rule-based" });
  const create = useCreateEnrollmentValidationRule();

  const handleCreate = () => {
    create.mutate(
      { data: form as any },
      {
        onSuccess: (rule: any) => {
          toast({ title: "Rule created", description: `"${rule.ruleName}" added as draft — activate it to enable detection.` });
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
        <Button size="sm" className="h-8 gap-1.5"><Plus className="h-3.5 w-3.5" />New Rule</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Validation Rule</DialogTitle>
          <DialogDescription>New rules start in Draft status and must be activated manually before they run.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-1">
          <div className="space-y-1.5">
            <Label className="text-xs">Rule Name <span className="text-destructive">*</span></Label>
            <Input placeholder="e.g. ASAL County Growth Spike Detector" value={form.ruleName} onChange={e => setForm(f => ({ ...f, ruleName: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Category</Label>
              <Select value={form.ruleCategory} onValueChange={v => setForm(f => ({ ...f, ruleCategory: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["growth","capacity","teacher","registry","duplication"].map(c => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Detection Method</Label>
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
            <Label className="text-xs">Threshold <span className="text-destructive">*</span></Label>
            <Input placeholder="e.g. > 200% term-on-term growth" value={form.threshold} onChange={e => setForm(f => ({ ...f, threshold: e.target.value }))} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Description <span className="text-destructive">*</span></Label>
            <Textarea placeholder="What does this rule detect and why is it important?" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} className="resize-none text-sm" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
          <Button size="sm" disabled={!form.ruleName || !form.description || !form.threshold || create.isPending} onClick={handleCreate}>
            {create.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />}Create Draft Rule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Rule row
// ─────────────────────────────────────────────────────────────────────────────

function RuleRow({ rule, onMutate }: { rule: any; onMutate: () => void }) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const updateRule = useUpdateEnrollmentValidationRule();
  const deleteRule = useDeleteEnrollmentValidationRule();

  const handleToggle = () => {
    const s = rule.status === "active" ? "paused" : "active";
    updateRule.mutate({ id: rule.ruleId, data: { status: s } }, {
      onSuccess: () => { toast({ title: `Rule ${s}`, description: rule.ruleName }); onMutate(); },
      onError: () => toast({ title: "Update failed", variant: "destructive" }),
    });
  };
  const handleActivate = () => updateRule.mutate({ id: rule.ruleId, data: { status: "active" } }, {
    onSuccess: () => { toast({ title: "Rule activated", description: rule.ruleName }); onMutate(); },
    onError: () => toast({ title: "Activation failed", variant: "destructive" }),
  });
  const handleDelete = () => deleteRule.mutate({ id: rule.ruleId }, {
    onSuccess: () => { toast({ title: "Rule deleted" }); setDeleteOpen(false); onMutate(); },
    onError: () => toast({ title: "Delete failed", variant: "destructive" }),
  });

  const STATUS_STYLE = { active: "text-emerald-400", paused: "text-amber-400", draft: "text-muted-foreground" };

  return (
    <>
      <TableRow className={cn("group", rule.status !== "active" && "opacity-60")}>
        <TableCell className="font-mono text-xs text-muted-foreground w-16">{rule.ruleId}</TableCell>
        <TableCell>
          <div className="font-medium text-sm">{rule.ruleName}</div>
          <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{rule.description}</div>
        </TableCell>
        <TableCell><Badge variant="outline" className="text-xs capitalize">{rule.ruleCategory}</Badge></TableCell>
        <TableCell><MethodPill method={rule.detectionMethod} /></TableCell>
        <TableCell className="text-xs font-mono text-amber-400 max-w-[160px] truncate" title={rule.threshold}>{rule.threshold}</TableCell>
        <TableCell className="text-right">
          <span className={cn("font-mono text-sm", rule.triggerCount > 1000 ? "text-red-400 font-bold" : rule.triggerCount > 100 ? "text-amber-400" : "text-muted-foreground")}>
            {formatNumber(rule.triggerCount)}
          </span>
        </TableCell>
        <TableCell>
          <div className="flex items-center gap-1.5">
            <span className={cn("h-1.5 w-1.5 rounded-full", rule.status === "active" ? "bg-emerald-400" : rule.status === "paused" ? "bg-amber-400" : "bg-muted-foreground")} />
            <span className={cn("text-xs capitalize", STATUS_STYLE[rule.status as keyof typeof STATUS_STYLE] || "text-muted-foreground")}>{rule.status}</span>
          </div>
        </TableCell>
        <TableCell className="text-xs text-muted-foreground">{rule.lastTriggered ? new Date(rule.lastTriggered).toLocaleDateString("en-KE", { day: "numeric", month: "short" }) : "—"}</TableCell>
        <TableCell>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {rule.status === "draft" ? (
              <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-emerald-400 hover:bg-emerald-500/10" onClick={handleActivate} disabled={updateRule.isPending}>
                {updateRule.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <><Play className="h-3 w-3 mr-1" />Activate</>}
              </Button>
            ) : (
              <Button
                variant="ghost" size="sm"
                className={cn("h-7 px-2 text-xs", rule.status === "active" ? "text-amber-400 hover:bg-amber-500/10" : "text-emerald-400 hover:bg-emerald-500/10")}
                onClick={handleToggle} disabled={updateRule.isPending}
              >
                {updateRule.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : rule.status === "active" ? <><Pause className="h-3 w-3 mr-1" />Pause</> : <><Play className="h-3 w-3 mr-1" />Resume</>}
              </Button>
            )}
            <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-red-400 hover:bg-red-500/10" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </TableCell>
      </TableRow>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Delete Rule</DialogTitle><DialogDescription>Permanently remove <strong>{rule.ruleName}</strong>? This cannot be undone.</DialogDescription></DialogHeader>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" size="sm" disabled={deleteRule.isPending} onClick={handleDelete}>
              {deleteRule.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />}Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Trend chart
// ─────────────────────────────────────────────────────────────────────────────

function TrendChart({ data }: { data: any[] }) {
  if (!data.length) return null;
  const W = 760; const H = 120; const P = { t: 10, r: 12, b: 28, l: 12 };
  const cW = W - P.l - P.r; const cH = H - P.t - P.b;
  const maxE = Math.max(...data.map(d => d.totalEnrollment));
  const minE = Math.min(...data.map(d => d.totalEnrollment));
  const rE = maxE - minE || 1;
  const x = (i: number) => P.l + (i / (data.length - 1)) * cW;
  const yE = (v: number) => P.t + (1 - (v - minE) / rE) * cH;
  const yS = (v: number) => P.t + (1 - (v - 60) / 40) * cH;
  const enrPts = data.map((d, i) => `${x(i)},${yE(d.totalEnrollment)}`).join(" ");
  const scrPts = data.map((d, i) => `${x(i)},${yS(d.integrityScore)}`).join(" ");
  const enrArea = `M ${data.map((d, i) => `${x(i)},${yE(d.totalEnrollment)}`).join(" L ")} L ${x(data.length - 1)},${P.t + cH} L ${P.l},${P.t + cH} Z`;

  return (
    <div className="space-y-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 140 }}>
        <defs>
          <linearGradient id="enrGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.25" />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map(t => (
          <line key={t} x1={P.l} y1={P.t + t * cH} x2={P.l + cW} y2={P.t + t * cH} stroke="hsl(var(--border))" strokeWidth="0.5" strokeDasharray="3 3" />
        ))}
        {/* Enrollment area */}
        <path d={enrArea} fill="url(#enrGrad)" />
        <polyline points={enrPts} fill="none" stroke="hsl(var(--primary))" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Integrity score line */}
        <polyline points={scrPts} fill="none" stroke="#10b981" strokeWidth="1.5" strokeDasharray="5 3" strokeLinejoin="round" />
        {/* Data points */}
        {data.map((d, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={yE(d.totalEnrollment)} r="3.5" fill="hsl(var(--primary))" />
            <circle cx={x(i)} cy={yE(d.totalEnrollment)} r="6" fill="hsl(var(--primary))" opacity="0" className="hover:opacity-20 cursor-pointer" />
          </g>
        ))}
        {/* X axis labels */}
        {data.map((d, i) => (
          i % 2 === 0 && <text key={i} x={x(i)} y={H - 2} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="8">{d.period}</text>
        ))}
      </svg>
      <div className="flex items-center gap-5 text-xs text-muted-foreground pl-3">
        <div className="flex items-center gap-1.5"><div className="h-0.5 w-5 bg-primary rounded" />Total Enrollment</div>
        <div className="flex items-center gap-1.5"><div className="h-0.5 w-5 bg-emerald-500 rounded" style={{ borderStyle: "dashed", borderWidth: "0 0 1.5px" }} />Integrity Index (60–100)</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Audit log
// ─────────────────────────────────────────────────────────────────────────────

function AuditLogTab() {
  const [log, setLog] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const poll = () => fetch("/api/enrollment/audit-log").then(r => r.json()).then(d => { setLog(d); setLoading(false); }).catch(() => setLoading(false));
    poll();
    const id = setInterval(poll, 5000);
    return () => clearInterval(id);
  }, []);

  const OP_META: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    "PATCH_STATUS":    { label: "Status Updated",      color: "text-amber-400",   icon: <ArrowRight className="h-3 w-3" /> },
    "ESCALATE":        { label: "Escalated to Audit",  color: "text-rose-400",    icon: <ArrowUpRight className="h-3 w-3" /> },
    "RESOLVE_DUPLICATE":{ label: "Duplicate Resolved", color: "text-blue-400",    icon: <CheckCircle className="h-3 w-3" /> },
    "CREATE_RULE":     { label: "Rule Created",        color: "text-emerald-400", icon: <Plus className="h-3 w-3" /> },
    "UPDATE_RULE":     { label: "Rule Updated",        color: "text-amber-400",   icon: <Settings2 className="h-3 w-3" /> },
    "DELETE_RULE":     { label: "Rule Deleted",        color: "text-red-400",     icon: <Trash2 className="h-3 w-3" /> },
  };

  return (
    <Card>
      <div className="p-4 border-b bg-card/50 flex items-center justify-between">
        <div>
          <h3 className="font-semibold flex items-center gap-2"><ClipboardList className="h-4 w-4 text-muted-foreground" />Audit Log</h3>
          <p className="text-xs text-muted-foreground mt-0.5">All write operations — auto-refreshes every 5 seconds.</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <RefreshCw className="h-3 w-3 animate-spin" style={{ animationDuration: "3s" }} />Live
        </div>
      </div>
      {loading ? (
        <div className="p-6 space-y-2">{Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
      ) : log.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground">
          <ClipboardList className="h-10 w-10 mx-auto mb-3 opacity-20" />
          <p className="text-sm">No write operations yet.</p>
          <p className="text-xs mt-1">Update an anomaly status, resolve a duplicate, or create a rule.</p>
        </div>
      ) : (
        <div className="divide-y divide-border/50">
          {log.map((entry: any) => {
            const meta = OP_META[entry.operation] ?? { label: entry.operation, color: "text-muted-foreground", icon: <Circle className="h-3 w-3" /> };
            const beforeStatus = entry.before?.status;
            const afterStatus = entry.after?.status;
            const changeSummary = beforeStatus && afterStatus && beforeStatus !== afterStatus
              ? `${beforeStatus.replace(/-/g, " ")} → ${afterStatus.replace(/-/g, " ")}`
              : entry.operation === "CREATE_RULE" ? `Created: "${entry.after?.ruleName}"`
              : entry.operation === "DELETE_RULE" ? `Deleted: "${entry.before?.ruleName}"`
              : entry.operation === "RESOLVE_DUPLICATE" ? `Resolution: ${entry.after?.resolution}`
              : entry.operation === "ESCALATE" ? `Case: ${entry.after?.escalatedCaseId || entry.after?.caseId}`
              : "";

            return (
              <div key={entry.id} className="flex items-start gap-3 px-4 py-3 hover:bg-muted/20 transition-colors">
                <div className={cn("mt-0.5 rounded-full p-1 shrink-0", meta.color.replace("text-", "bg-").replace("400", "500/10"))}>
                  <span className={meta.color}>{meta.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={cn("text-xs font-semibold", meta.color)}>{meta.label}</span>
                    <span className="text-xs text-muted-foreground font-mono">{entry.entityType} · {entry.entityId}</span>
                  </div>
                  {changeSummary && <div className="text-xs text-muted-foreground mt-0.5">{changeSummary}</div>}
                  <div className="text-xs text-muted-foreground/60 mt-0.5">{entry.changedBy} · {new Date(entry.timestamp).toLocaleString()}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Stat card
// ─────────────────────────────────────────────────────────────────────────────

function StatCard({ icon, label, value, sub, accent }: { icon: React.ReactNode; label: string; value: string | number; sub: string; accent: string }) {
  return (
    <Card className={cn("border-l-4", accent)}>
      <CardHeader className="pb-1 pt-3 px-3">
        <CardDescription className="text-xs font-semibold tracking-wider uppercase flex items-center gap-1.5">
          <span className="opacity-70">{icon}</span>{label}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-3 pb-3">
        <div className="text-2xl font-bold leading-tight">{value}</div>
        <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
      </CardContent>
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────────────────────────────────────

export default function Enrollment() {
  const qc = useQueryClient();
  const [section, setSection] = useSection("anomalies");
  const [anomalyRiskLevel, setAnomalyRiskLevel] = useState("all");
  const [anomalyStatus, setAnomalyStatus] = useState("all");
  const [anomalyMethod, setAnomalyMethod] = useState("all");
  const [crossSystemStatus, setCrossSystemStatus] = useState("all");
  const [scoreEntityType, setScoreEntityType] = useState("all");
  const [search, setSearch] = useState("");

  const invalidateAll = () => {
    qc.invalidateQueries({ queryKey: getGetEnrollmentAnomaliesQueryKey() });
    qc.invalidateQueries({ queryKey: getGetEnrollmentDuplicatesQueryKey() });
    qc.invalidateQueries({ queryKey: getGetEnrollmentValidationRulesQueryKey() });
    qc.invalidateQueries({ queryKey: getGetEnrollmentStatsQueryKey() });
  };

  const anomaliesParams: any = {};
  if (anomalyRiskLevel !== "all") anomaliesParams.riskLevel = anomalyRiskLevel;
  if (anomalyStatus !== "all") anomaliesParams.status = anomalyStatus;
  if (anomalyMethod !== "all") anomaliesParams.detectionMethod = anomalyMethod;

  const { data: stats, isLoading: loadingStats } = useGetEnrollmentStats({ query: { queryKey: getGetEnrollmentStatsQueryKey() } });
  const { data: anomalies, isLoading: loadingAnomalies } = useGetEnrollmentAnomalies(Object.keys(anomaliesParams).length ? anomaliesParams : undefined, { query: { queryKey: getGetEnrollmentAnomaliesQueryKey(Object.keys(anomaliesParams).length ? anomaliesParams : undefined) } });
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
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `enrollment-audit-${new Date().toISOString().split("T")[0]}.json` });
    a.click();
  };

  const filteredAnomalies = anomalies?.filter(a => !search || a.schoolName.toLowerCase().includes(search.toLowerCase()) || a.county.toLowerCase().includes(search.toLowerCase()));
  const activeRules = validationRules?.filter(r => r.status === "active").length ?? 0;
  const highRiskCount = anomalies?.filter(a => a.riskLevel === "high" && a.status !== "resolved").length ?? 0;

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "anomalies":    { title: "Anomaly Detection",      description: "AI-flagged enrollment spikes, Z-score outliers, and cross-system mismatches across 32,847 institutions." },
    "duplicates":   { title: "Duplicate Records",       description: "NEMIS learner ID conflicts and cross-county enrollment duplicates pending resolution." },
    "cross-system": { title: "Cross-System Integrity",  description: "NEMIS vs TSC vs School Registry reconciliation flags and data synchronisation status." },
    "cohorts":      { title: "Cohort Validation",       description: "Grade-to-grade progression tracking and cohort-level integrity analysis." },
    "trends":       { title: "Enrollment Trends",       description: "Year-on-year enrollment movement and regional growth patterns across all 47 counties." },
    "rules":        { title: "Validation Rules",        description: "Active integrity rules applied against the national enrollment dataset." },
    "scores":       { title: "Integrity Scores",        description: "Per-institution data quality and enrollment integrity scoring." },
    "audit-log":    { title: "Audit Log",               description: "Full record of data changes, flags raised, and actions taken." },
  };
  const currentMeta = sectionMeta[section] ?? { title: "Enrollment Integrity", description: "Anomaly detection, duplicate resolution, cohort validation and cross-system integrity." };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-5">
        <div>
          <div className="text-xs text-muted-foreground mb-1 uppercase tracking-widest font-semibold flex items-center gap-2">
            <ShieldAlert className="h-3.5 w-3.5" />Enrollment Integrity · Module 01
          </div>
          <h1 className="text-3xl font-bold tracking-tight">{currentMeta.title}</h1>
          <p className="text-muted-foreground mt-1 text-sm max-w-xl">{currentMeta.description}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {stats && <div className="text-xs text-muted-foreground hidden md:block text-right">Last run<br />{new Date(stats.lastRunTimestamp!).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" })}</div>}
          <Button variant="outline" size="sm" onClick={handleExport} className="gap-2"><Download className="h-4 w-4" />Export</Button>
        </div>
      </div>

      {section === "anomalies" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
          {loadingStats ? Array(7).fill(0).map((_, i) => <Skeleton key={i} className="h-24" />) : stats && (<>
            <StatCard icon={<AlertCircle className="h-3.5 w-3.5 text-red-400" />}   label="Anomalies"    value={stats.totalAnomalies}           sub={`${stats.highRisk} High Risk`}           accent="border-l-red-500" />
            <StatCard icon={<Users className="h-3.5 w-3.5 text-amber-400" />}       label="Duplicates"   value={stats.duplicateRecords}          sub="Pending resolution"                      accent="border-l-amber-500" />
            <StatCard icon={<GitMerge className="h-3.5 w-3.5 text-cyan-400" />}     label="Cross-System" value={stats.crossSystemFlags}          sub="Flags raised"                            accent="border-l-cyan-500" />
            <StatCard icon={<BookOpen className="h-3.5 w-3.5 text-orange-400" />}   label="Cohort"       value={stats.cohortIssues}              sub="Transitions flagged"                     accent="border-l-orange-500" />
            <StatCard icon={<ShieldAlert className="h-3.5 w-3.5 text-primary" />}   label="Integrity"    value={stats.avgIntegrityScore.toFixed(1)} sub="National avg /100"                    accent="border-l-primary" />
            <StatCard icon={<Percent className="h-3.5 w-3.5 text-emerald-400" />}   label="Validated"    value={`${(stats.schoolsValidated/1000).toFixed(1)}k`} sub="Schools checked"          accent="border-l-emerald-500" />
            <StatCard icon={<Zap className="h-3.5 w-3.5 text-violet-400" />}        label="Rules"        value={stats.rulesActive}               sub="Active rules"                            accent="border-l-violet-500" />
          </>)}
        </div>
      )}

      <Tabs value={section} onValueChange={setSection} className="space-y-4">

        {/* ─── ANOMALIES ─── */}
        <TabsContent value="anomalies" className="space-y-3">
          {/* Filter bar */}
          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input placeholder="Search school or county..." className="pl-8 h-8 text-xs w-[220px]" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select value={anomalyMethod} onValueChange={setAnomalyMethod}><SelectTrigger className="w-[140px] h-8 text-xs"><Filter className="h-3 w-3 mr-1.5 text-muted-foreground" /><SelectValue placeholder="Method" /></SelectTrigger><SelectContent><SelectItem value="all">All Methods</SelectItem><SelectItem value="z-score">Z-Score</SelectItem><SelectItem value="iqr">IQR</SelectItem><SelectItem value="rule-based">Rule-Based</SelectItem><SelectItem value="cross-system">Cross-System</SelectItem></SelectContent></Select>
            <Select value={anomalyStatus} onValueChange={setAnomalyStatus}><SelectTrigger className="w-[150px] h-8 text-xs"><SelectValue placeholder="Status" /></SelectTrigger><SelectContent><SelectItem value="all">All Statuses</SelectItem><SelectItem value="flagged">Flagged</SelectItem><SelectItem value="under-investigation">Investigating</SelectItem><SelectItem value="under-review">Under Review</SelectItem><SelectItem value="escalated">Escalated</SelectItem><SelectItem value="resolved">Resolved</SelectItem></SelectContent></Select>
            <Select value={anomalyRiskLevel} onValueChange={setAnomalyRiskLevel}><SelectTrigger className="w-[120px] h-8 text-xs"><SelectValue placeholder="Risk" /></SelectTrigger><SelectContent><SelectItem value="all">All Risks</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="low">Low</SelectItem></SelectContent></Select>
            {(anomalyMethod !== "all" || anomalyStatus !== "all" || anomalyRiskLevel !== "all" || search) && (
              <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground" onClick={() => { setAnomalyMethod("all"); setAnomalyStatus("all"); setAnomalyRiskLevel("all"); setSearch(""); }}>
                Clear filters
              </Button>
            )}
            <div className="ml-auto text-xs text-muted-foreground">{filteredAnomalies?.length ?? 0} records · click row to expand</div>
          </div>

          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="w-8" />
                  <TableHead>Institution / NEMIS</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Anomaly Type</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead className="text-right">Change / Z</TableHead>
                  <TableHead>Risk</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingAnomalies ? Array(6).fill(0).map((_, i) => (
                  <TableRow key={i}><TableCell colSpan={9}><Skeleton className="h-10 w-full" /></TableCell></TableRow>
                )) : filteredAnomalies?.length === 0 ? (
                  <TableRow><TableCell colSpan={9} className="py-16 text-center text-muted-foreground text-sm">
                    <Search className="h-8 w-8 mx-auto mb-2 opacity-20" />No anomalies match the current filters.
                  </TableCell></TableRow>
                ) : filteredAnomalies?.map(anomaly => (
                  <AnomalyRow key={anomaly.id} anomaly={anomaly} onMutate={invalidateAll} />
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* ─── DUPLICATES ─── */}
        <TabsContent value="duplicates" className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Hover a row to reveal the resolution menu. Resolved rows are greyed out.</p>
            <div className="text-xs text-muted-foreground">{duplicates?.filter(d => !["False Positive — Cleared","Merged"].includes(d.status)).length ?? 0} pending</div>
          </div>
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead>Learner / Match Basis</TableHead>
                  <TableHead>School Pair</TableHead>
                  <TableHead>County</TableHead>
                  <TableHead>Confidence</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Resolved By</TableHead>
                  <TableHead className="w-28" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingDuplicates ? Array(5).fill(0).map((_, i) => (
                  <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-10 w-full" /></TableCell></TableRow>
                )) : duplicates?.map(dup => (
                  <DuplicateRow key={dup.id} dup={dup} onMutate={invalidateAll} />
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* ─── CROSS-SYSTEM ─── */}
        <TabsContent value="cross-system" className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Select value={crossSystemStatus} onValueChange={setCrossSystemStatus}><SelectTrigger className="w-[150px] h-8 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All Statuses</SelectItem><SelectItem value="fail">Fail</SelectItem><SelectItem value="warning">Warning</SelectItem><SelectItem value="pass">Pass</SelectItem></SelectContent></Select>
            <div className="ml-auto text-xs text-muted-foreground">{crossSystem?.length ?? 0} schools · NEMIS vs TSC vs Registry vs Capacity</div>
          </div>
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead>School</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead className="text-right">Enrolment</TableHead>
                  <TableHead className="text-right">Teachers</TableHead>
                  <TableHead className="text-right">Ratio</TableHead>
                  <TableHead>Teacher</TableHead>
                  <TableHead>Registry</TableHead>
                  <TableHead className="text-right">Capacity</TableHead>
                  <TableHead>Infra</TableHead>
                  <TableHead>Overall</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingCrossSystem ? Array(5).fill(0).map((_, i) => (
                  <TableRow key={i}><TableCell colSpan={10}><Skeleton className="h-10 w-full" /></TableCell></TableRow>
                )) : crossSystem?.map(v => (
                  <TableRow key={v.schoolId} className={v.overallStatus === "fail" ? "bg-red-500/5" : v.overallStatus === "warning" ? "bg-amber-500/5" : ""}>
                    <TableCell><div className="font-medium text-sm">{v.schoolName}</div><div className="text-xs font-mono text-muted-foreground">{v.schoolId}</div></TableCell>
                    <TableCell><div className="text-sm">{v.county}</div><div className="text-xs text-muted-foreground">{v.subcounty}</div></TableCell>
                    <TableCell className="text-right font-mono text-sm">{formatNumber(v.nemisEnrollment)}</TableCell>
                    <TableCell className="text-right font-mono text-sm">{v.teacherCount}</TableCell>
                    <TableCell className="text-right font-mono text-sm"><span className={v.teacherRatio > 100 ? "text-red-400 font-bold" : v.teacherRatio > 50 ? "text-amber-400" : "text-emerald-400"}>1:{v.teacherRatio.toFixed(0)}</span></TableCell>
                    <TableCell><CrossIcon status={v.teacherRatioStatus as any} /></TableCell>
                    <TableCell><span className={cn("text-xs font-medium capitalize", v.registryStatus === "active" ? "text-emerald-400" : v.registryStatus === "pending" ? "text-amber-400" : "text-red-400")}>{v.registryStatus}</span></TableCell>
                    <TableCell className="text-right font-mono text-sm"><span className={v.capacityUtilization > 120 ? "text-red-400 font-bold" : v.capacityUtilization > 100 ? "text-amber-400" : "text-emerald-400"}>{v.capacityUtilization.toFixed(0)}%</span></TableCell>
                    <TableCell><CrossIcon status={v.capacityStatus as any} /></TableCell>
                    <TableCell><CrossIcon status={v.overallStatus as any} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* ─── COHORTS ─── */}
        <TabsContent value="cohorts" className="space-y-3">
          <Card className="overflow-hidden">
            <div className="p-4 border-b bg-card/50">
              <h3 className="font-semibold text-sm">Cohort Progression Tracking</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Retention rates above 105% signal ghost learner inflation; below 60% indicate critical dropout.</p>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead>Cohort</TableHead>
                  <TableHead>County</TableHead>
                  <TableHead className="text-right">Start</TableHead>
                  <TableHead className="text-right">Current</TableHead>
                  <TableHead className="text-right">Retention</TableHead>
                  <TableHead>Missing</TableHead>
                  <TableHead>Shrinkage</TableHead>
                  <TableHead>Inflation</TableHead>
                  <TableHead>Risk</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingCohorts ? Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={9}><Skeleton className="h-10 w-full" /></TableCell></TableRow>) :
                  cohortProgression?.map(c => (
                    <TableRow key={c.id} className={c.riskFlag === "high" ? "bg-red-500/5" : c.riskFlag === "medium" ? "bg-amber-500/5" : ""}>
                      <TableCell>
                        <div className="font-medium text-sm">{c.cohortLabel}</div>
                        <div className="text-xs text-muted-foreground">{c.startGrade} → {c.currentGrade}</div>
                      </TableCell>
                      <TableCell className="text-sm">{c.county}</TableCell>
                      <TableCell className="text-right font-mono text-sm">{formatNumber(c.initialCount)}</TableCell>
                      <TableCell className="text-right font-mono text-sm">{formatNumber(c.currentCount)}</TableCell>
                      <TableCell className="text-right">
                        <span className={cn("font-mono text-sm font-bold", c.retentionRate >= 105 ? "text-orange-400" : c.retentionRate >= 85 ? "text-emerald-400" : c.retentionRate >= 65 ? "text-amber-400" : "text-red-400")}>
                          {c.retentionRate.toFixed(1)}%{c.retentionRate > 105 ? " ↑" : c.retentionRate < 65 ? " ↓" : ""}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">{c.missingTransitions > 0 ? <span className="text-red-400 font-bold text-sm">{c.missingTransitions}</span> : <span className="text-muted-foreground">—</span>}</TableCell>
                      <TableCell>{c.abnormalShrinkage ? <span className="flex items-center gap-1 text-red-400 text-xs"><TrendingDown className="h-3.5 w-3.5" />Yes</span> : <span className="text-muted-foreground text-xs">No</span>}</TableCell>
                      <TableCell>{c.abnormalGrowth ? <span className="flex items-center gap-1 text-orange-400 text-xs"><TrendingUp className="h-3.5 w-3.5" />Yes</span> : <span className="text-muted-foreground text-xs">No</span>}</TableCell>
                      <TableCell><RiskDot risk={c.riskFlag} /></TableCell>
                    </TableRow>
                  ))
                }
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* ─── TRENDS ─── */}
        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">National Enrollment Trend (2021 T1 → 2024 T1)</CardTitle>
              <CardDescription className="text-xs">10 terms of primary + secondary enrollment with overlay of the national Integrity Index.</CardDescription>
            </CardHeader>
            <CardContent className="pb-4">
              {loadingTrends ? <Skeleton className="h-36 w-full" /> : trends && <TrendChart data={trends} />}
            </CardContent>
          </Card>
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead>Period</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Primary</TableHead>
                  <TableHead className="text-right">Secondary</TableHead>
                  <TableHead className="text-right">Anomalies</TableHead>
                  <TableHead>Integrity</TableHead>
                  <TableHead className="text-right">Δ Term</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingTrends ? Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-8 w-full" /></TableCell></TableRow>) :
                  trends?.map((t, i) => {
                    const prev = trends[i - 1];
                    const delta = prev ? t.totalEnrollment - prev.totalEnrollment : null;
                    return (
                      <TableRow key={t.period}>
                        <TableCell className="font-mono font-semibold text-sm">{t.period}</TableCell>
                        <TableCell className="text-right font-mono text-sm">{formatNumber(t.totalEnrollment)}</TableCell>
                        <TableCell className="text-right font-mono text-xs text-muted-foreground">{formatNumber(t.primaryEnrollment)}</TableCell>
                        <TableCell className="text-right font-mono text-xs text-muted-foreground">{formatNumber(t.secondaryEnrollment)}</TableCell>
                        <TableCell className="text-right">
                          <span className={cn("font-mono text-sm", t.anomalyCount > 300 ? "text-red-400 font-bold" : t.anomalyCount > 250 ? "text-amber-400" : "text-muted-foreground")}>{t.anomalyCount}</span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden"><div className={cn("h-full", t.integrityScore > 80 ? "bg-emerald-500" : t.integrityScore > 70 ? "bg-amber-500" : "bg-red-500")} style={{ width: `${t.integrityScore}%` }} /></div>
                            <span className="font-mono text-xs">{t.integrityScore.toFixed(1)}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {delta !== null && <span className={cn("text-xs font-mono flex items-center justify-end gap-1", delta > 0 ? "text-emerald-400" : "text-red-400")}>{delta > 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}{delta > 0 ? "+" : ""}{(delta / 1000).toFixed(1)}k</span>}
                        </TableCell>
                      </TableRow>
                    );
                  })
                }
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* ─── RULES ─── */}
        <TabsContent value="rules" className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" />{activeRules} active</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" />{validationRules?.filter(r => r.status === "paused").length ?? 0} paused</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-muted-foreground" />{validationRules?.filter(r => r.status === "draft").length ?? 0} draft</span>
            </div>
            <CreateRuleDialog onMutate={invalidateAll} />
          </div>
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="w-16">ID</TableHead>
                  <TableHead>Rule Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Threshold</TableHead>
                  <TableHead className="text-right">Triggers</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Run</TableHead>
                  <TableHead className="w-32" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingRules ? Array(6).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={9}><Skeleton className="h-10 w-full" /></TableCell></TableRow>) :
                  validationRules?.map(rule => <RuleRow key={rule.ruleId} rule={rule} onMutate={invalidateAll} />)}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* ─── INTEGRITY SCORES ─── */}
        <TabsContent value="scores" className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <p className="text-xs text-muted-foreground">Composite integrity score by entity based on anomaly density, cross-system variance, and validation coverage.</p>
            <Select value={scoreEntityType} onValueChange={setScoreEntityType}><SelectTrigger className="w-[150px] h-8 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All Entities</SelectItem><SelectItem value="county">County Level</SelectItem><SelectItem value="school">School Level</SelectItem></SelectContent></Select>
          </div>
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead>Entity</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead className="text-right">Anomalies</TableHead>
                  <TableHead>Confidence</TableHead>
                  <TableHead>Last Validated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingScores ? Array(6).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={6}><Skeleton className="h-10 w-full" /></TableCell></TableRow>) :
                  integrityScores?.map(s => (
                    <TableRow key={s.entityId}>
                      <TableCell className="font-medium text-sm">{s.entityName}</TableCell>
                      <TableCell><Badge variant="outline" className="text-xs uppercase">{s.entityType}</Badge></TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-24 h-2 bg-secondary rounded-full overflow-hidden">
                            <div className={cn("h-full rounded-full", s.score > 80 ? "bg-emerald-500" : s.score > 50 ? "bg-amber-500" : "bg-red-500")} style={{ width: `${s.score}%` }} />
                          </div>
                          <span className={cn("font-mono font-bold text-sm", s.score > 80 ? "text-emerald-400" : s.score > 50 ? "text-amber-400" : "text-red-400")}>{s.score}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">{(s as any).anomalyCount ?? "—"}</TableCell>
                      <TableCell>
                        <span className={cn("text-xs font-semibold capitalize", s.confidence === "high" ? "text-emerald-400" : s.confidence === "medium" ? "text-amber-400" : "text-red-400")}>{s.confidence}</span>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{new Date(s.lastValidated).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "2-digit" })}</TableCell>
                    </TableRow>
                  ))
                }
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* ─── AUDIT LOG ─── */}
        <TabsContent value="audit-log">
          <AuditLogTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
