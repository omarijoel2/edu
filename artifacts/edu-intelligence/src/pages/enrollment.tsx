import React, { useState } from "react";
import { 
  useGetEnrollmentAnomalies,
  useGetEnrollmentDuplicates,
  useGetEnrollmentIntegrityScores,
  useGetEnrollmentStats
} from "@workspace/api-client-react";
import { 
  getGetEnrollmentAnomaliesQueryKey,
  getGetEnrollmentDuplicatesQueryKey,
  getGetEnrollmentIntegrityScoresQueryKey,
  getGetEnrollmentStatsQueryKey 
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import { ShieldAlert, Users, Percent, AlertCircle } from "lucide-react";
import { formatNumber } from "@/lib/utils";

export default function Enrollment() {
  const [anomalyRiskLevel, setAnomalyRiskLevel] = useState<string>("all");

  const { data: stats, isLoading: loadingStats } = useGetEnrollmentStats({ query: { queryKey: getGetEnrollmentStatsQueryKey() } });
  
  const anomaliesParams = anomalyRiskLevel !== "all" ? { riskLevel: anomalyRiskLevel as any } : undefined;
  const { data: anomalies, isLoading: loadingAnomalies } = useGetEnrollmentAnomalies(anomaliesParams, { 
    query: { queryKey: getGetEnrollmentAnomaliesQueryKey(anomaliesParams) } 
  });
  
  const { data: duplicates, isLoading: loadingDuplicates } = useGetEnrollmentDuplicates({ query: { queryKey: getGetEnrollmentDuplicatesQueryKey() } });
  const { data: integrityScores, isLoading: loadingScores } = useGetEnrollmentIntegrityScores({ query: { queryKey: getGetEnrollmentIntegrityScoresQueryKey() } });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Enrollment Integrity</h1>
          <p className="text-muted-foreground mt-1">Module 01: Anomaly detection and record validation.</p>
        </div>
      </div>

      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {loadingStats ? (
          Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)
        ) : stats && (
          <>
            <Card className="border-l-4 border-l-destructive">
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-destructive" />
                  Total Anomalies
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{formatNumber(stats.totalAnomalies)}</div>
                <p className="text-sm text-destructive/80 mt-1 font-mono">{formatNumber(stats.highRisk)} High Risk</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <Users className="h-4 w-4 text-amber-500" />
                  Duplicate Records
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{formatNumber(stats.duplicateRecords)}</div>
                <p className="text-sm text-muted-foreground mt-1">Pending resolution</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-primary" />
                  Avg Integrity Score
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.avgIntegrityScore.toFixed(1)}/100</div>
                <p className="text-sm text-muted-foreground mt-1">National average</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <Percent className="h-4 w-4 text-emerald-500" />
                  Schools Validated
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{formatNumber(stats.schoolsValidated)}</div>
                <p className="text-sm text-muted-foreground mt-1">Last 30 days</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Tabs defaultValue="anomalies" className="space-y-4">
        <TabsList className="bg-muted">
          <TabsTrigger value="anomalies">Anomalies ({anomalies?.length || 0})</TabsTrigger>
          <TabsTrigger value="duplicates">Duplicate Learners ({duplicates?.length || 0})</TabsTrigger>
          <TabsTrigger value="scores">Integrity Scores</TabsTrigger>
        </TabsList>

        <TabsContent value="anomalies" className="space-y-4">
          <Card>
            <div className="p-4 border-b flex justify-between items-center bg-card/50">
              <h3 className="font-semibold">Flagged Anomalies</h3>
              <Select value={anomalyRiskLevel} onValueChange={setAnomalyRiskLevel}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by Risk" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Risks</SelectItem>
                  <SelectItem value="high">High Risk</SelectItem>
                  <SelectItem value="medium">Medium Risk</SelectItem>
                  <SelectItem value="low">Low Risk</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Institution</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Anomaly Type</TableHead>
                    <TableHead className="text-right">Current</TableHead>
                    <TableHead className="text-right">Previous</TableHead>
                    <TableHead className="text-right">Change</TableHead>
                    <TableHead>Risk</TableHead>
                    <TableHead>Date Flagged</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingAnomalies ? (
                    Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={8}><Skeleton className="h-6 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : anomalies?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-6 text-muted-foreground">No anomalies found.</TableCell>
                    </TableRow>
                  ) : anomalies?.map((anomaly) => (
                    <TableRow key={anomaly.id}>
                      <TableCell className="font-medium text-primary hover:underline cursor-pointer">{anomaly.schoolName}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm">{anomaly.county}</span>
                          <span className="text-xs text-muted-foreground">{anomaly.subcounty}</span>
                        </div>
                      </TableCell>
                      <TableCell>{anomaly.anomalyType}</TableCell>
                      <TableCell className="text-right font-mono">{formatNumber(anomaly.currentEnrollment)}</TableCell>
                      <TableCell className="text-right font-mono text-muted-foreground">{formatNumber(anomaly.previousEnrollment)}</TableCell>
                      <TableCell className="text-right">
                        <span className={`font-mono text-xs font-semibold px-2 py-1 rounded-sm ${anomaly.changePercent > 0 ? 'bg-emerald-500/10 text-emerald-500' : anomaly.changePercent < 0 ? 'bg-destructive/10 text-destructive' : 'bg-muted'}`}>
                          {anomaly.changePercent > 0 ? '+' : ''}{anomaly.changePercent}%
                        </span>
                      </TableCell>
                      <TableCell><StatusBadge status={anomaly.riskLevel} /></TableCell>
                      <TableCell className="text-sm text-muted-foreground">{new Date(anomaly.flaggedDate).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="duplicates" className="space-y-4">
          <Card>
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
                  ) : duplicates?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">No duplicates found.</TableCell>
                    </TableRow>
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
                            <div className="h-full bg-primary" style={{ width: `${duplicate.confidenceScore}%` }} />
                          </div>
                          <span className="text-xs font-mono">{duplicate.confidenceScore}%</span>
                        </div>
                      </TableCell>
                      <TableCell><StatusBadge status={duplicate.status === 'resolved' ? 'green' : 'amber'} label={duplicate.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="scores" className="space-y-4">
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Entity Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Score (0-100)</TableHead>
                    <TableHead>Confidence</TableHead>
                    <TableHead>Last Validated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingScores ? (
                    Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={5}><Skeleton className="h-6 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : integrityScores?.map((score) => (
                    <TableRow key={score.entityId}>
                      <TableCell className="font-medium">{score.entityName}</TableCell>
                      <TableCell className="text-xs uppercase tracking-wider">{score.entityType}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div className={`h-full ${score.score > 80 ? 'bg-emerald-500' : score.score > 50 ? 'bg-amber-500' : 'bg-destructive'}`} style={{ width: `${score.score}%` }} />
                          </div>
                          <span className="font-mono">{score.score}</span>
                        </div>
                      </TableCell>
                      <TableCell><StatusBadge status={score.confidence} /></TableCell>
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