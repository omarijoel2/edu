import React, { useState } from "react";
import {
  useGetEnrollmentAnomalies,
  useGetEnrollmentDuplicates,
  useGetEnrollmentIntegrityScores,
  useGetEnrollmentStats,
  useGetEnrollmentCrossSystem,
  useGetEnrollmentValidationRules,
  useGetEnrollmentTrends,
  useGetEnrollmentCohortProgression,
} from "@workspace/api-client-react";
import {
  getGetEnrollmentAnomaliesQueryKey,
  getGetEnrollmentDuplicatesQueryKey,
  getGetEnrollmentIntegrityScoresQueryKey,
  getGetEnrollmentStatsQueryKey,
  getGetEnrollmentCrossSystemQueryKey,
  getGetEnrollmentValidationRulesQueryKey,
  getGetEnrollmentTrendsQueryKey,
  getGetEnrollmentCohortProgressionQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  ShieldAlert, Users, Percent, AlertCircle, Download, GitMerge,
  BookOpen, TrendingUp, TrendingDown, CheckCircle2, XCircle, AlertTriangle,
  Settings2, Activity
} from "lucide-react";
import { formatNumber } from "@/lib/utils";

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
  "escalated": "bg-rose-600/10 text-rose-400 font-bold",
};

const REGISTRY_COLORS: Record<string, string> = {
  "active": "text-emerald-400",
  "inactive": "text-destructive",
  "pending": "text-amber-400",
  "deregistered": "text-destructive",
};

const RISK_FLAG_COLORS: Record<string, string> = {
  "none": "text-emerald-400",
  "low": "text-amber-400",
  "medium": "text-orange-400",
  "high": "text-destructive",
};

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
  const width = 560;
  const height = 80;
  const padding = 8;
  const points = data.map((d, i) => {
    const x = padding + (i / (data.length - 1)) * (width - padding * 2);
    const y = height - padding - ((d.totalEnrollment - minEnr) / range) * (height - padding * 2);
    return `${x},${y}`;
  });
  const scorePoints = data.map((d, i) => {
    const x = padding + (i / (data.length - 1)) * (width - padding * 2);
    const y = height - padding - ((d.integrityScore - 60) / 40) * (height - padding * 2);
    return `${x},${y}`;
  });
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-20">
      <polyline points={points.join(" ")} fill="none" stroke="hsl(var(--primary))" strokeWidth="2" strokeLinejoin="round" />
      <polyline points={scorePoints.join(" ")} fill="none" stroke="#10b981" strokeWidth="1.5" strokeDasharray="4 2" strokeLinejoin="round" />
      {data.map((d, i) => {
        const x = padding + (i / (data.length - 1)) * (width - padding * 2);
        const y = height - padding - ((d.totalEnrollment - minEnr) / range) * (height - padding * 2);
        return <circle key={i} cx={x} cy={y} r="3" fill="hsl(var(--primary))" />;
      })}
    </svg>
  );
}

