import * as React from "react";
import { Link, useLocation } from "wouter";
import {
  BarChart3,
  ShieldAlert,
  Users,
  Building2,
  Ghost,
  Wallet,
  GitMerge,
  GraduationCap,
  Briefcase,
  Map,
  FileText,
  CheckCircle,
  Moon,
  Sun,
  ChevronRight,
  AlertTriangle,
  Copy,
  ArrowRightLeft,
  BookOpen,
  TrendingUp,
  ClipboardList,
  ListChecks,
  LayoutDashboard,
  TrendingDown,
  Flame,
  Bell,
  UserCheck,
  ShieldCheck,
  Activity,
  Layers,
  Zap,
  Navigation,
  MapPin,
  BrainCircuit,
  ScrollText,
  Search,
  BarChart2,
  ArrowUpRight,
  PieChart,
  Trophy,
  Target,
  Database,
  Workflow,
  BookMarked,
  BarChart4,
  FolderKanban,
  Banknote,
  Scale,
  ClipboardCheck,
  Building,
  GraduationCap as GraduationCapIcon,
  MapPinned,
  Merge,
  Settings2,
  Leaf,
  FlaskConical,
  UserCog,
  KeyRound,
  UserPlus,
  Lock,
  LogIn,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
// Module + sub-section definitions
// ─────────────────────────────────────────────────────────────────────────────

interface Section {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: (loc: string) => string | number | null;
}

interface ModuleDef {
  name: string;
  path: string;
  icon: React.ElementType;
  group: string;
  sections?: Section[];
  defaultSection?: string;
}

const modules: ModuleDef[] = [
  {
    name: "Command Center",
    path: "/",
    icon: BarChart3,
    group: "Overview",
  },
  {
    name: "Enrollment Integrity",
    path: "/enrollment",
    icon: ShieldAlert,
    group: "Intelligence",
    defaultSection: "anomalies",
    sections: [
      { id: "anomalies",    label: "Anomalies",       icon: AlertTriangle },
      { id: "duplicates",   label: "Duplicates",      icon: Copy },
      { id: "cross-system", label: "Cross-System",    icon: ArrowRightLeft },
      { id: "cohorts",      label: "Cohorts",         icon: BookOpen },
      { id: "trends",       label: "Trends",          icon: TrendingUp },
      { id: "rules",        label: "Rules",           icon: ListChecks },
      { id: "scores",       label: "Scores",          icon: ShieldCheck },
      { id: "audit-log",    label: "Audit Log",       icon: ClipboardList },
    ],
  },
  {
    name: "Attrition & Transition",
    path: "/attrition",
    icon: Users,
    group: "Intelligence",
    defaultSection: "overview",
    sections: [
      { id: "overview",     label: "Overview",        icon: LayoutDashboard },
      { id: "cohorts",      label: "Cohort Tracker",  icon: Layers },
      { id: "transitions",  label: "Transition Rates",icon: ArrowRightLeft },
      { id: "hotspots",     label: "Hotspots",        icon: Flame },
      { id: "warnings",     label: "Early Warnings",  icon: Bell },
      { id: "gender",       label: "Gender Analysis", icon: UserCheck },
      { id: "school-risk",  label: "School Risk",     icon: Activity },
    ],
  },
  {
    name: "Capacity Utilization",
    path: "/capacity",
    icon: Building2,
    group: "Intelligence",
    sections: [
      { id: "overview",      label: "Overview",           icon: LayoutDashboard },
      { id: "utilization",   label: "Utilization",        icon: BarChart2 },
      { id: "overcrowded",   label: "Overcrowded",        icon: AlertTriangle },
      { id: "underutilized", label: "Underutilized",      icon: TrendingDown },
      { id: "alignment",     label: "Alignment Analysis", icon: ArrowRightLeft },
      { id: "scenarios",     label: "Scenario Planning",  icon: Zap },
    ],
    defaultSection: "overview",
  },
  {
    name: "Ghost Detection",
    path: "/ghost",
    icon: Ghost,
    group: "Intelligence",
    sections: [
      { id: "overview",  label: "Overview",           icon: LayoutDashboard },
      { id: "schools",   label: "Ghost Schools",       icon: Ghost },
      { id: "learners",  label: "Ghost Learners",      icon: Users },
      { id: "funding",   label: "Funding Anomalies",   icon: Banknote },
      { id: "risk",      label: "Risk Scoring",        icon: Scale },
      { id: "cases",     label: "Case Management",     icon: ClipboardCheck },
    ],
    defaultSection: "overview",
  },
  {
    name: "Funding Alignment",
    path: "/funding",
    icon: Wallet,
    group: "Intelligence",
    sections: [
      { id: "overview",      label: "Overview",        icon: LayoutDashboard },
      { id: "discrepancies", label: "Discrepancies",   icon: AlertTriangle },
      { id: "alignment",     label: "Alignment Map",   icon: MapPin },
    ],
    defaultSection: "overview",
  },
  {
    name: "Cross-System Reconciliation",
    path: "/reconciliation",
    icon: GitMerge,
    group: "Intelligence",
    sections: [
      { id: "overview",      label: "Overview",            icon: LayoutDashboard },
      { id: "discrepancies", label: "Discrepancies",       icon: AlertTriangle },
      { id: "matching",      label: "Entity Matching",     icon: GitMerge },
      { id: "confidence",    label: "Confidence Index",    icon: ShieldCheck },
      { id: "workspace",     label: "Workspace",           icon: Search },
      { id: "rules",         label: "Rules Engine",        icon: Settings2 },
    ],
    defaultSection: "overview",
  },
  {
    name: "University Placement",
    path: "/placement",
    icon: GraduationCap,
    group: "Intelligence",
    sections: [
      { id: "overview",      label: "Overview",             icon: LayoutDashboard },
      { id: "outcomes",      label: "Placement Outcomes",     icon: Trophy },
      { id: "demand",        label: "Demand & Capacity",      icon: Target },
      { id: "utilization",   label: "Capacity Utilisation",   icon: BarChart4 },
      { id: "attrition",     label: "Completion & Risk",      icon: TrendingDown },
      { id: "sustainability", label: "Programme Sustainability", icon: Leaf },
      { id: "trends",        label: "Multi-Cycle Trends",     icon: TrendingUp },
      { id: "county-equity", label: "County Equity",          icon: MapPin },
      { id: "scenarios",     label: "Scenario Modelling",     icon: FlaskConical },
    ],
    defaultSection: "overview",
  },
  {
    name: "Skills & Workforce",
    path: "/skills",
    icon: Briefcase,
    group: "Intelligence",
    sections: [
      { id: "overview",        label: "Overview",              icon: LayoutDashboard },
      { id: "gap",             label: "Gap Analysis",          icon: BrainCircuit },
      { id: "alignment",       label: "Alignment Index",       icon: Navigation },
      { id: "labour-signals",  label: "Labour Signals",        icon: Activity },
      { id: "output-mapping",  label: "Education Output Map",  icon: BookMarked },
      { id: "regional",        label: "Regional Mismatch",     icon: MapPinned },
      { id: "forecast",        label: "Trend & Forecast",      icon: TrendingUp },
      { id: "scenarios",       label: "Scenario Modelling",    icon: FlaskConical },
      { id: "advisory",        label: "Advisory Outputs",      icon: ScrollText },
    ],
    defaultSection: "overview",
  },
  {
    name: "Equity & Geography",
    path: "/equity",
    icon: Map,
    group: "Intelligence",
    sections: [
      { id: "overview",          label: "Overview",                 icon: LayoutDashboard },
      { id: "geographic",        label: "Geographic Coverage",      icon: MapPinned },
      { id: "gender-parity",     label: "Gender Parity",            icon: Users },
      { id: "resource-dist",     label: "Resource Distribution",    icon: Scale },
      { id: "disparity",         label: "Disparity Detection",      icon: TrendingDown },
      { id: "intervention",      label: "Intervention Targeting",   icon: Target },
    ],
    defaultSection: "overview",
  },
  {
    name: "Executive Decision",
    path: "/executive",
    icon: FileText,
    group: "Leadership",
    sections: [
      { id: "overview",         label: "Overview",               icon: LayoutDashboard },
      { id: "kpi-layer",        label: "KPI Layer",              icon: Activity },
      { id: "alerts",           label: "RAG Alert Feed",         icon: Bell },
      { id: "briefs",           label: "Intelligence Briefs",    icon: ScrollText },
      { id: "scenarios",        label: "Scenario Workspace",     icon: FlaskConical },
      { id: "cross-synthesis",  label: "Cross-Module Synthesis", icon: GitMerge },
      { id: "decisions",        label: "Decision Log",           icon: ClipboardCheck },
    ],
    defaultSection: "overview",
  },
  {
    name: "Audit & Compliance",
    path: "/audit",
    icon: CheckCircle,
    group: "Leadership",
    sections: [
      { id: "overview",   label: "Overview",      icon: LayoutDashboard },
      { id: "cases",      label: "Cases",         icon: Search },
      { id: "scorecard",  label: "Scorecard",     icon: ListChecks },
    ],
    defaultSection: "overview",
  },
  {
    name: "Integration & Data",
    path: "/integration",
    icon: Database,
    group: "Infrastructure",
    sections: [
      { id: "overview",   label: "Overview",           icon: LayoutDashboard },
      { id: "pipelines",  label: "Pipeline Monitor",   icon: Workflow },
      { id: "catalog",    label: "Data Catalog",       icon: BookMarked },
      { id: "quality",    label: "Quality Dashboard",  icon: BarChart4 },
      { id: "connections",    label: "Connection Manager",   icon: ArrowRightLeft },
      { id: "nemis",         label: "NEMIS Link",          icon: Database },
      { id: "kuccps",        label: "KUCCPS Link",         icon: GraduationCap },
      { id: "tsc",           label: "TSC Link",            icon: UserCheck },
      { id: "ifmis",         label: "IFMIS / Treasury",    icon: Banknote },
      { id: "institution-mis", label: "Institution MIS",   icon: Building },
      { id: "moe-registry",  label: "MoE Registry",        icon: BookMarked },
      { id: "knbs",          label: "KNBS / KIPPRA",       icon: BarChart2 },
      { id: "gis",           label: "IEBC / KNBS GIS",     icon: MapPinned },
    ],
    defaultSection: "overview",
  },
  {
    name: "MDM & Registry",
    path: "/mdm",
    icon: FolderKanban,
    group: "Infrastructure",
    sections: [
      { id: "overview",      label: "Overview",           icon: LayoutDashboard },
      { id: "institutions",  label: "Institutions",       icon: Building },
      { id: "programs",      label: "Programs",           icon: GraduationCapIcon },
      { id: "geography",     label: "Geography",          icon: MapPinned },
      { id: "steward",       label: "Steward Workspace",  icon: Merge },
    ],
    defaultSection: "overview",
  },
  {
    name: "User Management",
    path: "/admin",
    icon: UserCog,
    group: "Infrastructure",
    sections: [
      { id: "overview",    label: "Overview",           icon: LayoutDashboard },
      { id: "users",       label: "User Registry",      icon: Users },
      { id: "roles",       label: "Roles & Permissions", icon: Lock },
      { id: "onboarding",  label: "Bulk Onboarding",    icon: UserPlus },
      { id: "auth-log",    label: "Auth Event Log",     icon: LogIn },
    ],
    defaultSection: "overview",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Sidebar component
// ─────────────────────────────────────────────────────────────────────────────

function AppSidebar() {
  const [location, navigate] = useLocation();
  const { theme, setTheme } = useTheme();

  const currentPath = location.split("?")[0];
  const currentSearch = typeof window !== "undefined" ? window.location.search : "";
  const currentSection = new URLSearchParams(currentSearch).get("section");

  // Track which modules are expanded; active module is always open
  const [openMap, setOpenMap] = React.useState<Record<string, boolean>>(() => {
    const m: Record<string, boolean> = {};
    modules.forEach((mod) => { m[mod.path] = mod.path === currentPath; });
    return m;
  });

  // Keep active module open when navigation changes
  React.useEffect(() => {
    setOpenMap((prev) => ({ ...prev, [currentPath]: true }));
  }, [currentPath]);

  const groupedModules = modules.reduce(
    (acc, mod) => {
      if (!acc[mod.group]) acc[mod.group] = [];
      acc[mod.group].push(mod);
      return acc;
    },
    {} as Record<string, ModuleDef[]>,
  );

  const navigateToSection = (mod: ModuleDef, sectionId: string) => {
    navigate(`${mod.path}?section=${sectionId}`, { replace: false });
  };

  const toggleOpen = (path: string) => {
    setOpenMap((prev) => ({ ...prev, [path]: !prev[path] }));
  };

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="py-4">
        <div className="flex items-center gap-2 px-2">
          <ShieldAlert className="h-6 w-6 text-primary shrink-0" />
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="font-semibold text-sm tracking-tight leading-none">EICIL</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Ministry of Education</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {Object.entries(groupedModules).map(([group, items]) => (
          <SidebarGroup key={group}>
            <SidebarGroupLabel className="uppercase text-xs tracking-wider text-muted-foreground group-data-[collapsible=icon]:hidden">
              {group}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map((mod) => {
                  const isActive = currentPath === mod.path;
                  const hasSections = mod.sections && mod.sections.length > 0;

                  if (!hasSections) {
                    return (
                      <SidebarMenuItem key={mod.path}>
                        <SidebarMenuButton
                          asChild
                          isActive={isActive}
                          tooltip={mod.name}
                        >
                          <Link href={mod.path}>
                            <mod.icon className="h-4 w-4" />
                            <span>{mod.name}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  }

                  // Determine active section for this module
                  const activeSection =
                    isActive && currentSection
                      ? currentSection
                      : (mod.defaultSection ?? mod.sections![0].id);

                  const isOpen = !!openMap[mod.path];

                  return (
                    <Collapsible
                      key={mod.path}
                      open={isOpen}
                      onOpenChange={() => {
                        if (!isActive) {
                          navigate(`${mod.path}?section=${mod.defaultSection ?? mod.sections![0].id}`);
                        } else {
                          toggleOpen(mod.path);
                        }
                      }}
                      className="group/collapsible"
                    >
                      <SidebarMenuItem>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton
                            isActive={isActive}
                            tooltip={mod.name}
                          >
                            <mod.icon className="h-4 w-4 shrink-0" />
                            <span className="flex-1 truncate">{mod.name}</span>
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 group-data-[collapsible=icon]:hidden" />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>

                        <CollapsibleContent>
                          <SidebarMenuSub className="group-data-[collapsible=icon]:hidden">
                            {mod.sections!.map((sec) => {
                              const isSecActive =
                                isActive && activeSection === sec.id;
                              return (
                                <SidebarMenuSubItem key={sec.id}>
                                  <SidebarMenuSubButton
                                    isActive={isSecActive}
                                    onClick={() => navigateToSection(mod, sec.id)}
                                    className={cn(
                                      "cursor-pointer gap-2",
                                      isSecActive && "text-primary font-medium",
                                    )}
                                  >
                                    <sec.icon
                                      className={cn(
                                        "h-3.5 w-3.5 shrink-0",
                                        isSecActive
                                          ? "text-primary"
                                          : "text-muted-foreground",
                                      )}
                                    />
                                    <span className="truncate">{sec.label}</span>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              );
                            })}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <div className="mt-auto p-4 flex items-center justify-between group-data-[collapsible=icon]:justify-center border-t border-sidebar-border">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="h-8 w-8 text-sidebar-foreground"
          data-testid="button-toggle-theme"
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
          <span className="sr-only">Toggle theme</span>
        </Button>
      </div>
    </Sidebar>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Layout shell
// ─────────────────────────────────────────────────────────────────────────────

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background font-sans selection:bg-primary/20">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <header className="h-14 border-b flex items-center px-4 md:px-6 bg-card sticky top-0 z-10">
            <SidebarTrigger className="mr-4" />
            <div className="flex-1" />
            <div className="flex items-center gap-4">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-sm font-medium leading-none">Principal Secretary</span>
                <span className="text-xs text-muted-foreground">Office of the PS</span>
              </div>
              <div className="h-8 w-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-semibold text-xs">
                PS
              </div>
            </div>
          </header>
          <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto w-full">{children}</div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
