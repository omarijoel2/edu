import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetGhostSchools,
  useGetGhostLearners,
  useGetGhostStats,
  getGetGhostSchoolsQueryKey,
  getGetGhostLearnersQueryKey,
  getGetGhostStatsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Ghost, Search, AlertCircle, Banknote, ShieldCheck, XCircle } from "lucide-react";
import { formatNumber, formatCurrency } from "@/lib/utils";
import { useSection } from "@/hooks/use-section";

export default function GhostDetection() {
  const [section, setSection] = useSection("overview");
  const queryClient = useQueryClient();
  const [updating, setUpdating] = useState<string | null>(null);

  const { data: stats, isLoading: loadingStats } = useGetGhostStats({ query: { queryKey: getGetGhostStatsQueryKey() } });
  const { data: schools, isLoading: loadingSchools } = useGetGhostSchools(undefined, { query: { queryKey: getGetGhostSchoolsQueryKey() } });
  const { data: learners, isLoading: loadingLearners } = useGetGhostLearners({ query: { queryKey: getGetGhostLearnersQueryKey() } });

  const updateSchoolStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      await fetch(`/api/ghost/schools/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      await queryClient.invalidateQueries({ queryKey: getGetGhostSchoolsQueryKey() });
    } finally { setUpdating(null); }
  };

  const updateLearnerStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      await fetch(`/api/ghost/learners/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      await queryClient.invalidateQueries({ queryKey: getGetGhostLearnersQueryKey() });
    } finally { setUpdating(null); }
  };

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":  { title: "Ghost Detection Overview",  description: "Summary of flagged ghost schools, suspected learner fabrications, and financial exposure estimates." },
    "schools":   { title: "Ghost Schools",             description: "Schools flagged as non-existent or misrepresenting enrollment for capitation purposes." },
    "learners":  { title: "Ghost Learners",            description: "Individual learner records suspected of being fabricated or duplicated for funding gain." },
  };
  const currentMeta = sectionMeta[section] ?? { title: "Ghost Detection", description: "Identification and investigation of non-existent schools and fabricated learner records." };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <p className="text-xs font-mono text-muted-foreground tracking-widest mb-1">GHOST DETECTION · MODULE 04</p>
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
              <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Ghost className="h-3 w-3 text-destructive" />Flagged Schools</div><div className="text-2xl font-bold">{formatNumber(stats.flaggedSchools)}</div><div className="text-xs text-destructive/80 mt-1 font-mono">{formatNumber(stats.highRiskSchools)} high risk</div></CardContent></Card>
              <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Banknote className="h-3 w-3 text-destructive" />Financial Exposure</div><div className="text-xl font-bold text-destructive">{formatCurrency(stats.totalFinancialExposure)}</div><div className="text-xs text-muted-foreground mt-1">Est. annual leakage</div></CardContent></Card>
              <Card className="border-l-4 border-l-amber-500"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><AlertCircle className="h-3 w-3 text-amber-500" />Suspected Learners</div><div className="text-2xl font-bold">{formatNumber(stats.suspectedGhostLearners)}</div><div className="text-xs text-muted-foreground mt-1">Flagged for verification</div></CardContent></Card>
              <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Search className="h-3 w-3 text-primary" />Active Investigations</div><div className="text-2xl font-bold">{formatNumber(stats.casesUnderInvestigation)}</div><div className="text-xs text-emerald-500 mt-1 font-mono">{formatNumber(stats.resolvedCases)} resolved</div></CardContent></Card>
            </>
          )}
        </div>
      )}

      <Tabs value={section} onValueChange={setSection} className="space-y-4">
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Ghost className="h-4 w-4 text-destructive" />High-Risk Flagged Schools</CardTitle><CardDescription className="text-xs">Schools with ghost indicators requiring urgent field verification.</CardDescription></CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-6">School</TableHead><TableHead>County</TableHead><TableHead className="text-right">Exposure</TableHead><TableHead className="pr-6 text-right">Risk</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(schools || []).filter(s => s.riskLevel === "high").map(s => (
                      <TableRow key={s.id}>
                        <TableCell className="pl-6 font-medium text-sm text-primary">{s.schoolName}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{s.county}</TableCell>
                        <TableCell className="text-right font-mono text-destructive text-xs">{formatCurrency(s.financialExposure)}</TableCell>
                        <TableCell className="pr-6 text-right"><StatusBadge status={s.riskLevel} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><AlertCircle className="h-4 w-4 text-amber-500" />Recent Ghost Learner Flags</CardTitle><CardDescription className="text-xs">High-confidence fabricated learner records detected.</CardDescription></CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-6">Ref ID</TableHead><TableHead>School</TableHead><TableHead className="text-right pr-6">Confidence</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(learners || []).slice(0, 5).map(l => (
                      <TableRow key={l.id}>
                        <TableCell className="pl-6 font-mono text-xs">{l.referenceId}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{l.school}</TableCell>
                        <TableCell className="pr-6 text-right font-mono text-xs text-amber-500">{l.confidenceScore}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="schools" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="destructive" className="text-xs">{schools?.length || 0} Flagged Schools</Badge>
            <span className="text-xs text-muted-foreground">Update investigation status to track field verification progress</span>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Institution</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Flagged Reasons</TableHead>
                    <TableHead className="text-right">Enr.</TableHead>
                    <TableHead className="text-right">Tchr.</TableHead>
                    <TableHead className="text-right">Exposure</TableHead>
                    <TableHead>Risk</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingSchools ? (
                    Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={9}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : schools?.map((school) => (
                    <TableRow key={school.id}>
                      <TableCell className="font-medium text-primary text-sm">{school.schoolName}</TableCell>
                      <TableCell><div className="flex flex-col"><span className="text-sm">{school.county}</span><span className="text-xs text-muted-foreground">{school.subcounty}</span></div></TableCell>
                      <TableCell><div className="flex flex-wrap gap-1">{school.flaggedReasons.slice(0, 2).map((r, i) => <Badge key={i} variant="secondary" className="text-[10px]">{r}</Badge>)}</div></TableCell>
                      <TableCell className="text-right font-mono text-sm">{formatNumber(school.reportedEnrollment)}</TableCell>
                      <TableCell className="text-right font-mono text-destructive">{school.verifiedTeachers}</TableCell>
                      <TableCell className="text-right font-mono font-medium text-destructive text-sm">{formatCurrency(school.financialExposure)}</TableCell>
                      <TableCell><div className="flex flex-col gap-1"><StatusBadge status={school.riskLevel} /><span className="text-[10px] font-mono text-muted-foreground">{school.riskScore}</span></div></TableCell>
                      <TableCell><span className="text-xs font-medium">{school.status}</span></TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {school.status !== "Field Verification" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs border-amber-500/50 text-amber-400" disabled={updating === school.id}
                              onClick={() => updateSchoolStatus(school.id, "Field Verification")}>Verify</Button>
                          )}
                          {school.status !== "Reviewed" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs border-emerald-500/50 text-emerald-400" disabled={updating === school.id}
                              onClick={() => updateSchoolStatus(school.id, "Reviewed")}>Clear</Button>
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

        <TabsContent value="learners" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="destructive" className="text-xs">{learners?.length || 0} Suspected Ghost Learners</Badge>
            <span className="text-xs text-muted-foreground">Confirm or clear individual learner ghost flags</span>
          </div>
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
                    <TableHead className="text-right">Impact</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingLearners ? (
                    Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={8}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : learners?.map((learner) => (
                    <TableRow key={learner.id}>
                      <TableCell className="font-mono text-xs">{learner.referenceId}</TableCell>
                      <TableCell className="font-medium text-primary text-sm">{learner.school}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{learner.county}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{learner.detectionMethod}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-12 h-1.5 bg-secondary rounded-full overflow-hidden"><div className="h-full bg-destructive" style={{ width: `${learner.confidenceScore}%` }} /></div>
                          <span className="text-xs font-mono">{learner.confidenceScore}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-destructive text-xs">{formatCurrency(learner.financialImpact)}</TableCell>
                      <TableCell><StatusBadge status={learner.status === "Confirmed" ? "red" : learner.status === "Under Review" ? "amber" : "default"} label={learner.status} /></TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {learner.status !== "Confirmed" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs border-destructive/50 text-destructive" disabled={updating === learner.id}
                              onClick={() => updateLearnerStatus(learner.id, "Confirmed")}>Confirm</Button>
                          )}
                          {learner.status !== "Cleared" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs border-emerald-500/50 text-emerald-400" disabled={updating === learner.id}
                              onClick={() => updateLearnerStatus(learner.id, "Cleared")}>Clear</Button>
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
      </Tabs>
    </div>
  );
}