export default function Enrollment() {
  const [anomalyRiskLevel, setAnomalyRiskLevel] = useState<string>("all");
  const [anomalyStatus, setAnomalyStatus] = useState<string>("all");
  const [anomalyMethod, setAnomalyMethod] = useState<string>("all");
  const [crossSystemStatus, setCrossSystemStatus] = useState<string>("all");
  const [scoreEntityType, setScoreEntityType] = useState<string>("all");

  const { data: stats, isLoading: loadingStats } = useGetEnrollmentStats({
    query: { queryKey: getGetEnrollmentStatsQueryKey() }
  });

  const anomaliesParams: Record<string, string> = {};
  if (anomalyRiskLevel !== "all") anomaliesParams.riskLevel = anomalyRiskLevel;
  if (anomalyStatus !== "all") anomaliesParams.status = anomalyStatus;
  if (anomalyMethod !== "all") anomaliesParams.detectionMethod = anomalyMethod;
  const { data: anomalies, isLoading: loadingAnomalies } = useGetEnrollmentAnomalies(
    Object.keys(anomaliesParams).length ? anomaliesParams as any : undefined,
    { query: { queryKey: getGetEnrollmentAnomaliesQueryKey(Object.keys(anomaliesParams).length ? anomaliesParams as any : undefined) } }
  );

  const { data: duplicates, isLoading: loadingDuplicates } = useGetEnrollmentDuplicates({
    query: { queryKey: getGetEnrollmentDuplicatesQueryKey() }
  });

  const scoresParams = scoreEntityType !== "all" ? { entityType: scoreEntityType as any } : undefined;
  const { data: integrityScores, isLoading: loadingScores } = useGetEnrollmentIntegrityScores(
    scoresParams,
    { query: { queryKey: getGetEnrollmentIntegrityScoresQueryKey(scoresParams) } }
  );

  const crossSystemParams = crossSystemStatus !== "all" ? { status: crossSystemStatus as any } : undefined;
  const { data: crossSystem, isLoading: loadingCrossSystem } = useGetEnrollmentCrossSystem(
    crossSystemParams,
    { query: { queryKey: getGetEnrollmentCrossSystemQueryKey(crossSystemParams) } }
  );

  const { data: validationRules, isLoading: loadingRules } = useGetEnrollmentValidationRules({
    query: { queryKey: getGetEnrollmentValidationRulesQueryKey() }
  });

  const { data: trends, isLoading: loadingTrends } = useGetEnrollmentTrends(undefined, {
    query: { queryKey: getGetEnrollmentTrendsQueryKey() }
  });

  const { data: cohortProgression, isLoading: loadingCohorts } = useGetEnrollmentCohortProgression({
    query: { queryKey: getGetEnrollmentCohortProgressionQueryKey() }
  });

  const handleExport = () => {
    const data = JSON.stringify({ anomalies, duplicates, integrityScores, crossSystem, validationRules }, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `enrollment-integrity-audit-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1 uppercase tracking-widest font-semibold">
            <span>MODULE 01</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Enrollment Integrity</h1>
          <p className="text-muted-foreground mt-1">
            Anomaly detection, duplicate resolution, cohort validation, and cross-system integrity for the national education dataset.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {stats && (
            <div className="text-xs text-muted-foreground text-right hidden md:block">
              Last run: {stats.lastRunTimestamp ? new Date(stats.lastRunTimestamp).toLocaleString() : "—"}
            </div>
          )}
          <Button variant="outline" size="sm" onClick={handleExport} className="gap-2">
            <Download className="h-4 w-4" />
            Export Audit Data
          </Button>
        </div>
      </div>

      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {loadingStats ? (
          Array(7).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)
        ) : stats && (
          <>
            <Card className="border-l-4 border-l-destructive col-span-1">
              <CardHeader className="pb-1 pt-3 px-3">
                <CardDescription className="text-xs font-semibold tracking-wider flex items-center gap-1.5 uppercase">
                  <AlertCircle className="h-3.5 w-3.5 text-destructive" />
                  Anomalies
                </CardDescription>
              </CardHeader>
              <CardContent className="px-3 pb-3">
                <div className="text-2xl font-bold">{formatNumber(stats.totalAnomalies)}</div>
                <p className="text-xs text-destructive/80 mt-0.5 font-mono">{formatNumber(stats.highRisk)} High Risk</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-amber-500 col-span-1">
              <CardHeader className="pb-1 pt-3 px-3">
                <CardDescription className="text-xs font-semibold tracking-wider flex items-center gap-1.5 uppercase">
                  <Users className="h-3.5 w-3.5 text-amber-500" />
                  Duplicates
                </CardDescription>
              </CardHeader>
              <CardContent className="px-3 pb-3">
                <div className="text-2xl font-bold">{formatNumber(stats.duplicateRecords)}</div>
                <p className="text-xs text-muted-foreground mt-0.5">Pending resolution</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-cyan-500 col-span-1">
              <CardHeader className="pb-1 pt-3 px-3">
                <CardDescription className="text-xs font-semibold tracking-wider flex items-center gap-1.5 uppercase">
                  <GitMerge className="h-3.5 w-3.5 text-cyan-500" />
                  Cross-System
                </CardDescription>
              </CardHeader>
              <CardContent className="px-3 pb-3">
                <div className="text-2xl font-bold">{formatNumber(stats.crossSystemFlags)}</div>
                <p className="text-xs text-muted-foreground mt-0.5">Flags raised</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-orange-500 col-span-1">
              <CardHeader className="pb-1 pt-3 px-3">
                <CardDescription className="text-xs font-semibold tracking-wider flex items-center gap-1.5 uppercase">
                  <BookOpen className="h-3.5 w-3.5 text-orange-500" />
                  Cohort Issues
                </CardDescription>
              </CardHeader>
              <CardContent className="px-3 pb-3">
                <div className="text-2xl font-bold">{formatNumber(stats.cohortIssues)}</div>
                <p className="text-xs text-muted-foreground mt-0.5">Transitions flagged</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-primary col-span-1">
              <CardHeader className="pb-1 pt-3 px-3">
                <CardDescription className="text-xs font-semibold tracking-wider flex items-center gap-1.5 uppercase">
                  <ShieldAlert className="h-3.5 w-3.5 text-primary" />
                  Integrity
                </CardDescription>
              </CardHeader>
              <CardContent className="px-3 pb-3">
                <div className="text-2xl font-bold">{stats.avgIntegrityScore.toFixed(1)}</div>
                <p className="text-xs text-muted-foreground mt-0.5">National avg /100</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-emerald-500 col-span-1">
              <CardHeader className="pb-1 pt-3 px-3">
                <CardDescription className="text-xs font-semibold tracking-wider flex items-center gap-1.5 uppercase">
                  <Percent className="h-3.5 w-3.5 text-emerald-500" />
                  Validated
                </CardDescription>
              </CardHeader>
              <CardContent className="px-3 pb-3">
                <div className="text-2xl font-bold">{(stats.schoolsValidated / 1000).toFixed(1)}k</div>
                <p className="text-xs text-muted-foreground mt-0.5">Schools checked</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-violet-500 col-span-1">
              <CardHeader className="pb-1 pt-3 px-3">
                <CardDescription className="text-xs font-semibold tracking-wider flex items-center gap-1.5 uppercase">
                  <Settings2 className="h-3.5 w-3.5 text-violet-500" />
                  Rules
                </CardDescription>
              </CardHeader>
              <CardContent className="px-3 pb-3">
                <div className="text-2xl font-bold">{stats.rulesActive}</div>
                <p className="text-xs text-muted-foreground mt-0.5">Active rules</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Tabs defaultValue="anomalies" className="space-y-4">
        <TabsList className="bg-muted flex-wrap h-auto gap-1">
          <TabsTrigger value="anomalies">Anomalies ({anomalies?.length || 0})</TabsTrigger>
          <TabsTrigger value="duplicates">Duplicates ({duplicates?.length || 0})</TabsTrigger>
          <TabsTrigger value="cross-system">Cross-System ({crossSystem?.length || 0})</TabsTrigger>
          <TabsTrigger value="cohorts">Cohort Progression</TabsTrigger>
          <TabsTrigger value="trends">Enrollment Trends</TabsTrigger>
          <TabsTrigger value="rules">Rules Engine ({validationRules?.length || 0})</TabsTrigger>
          <TabsTrigger value="scores">Integrity Scores</TabsTrigger>
        </TabsList>

        {/* ANOMALIES TAB */}
        <TabsContent value="anomalies" className="space-y-4">
          <Card>
            <div className="p-4 border-b flex flex-wrap justify-between items-center gap-3 bg-card/50">
              <h3 className="font-semibold">Flagged Anomalies</h3>
              <div className="flex flex-wrap gap-2">
                <Select value={anomalyMethod} onValueChange={setAnomalyMethod}>
                  <SelectTrigger className="w-[160px] h-8 text-xs">
                    <SelectValue placeholder="Detection Method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Methods</SelectItem>
                    <SelectItem value="z-score">Z-Score</SelectItem>
                    <SelectItem value="iqr">IQR</SelectItem>
                    <SelectItem value="rule-based">Rule-Based</SelectItem>
                    <SelectItem value="cross-system">Cross-System</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={anomalyStatus} onValueChange={setAnomalyStatus}>
                  <SelectTrigger className="w-[160px] h-8 text-xs">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="flagged">Flagged</SelectItem>
                    <SelectItem value="under-investigation">Under Investigation</SelectItem>
                    <SelectItem value="under-review">Under Review</SelectItem>
                    <SelectItem value="escalated">Escalated</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={anomalyRiskLevel} onValueChange={setAnomalyRiskLevel}>
                  <SelectTrigger className="w-[140px] h-8 text-xs">
                    <SelectValue placeholder="Risk Level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Risks</SelectItem>
                    <SelectItem value="high">High Risk</SelectItem>
                    <SelectItem value="medium">Medium Risk</SelectItem>
                    <SelectItem value="low">Low Risk</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Institution / NEMIS</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Anomaly Type</TableHead>
                    <TableHead>Detection</TableHead>
                    <TableHead className="text-right">Current</TableHead>
                    <TableHead className="text-right">Previous</TableHead>
                    <TableHead className="text-right">Change</TableHead>
                    <TableHead className="text-right">Z-Score</TableHead>
                    <TableHead>Risk</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Rule Triggered</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingAnomalies ? (
                    Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={11}><Skeleton className="h-6 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : anomalies?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={11} className="text-center py-6 text-muted-foreground">No anomalies match the selected filters.</TableCell>
                    </TableRow>
                  ) : anomalies?.map((anomaly) => (
                    <TableRow key={anomaly.id}>
                      <TableCell>
                        <div className="font-medium text-primary">{anomaly.schoolName}</div>
                        {anomaly.nemisCode && <div className="text-xs font-mono text-muted-foreground">{anomaly.nemisCode}</div>}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{anomaly.county}</div>
                        <div className="text-xs text-muted-foreground">{anomaly.subcounty}</div>
                      </TableCell>
                      <TableCell className="text-sm">{anomaly.anomalyType}</TableCell>
                      <TableCell>
                        <span className={`text-xs font-mono px-1.5 py-0.5 rounded border ${METHOD_COLORS[anomaly.detectionMethod] || ""}`}>
                          {anomaly.detectionMethod}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">{formatNumber(anomaly.currentEnrollment)}</TableCell>
                      <TableCell className="text-right font-mono text-sm text-muted-foreground">{formatNumber(anomaly.previousEnrollment)}</TableCell>
                      <TableCell className="text-right">
                        <span className={`font-mono text-xs font-semibold px-2 py-0.5 rounded-sm ${anomaly.changePercent > 0 ? "bg-emerald-500/10 text-emerald-400" : "bg-destructive/10 text-destructive"}`}>
                          {anomaly.changePercent > 0 ? "+" : ""}{anomaly.changePercent}%
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground">
                        {anomaly.zScore != null ? (Math.abs(anomaly.zScore) > 3 ? (
                          <span className="text-destructive font-bold">{anomaly.zScore?.toFixed(2)}</span>
                        ) : anomaly.zScore?.toFixed(2)) : "—"}
                      </TableCell>
                      <TableCell><StatusBadge status={anomaly.riskLevel as any} /></TableCell>
                      <TableCell>
                        <span className={`text-xs px-2 py-0.5 rounded-sm capitalize ${STATUS_COLORS[anomaly.status] || ""}`}>
                          {anomaly.status.replace("-", " ")}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-[180px] truncate" title={anomaly.ruleTriggered || undefined}>
                        {anomaly.ruleTriggered || "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* DUPLICATES TAB */}
        <TabsContent value="duplicates" className="space-y-4">
          <Card>
            <div className="p-4 border-b bg-card/50">
              <h3 className="font-semibold">Duplicate Learner Records</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Matches generated via Name + DOB + Gender + National ID cross-referencing with confidence scoring.</p>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Learner Name / ID</TableHead>
                    <TableHead>School A</TableHead>
                    <TableHead>School B</TableHead>
                    <TableHead>County</TableHead>
                    <TableHead>Match Basis</TableHead>
                    <TableHead>Confidence</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingDuplicates ? (
                    Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={7}><Skeleton className="h-6 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : duplicates?.map((duplicate) => (
                    <TableRow key={duplicate.id}>
                      <TableCell className="font-medium">{duplicate.learnerName}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{duplicate.schoolA}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{duplicate.schoolB}</TableCell>
                      <TableCell>{duplicate.county}</TableCell>
                      <TableCell className="text-sm">{duplicate.matchBasis}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div
                              className={`h-full ${duplicate.confidenceScore >= 90 ? "bg-destructive" : duplicate.confidenceScore >= 75 ? "bg-amber-500" : "bg-primary"}`}
                              style={{ width: `${duplicate.confidenceScore}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono">{duplicate.confidenceScore}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          status={duplicate.status === "Confirmed Duplicate" ? "red" : duplicate.status === "Under Review" ? "amber" : "amber"}
                          label={duplicate.status}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* CROSS-SYSTEM VALIDATION TAB */}
        <TabsContent value="cross-system" className="space-y-4">
          <Card>
            <div className="p-4 border-b flex flex-wrap justify-between items-center gap-3 bg-card/50">
              <div>
                <h3 className="font-semibold">Cross-System Validation</h3>
                <p className="text-xs text-muted-foreground mt-0.5">NEMIS enrollment vs TSC teacher deployment, school registry status, and infrastructure capacity.</p>
              </div>
              <Select value={crossSystemStatus} onValueChange={setCrossSystemStatus}>
                <SelectTrigger className="w-[150px] h-8 text-xs">
                  <SelectValue placeholder="Overall Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="fail">Fail</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="pass">Pass</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>School / NEMIS Code</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead className="text-right">Enrollment</TableHead>
                    <TableHead className="text-right">Teachers</TableHead>
                    <TableHead className="text-right">Ratio</TableHead>
                    <TableHead>Teacher Check</TableHead>
                    <TableHead>Registry</TableHead>
                    <TableHead className="text-right">Capacity</TableHead>
                    <TableHead className="text-right">Utilization</TableHead>
                    <TableHead>Capacity Check</TableHead>
                    <TableHead>Overall</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingCrossSystem ? (
                    Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={11}><Skeleton className="h-6 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : crossSystem?.map((v) => (
                    <TableRow key={v.schoolId}>
                      <TableCell>
                        <div className="font-medium text-sm">{v.schoolName}</div>
                        <div className="text-xs font-mono text-muted-foreground">{v.schoolId}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{v.county}</div>
                        <div className="text-xs text-muted-foreground">{v.subcounty}</div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">{formatNumber(v.nemisEnrollment)}</TableCell>
                      <TableCell className="text-right font-mono text-sm">{v.teacherCount}</TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        <span className={v.teacherRatio > 100 ? "text-destructive font-bold" : v.teacherRatio > 50 ? "text-amber-400" : ""}>
                          1:{v.teacherRatio.toFixed(0)}
                        </span>
                      </TableCell>
                      <TableCell><StatusIcon status={v.teacherRatioStatus as any} /></TableCell>
                      <TableCell>
                        <span className={`text-xs capitalize font-medium ${REGISTRY_COLORS[v.registryStatus] || ""}`}>
                          {v.registryStatus}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">{formatNumber(v.infrastructureCapacity)}</TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        <span className={v.capacityUtilization > 120 ? "text-destructive font-bold" : v.capacityUtilization > 100 ? "text-amber-400" : "text-emerald-400"}>
                          {v.capacityUtilization.toFixed(1)}%
                        </span>
                      </TableCell>
                      <TableCell><StatusIcon status={v.capacityStatus as any} /></TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <StatusIcon status={v.overallStatus as any} />
                          <span className={`text-xs font-semibold capitalize ${v.overallStatus === "pass" ? "text-emerald-400" : v.overallStatus === "warning" ? "text-amber-400" : "text-destructive"}`}>
                            {v.overallStatus}
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* COHORT PROGRESSION TAB */}
        <TabsContent value="cohorts" className="space-y-4">
          <Card>
            <div className="p-4 border-b bg-card/50">
              <h3 className="font-semibold">Cohort Progression Validation</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Tracking learners across grade transitions. Detects missing transitions, unnatural shrinkage, and abnormal cohort growth.</p>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cohort</TableHead>
                    <TableHead>County</TableHead>
                    <TableHead className="text-right">Start Count</TableHead>
                    <TableHead className="text-right">Current Count</TableHead>
                    <TableHead className="text-right">Retention Rate</TableHead>
                    <TableHead>Missing Transitions</TableHead>
                    <TableHead>Shrinkage Alert</TableHead>
                    <TableHead>Growth Alert</TableHead>
                    <TableHead>Risk Flag</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingCohorts ? (
                    Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={9}><Skeleton className="h-6 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : cohortProgression?.map((cohort) => (
                    <TableRow key={cohort.id}>
                      <TableCell>
                        <div className="font-medium text-sm">{cohort.cohortLabel}</div>
                        <div className="text-xs text-muted-foreground">{cohort.startGrade} → {cohort.currentGrade}</div>
                      </TableCell>
                      <TableCell>{cohort.county}</TableCell>
                      <TableCell className="text-right font-mono text-sm">{formatNumber(cohort.initialCount)}</TableCell>
                      <TableCell className="text-right font-mono text-sm">{formatNumber(cohort.currentCount)}</TableCell>
                      <TableCell className="text-right">
                        <span className={`font-mono text-sm font-semibold ${cohort.retentionRate >= 90 ? "text-emerald-400" : cohort.retentionRate >= 70 ? "text-amber-400" : cohort.retentionRate > 105 ? "text-orange-400" : "text-destructive"}`}>
                          {cohort.retentionRate.toFixed(1)}%
                          {cohort.retentionRate > 105 && <span className="ml-1 text-xs">(↑ anomalous)</span>}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        {cohort.missingTransitions > 0 ? (
                          <span className="text-destructive font-mono text-sm font-bold">{cohort.missingTransitions}</span>
                        ) : <span className="text-muted-foreground text-sm">—</span>}
                      </TableCell>
                      <TableCell>
                        {cohort.abnormalShrinkage
                          ? <span className="flex items-center gap-1 text-destructive text-xs"><TrendingDown className="h-3.5 w-3.5" />Yes</span>
                          : <span className="text-muted-foreground text-xs">No</span>
                        }
                      </TableCell>
                      <TableCell>
                        {cohort.abnormalGrowth
                          ? <span className="flex items-center gap-1 text-orange-400 text-xs"><TrendingUp className="h-3.5 w-3.5" />Yes</span>
                          : <span className="text-muted-foreground text-xs">No</span>
                        }
                      </TableCell>
                      <TableCell>
                        <span className={`text-xs font-semibold uppercase tracking-wide ${RISK_FLAG_COLORS[cohort.riskFlag] || ""}`}>
                          {cohort.riskFlag}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* ENROLLMENT TRENDS TAB */}
        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">National Enrollment Trend (2021–2024)</CardTitle>
              <CardDescription>Term-on-term enrollment volumes and integrity score progression. Primary (blue), Integrity Index (green dashed).</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingTrends ? <Skeleton className="h-24 w-full" /> : trends && <MiniTrendChart data={trends} />}
            </CardContent>
          </Card>
          <Card>
            <div className="p-4 border-b bg-card/50">
              <h3 className="font-semibold">Term-by-Term Data</h3>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Period</TableHead>
                    <TableHead className="text-right">Total Enrollment</TableHead>
                    <TableHead className="text-right">Primary</TableHead>
                    <TableHead className="text-right">Secondary</TableHead>
                    <TableHead className="text-right">Anomalies</TableHead>
                    <TableHead className="text-right">Integrity Score</TableHead>
                    <TableHead>Trend</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingTrends ? (
                    Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={7}><Skeleton className="h-6 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : trends?.map((t, i) => {
                    const prev = trends[i - 1];
                    const delta = prev ? t.totalEnrollment - prev.totalEnrollment : 0;
                    return (
                      <TableRow key={t.period}>
                        <TableCell className="font-mono font-medium">{t.period}</TableCell>
                        <TableCell className="text-right font-mono text-sm">{formatNumber(t.totalEnrollment)}</TableCell>
                        <TableCell className="text-right font-mono text-sm text-muted-foreground">{formatNumber(t.primaryEnrollment)}</TableCell>
                        <TableCell className="text-right font-mono text-sm text-muted-foreground">{formatNumber(t.secondaryEnrollment)}</TableCell>
                        <TableCell className="text-right">
                          <span className={`font-mono text-sm ${t.anomalyCount > 300 ? "text-destructive" : t.anomalyCount > 250 ? "text-amber-400" : "text-muted-foreground"}`}>
                            {t.anomalyCount}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                              <div className={`h-full ${t.integrityScore > 80 ? "bg-emerald-500" : t.integrityScore > 70 ? "bg-amber-500" : "bg-destructive"}`} style={{ width: `${t.integrityScore}%` }} />
                            </div>
                            <span className="font-mono text-sm">{t.integrityScore.toFixed(1)}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {i > 0 && (
                            <span className={`flex items-center gap-1 text-xs ${delta > 0 ? "text-emerald-400" : "text-destructive"}`}>
                              {delta > 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                              {delta > 0 ? "+" : ""}{(delta / 1000).toFixed(1)}k
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* VALIDATION RULES ENGINE TAB */}
        <TabsContent value="rules" className="space-y-4">
          <Card>
            <div className="p-4 border-b bg-card/50">
              <h3 className="font-semibold">Validation Rules Engine</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Active rules configured to detect enrollment anomalies. Each rule specifies its detection method, threshold, and historical trigger count.</p>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rule ID</TableHead>
                    <TableHead>Rule Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Threshold</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead className="text-right">Triggers</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Triggered</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingRules ? (
                    Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={9}><Skeleton className="h-6 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : validationRules?.map((rule) => (
                    <TableRow key={rule.ruleId} className={rule.status === "paused" ? "opacity-60" : rule.status === "draft" ? "opacity-40" : ""}>
                      <TableCell className="font-mono text-xs text-muted-foreground">{rule.ruleId}</TableCell>
                      <TableCell className="font-medium text-sm">{rule.ruleName}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs capitalize">{rule.ruleCategory}</Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-[200px]">{rule.description}</TableCell>
                      <TableCell className="text-xs font-mono text-amber-400">{rule.threshold}</TableCell>
                      <TableCell>
                        <span className={`text-xs font-mono px-1.5 py-0.5 rounded border ${METHOD_COLORS[rule.detectionMethod] || ""}`}>
                          {rule.detectionMethod}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        <span className={rule.triggerCount > 1000 ? "text-destructive font-bold" : rule.triggerCount > 100 ? "text-amber-400" : ""}>
                          {formatNumber(rule.triggerCount)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <Activity className={`h-3 w-3 ${rule.status === "active" ? "text-emerald-400" : rule.status === "paused" ? "text-amber-400" : "text-muted-foreground"}`} />
                          <span className={`text-xs capitalize ${rule.status === "active" ? "text-emerald-400" : rule.status === "paused" ? "text-amber-400" : "text-muted-foreground"}`}>
                            {rule.status}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {rule.lastTriggered ? new Date(rule.lastTriggered).toLocaleDateString() : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* INTEGRITY SCORES TAB */}
        <TabsContent value="scores" className="space-y-4">
          <Card>
            <div className="p-4 border-b flex flex-wrap justify-between items-center gap-3 bg-card/50">
              <h3 className="font-semibold">Integrity Score Dashboard</h3>
              <Select value={scoreEntityType} onValueChange={setScoreEntityType}>
                <SelectTrigger className="w-[160px] h-8 text-xs">
                  <SelectValue placeholder="Entity Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Entities</SelectItem>
                  <SelectItem value="county">County Level</SelectItem>
                  <SelectItem value="school">School Level</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Entity Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Score (0–100)</TableHead>
                    <TableHead className="text-right">Anomalies</TableHead>
                    <TableHead>Confidence</TableHead>
                    <TableHead>Last Validated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingScores ? (
                    Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={6}><Skeleton className="h-6 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : integrityScores?.map((score) => (
                    <TableRow key={score.entityId}>
                      <TableCell className="font-medium">{score.entityName}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs uppercase tracking-wide">{score.entityType}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-28 h-2 bg-secondary rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${score.score > 80 ? "bg-emerald-500" : score.score > 50 ? "bg-amber-500" : "bg-destructive"}`}
                              style={{ width: `${score.score}%` }}
                            />
                          </div>
                          <span className={`font-mono font-bold text-sm ${score.score > 80 ? "text-emerald-400" : score.score > 50 ? "text-amber-400" : "text-destructive"}`}>
                            {score.score}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {(score as any).anomalyCount ?? "—"}
                      </TableCell>
                      <TableCell><StatusBadge status={score.confidence as any} /></TableCell>
                      <TableCell className="text-sm text-muted-foreground">{new Date(score.lastValidated).toLocaleDateString()}</TableCell>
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
