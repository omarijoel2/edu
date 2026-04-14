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
  Menu,
  Moon,
  Sun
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
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";

const modules = [
  { name: "Command Center", path: "/", icon: BarChart3, group: "Overview" },
  { name: "Enrollment Integrity", path: "/enrollment", icon: ShieldAlert, group: "Intelligence" },
  { name: "Attrition & Transition", path: "/attrition", icon: Users, group: "Intelligence" },
  { name: "Capacity Utilization", path: "/capacity", icon: Building2, group: "Intelligence" },
  { name: "Ghost Detection", path: "/ghost", icon: Ghost, group: "Intelligence" },
  { name: "Funding Alignment", path: "/funding", icon: Wallet, group: "Intelligence" },
  { name: "Cross-System Reconciliation", path: "/reconciliation", icon: GitMerge, group: "Intelligence" },
  { name: "University Placement", path: "/placement", icon: GraduationCap, group: "Intelligence" },
  { name: "Skills & Workforce", path: "/skills", icon: Briefcase, group: "Intelligence" },
  { name: "Equity & Geography", path: "/equity", icon: Map, group: "Intelligence" },
  { name: "Executive Decision", path: "/executive", icon: FileText, group: "Leadership" },
  { name: "Audit & Compliance", path: "/audit", icon: CheckCircle, group: "Leadership" },
];

function AppSidebar() {
  const [location] = useLocation();
  const { theme, setTheme } = useTheme();
  
  const groupedModules = modules.reduce((acc, module) => {
    if (!acc[module.group]) {
      acc[module.group] = [];
    }
    acc[module.group].push(module);
    return acc;
  }, {} as Record<string, typeof modules>);

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="py-4">
        <div className="flex items-center gap-2 px-2">
          <ShieldAlert className="h-6 w-6 text-primary" />
          <div className="flex flex-col">
            <span className="font-semibold text-sm tracking-tight leading-none group-data-[collapsible=icon]:hidden">EICIL</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest group-data-[collapsible=icon]:hidden">Ministry of Education</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {Object.entries(groupedModules).map(([group, items]) => (
          <SidebarGroup key={group}>
            <SidebarGroupLabel className="uppercase text-xs tracking-wider text-muted-foreground">{group}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map((item) => (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton asChild isActive={location === item.path} tooltip={item.name}>
                      <Link href={item.path}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <div className="mt-auto p-4 flex items-center justify-between group-data-[collapsible=icon]:justify-center border-t border-sidebar-border">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="h-8 w-8 text-sidebar-foreground"
          data-testid="button-toggle-theme"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          <span className="sr-only">Toggle theme</span>
        </Button>
      </div>
    </Sidebar>
  );
}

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
            <div className="max-w-7xl mx-auto w-full">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}