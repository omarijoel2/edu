import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetCapacityUtilization,
  useGetOvercrowdedInstitutions,
  useGetUnderutilizedInstitutions,
  useGetCapacityStats,
  getGetCapacityUtilizationQueryKey,
  getGetOvercrowdedInstitutionsQueryKey,
  getGetUnderutilizedInstitutionsQueryKey,
  getGetCapacityStatsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building2, Users, AlertTriangle, CheckCircle, Flag, XCircle } from "lucide-react";
import { formatNumber } from "@/lib/utils";
import { useSection } from "@/hooks/use-section";

export default function Capacity() {
  const [section, setSection] = useSection("overview");
  const queryClient = useQueryClient();
  const [updating, setUpdating] = useState<string | null>(null);

  const { data: stats, isLoading: loadingStats } = useGetCapacityStats({ query: { queryKey: getGetCapacityStatsQueryKey() } });
  const { data: utilization, isLoading: loadingUtilization } = useGetCapacityUtilization({ query: { queryKey: getGetCapacityUtilizationQueryKey() } });
  const { data: overcrowded, isLoading: loadingOvercrowded } = useGetOvercrowdedInstitutions({ query: { queryKey: getGetOvercrowdedInstitutionsQueryKey() } });
  const { data: underutilized, isLoading: loadingUnderutilized } = useGetUnderutilizedInstitutions({ query: { queryKey: getGetUnderutilizedInstitutionsQueryKey() } });

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      await fetch(`/api/capacity/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      await queryClient.invalidateQueries({ queryKey: getGetCapacityUtilizationQueryKey() });
      await queryClient.invalidateQueries({ queryKey: getGetOvercrowdedInstitutionsQueryKey() });
      await queryClient.invalidateQueries({ queryKey: getGetUnderutilizedInstitutionsQueryKey() });
    } finally {
      setUpdating(null);
    }
  };

  const UtilizationTable = ({ data, loading }: { data: typeof utilization; loading: boolean }) => (
    <Card>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Institution</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Level</TableHead>
              <TableHead className="text-right">Capacity</TableHead>
              <TableHead className="text-right">Enrolled</TableHead>
              <TableHead className="text-center">Utilization</TableHead>
              <TableHead className="text-right">Ratio</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array(5).fill(0).map((_, i) => (
                <TableRow key={i}><TableCell colSpan={9}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
              ))
            ) : !data?.length ? (
              <TableRow><TableCell colSpan={9} className="text-center py-6 text-muted-foreground">No records found.</TableCell></TableRow>
            ) : data.map((record) => (
              <TableRow key={record.id}>
                <TableCell className="font-medium text-primary">{record.institutionName}</TableCell>
                <TableCell className="text-sm">{record.county}</TableCell>
                <TableCell className="text-xs text-muted-foreground uppercase">{record.level}</TableCell>
                <TableCell className="text-right font-mono text-muted-foreground">{formatNumber(record.approvedCapacity)}</TableCell>
                <TableCell className="text-right font-mono">{formatNumber(record.currentEnrollment)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 justify-center">
                    <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div className={`h-full ${record.utilizationRate > 100 ? "bg-destructive" : record.utilizationRate < 70 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${Math.min(record.utilizationRate, 100)}%` }} />
                    </div>
                    <span className={`text-xs font-mono w-10 ${record.utilizationRate > 100 ? "text-destructive" : record.utilizationRate < 70 ? "text-amber-500" : "text-emerald-500"}`}>{record.utilizationRate}%</span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-mono text-xs">{record.learnersPerClassroom}:1</TableCell>
                <TableCell><StatusBadge status={record.status} /></TableCell>
                <TableCell>
                  {record.status === "overstretched" && (
                    <Button size="sm" variant="outline" className="h-7 text-xs border-amber-500/50 text-amber-400 hover:bg-amber-500/10"
                      disabled={updating === record.id}
                      onClick={() => updateStatus(record.id, "under_review")}>
                      <Flag className="h-3 w-3 mr-1" />Flag Review
                    </Button>
                  )}
                  {record.status === "underutilized" && (
                    <Button size="sm" variant="outline" className="h-7 text-xs border-blue-500/50 text-blue-400 hover:bg-blue-500/10"
                      disabled={updating === record.id}
                      onClick={() => updateStatus(record.id, "review_reassignment")}>
                      <Flag className="h-3 w-3 mr-1" />Flag Reassign
                    </Button>
                  )}
                  {record.status === "optimal" && (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":      { title: "Capacity Overview",       description: "Infrastructure alignment, classroom ratios, and resource distribution across 32,847 institutions." },
    "utilization":   { title: "Utilization Analysis",    description: "Per-institution utilization rates, PTR analysis, and capacity trend tracking." },
    "overcrowded":   { title: "Overcrowded Schools",     description: "Institutions exceeding 100% capacity with learner-over-capacity counts and risk ratings." },
    "underutilized": { title: "Underutilized Schools",   description: "Institutions operating below 50% capacity with resource allocation inefficiency." },
  };
  const currentMeta = sectionMeta[section] ?? { title: "Capacity Utilization", description: "Infrastructure alignment, classroom ratios, and resource distribution across 32,847 institutions." };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <p className="text-xs font-mono text-muted-foreground tracking-widest mb-1">CAPACITY UTILIZATION · MODULE 03</p>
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
              <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Building2 className="h-3 w-3" />Total Institutions</div><div className="text-2xl font-bold">{formatNumber(stats.totalInstitutions)}</div><div className="text-xs text-muted-foreground mt-1">{stats.avgUtilizationRate}% avg utilization</div></CardContent></Card>
              <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><AlertTriangle className="h-3 w-3 text-destructive" />Overcrowded</div><div className="text-2xl font-bold text-destructive">{formatNumber(stats.overcrowded)}</div><div className="text-xs text-destructive/80 mt-1 font-mono">{formatNumber(stats.learnersOverCapacity)} learners over cap</div></CardContent></Card>
              <Card className="border-l-4 border-l-emerald-500"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><CheckCircle className="h-3 w-3 text-emerald-500" />Optimal</div><div className="text-2xl font-bold text-emerald-500">{formatNumber(stats.optimal)}</div><div className="text-xs text-muted-foreground mt-1">Institutions</div></CardContent></Card>
              <Card className="border-l-4 border-l-amber-500"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Users className="h-3 w-3 text-amber-500" />Underutilized</div><div className="text-2xl font-bold text-amber-500">{formatNumber(stats.underutilized)}</div><div className="text-xs text-muted-foreground mt-1">Institutions</div></CardContent></Card>
            </>
          )}
        </div>
      )}

      <Tabs value={section} onValueChange={setSection} className="space-y-4">
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-destructive" />Top Overcrowded Schools</CardTitle></CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-6">Institution</TableHead><TableHead>County</TableHead><TableHead className="text-right pr-6">Rate</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(overcrowded || []).slice(0, 5).map(r => (
                      <TableRow key={r.id}>
                        <TableCell className="pl-6 font-medium text-sm">{r.institutionName}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{r.county}</TableCell>
                        <TableCell className="text-right pr-6 font-mono text-destructive text-sm">{r.utilizationRate}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Users className="h-4 w-4 text-amber-500" />Top Underutilized Schools</CardTitle></CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-6">Institution</TableHead><TableHead>County</TableHead><TableHead className="text-right pr-6">Rate</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(underutilized || []).slice(0, 5).map(r => (
                      <TableRow key={r.id}>
                        <TableCell className="pl-6 font-medium text-sm">{r.institutionName}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{r.county}</TableCell>
                        <TableCell className="text-right pr-6 font-mono text-amber-500 text-sm">{r.utilizationRate}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="utilization" className="space-y-4">
          <UtilizationTable data={utilization} loading={loadingUtilization} />
        </TabsContent>

        <TabsContent value="overcrowded" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="destructive" className="text-xs">{overcrowded?.length || 0} Overcrowded Institutions</Badge>
            <span className="text-xs text-muted-foreground">Flag for infrastructure review or emergency resource deployment</span>
          </div>
          <UtilizationTable data={overcrowded} loading={loadingOvercrowded} />
        </TabsContent>

        <TabsContent value="underutilized" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <Badge className="text-xs bg-amber-500/20 text-amber-400 border-amber-500/30">{underutilized?.length || 0} Underutilized Institutions</Badge>
            <span className="text-xs text-muted-foreground">Flag for learner redistribution or resource reallocation review</span>
          </div>
          <UtilizationTable data={underutilized} loading={loadingUnderutilized} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
