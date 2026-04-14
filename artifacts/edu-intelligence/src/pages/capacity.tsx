import React from "react";
import { 
  useGetCapacityUtilization,
  useGetOvercrowdedInstitutions,
  useGetUnderutilizedInstitutions,
  useGetCapacityStats
} from "@workspace/api-client-react";
import { 
  getGetCapacityUtilizationQueryKey,
  getGetOvercrowdedInstitutionsQueryKey,
  getGetUnderutilizedInstitutionsQueryKey,
  getGetCapacityStatsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Users, AlertTriangle, CheckCircle } from "lucide-react";
import { formatNumber } from "@/lib/utils";

export default function Capacity() {
  const { data: stats, isLoading: loadingStats } = useGetCapacityStats({ query: { queryKey: getGetCapacityStatsQueryKey() } });
  const { data: utilization, isLoading: loadingUtilization } = useGetCapacityUtilization({ query: { queryKey: getGetCapacityUtilizationQueryKey() } });
  const { data: overcrowded, isLoading: loadingOvercrowded } = useGetOvercrowdedInstitutions({ query: { queryKey: getGetOvercrowdedInstitutionsQueryKey() } });
  const { data: underutilized, isLoading: loadingUnderutilized } = useGetUnderutilizedInstitutions({ query: { queryKey: getGetUnderutilizedInstitutionsQueryKey() } });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Capacity Utilization</h1>
          <p className="text-muted-foreground mt-1">Module 03: Infrastructure alignment and resource distribution.</p>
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
                  <Building2 className="h-4 w-4" /> Total Institutions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{formatNumber(stats.totalInstitutions)}</div>
                <p className="text-sm text-muted-foreground mt-1 font-mono">{stats.avgUtilizationRate}% Avg Utilization</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-destructive">
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-destructive" /> Overcrowded
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-destructive">{formatNumber(stats.overcrowded)}</div>
                <p className="text-sm text-destructive/80 mt-1 font-mono">{formatNumber(stats.learnersOverCapacity)} Learners Over Cap</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-emerald-500">
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-emerald-500" /> Optimal
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-emerald-500">{formatNumber(stats.optimal)}</div>
                <p className="text-sm text-muted-foreground mt-1">Institutions</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-amber-500">
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <Users className="h-4 w-4 text-amber-500" /> Underutilized
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-amber-500">{formatNumber(stats.underutilized)}</div>
                <p className="text-sm text-muted-foreground mt-1">Institutions</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList className="bg-muted">
          <TabsTrigger value="all">All Utilization ({utilization?.length || 0})</TabsTrigger>
          <TabsTrigger value="overcrowded" className="text-destructive data-[state=active]:text-destructive">Overcrowded ({overcrowded?.length || 0})</TabsTrigger>
          <TabsTrigger value="underutilized" className="text-amber-500 data-[state=active]:text-amber-500">Underutilized ({underutilized?.length || 0})</TabsTrigger>
        </TabsList>

        {[
          { value: "all", data: utilization, loading: loadingUtilization },
          { value: "overcrowded", data: overcrowded, loading: loadingOvercrowded },
          { value: "underutilized", data: underutilized, loading: loadingUnderutilized }
        ].map((tab) => (
          <TabsContent key={tab.value} value={tab.value} className="space-y-4">
            <Card>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Institution</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead className="text-right">Capacity</TableHead>
                      <TableHead className="text-right">Enrolled</TableHead>
                      <TableHead className="text-center">Utilization</TableHead>
                      <TableHead className="text-right">Learner/Class Ratio</TableHead>
                      <TableHead className="text-right">Teacher Ratio</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tab.loading ? (
                      Array(5).fill(0).map((_, i) => (
                        <TableRow key={i}>
                          <TableCell colSpan={8}><Skeleton className="h-6 w-full" /></TableCell>
                        </TableRow>
                      ))
                    ) : tab.data?.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-6 text-muted-foreground">No records found.</TableCell>
                      </TableRow>
                    ) : tab.data?.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell className="font-medium text-primary hover:underline cursor-pointer">{record.institutionName}</TableCell>
                        <TableCell className="text-sm">{record.county}</TableCell>
                        <TableCell className="text-right font-mono text-muted-foreground">{formatNumber(record.approvedCapacity)}</TableCell>
                        <TableCell className="text-right font-mono">{formatNumber(record.currentEnrollment)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 justify-center">
                            <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                              <div className={`h-full ${record.utilizationRate > 100 ? 'bg-destructive' : record.utilizationRate < 70 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(record.utilizationRate, 100)}%` }} />
                            </div>
                            <span className="text-xs font-mono w-8">{record.utilizationRate}%</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-mono">{record.learnersPerClassroom}</TableCell>
                        <TableCell className="text-right font-mono">{record.teacherRatio}</TableCell>
                        <TableCell><StatusBadge status={record.status} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}