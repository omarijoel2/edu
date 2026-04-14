import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetFundingAlignment,
  useGetFundingDiscrepancies,
  useGetFundingStats,
  getGetFundingAlignmentQueryKey,
  getGetFundingDiscrepanciesQueryKey,
  getGetFundingStatsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Wallet, TrendingUp, TrendingDown, DollarSign, Search, CheckCircle } from "lucide-react";
import { formatNumber, formatCurrency } from "@/lib/utils";
import { useSection } from "@/hooks/use-section";

export default function Funding() {
  const [section, setSection] = useSection("overview");
  const queryClient = useQueryClient();
  const [updating, setUpdating] = useState<string | null>(null);

  const { data: stats, isLoading: loadingStats } = useGetFundingStats({ query: { queryKey: getGetFundingStatsQueryKey() } });
  const { data: alignment, isLoading: loadingAlignment } = useGetFundingAlignment({ query: { queryKey: getGetFundingAlignmentQueryKey() } });
  const { data: discrepancies, isLoading: loadingDiscrepancies } = useGetFundingDiscrepancies({ query: { queryKey: getGetFundingDiscrepanciesQueryKey() } });

  const updateDiscrepancyStatus = async (id: string, investigationStatus: string) => {
    setUpdating(id);
    try {
      await fetch(`/api/funding/discrepancies/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ investigationStatus }),
      });
      await queryClient.invalidateQueries({ queryKey: getGetFundingDiscrepanciesQueryKey() });
      await queryClient.invalidateQueries({ queryKey: getGetFundingAlignmentQueryKey() });
    } finally { setUpdating(null); }
  };

  const AlignmentTable = ({ data, loading }: { data: typeof alignment; loading: boolean }) => (
    <Card>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Institution</TableHead>
              <TableHead>Level / County</TableHead>
              <TableHead className="text-right">Verified Enr.</TableHead>
              <TableHead className="text-right">Expected</TableHead>
              <TableHead className="text-right">Disbursed</TableHead>
              <TableHead className="text-right">Variance</TableHead>
              <TableHead>Risk</TableHead>
              <TableHead>Investigation</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={9}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
            ) : !data?.length ? (
              <TableRow><TableCell colSpan={9} className="text-center py-6 text-muted-foreground">No records found.</TableCell></TableRow>
            ) : data.map((record) => (
              <TableRow key={record.id}>
                <TableCell className="font-medium text-primary text-sm">{record.schoolName}</TableCell>
                <TableCell><div className="flex flex-col"><span className="text-xs">{record.level}</span><span className="text-xs text-muted-foreground">{record.county}</span></div></TableCell>
                <TableCell className="text-right font-mono text-sm">{formatNumber(record.verifiedEnrollment)}</TableCell>
                <TableCell className="text-right font-mono text-muted-foreground text-sm">{formatCurrency(record.expectedFunding)}</TableCell>
                <TableCell className="text-right font-mono font-medium text-sm">{formatCurrency(record.actualFunding)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex flex-col items-end">
                    <span className={`font-mono text-xs font-medium ${record.variance > 0 ? "text-destructive" : record.variance < 0 ? "text-amber-500" : "text-emerald-500"}`}>
                      {record.variance > 0 ? "+" : ""}{formatCurrency(record.variance)}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{record.variancePercent}%</span>
                  </div>
                </TableCell>
                <TableCell><StatusBadge status={record.riskLevel} /></TableCell>
                <TableCell>
                  <Badge className={`text-[10px] ${(record as any).investigationStatus === "resolved" ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : (record as any).investigationStatus === "investigating" ? "bg-amber-500/20 text-amber-400 border-amber-500/30" : "bg-muted text-muted-foreground"}`}>
                    {(record as any).investigationStatus || "pending"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {(record as any).investigationStatus !== "investigating" && record.riskLevel !== "low" && (
                      <Button size="sm" variant="outline" className="h-7 text-xs border-amber-500/50 text-amber-400" disabled={updating === record.id}
                        onClick={() => updateDiscrepancyStatus(record.id, "investigating")}>
                        <Search className="h-3 w-3 mr-1" />Investigate
                      </Button>
                    )}
                    {(record as any).investigationStatus === "investigating" && (
                      <Button size="sm" variant="outline" className="h-7 text-xs border-emerald-500/50 text-emerald-400" disabled={updating === record.id}
                        onClick={() => updateDiscrepancyStatus(record.id, "resolved")}>
                        <CheckCircle className="h-3 w-3 mr-1" />Resolve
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
  );

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":      { title: "Funding Overview",       description: "Capitation distribution summary, variance detection, and financial leakage estimation." },
    "discrepancies": { title: "Funding Discrepancies",  description: "Institutions with significant variance between NEMIS enrollment and capitation received." },
    "alignment":     { title: "Alignment Map",          description: "County-level funding allocation vs learner population heatmap and equity index." },
  };
  const currentMeta = sectionMeta[section] ?? { title: "Funding Alignment", description: "Capitation distribution analysis, variance detection, and financial leakage estimation." };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <p className="text-xs font-mono text-muted-foreground tracking-widest mb-1">FUNDING ALIGNMENT · MODULE 05</p>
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
              <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Wallet className="h-3 w-3 text-primary" />Total Disbursed</div><div className="text-xl font-bold">{formatCurrency(stats.totalDisbursed)}</div><div className="text-xs text-muted-foreground mt-1">Budget: {formatCurrency(stats.totalBudget)}</div></CardContent></Card>
              <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><TrendingUp className="h-3 w-3 text-destructive" />Total Variance</div><div className="text-xl font-bold text-destructive">{formatCurrency(stats.totalVariance)}</div><div className="text-xs text-muted-foreground mt-1">Avg: {stats.avgVariancePercent}%</div></CardContent></Card>
              <Card className="border-l-4 border-l-amber-500"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><TrendingDown className="h-3 w-3 text-amber-500" />Overfunded</div><div className="text-2xl font-bold">{formatNumber(stats.overfundedInstitutions)}</div><div className="text-xs text-muted-foreground mt-1">Institutions</div></CardContent></Card>
              <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><DollarSign className="h-3 w-3 text-destructive" />Est. Leakage</div><div className="text-xl font-bold text-destructive">{formatCurrency(stats.estimatedLeakage)}</div><div className="text-xs text-muted-foreground mt-1">System-wide</div></CardContent></Card>
            </>
          )}
        </div>
      )}

      <Tabs value={section} onValueChange={setSection} className="space-y-4">
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2 text-destructive"><DollarSign className="h-4 w-4" />Highest Variance Institutions</CardTitle></CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-6">School</TableHead><TableHead>County</TableHead><TableHead className="text-right pr-6">Variance</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(discrepancies || []).slice(0, 5).map(r => (
                      <TableRow key={r.id}>
                        <TableCell className="pl-6 font-medium text-sm text-primary">{r.schoolName}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{r.county}</TableCell>
                        <TableCell className="pr-6 text-right font-mono text-destructive text-xs">{formatCurrency(r.variance)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Funding Risk Summary</CardTitle></CardHeader>
              <CardContent className="space-y-3 pt-2">
                {stats && (
                  <>
                    <div className="flex justify-between items-center py-2 border-b border-border/50">
                      <span className="text-sm">Budget Utilization</span>
                      <span className="font-mono text-sm">{((stats.totalDisbursed / stats.totalBudget) * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-border/50">
                      <span className="text-sm">Overfunded Institutions</span>
                      <span className="font-mono text-sm text-amber-400">{formatNumber(stats.overfundedInstitutions)}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-border/50">
                      <span className="text-sm">Underfunded Institutions</span>
                      <span className="font-mono text-sm text-destructive">{formatNumber(stats.underfundedInstitutions)}</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-sm font-medium">Estimated Leakage Rate</span>
                      <span className="font-mono text-sm text-destructive font-bold">{((stats.estimatedLeakage / stats.totalDisbursed) * 100).toFixed(1)}%</span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="discrepancies" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="destructive" className="text-xs">{discrepancies?.length || 0} Discrepancies</Badge>
            <span className="text-xs text-muted-foreground">Institutions where actual disbursement deviates {">"}10% from NEMIS-verified entitlement</span>
          </div>
          <AlignmentTable data={discrepancies} loading={loadingDiscrepancies} />
        </TabsContent>

        <TabsContent value="alignment" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <Badge className="text-xs bg-primary/20 text-primary border-primary/30">{alignment?.length || 0} Institutions</Badge>
            <span className="text-xs text-muted-foreground">Full capitation alignment map — all institutions with verified enrollment data</span>
          </div>
          <AlignmentTable data={alignment} loading={loadingAlignment} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
