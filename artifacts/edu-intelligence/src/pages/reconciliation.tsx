import React from "react";
import { 
  useGetReconciliationDiscrepancies,
  useGetDataConfidenceIndex,
  useGetReconciliationStats
} from "@workspace/api-client-react";
import { 
  getGetReconciliationDiscrepanciesQueryKey,
  getGetDataConfidenceIndexQueryKey,
  getGetReconciliationStatsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GitMerge, ShieldCheck, AlertOctagon, CheckSquare } from "lucide-react";
import { formatNumber } from "@/lib/utils";

export default function Reconciliation() {
  const { data: stats, isLoading: loadingStats } = useGetReconciliationStats({ query: { queryKey: getGetReconciliationStatsQueryKey() } });
  const { data: discrepancies, isLoading: loadingDiscrepancies } = useGetReconciliationDiscrepancies({ query: { queryKey: getGetReconciliationDiscrepanciesQueryKey() } });
  const { data: confidence, isLoading: loadingConfidence } = useGetDataConfidenceIndex({ query: { queryKey: getGetDataConfidenceIndexQueryKey() } });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Cross-System Reconciliation</h1>
          <p className="text-muted-foreground mt-1">Module 06: Inter-system data integrity and synchronization.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {loadingStats ? (
          Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)
        ) : stats && (
          <>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <GitMerge className="h-4 w-4" /> Systems Reconciled
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.systemsReconciled}</div>
                <p className="text-xs text-muted-foreground mt-1">Last run: {new Date(stats.lastRunDate).toLocaleDateString()}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" /> Confidence Score
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{stats.overallConfidenceScore}%</div>
                <p className="text-sm text-muted-foreground mt-1">Overall data integrity</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-destructive">
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <AlertOctagon className="h-4 w-4 text-destructive" /> Active Discrepancies
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{formatNumber(stats.totalDiscrepancies)}</div>
                <p className="text-sm text-destructive/80 mt-1 font-mono">{formatNumber(stats.criticalDiscrepancies)} Critical</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <CheckSquare className="h-4 w-4 text-emerald-500" /> Resolved Cases
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-emerald-500">{formatNumber(stats.resolvedDiscrepancies)}</div>
                <p className="text-sm text-muted-foreground mt-1">In current period</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Tabs defaultValue="discrepancies" className="space-y-4">
        <TabsList className="bg-muted">
          <TabsTrigger value="discrepancies">Discrepancies ({discrepancies?.length || 0})</TabsTrigger>
          <TabsTrigger value="confidence">Data Confidence Index</TabsTrigger>
        </TabsList>

        <TabsContent value="discrepancies" className="space-y-4">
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
                    <TableHead>Date Detected</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingDiscrepancies ? (
                    Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={8}><Skeleton className="h-6 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : discrepancies?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-6 text-muted-foreground">No discrepancies found.</TableCell>
                    </TableRow>
                  ) : discrepancies?.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium text-primary hover:underline cursor-pointer">{record.entityName}</TableCell>
                      <TableCell className="text-xs uppercase tracking-wider">{record.entityType}</TableCell>
                      <TableCell className="font-mono text-sm">{record.sourceSystem}</TableCell>
                      <TableCell className="font-mono text-sm">{record.targetSystem}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{record.discrepancyType}</TableCell>
                      <TableCell><StatusBadge status={record.severity} /></TableCell>
                      <TableCell><StatusBadge status={record.status === 'resolved' ? 'green' : record.status === 'under_review' ? 'amber' : 'default'} label={record.status.replace('_', ' ')} /></TableCell>
                      <TableCell className="text-sm text-muted-foreground">{new Date(record.detectedDate).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="confidence" className="space-y-4">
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
                    Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={6}><Skeleton className="h-6 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : confidence?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-6 text-muted-foreground">No system data found.</TableCell>
                    </TableRow>
                  ) : confidence?.map((record) => (
                    <TableRow key={record.system}>
                      <TableCell className="font-mono font-medium">{record.system}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div className={`h-full ${record.confidenceScore > 90 ? 'bg-emerald-500' : record.confidenceScore > 75 ? 'bg-amber-500' : 'bg-destructive'}`} style={{ width: `${record.confidenceScore}%` }} />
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