import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetAuditCases,
  useGetAuditStats,
  useGetComplianceScorecard,
  getGetAuditCasesQueryKey,
  getGetAuditStatsQueryKey,
  getGetComplianceScorecardQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShieldCheck, Clock, FileWarning, Banknote, ArrowUpRight, CheckCircle, Search } from "lucide-react";
import { formatNumber, formatCurrency } from "@/lib/utils";
import { useSection } from "@/hooks/use-section";

export default function Audit() {
  const [section, setSection] = useSection("overview");
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [updating, setUpdating] = useState<string | null>(null);

  const { data: stats, isLoading: loadingStats } = useGetAuditStats({ query: { queryKey: getGetAuditStatsQueryKey() } });
  const { data: scorecard, isLoading: loadingScorecard } = useGetComplianceScorecard({ query: { queryKey: getGetComplianceScorecardQueryKey() } });

  const casesParams = statusFilter !== "all" ? { status: statusFilter as any } : undefined;
  const { data: cases, isLoading: loadingCases } = useGetAuditCases(casesParams, {
    query: { queryKey: getGetAuditCasesQueryKey(casesParams) },
  });

  const updateCaseStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      await fetch(`/api/audit/cases/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      await queryClient.invalidateQueries({ queryKey: getGetAuditCasesQueryKey() });
      await queryClient.invalidateQueries({ queryKey: getGetAuditStatsQueryKey() });
    } finally { setUpdating(null); }
  };

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":   { title: "Audit Overview",         description: "Open cases, overdue SLAs, financial exposure, and compliance monitoring across all 47 counties." },
    "cases":      { title: "Case Management",        description: "Active, escalated, and resolved audit cases with SLA tracking and financial recovery data." },
    "scorecard":  { title: "Compliance Scorecard",   description: "County and institution-level compliance ratings across procurement, HR, and financial controls." },
  };
  const currentMeta = sectionMeta[section] ?? { title: "Audit & Compliance", description: "Case management, SLA tracking, financial recovery, and compliance monitoring across all 47 counties." };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <p className="text-xs font-mono text-muted-foreground tracking-widest mb-1">AUDIT & COMPLIANCE · MODULE 11</p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{currentMeta.title}</h1>
          <p className="text-muted-foreground mt-1">{currentMeta.description}</p>
        </div>
      </div>



      {section === "overview" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {loadingStats ? (
            Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)
          ) : stats && (
            <>
              <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><FileWarning className="h-3 w-3" />Open Cases</div><div className="text-2xl font-bold text-primary">{formatNumber(stats.openCases)}</div><div className="text-xs text-muted-foreground mt-1 font-mono">{formatNumber(stats.escalatedCases)} escalated</div></CardContent></Card>
              <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Clock className="h-3 w-3 text-destructive" />Overdue Cases</div><div className="text-2xl font-bold text-destructive">{formatNumber(stats.overdueCases)}</div><div className="text-xs text-muted-foreground mt-1">SLA exceeded</div></CardContent></Card>
              <Card className="border-l-4 border-l-amber-500"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Banknote className="h-3 w-3 text-amber-500" />Financial Exposure</div><div className="text-xl font-bold text-amber-500">{formatCurrency(stats.totalFinancialExposure)}</div><div className="text-xs text-emerald-500 mt-1 font-mono">Rec: {formatCurrency(stats.recoveredAmount)}</div></CardContent></Card>
              <Card className="border-l-4 border-l-emerald-500"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><ShieldCheck className="h-3 w-3 text-emerald-500" />Avg Resolution</div><div className="text-2xl font-bold">{stats.avgTimeToClose} days</div><div className="text-xs text-muted-foreground mt-1">Time to close</div></CardContent></Card>
            </>
          )}
        </div>
      )}

      <Tabs value={section} onValueChange={setSection} className="space-y-4">
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2 text-destructive"><FileWarning className="h-4 w-4" />Critical Open Cases</CardTitle></CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-6">Case</TableHead><TableHead>Institution</TableHead><TableHead className="pr-6 text-right">Exposure</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(cases || []).filter(c => c.severity === "critical").slice(0, 5).map(c => (
                      <TableRow key={c.id}>
                        <TableCell className="pl-6">
                          <div className="flex flex-col">
                            <span className="font-mono text-[10px] text-muted-foreground">{c.caseNumber}</span>
                            <span className="font-medium text-xs text-primary">{c.title.substring(0, 40)}...</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{c.county}</TableCell>
                        <TableCell className="pr-6 text-right font-mono text-destructive text-xs">{formatCurrency(c.financialExposure)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Compliance Leaderboard</CardTitle><CardDescription className="text-xs">Top counties by compliance score</CardDescription></CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-6">County</TableHead><TableHead>Score</TableHead><TableHead className="pr-6 text-right">Open Cases</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(scorecard || []).sort((a, b) => b.complianceScore - a.complianceScore).slice(0, 6).map(s => (
                      <TableRow key={s.county}>
                        <TableCell className="pl-6 font-medium text-sm">{s.county}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                              <div className={`h-full ${s.complianceScore > 80 ? "bg-emerald-500" : s.complianceScore > 50 ? "bg-amber-500" : "bg-destructive"}`} style={{ width: `${s.complianceScore}%` }} />
                            </div>
                            <span className="font-mono text-xs">{s.complianceScore}</span>
                          </div>
                        </TableCell>
                        <TableCell className={`pr-6 text-right font-mono text-xs ${s.openCases > 0 ? "text-destructive" : "text-emerald-500"}`}>{s.openCases}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="cases" className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <Badge variant="destructive" className="text-xs">{cases?.length || 0} Cases</Badge>
              <span className="text-xs text-muted-foreground">Update case status to track investigation progress</span>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px] h-8 text-xs">
                <SelectValue placeholder="Filter Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Cases</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="escalated">Escalated</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Case # / Title</TableHead>
                    <TableHead>Entity / Module</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Exposure</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Timeline</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingCases ? (
                    Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={8}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : !cases?.length ? (
                    <TableRow><TableCell colSpan={8} className="text-center py-6 text-muted-foreground">No cases found.</TableCell></TableRow>
                  ) : cases?.map((auditCase) => (
                    <TableRow key={auditCase.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-mono text-xs text-muted-foreground">{auditCase.caseNumber}</span>
                          <span className="font-medium text-primary text-xs">{auditCase.title}</span>
                          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{auditCase.caseType}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium">{auditCase.institution}</span>
                          <span className="text-xs text-muted-foreground">{auditCase.county} • {auditCase.sourceModule}</span>
                        </div>
                      </TableCell>
                      <TableCell><StatusBadge status={auditCase.severity} /></TableCell>
                      <TableCell>
                        <StatusBadge
                          status={["resolved", "closed"].includes(auditCase.status) ? "green" : auditCase.status === "escalated" ? "red" : "amber"}
                          label={auditCase.status.replace("_", " ")}
                        />
                      </TableCell>
                      <TableCell className="text-right font-mono text-destructive text-xs">{formatCurrency(auditCase.financialExposure)}</TableCell>
                      <TableCell className="text-xs">{auditCase.assignedTo}</TableCell>
                      <TableCell>
                        <div className="flex flex-col text-xs text-muted-foreground">
                          <span>Opened: {new Date(auditCase.openedDate).toLocaleDateString()}</span>
                          <span>Updated: {new Date(auditCase.lastUpdated).toLocaleDateString()}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {auditCase.status === "open" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs border-amber-500/50 text-amber-400" disabled={updating === auditCase.id}
                              onClick={() => updateCaseStatus(auditCase.id, "under_review")}>
                              <Search className="h-3 w-3 mr-1" />Review
                            </Button>
                          )}
                          {auditCase.status === "field_verification" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs border-amber-500/50 text-amber-400" disabled={updating === auditCase.id}
                              onClick={() => updateCaseStatus(auditCase.id, "under_review")}>
                              <Search className="h-3 w-3 mr-1" />Review
                            </Button>
                          )}
                          {auditCase.status === "under_review" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs border-destructive/50 text-destructive" disabled={updating === auditCase.id}
                              onClick={() => updateCaseStatus(auditCase.id, "escalated")}>
                              <ArrowUpRight className="h-3 w-3 mr-1" />Escalate
                            </Button>
                          )}
                          {["under_review", "escalated"].includes(auditCase.status) && (
                            <Button size="sm" variant="outline" className="h-7 text-xs border-emerald-500/50 text-emerald-400" disabled={updating === auditCase.id}
                              onClick={() => updateCaseStatus(auditCase.id, "closed")}>
                              <CheckCircle className="h-3 w-3 mr-1" />Close
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="scorecard" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <Badge className="text-xs bg-emerald-500/20 text-emerald-400 border-emerald-500/30">{scorecard?.length || 0} Counties</Badge>
            <span className="text-xs text-muted-foreground">Compliance scores, case load, and financial exposure by county</span>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>County</TableHead>
                    <TableHead>Compliance Score</TableHead>
                    <TableHead className="text-right">Open Cases</TableHead>
                    <TableHead className="text-right">Resolved</TableHead>
                    <TableHead>Trend</TableHead>
                    <TableHead className="text-right">Financial Exposure</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingScorecard ? (
                    Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={6}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : scorecard?.map((entry) => (
                    <TableRow key={entry.county}>
                      <TableCell className="font-medium">{entry.county}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div className={`h-full ${entry.complianceScore > 80 ? "bg-emerald-500" : entry.complianceScore > 50 ? "bg-amber-500" : "bg-destructive"}`} style={{ width: `${entry.complianceScore}%` }} />
                          </div>
                          <span className="font-mono text-sm">{entry.complianceScore}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-destructive">{entry.openCases}</TableCell>
                      <TableCell className="text-right font-mono text-emerald-500">{entry.resolvedCases}</TableCell>
                      <TableCell><span className="text-xs uppercase text-muted-foreground tracking-wider">{entry.trend}</span></TableCell>
                      <TableCell className="text-right font-mono font-medium">{formatCurrency(entry.financialExposure)}</TableCell>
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
