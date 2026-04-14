import React from "react";
import {
  useGetEquityRegionalScores,
  useGetGenderParity,
  useGetUnderservedRegions,
  useGetEquityStats,
  getGetEquityRegionalScoresQueryKey,
  getGetGenderParityQueryKey,
  getGetUnderservedRegionsQueryKey,
  getGetEquityStatsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Map, Users, AlertTriangle, Activity } from "lucide-react";
import { formatNumber, formatCurrency } from "@/lib/utils";
import { useSection } from "@/hooks/use-section";

export default function Equity() {
  const [section, setSection] = useSection("overview");

  const { data: stats, isLoading: loadingStats } = useGetEquityStats({ query: { queryKey: getGetEquityStatsQueryKey() } });
  const { data: regionalScores, isLoading: loadingScores } = useGetEquityRegionalScores({ query: { queryKey: getGetEquityRegionalScoresQueryKey() } });
  const { data: genderParity, isLoading: loadingParity } = useGetGenderParity({ query: { queryKey: getGetGenderParityQueryKey() } });

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":  { title: "Equity Overview",   description: "National equity score, gender parity index, and regional underservice summary." },
    "map":       { title: "Equity Map",        description: "County-level equity score visualisation highlighting ASAL and underserved regions." },
    "analysis":  { title: "Equity Analysis",   description: "Disaggregated analysis of resource distribution by gender, geography, and socioeconomic indicators." },
  };
  const currentMeta = sectionMeta[section] ?? { title: "Equity & Geography", description: "Resource distribution fairness, demographic parity, and ASAL underservice analysis." };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <p className="text-xs font-mono text-muted-foreground tracking-widest mb-1">EQUITY & GEOGRAPHY · MODULE 09</p>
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
              <Card className="border-l-4 border-l-primary"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Activity className="h-3 w-3 text-primary" />National Equity Score</div><div className="text-2xl font-bold text-primary">{stats.nationalEquityScore}/100</div><div className="text-xs text-muted-foreground mt-1">Distribution fairness</div></CardContent></Card>
              <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Users className="h-3 w-3" />Gender Parity Index</div><div className="text-2xl font-bold">{stats.avgGenderParityIndex.toFixed(2)}</div><div className="text-xs text-muted-foreground mt-1">National average</div></CardContent></Card>
              <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><AlertTriangle className="h-3 w-3 text-destructive" />Severe Disparity</div><div className="text-2xl font-bold text-destructive">{stats.severeDisparityRegions}</div><div className="text-xs text-muted-foreground mt-1">Regions flagged</div></CardContent></Card>
              <Card className="border-l-4 border-l-amber-500"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Map className="h-3 w-3 text-amber-500" />Underserved Learners</div><div className="text-2xl font-bold text-amber-500">{formatNumber(stats.underservedLearners)}</div><div className="text-xs text-muted-foreground mt-1 font-mono">{stats.asalRegions} ASAL regions</div></CardContent></Card>
            </>
          )}
        </div>
      )}

      <Tabs value={section} onValueChange={setSection} className="space-y-4">
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2 text-destructive"><AlertTriangle className="h-4 w-4" />Severe Disparity Counties</CardTitle></CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-6">County</TableHead><TableHead>Score</TableHead><TableHead className="pr-6 text-right">Funding/Learner</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(regionalScores || []).filter(r => r.equityLevel === "severe_disparity").map(r => (
                      <TableRow key={r.id}>
                        <TableCell className="pl-6 font-medium text-sm">{r.county}
                          {r.isASAL && <Badge variant="secondary" className="text-[9px] px-1 py-0 ml-2">ASAL</Badge>}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-destructive">{r.equityScore}/100</TableCell>
                        <TableCell className="pr-6 text-right font-mono text-xs">{formatCurrency(r.fundingPerLearner)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2 text-amber-500"><Users className="h-4 w-4" />Gender Parity — Critical Gaps</CardTitle></CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-6">County/Level</TableHead><TableHead className="text-right">Male</TableHead><TableHead className="text-right">Female</TableHead><TableHead className="pr-6 text-right">GPI</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(genderParity || []).filter(g => Math.abs(g.parityIndex - 1) > 0.1).slice(0, 5).map(g => (
                      <TableRow key={g.id}>
                        <TableCell className="pl-6">
                          <div className="flex flex-col"><span className="font-medium text-xs">{g.county}</span><span className="text-[10px] text-muted-foreground">{g.level}</span></div>
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-blue-400">{formatNumber(g.maleEnrollment)}</TableCell>
                        <TableCell className="text-right font-mono text-xs text-rose-400">{formatNumber(g.femaleEnrollment)}</TableCell>
                        <TableCell className="pr-6 text-right font-mono text-xs text-destructive font-medium">{g.parityIndex.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="map" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <Badge className="text-xs bg-primary/20 text-primary border-primary/30">{regionalScores?.length || 0} Counties</Badge>
            <span className="text-xs text-muted-foreground">Equity scores and funding distribution by county</span>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Region / County</TableHead>
                    <TableHead>Equity Score</TableHead>
                    <TableHead className="text-right">Funding/Learner</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingScores ? (
                    Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={4}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : regionalScores?.map((region) => (
                    <TableRow key={region.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-sm flex items-center gap-2">
                            {region.county}
                            {region.isASAL && <Badge variant="secondary" className="text-[9px] px-1 py-0">ASAL</Badge>}
                          </span>
                          <span className="text-xs text-muted-foreground uppercase tracking-wider">{region.region}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div className={`h-full ${region.equityScore > 75 ? "bg-emerald-500" : region.equityScore > 50 ? "bg-amber-500" : "bg-destructive"}`} style={{ width: `${region.equityScore}%` }} />
                          </div>
                          <span className="font-mono text-xs">{region.equityScore}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">{formatCurrency(region.fundingPerLearner)}</TableCell>
                      <TableCell><StatusBadge status={region.equityLevel === "severe_disparity" ? "red" : region.equityLevel === "moderate_disparity" ? "amber" : "green"} label={region.equityLevel.replace("_", " ")} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="analysis" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <Badge className="text-xs bg-primary/20 text-primary border-primary/30">{genderParity?.length || 0} Entries</Badge>
            <span className="text-xs text-muted-foreground">Gender parity indicators by level and county</span>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>County / Level</TableHead>
                    <TableHead className="text-right">Male Enrollment</TableHead>
                    <TableHead className="text-right">Female Enrollment</TableHead>
                    <TableHead className="text-right">Parity Index</TableHead>
                    <TableHead>Trend</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingParity ? (
                    Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={5}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : genderParity?.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-sm">{entry.county}</span>
                          <span className="text-xs text-muted-foreground">{entry.level}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-blue-400">{formatNumber(entry.maleEnrollment)}</TableCell>
                      <TableCell className="text-right font-mono text-rose-400">{formatNumber(entry.femaleEnrollment)}</TableCell>
                      <TableCell className="text-right">
                        <span className={`font-mono font-medium text-sm ${Math.abs(entry.parityIndex - 1) > 0.1 ? "text-destructive" : "text-emerald-500"}`}>
                          {entry.parityIndex.toFixed(2)}
                        </span>
                      </TableCell>
                      <TableCell><span className="text-xs uppercase text-muted-foreground tracking-wider">{entry.trend}</span></TableCell>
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
