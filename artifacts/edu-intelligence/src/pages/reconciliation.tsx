import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetReconciliationDiscrepancies,
  useGetDataConfidenceIndex,
  useGetReconciliationStats,
  getGetReconciliationDiscrepanciesQueryKey,
  getGetDataConfidenceIndexQueryKey,
  getGetReconciliationStatsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GitMerge, ShieldCheck, AlertOctagon, CheckSquare, Search } from "lucide-react";
import { formatNumber } from "@/lib/utils";
import { useSection } from "@/hooks/use-section";

export default function Reconciliation() {
  const [section, setSection] = useSection("overview");
  const queryClient = useQueryClient();
  const [updating, setUpdating] = useState<string | null>(null);

  const { data: stats, isLoading: loadingStats } = useGetReconciliationStats({ query: { queryKey: getGetReconciliationStatsQueryKey() } });
  const { data: discrepancies, isLoading: loadingDiscrepancies } = useGetReconciliationDiscrepancies({ query: { queryKey: getGetReconciliationDiscrepanciesQueryKey() } });
  const { data: confidence, isLoading: loadingConfidence } = useGetDataConfidenceIndex({ query: { queryKey: getGetDataConfidenceIndexQueryKey() } });

  const updateDiscrepancyStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      await fetch(`/api/reconciliation/discrepancies/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      await queryClient.invalidateQueries({ queryKey: getGetReconciliationDiscrepanciesQueryKey() });
    } finally { setUpdating(null); }
  };

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":      { title: "Reconciliation Overview",  description: "Inter-system data integrity status across NEMIS, TSC, KUCCPS, Treasury/IFMIS, and School Registry." },
    "discrepancies": { title: "Data Discrepancies",       description: "Active cross-system mismatches requiring investigation, resolution, or escalation." },
    "confidence":    { title: "Confidence Index",         description: "Per-system and aggregate data confidence scores tracking synchronisation quality." },
  };
  const currentMeta = sectionMeta[section] ?? { title: "Cross-System Reconciliation", description: "Inter-system data integrity and synchronisation across national education registries." };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <p className="text-xs font-mono text-muted-foreground tracking-widest mb-1">CROSS-SYSTEM RECONCILIATION · MODULE 06</p>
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
              <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><GitMerge className="h-3 w-3" />Systems Reconciled</div><div className="text-2xl font-bold">{stats.systemsReconciled}</div><div className="text-xs text-muted-foreground mt-1">Last run: {new Date(stats.lastRunDate).toLocaleDateString()}</div></CardContent></Card>
              <Card className="border-l-4 border-l-emerald-500"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><ShieldCheck className="h-3 w-3 text-emerald-500" />Confidence Score</div><div className="text-2xl font-bold text-primary">{stats.overallConfidenceScore}%</div><div className="text-xs text-muted-foreground mt-1">Overall data integrity</div></CardContent></Card>
              <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><AlertOctagon className="h-3 w-3 text-destructive" />Active Discrepancies</div><div className="text-2xl font-bold">{formatNumber(stats.totalDiscrepancies)}</div><div className="text-xs text-destructive/80 mt-1 font-mono">{formatNumber(stats.criticalDiscrepancies)} critical</div></CardContent></Card>
              <Card className="border-l-4 border-l-emerald-500"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><CheckSquare className="h-3 w-3 text-emerald-500" />Resolved Cases</div><div className="text-2xl font-bold text-emerald-500">{formatNumber(stats.resolvedDiscrepancies)}</div><div className="text-xs text-muted-foreground mt-1">Current period</div></CardContent></Card>
            </>
          )}
        </div>
      )}

      <Tabs value={section} onValueChange={setSection} className="space-y-4">
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><AlertOctagon className="h-4 w-4 text-destructive" />Critical Discrepancies</CardTitle></CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-6">Entity</TableHead><TableHead>Systems</TableHead><TableHead className="pr-6 text-right">Severity</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(discrepancies || []).filter(d => d.severity === "critical" || d.severity === "high").slice(0, 5).map(d => (
                      <TableRow key={d.id}>
                        <TableCell className="pl-6 font-medium text-sm text-primary">{d.entityName}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{d.sourceSystem} → {d.targetSystem}</TableCell>
                        <TableCell className="pr-6 text-right"><StatusBadge status={d.severity} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-500" />System Confidence Overview</CardTitle></CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-6">System</TableHead><TableHead>Score</TableHead><TableHead className="pr-6 text-right">Level</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(confidence || []).map(c => (
                      <TableRow key={c.system}>
                        <TableCell className="pl-6 font-mono text-sm">{c.system}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                              <div className={`h-full ${c.confidenceScore > 80 ? "bg-emerald-500" : c.confidenceScore > 65 ? "bg-amber-500" : "bg-destructive"}`} style={{ width: `${c.confidenceScore}%` }} />
                            </div>
                            <span className="text-xs font-mono">{c.confidenceScore}%</span>
                          </div>
                        </TableCell>
                        <TableCell className="pr-6 text-right"><StatusBadge status={c.level} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="discrepancies" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="destructive" className="text-xs">{discrepancies?.length || 0} Active Discrepancies</Badge>
            <span className="text-xs text-muted-foreground">Review and resolve cross-system data mismatches</span>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Entity</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Discrepancy</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Detected</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingDiscrepancies ? (
                    Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={9}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : discrepancies?.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium text-primary text-sm">{record.entityName}</TableCell>
                      <TableCell className="text-xs uppercase tracking-wider text-muted-foreground">{record.entityType}</TableCell>
                      <TableCell className="font-mono text-xs">{record.sourceSystem}</TableCell>
                      <TableCell className="font-mono text-xs">{record.targetSystem}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{record.discrepancyType}</TableCell>
                      <TableCell><StatusBadge status={record.severity} /></TableCell>
                      <TableCell>
                        <StatusBadge
                          status={record.status === "resolved" ? "green" : record.status === "under_review" ? "amber" : record.status === "escalated" ? "red" : "default"}
                          label={record.status.replace("_", " ")}
                        />
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{new Date(record.detectedDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {record.status === "detected" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs border-amber-500/50 text-amber-400" disabled={updating === record.id}
                              onClick={() => updateDiscrepancyStatus(record.id, "under_review")}>
                              <Search className="h-3 w-3 mr-1" />Review
                            </Button>
                          )}
                          {record.status === "under_review" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs border-emerald-500/50 text-emerald-400" disabled={updating === record.id}
                              onClick={() => updateDiscrepancyStatus(record.id, "resolved")}>
                              <CheckSquare className="h-3 w-3 mr-1" />Resolve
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

        <TabsContent value="confidence" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <Badge className="text-xs bg-emerald-500/20 text-emerald-400 border-emerald-500/30">Data Confidence Index</Badge>
            <span className="text-xs text-muted-foreground">System-by-system integrity scores across all reconciled platforms</span>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>System</TableHead>
                    <TableHead>Confidence Score</TableHead>
                    <TableHead>Level</TableHead>
                    <TableHead className="text-right">Completeness</TableHead>
                    <TableHead className="text-right">Consistency</TableHead>
                    <TableHead>Last Reconciled</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingConfidence ? (
                    Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={6}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : confidence?.map((record) => (
                    <TableRow key={record.system}>
                      <TableCell className="font-mono font-medium">{record.system}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div className={`h-full ${record.confidenceScore > 90 ? "bg-emerald-500" : record.confidenceScore > 75 ? "bg-amber-500" : "bg-destructive"}`} style={{ width: `${record.confidenceScore}%` }} />
                          </div>
                          <span className="text-sm font-mono">{record.confidenceScore}%</span>
                        </div>
                      </TableCell>
                      <TableCell><StatusBadge status={record.level} /></TableCell>
                      <TableCell className="text-right font-mono">{record.completeness}%</TableCell>
                      <TableCell className="text-right font-mono">{record.consistency}%</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{new Date(record.lastReconciled).toLocaleString()}</TableCell>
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
