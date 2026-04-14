import React, { useState } from "react";
import { 
  useGetGhostSchools,
  useGetGhostLearners,
  useGetGhostStats
} from "@workspace/api-client-react";
import { 
  getGetGhostSchoolsQueryKey,
  getGetGhostLearnersQueryKey,
  getGetGhostStatsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Ghost, Search, AlertCircle, Banknote } from "lucide-react";
import { formatNumber, formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export default function GhostDetection() {
  const { data: stats, isLoading: loadingStats } = useGetGhostStats({ query: { queryKey: getGetGhostStatsQueryKey() } });
  const { data: schools, isLoading: loadingSchools } = useGetGhostSchools(undefined, { query: { queryKey: getGetGhostSchoolsQueryKey() } });
  const { data: learners, isLoading: loadingLearners } = useGetGhostLearners({ query: { queryKey: getGetGhostLearnersQueryKey() } });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Ghost Detection</h1>
          <p className="text-muted-foreground mt-1">Module 04: Identification of non-existent schools and learners.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {loadingStats ? (
          Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)
        ) : stats && (
          <>
            <Card className="border-l-4 border-l-destructive">
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <Ghost className="h-4 w-4 text-destructive" /> Flagged Schools
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{formatNumber(stats.flaggedSchools)}</div>
                <p className="text-sm text-destructive/80 mt-1 font-mono">{formatNumber(stats.highRiskSchools)} High Risk</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-destructive">
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <Banknote className="h-4 w-4 text-destructive" /> Financial Exposure
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-destructive">{formatCurrency(stats.totalFinancialExposure)}</div>
                <p className="text-sm text-muted-foreground mt-1">Estimated annual leakage</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-500" /> Suspected Learners
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{formatNumber(stats.suspectedGhostLearners)}</div>
                <p className="text-sm text-muted-foreground mt-1">Flagged for verification</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <Search className="h-4 w-4 text-primary" /> Active Investigations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{formatNumber(stats.casesUnderInvestigation)}</div>
                <p className="text-sm text-muted-foreground mt-1 font-mono text-emerald-500">{formatNumber(stats.resolvedCases)} Resolved</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Tabs defaultValue="schools" className="space-y-4">
        <TabsList className="bg-muted">
          <TabsTrigger value="schools">Flagged Schools ({schools?.length || 0})</TabsTrigger>
          <TabsTrigger value="learners">Suspected Learners ({learners?.length || 0})</TabsTrigger>
        </TabsList>

        <TabsContent value="schools" className="space-y-4">
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Institution</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Flagged Reasons</TableHead>
                    <TableHead className="text-right">Reported Enr.</TableHead>
                    <TableHead className="text-right">Verified Tchr.</TableHead>
                    <TableHead className="text-right">Exposure</TableHead>
                    <TableHead>Risk</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingSchools ? (
                    Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={8}><Skeleton className="h-6 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : schools?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-6 text-muted-foreground">No flagged schools found.</TableCell>
                    </TableRow>
                  ) : schools?.map((school) => (
                    <TableRow key={school.id}>
                      <TableCell className="font-medium text-primary hover:underline cursor-pointer">{school.schoolName}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm">{school.county}</span>
                          <span className="text-xs text-muted-foreground">{school.subcounty}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {school.flaggedReasons.map((r, i) => <Badge key={i} variant="secondary" className="text-[10px]">{r}</Badge>)}
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono">{formatNumber(school.reportedEnrollment)}</TableCell>
                      <TableCell className="text-right font-mono text-destructive">{school.verifiedTeachers}</TableCell>
                      <TableCell className="text-right font-mono font-medium text-destructive">{formatCurrency(school.financialExposure)}</TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1 items-start">
                           <StatusBadge status={school.riskLevel} />
                           <span className="text-[10px] font-mono text-muted-foreground">Score: {school.riskScore}</span>
                        </div>
                      </TableCell>
                      <TableCell><span className="text-xs font-medium uppercase tracking-wider">{school.status.replace('_', ' ')}</span></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="learners" className="space-y-4">
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference ID</TableHead>
                    <TableHead>School</TableHead>
                    <TableHead>County</TableHead>
                    <TableHead>Detection Method</TableHead>
                    <TableHead>Confidence</TableHead>
                    <TableHead className="text-right">Financial Impact</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingLearners ? (
                    Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={7}><Skeleton className="h-6 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : learners?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">No suspected learners found.</TableCell>
                    </TableRow>
                  ) : learners?.map((learner) => (
                    <TableRow key={learner.id}>
                      <TableCell className="font-mono text-sm">{learner.referenceId}</TableCell>
                      <TableCell className="font-medium text-primary">{learner.school}</TableCell>
                      <TableCell className="text-sm">{learner.county}</TableCell>
                      <TableCell className="text-sm">{learner.detectionMethod}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div className="h-full bg-primary" style={{ width: `${learner.confidenceScore}%` }} />
                          </div>
                          <span className="text-xs font-mono">{learner.confidenceScore}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-destructive">{formatCurrency(learner.financialImpact)}</TableCell>
                      <TableCell><StatusBadge status={learner.status === 'investigating' ? 'amber' : 'red'} label={learner.status} /></TableCell>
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