import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetExecutiveBriefs,
  useGetExecutiveScenarios,
  useGetExecutiveDecisions,
  getGetExecutiveBriefsQueryKey,
  getGetExecutiveScenariosQueryKey,
  getGetExecutiveDecisionsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Calculator, History, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { useSection } from "@/hooks/use-section";

export default function Executive() {
  const [section, setSection] = useSection("overview");
  const queryClient = useQueryClient();
  const [updating, setUpdating] = useState<string | null>(null);

  const { data: briefs, isLoading: loadingBriefs } = useGetExecutiveBriefs({ query: { queryKey: getGetExecutiveBriefsQueryKey() } });
  const { data: scenarios, isLoading: loadingScenarios } = useGetExecutiveScenarios({ query: { queryKey: getGetExecutiveScenariosQueryKey() } });
  const { data: decisions, isLoading: loadingDecisions } = useGetExecutiveDecisions({ query: { queryKey: getGetExecutiveDecisionsQueryKey() } });

  const updateDecisionStatus = async (id: string, implementationStatus: string) => {
    setUpdating(id);
    try {
      await fetch(`/api/executive/decisions/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ implementationStatus }),
      });
      await queryClient.invalidateQueries({ queryKey: getGetExecutiveDecisionsQueryKey() });
    } finally { setUpdating(null); }
  };

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":   { title: "Executive Overview",    description: "PS-level intelligence summary, active decisions, and high-confidence policy scenarios." },
    "briefs":     { title: "Intelligence Briefs",   description: "Weekly and thematic intelligence reports prepared for the Principal Secretary's office." },
    "scenarios":  { title: "Policy Scenarios",      description: "Modelled policy interventions with projected impact, cost, and implementation confidence ratings." },
    "decisions":  { title: "Decision Log",          description: "Ministerial decisions and directives with implementation status and accountability tracking." },
  };
  const currentMeta = sectionMeta[section] ?? { title: "Executive Decision Support", description: "Strategic intelligence briefs, policy scenario modelling, and ministerial decision logging." };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <p className="text-xs font-mono text-muted-foreground tracking-widest mb-1">EXECUTIVE DECISION SUPPORT · MODULE 10</p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{currentMeta.title}</h1>
          <p className="text-muted-foreground mt-1">{currentMeta.description}</p>
        </div>
      </div>

      {section === "overview" && (
        <div className="grid grid-cols-3 gap-3">
          <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><FileText className="h-3 w-3 text-primary" />Intelligence Briefs</div><div className="text-2xl font-bold">{briefs?.length || "—"}</div><div className="text-xs text-muted-foreground mt-1">{briefs?.filter(b => b.status === "published").length || 0} published</div></CardContent></Card>
          <Card className="border-l-4 border-l-amber-500"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Calculator className="h-3 w-3 text-amber-500" />Policy Scenarios</div><div className="text-2xl font-bold">{scenarios?.length || "—"}</div><div className="text-xs text-muted-foreground mt-1">{scenarios?.filter(s => s.confidence === "high").length || 0} high confidence</div></CardContent></Card>
          <Card className="border-l-4 border-l-emerald-500"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><History className="h-3 w-3 text-emerald-500" />Decisions Logged</div><div className="text-2xl font-bold">{decisions?.length || "—"}</div><div className="text-xs text-muted-foreground mt-1">{decisions?.filter(d => d.implementationStatus === "completed").length || 0} completed</div></CardContent></Card>
        </div>
      )}

      <Tabs value={section} onValueChange={setSection} className="space-y-4">
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {loadingBriefs ? (
              <Skeleton className="h-48 w-full" />
            ) : (briefs || []).slice(0, 1).map(brief => (
              <Card key={brief.id}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardDescription className="uppercase tracking-wider text-xs font-semibold mb-1 flex gap-2 items-center">
                        <span className="text-primary">{brief.type.replace("_", " ")}</span>
                        <span className="text-muted-foreground">•</span>
                        <span>{brief.period}</span>
                      </CardDescription>
                      <CardTitle className="text-xl">{brief.title}</CardTitle>
                    </div>
                    <StatusBadge status={brief.status === "published" ? "green" : brief.status === "approved" ? "amber" : "default"} label={brief.status} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Key Findings</h4>
                      <ul className="space-y-2 text-sm">{brief.keyFindings.map((f, i) => <li key={i} className="flex gap-2"><span className="text-primary shrink-0">•</span>{f}</li>)}</ul>
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-destructive uppercase tracking-wider">Top Risks</h4>
                      <ul className="space-y-2 text-sm">{brief.topRisks.map((r, i) => <li key={i} className="flex gap-2"><span className="text-destructive shrink-0">•</span>{r}</li>)}</ul>
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-emerald-500 uppercase tracking-wider">Recommendations</h4>
                      <ul className="space-y-2 text-sm">{brief.recommendations.map((r, i) => <li key={i} className="flex gap-2"><span className="text-emerald-500 shrink-0">•</span>{r}</li>)}</ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Clock className="h-4 w-4 text-amber-500" />Active Decisions</CardTitle></CardHeader>
                <CardContent className="px-0">
                  <Table>
                    <TableHeader><TableRow><TableHead className="pl-6">Decision</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {(decisions || []).filter(d => d.implementationStatus !== "completed").map(d => (
                        <TableRow key={d.id}>
                          <TableCell className="pl-6 font-medium text-sm text-primary">{d.title}</TableCell>
                          <TableCell><StatusBadge status={d.implementationStatus === "in_progress" ? "amber" : "default"} label={d.implementationStatus.replace("_", " ")} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Calculator className="h-4 w-4 text-primary" />High-Confidence Scenarios</CardTitle></CardHeader>
                <CardContent className="px-0">
                  <Table>
                    <TableHeader><TableRow><TableHead className="pl-6">Scenario</TableHead><TableHead className="pr-6 text-right">Impact</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {(scenarios || []).filter(s => s.confidence === "high").map(s => (
                        <TableRow key={s.id}>
                          <TableCell className="pl-6 font-medium text-xs">{s.name}</TableCell>
                          <TableCell className="pr-6 text-right font-mono text-xs text-emerald-500">{s.projectedImpact.split(";")[0]}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="briefs" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <Badge className="text-xs bg-primary/20 text-primary border-primary/30">{briefs?.length || 0} Briefs</Badge>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {loadingBriefs ? (
              Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-48 w-full" />)
            ) : briefs?.map((brief) => (
              <Card key={brief.id}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardDescription className="uppercase tracking-wider text-xs font-semibold mb-1 flex gap-2 items-center">
                        <span className="text-primary">{brief.type.replace("_", " ")}</span>
                        <span className="text-muted-foreground">•</span>
                        <span>{brief.period}</span>
                      </CardDescription>
                      <CardTitle className="text-xl">{brief.title}</CardTitle>
                    </div>
                    <StatusBadge status={brief.status === "published" ? "green" : brief.status === "approved" ? "amber" : "default"} label={brief.status} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Key Findings</h4>
                      <ul className="space-y-2 text-sm">{brief.keyFindings.map((f, i) => <li key={i} className="flex gap-2"><span className="text-primary shrink-0">•</span>{f}</li>)}</ul>
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-destructive uppercase tracking-wider">Top Risks</h4>
                      <ul className="space-y-2 text-sm">{brief.topRisks.map((r, i) => <li key={i} className="flex gap-2"><span className="text-destructive shrink-0">•</span>{r}</li>)}</ul>
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-emerald-500 uppercase tracking-wider">Recommendations</h4>
                      <ul className="space-y-2 text-sm">{brief.recommendations.map((r, i) => <li key={i} className="flex gap-2"><span className="text-emerald-500 shrink-0">•</span>{r}</li>)}</ul>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t flex justify-between items-center text-xs text-muted-foreground">
                    <span>Generated: {new Date(brief.createdDate).toLocaleDateString()}</span>
                    {brief.approvedBy && <span>Approved by: <span className="font-semibold text-foreground">{brief.approvedBy}</span></span>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="scenarios" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <Badge className="text-xs bg-amber-500/20 text-amber-400 border-amber-500/30">{scenarios?.length || 0} Scenarios</Badge>
            <span className="text-xs text-muted-foreground">Policy lever simulations with projected learner and budget impact</span>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Scenario</TableHead>
                    <TableHead>Lever / Change</TableHead>
                    <TableHead>Projected Impact</TableHead>
                    <TableHead>Affected / Budget</TableHead>
                    <TableHead>Confidence</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingScenarios ? (
                    Array(4).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={6}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : scenarios?.map((scenario) => (
                    <TableRow key={scenario.id}>
                      <TableCell className="font-medium">
                        <div className="flex flex-col"><span className="text-sm">{scenario.name}</span><span className="text-xs text-muted-foreground font-normal">{scenario.description}</span></div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col"><span className="text-xs uppercase tracking-wider text-muted-foreground">{scenario.lever}</span><span className="font-mono text-xs">{scenario.parameterChange}</span></div>
                      </TableCell>
                      <TableCell className="text-xs">{scenario.projectedImpact}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-mono text-xs">{scenario.affectedLearners.toLocaleString()} learners</span>
                          <span className={`font-mono text-xs ${scenario.budgetImpact > 0 ? "text-destructive" : "text-emerald-500"}`}>
                            {scenario.budgetImpact > 0 ? "+" : ""}{scenario.budgetImpact.toLocaleString()} KES
                          </span>
                        </div>
                      </TableCell>
                      <TableCell><StatusBadge status={scenario.confidence} /></TableCell>
                      <TableCell className="text-xs text-muted-foreground">{new Date(scenario.createdDate).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="decisions" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <Badge className="text-xs bg-emerald-500/20 text-emerald-400 border-emerald-500/30">{decisions?.length || 0} Decisions</Badge>
            <span className="text-xs text-muted-foreground">Ministerial decisions — update implementation status as actions progress</span>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Decision / Expected Outcome</TableHead>
                    <TableHead>Decided By</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingDecisions ? (
                    Array(4).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={5}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : decisions?.map((decision) => (
                    <TableRow key={decision.id}>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <span className="font-medium text-primary text-sm">{decision.title}</span>
                          <span className="text-xs">{decision.decisionTaken}</span>
                          <span className="text-xs text-muted-foreground border-l-2 pl-2 mt-1 border-muted">{decision.expectedOutcome}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium text-sm">{decision.decidedBy}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{new Date(decision.decisionDate).toLocaleDateString()}</TableCell>
                      <TableCell><StatusBadge status={decision.implementationStatus === "completed" ? "green" : decision.implementationStatus === "in_progress" ? "amber" : "default"} label={decision.implementationStatus.replace("_", " ")} /></TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {decision.implementationStatus === "pending" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs border-amber-500/50 text-amber-400" disabled={updating === decision.id}
                              onClick={() => updateDecisionStatus(decision.id, "in_progress")}>
                              <Clock className="h-3 w-3 mr-1" />Start
                            </Button>
                          )}
                          {decision.implementationStatus === "in_progress" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs border-emerald-500/50 text-emerald-400" disabled={updating === decision.id}
                              onClick={() => updateDecisionStatus(decision.id, "completed")}>
                              <CheckCircle className="h-3 w-3 mr-1" />Complete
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
      </Tabs>
    </div>
  );
}
