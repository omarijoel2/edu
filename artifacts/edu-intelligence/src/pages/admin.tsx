import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Users, Lock, UserPlus, LogIn, LayoutDashboard,
  ShieldCheck, AlertTriangle, CheckCircle2, XCircle,
  RefreshCw, Search, ChevronDown, UserCog,
  Activity, Building, MapPin, Clock, Eye, EyeOff,
  Shield, KeyRound, AlertOctagon, Ban, UserX, UserCheck,
  Plus, Check, X, ClipboardCheck, Grid3X3, Database,
  Table2, Filter, CircleDot, MinusCircle, Settings2,
  Sliders, ToggleLeft, ToggleRight, Server, History,
  RotateCcw, Globe, Save, ChevronRight, Cpu,
  Fingerprint, Scale, FileCheck2, AlertCircle,
  Download, BookOpen, Archive, Tag, Package, ShieldAlert,
  ChevronUp, Layers, FileWarning,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useSection } from "@/hooks/use-section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

// ─── Types ────────────────────────────────────────────────────────────────────
interface UserRecord {
  id: string; name: string; email: string; role: string; orgLevel: string;
  county: string; subCounty: string | null; institution: string | null;
  status: string; mfaEnabled: boolean; lastLogin: string; department: string;
  failedAttempts: number; createdDate: string; createdBy: string;
}
interface Role {
  id: string; label: string; level: string; description: string;
  permissions: string[]; userCount: number; mfaRequired: boolean;
  sessionTimeoutMin: number; sensitiveModules: string[];
}
interface AuthLog {
  id: string; userId: string; userName: string; event: string;
  ip: string | null; county: string; mfaUsed: boolean;
  timestamp: string; sessionId: string | null; details: string;
}
interface Stats {
  totalUsers: number; active: number; suspended: number; deactivated: number;
  mfaEnabled: number; mfaPct: number; failedLogins7d: number; sessionsTodayCount: number;
  roleBreakdown: { role: string; id: string; count: number }[];
  orgLevelBreakdown: { level: string; count: number }[];
  securityAlerts: { type: string; count: number; severity: string }[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const ROLE_LABELS: Record<string, string> = {
  "national-admin": "National Administrator",
  "county-officer": "County Officer",
  "subcounty-director": "Sub-County Director",
  "intelligence-analyst": "Intelligence Analyst",
  "data-entry": "Data Entry Officer",
  "principal": "School Principal",
  "observer": "Read-Only Observer",
};

const EVENT_LABELS: Record<string, { label: string; color: string }> = {
  login_success:      { label: "Login Success",         color: "text-green-400" },
  login_failure:      { label: "Login Failed",          color: "text-red-400" },
  account_locked:     { label: "Account Locked",        color: "text-red-400" },
  mfa_success:        { label: "MFA Verified",          color: "text-green-400" },
  mfa_bypass_attempt: { label: "MFA Bypass Attempt",   color: "text-red-400" },
  session_expired:    { label: "Session Expired",       color: "text-slate-400" },
  password_change:    { label: "Password Changed",      color: "text-amber-400" },
  account_suspended:  { label: "Account Suspended",     color: "text-amber-400" },
  account_deactivated:{ label: "Account Deactivated",  color: "text-slate-400" },
  user_created:       { label: "User Created",          color: "text-blue-400" },
  export:             { label: "Data Export",           color: "text-blue-400" },
};

const STATUS_BADGE: Record<string, string> = {
  active: "bg-green-900/40 text-green-300 border-green-700",
  suspended: "bg-amber-900/40 text-amber-300 border-amber-700",
  deactivated: "bg-slate-700/40 text-slate-400 border-slate-600",
  pending: "bg-blue-900/40 text-blue-300 border-blue-700",
};

const COUNTIES = ["Nairobi","Mandera","Turkana","Wajir","Garissa","Kisumu","Nakuru",
  "Mombasa","Kakamega","Uasin Gishu","Kericho","Bungoma","Machakos","Kiambu"];
const ROLES_LIST = [
  { id: "county-officer", label: "County Education Officer" },
  { id: "subcounty-director", label: "Sub-County Director" },
  { id: "data-entry", label: "Data Entry Officer" },
  { id: "intelligence-analyst", label: "Intelligence Analyst" },
  { id: "principal", label: "School Principal" },
  { id: "observer", label: "Read-Only Observer" },
];
const BATCH_SIZES = [5, 10, 20, 50];

function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("en-KE", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

// ─── Stat cards ───────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, accent = "text-amber-400" }: {
  icon: React.ElementType; label: string; value: string | number; sub?: string; accent?: string;
}) {
  return (
    <div className="bg-slate-800/60 border border-slate-700 rounded-lg p-4 flex gap-3 items-start">
      <div className={`mt-0.5 p-2 rounded-md bg-slate-700/60 ${accent}`}>
        <Icon size={16} />
      </div>
      <div>
        <div className={`text-xl font-bold font-mono ${accent}`}>{value}</div>
        <div className="text-xs text-slate-400 uppercase tracking-wide mt-0.5">{label}</div>
        {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
      </div>
    </div>
  );
}

// ─── Section meta ─────────────────────────────────────────────────────────────
const sectionMeta: Record<string, { title: string; description: string }> = {
  overview:   { title: "User Management Overview",   description: "Identity summary — user registry health, role distribution, MFA adoption, and security alert indicators across the national hierarchy." },
  users:      { title: "User Registry",              description: "Searchable user directory — full lifecycle management (activate, suspend, deactivate) across National, County, Sub-County, and Institution levels." },
  roles:      { title: "Roles & Permissions",        description: "Granular access control — role catalogue, feature-level permission matrix (V/E/A/X per module), data policy (jurisdiction/PII/row filters), enforcement rules, custom role builder, and periodic access review workflow." },
  onboarding: { title: "Bulk Onboarding",            description: "Structured bulk user creation — select county, role, and batch size; preview generated accounts before committing to the identity store." },
  "auth-log": { title: "Auth Event Log",             description: "Chronological authentication audit trail — login successes, failures, MFA events, bypass attempts, session expirations, and admin actions." },
  config:     { title: "System Configuration",       description: "Centralised configuration console — RAG thresholds, policy parameters, feature flags, environment settings, and versioned change history with rollback." },
};

// ─── Overview ─────────────────────────────────────────────────────────────────
function Overview({ stats }: { stats: Stats }) {
  const alertColor = { red: "border-red-700 bg-red-900/20", amber: "border-amber-700 bg-amber-900/20", green: "border-green-700 bg-green-900/20" };
  const alertIcon: Record<string, React.ElementType> = { red: AlertOctagon, amber: AlertTriangle, green: CheckCircle2 };
  const alertText: Record<string, string> = { red: "text-red-400", amber: "text-amber-400", green: "text-green-400" };
  const eventLabels: Record<string, string> = {
    mfa_bypass_attempt: "MFA Bypass Attempts (30d)",
    account_locked: "Accounts Locked (30d)",
    suspended_login_attempt: "Suspended Account Login Attempts",
  };
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Users" value={stats.totalUsers} sub="All org levels" />
        <StatCard icon={CheckCircle2} label="Active" value={stats.active} sub={`${Math.round(stats.active/stats.totalUsers*100)}% of registry`} accent="text-green-400" />
        <StatCard icon={Shield} label="MFA Enabled" value={`${stats.mfaPct}%`} sub={`${stats.mfaEnabled} of ${stats.totalUsers} users`} accent="text-blue-400" />
        <StatCard icon={Activity} label="Sessions Today" value={stats.sessionsTodayCount} sub={`${stats.failedLogins7d} failed (7d)`} accent="text-amber-400" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-800/60 border border-slate-700 rounded-lg p-4">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Role Distribution</div>
          <div className="space-y-2">
            {stats.roleBreakdown.map(r => (
              <div key={r.id} className="flex items-center gap-3">
                <div className="text-sm text-slate-300 w-48 truncate">{r.role}</div>
                <div className="flex-1 bg-slate-700/50 rounded-full h-2">
                  <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${Math.round(r.count / stats.totalUsers * 100)}%` }} />
                </div>
                <div className="text-sm font-mono text-slate-300 w-6 text-right">{r.count}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-800/60 border border-slate-700 rounded-lg p-4">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Org Level Breakdown</div>
          <div className="space-y-3">
            {stats.orgLevelBreakdown.map(o => (
              <div key={o.level} className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Building size={13} className="text-slate-500" />
                  <span className="text-sm text-slate-300">{o.level}</span>
                </div>
                <span className="font-mono text-sm text-slate-200 bg-slate-700/60 px-2 py-0.5 rounded">{o.count}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-slate-700 grid grid-cols-2 gap-3 text-sm">
            <div className="flex justify-between"><span className="text-slate-400">Suspended</span><span className="text-amber-400 font-mono">{stats.suspended}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Deactivated</span><span className="text-slate-500 font-mono">{stats.deactivated}</span></div>
          </div>
        </div>
      </div>

      <div className="bg-slate-800/60 border border-slate-700 rounded-lg p-4">
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Security Indicators</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {stats.securityAlerts.map((a) => {
            const sev = a.severity as keyof typeof alertColor;
            const Icon = alertIcon[sev];
            return (
              <div key={a.type} className={`border rounded-lg p-3 flex items-start gap-3 ${alertColor[sev]}`}>
                <Icon size={16} className={`mt-0.5 ${alertText[sev]}`} />
                <div>
                  <div className={`text-xs font-semibold uppercase tracking-wide ${alertText[sev]}`}>{eventLabels[a.type] ?? a.type}</div>
                  <div className="text-2xl font-bold font-mono text-white mt-1">{a.count}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── User registry ────────────────────────────────────────────────────────────
function UserRegistry() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [search, setSearch] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [orgFilter, setOrgFilter] = React.useState("all");

  const { data: users = [], isLoading } = useQuery<UserRecord[]>({
    queryKey: ["admin-users", search, roleFilter, statusFilter, orgFilter],
    queryFn: () => {
      const p = new URLSearchParams();
      if (search) p.set("search", search);
      if (roleFilter !== "all") p.set("role", roleFilter);
      if (statusFilter !== "all") p.set("status", statusFilter);
      if (orgFilter !== "all") p.set("orgLevel", orgFilter);
      return fetch(`${BASE}/api/admin/users?${p}`).then(r => r.json());
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      fetch(`${BASE}/api/admin/users/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }).then(r => r.json()),
    onSuccess: (_, { status }) => {
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      toast({ title: `User ${status}`, description: "Status updated successfully." });
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input placeholder="Search name or email…" className="pl-9 bg-slate-800 border-slate-600 text-slate-200 h-9 text-sm" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-44 h-9 bg-slate-800 border-slate-600 text-slate-200 text-sm"><SelectValue placeholder="All Roles" /></SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-600">
            <SelectItem value="all" className="text-slate-200">All Roles</SelectItem>
            {Object.entries(ROLE_LABELS).map(([k, v]) => <SelectItem key={k} value={k} className="text-slate-200">{v}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36 h-9 bg-slate-800 border-slate-600 text-slate-200 text-sm"><SelectValue placeholder="All Status" /></SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-600">
            <SelectItem value="all" className="text-slate-200">All Status</SelectItem>
            <SelectItem value="active" className="text-slate-200">Active</SelectItem>
            <SelectItem value="suspended" className="text-slate-200">Suspended</SelectItem>
            <SelectItem value="deactivated" className="text-slate-200">Deactivated</SelectItem>
          </SelectContent>
        </Select>
        <Select value={orgFilter} onValueChange={setOrgFilter}>
          <SelectTrigger className="w-40 h-9 bg-slate-800 border-slate-600 text-slate-200 text-sm"><SelectValue placeholder="Org Level" /></SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-600">
            <SelectItem value="all" className="text-slate-200">All Levels</SelectItem>
            {["National","County","Sub-County","Institution"].map(l => <SelectItem key={l} value={l} className="text-slate-200">{l}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="text-slate-500 text-sm py-8 text-center">Loading registry…</div>
      ) : (
        <div className="rounded-lg border border-slate-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-800 border-b border-slate-700">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">User</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Role</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Org Level</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">County</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">MFA</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Last Login</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {users.map(u => (
                <tr key={u.id} className="bg-slate-900/40 hover:bg-slate-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-200 text-sm">{u.name}</div>
                    <div className="text-xs text-slate-500 truncate max-w-52">{u.email}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-300">{ROLE_LABELS[u.role] ?? u.role}</td>
                  <td className="px-4 py-3 text-xs text-slate-400">{u.orgLevel}</td>
                  <td className="px-4 py-3 text-xs text-slate-400">{u.county}</td>
                  <td className="px-4 py-3 text-center">
                    {u.mfaEnabled
                      ? <ShieldCheck size={14} className="text-green-400 mx-auto" />
                      : <EyeOff size={14} className="text-slate-600 mx-auto" />}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">{fmtDate(u.lastLogin)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded border font-medium ${STATUS_BADGE[u.status] ?? STATUS_BADGE.active}`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {u.status !== "active" && (
                        <button onClick={() => statusMutation.mutate({ id: u.id, status: "active" })}
                          className="text-xs px-2 py-1 rounded bg-green-900/40 border border-green-700 text-green-300 hover:bg-green-800/50 transition-colors" title="Activate">
                          <UserCheck size={12} />
                        </button>
                      )}
                      {u.status === "active" && (
                        <button onClick={() => statusMutation.mutate({ id: u.id, status: "suspended" })}
                          className="text-xs px-2 py-1 rounded bg-amber-900/40 border border-amber-700 text-amber-300 hover:bg-amber-800/50 transition-colors" title="Suspend">
                          <Ban size={12} />
                        </button>
                      )}
                      {u.status !== "deactivated" && (
                        <button onClick={() => statusMutation.mutate({ id: u.id, status: "deactivated" })}
                          className="text-xs px-2 py-1 rounded bg-slate-700/60 border border-slate-600 text-slate-400 hover:bg-slate-700 transition-colors" title="Deactivate">
                          <UserX size={12} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan={8} className="text-center text-slate-500 py-8 text-sm">No users match the selected filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Roles & Permissions (v2) ─────────────────────────────────────────────────
const ROLE_IDS = ["national-admin", "county-officer", "subcounty-director", "intelligence-analyst", "data-entry", "principal", "observer"];
const ROLE_SHORT: Record<string, string> = {
  "national-admin": "Nat Admin", "county-officer": "County Off.", "subcounty-director": "Sub-Cty Dir.",
  "intelligence-analyst": "Analyst", "data-entry": "Data Entry", "principal": "Principal", "observer": "Observer",
};
const ACTION_META = [
  { key: "view",    label: "V", title: "View",    color: "bg-blue-900/60 text-blue-300 border-blue-700" },
  { key: "edit",    label: "E", title: "Edit",    color: "bg-amber-900/60 text-amber-300 border-amber-700" },
  { key: "approve", label: "A", title: "Approve", color: "bg-green-900/60 text-green-300 border-green-700" },
  { key: "export",  label: "X", title: "Export",  color: "bg-purple-900/60 text-purple-300 border-purple-700" },
];

function ActionCell({ actions }: { actions: Record<string, boolean> }) {
  return (
    <div className="flex gap-0.5 justify-center">
      {ACTION_META.map(a => (
        actions[a.key]
          ? <span key={a.key} title={a.title} className={`text-[9px] font-bold px-1 py-0.5 rounded border ${a.color}`}>{a.label}</span>
          : <span key={a.key} className="text-[9px] px-1 py-0.5 text-slate-700">–</span>
      ))}
    </div>
  );
}

function RolesPanel() {
  const qc = useQueryClient();
  const { toast } = useToast();

  // Inner tab state
  const [tab, setTab] = React.useState<"roles" | "matrix" | "data-policy" | "access-reviews" | "policy-rules">("roles");

  // Roles data
  const { data: roles = [], refetch: refetchRoles } = useQuery<Role[]>({
    queryKey: ["admin-roles"],
    queryFn: () => fetch(`${BASE}/api/admin/roles`).then(r => r.json()),
  });
  const [selectedRole, setSelectedRole] = React.useState<string | null>(null);
  const roleDetail = roles.find(r => r.id === selectedRole);

  // Permission Matrix
  const { data: matrix = [] } = useQuery<any[]>({
    queryKey: ["admin-permission-matrix"],
    queryFn: () => fetch(`${BASE}/api/admin/permission-matrix`).then(r => r.json()),
    enabled: tab === "matrix",
  });

  // Data Policies
  const { data: policies = [] } = useQuery<any[]>({
    queryKey: ["admin-data-policies"],
    queryFn: () => fetch(`${BASE}/api/admin/data-policies`).then(r => r.json()),
    enabled: tab === "data-policy",
  });

  // Policy Rules
  const { data: policyRules = [] } = useQuery<any[]>({
    queryKey: ["admin-policy-rules"],
    queryFn: () => fetch(`${BASE}/api/admin/policy-rules`).then(r => r.json()),
    enabled: tab === "policy-rules",
  });

  // Access Reviews
  const { data: accessReviews = [], refetch: refetchReviews } = useQuery<any[]>({
    queryKey: ["admin-access-reviews"],
    queryFn: () => fetch(`${BASE}/api/admin/access-reviews`).then(r => r.json()),
    enabled: tab === "access-reviews",
  });
  const reviewMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      fetch(`${BASE}/api/admin/access-reviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }).then(r => r.json()),
    onSuccess: (_, { status }) => {
      qc.invalidateQueries({ queryKey: ["admin-access-reviews"] });
      toast({ title: `Review ${status}`, description: "Access review decision recorded." });
    },
  });

  // Custom role form
  const [showCreateRole, setShowCreateRole] = React.useState(false);
  const [newRoleLabel, setNewRoleLabel] = React.useState("");
  const [newRoleLevel, setNewRoleLevel] = React.useState("County");
  const [newRoleDesc, setNewRoleDesc] = React.useState("");
  const [newRoleMfa, setNewRoleMfa] = React.useState(false);
  const [newRoleTimeout, setNewRoleTimeout] = React.useState(60);
  const createRoleMutation = useMutation({
    mutationFn: (body: object) =>
      fetch(`${BASE}/api/admin/roles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }).then(r => r.json()),
    onSuccess: (role) => {
      qc.invalidateQueries({ queryKey: ["admin-roles"] });
      setShowCreateRole(false);
      setNewRoleLabel(""); setNewRoleDesc("");
      toast({ title: "Role created", description: `"${role.label}" added as custom role.` });
    },
  });

  // Inner tab definitions
  const innerTabs = [
    { id: "roles",           label: "Roles",            icon: Lock },
    { id: "matrix",          label: "Permission Matrix", icon: Grid3X3 },
    { id: "data-policy",     label: "Data Policy",      icon: Database },
    { id: "policy-rules",    label: "Policy Rules",     icon: Filter },
    { id: "access-reviews",  label: "Access Reviews",   icon: ClipboardCheck },
  ];

  const pendingReviews = (accessReviews as any[]).filter(r => r.status === "pending").length;

  return (
    <div className="space-y-4">
      {/* Inner tabs */}
      <div className="flex flex-wrap gap-1 border-b border-slate-700 pb-1">
        {innerTabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id as any)}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-t transition-colors relative ${tab === t.id ? "bg-slate-700 text-slate-100 border border-slate-600" : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"}`}>
            <t.icon size={12} />{t.label}
            {t.id === "access-reviews" && pendingReviews > 0 && (
              <span className="ml-0.5 bg-red-600 text-white text-[9px] font-bold rounded-full px-1 min-w-[14px] text-center">{pendingReviews}</span>
            )}
          </button>
        ))}
      </div>

      {/* ── Roles tab ── */}
      {tab === "roles" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button size="sm" variant="outline" className="gap-1.5 h-8 text-xs border-slate-600 text-slate-300 hover:bg-slate-700"
              onClick={() => setShowCreateRole(v => !v)}>
              {showCreateRole ? <><X size={12} />Cancel</> : <><Plus size={12} />Create Custom Role</>}
            </Button>
          </div>

          {/* Create role form */}
          {showCreateRole && (
            <div className="bg-slate-800/60 border border-amber-700/40 rounded-lg p-5 space-y-4">
              <div className="text-xs font-semibold text-amber-400 uppercase tracking-widest">Custom Role Configuration</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">Role Name *</label>
                  <Input value={newRoleLabel} onChange={e => setNewRoleLabel(e.target.value)} placeholder="e.g. EMIS Data Coordinator"
                    className="bg-slate-700/50 border-slate-600 text-slate-200 h-9 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">Org Level</label>
                  <Select value={newRoleLevel} onValueChange={setNewRoleLevel}>
                    <SelectTrigger className="bg-slate-700/50 border-slate-600 text-slate-200 h-9 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-600">
                      {["National","County","Sub-County","Institution","Custom"].map(l => <SelectItem key={l} value={l} className="text-slate-200">{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs text-slate-400 block mb-1.5">Description</label>
                  <Input value={newRoleDesc} onChange={e => setNewRoleDesc(e.target.value)} placeholder="What does this role do?"
                    className="bg-slate-700/50 border-slate-600 text-slate-200 h-9 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">Session Timeout (minutes)</label>
                  <Input type="number" value={newRoleTimeout} onChange={e => setNewRoleTimeout(Number(e.target.value))}
                    className="bg-slate-700/50 border-slate-600 text-slate-200 h-9 text-sm" min={15} max={480} />
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={newRoleMfa} onChange={e => setNewRoleMfa(e.target.checked)}
                      className="w-4 h-4 accent-amber-500" />
                    <span className="text-sm text-slate-300">Require MFA</span>
                  </label>
                </div>
              </div>
              <Button size="sm" disabled={!newRoleLabel.trim() || createRoleMutation.isPending}
                className="bg-amber-600 hover:bg-amber-700 text-white"
                onClick={() => createRoleMutation.mutate({ label: newRoleLabel, level: newRoleLevel, description: newRoleDesc, mfaRequired: newRoleMfa, sessionTimeoutMin: newRoleTimeout })}>
                {createRoleMutation.isPending ? "Creating…" : "Create Role"}
              </Button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-1 space-y-2">
              {roles.map(r => (
                <button key={r.id} onClick={() => setSelectedRole(r.id === selectedRole ? null : r.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${selectedRole === r.id ? "border-amber-600 bg-amber-900/20" : "border-slate-700 bg-slate-800/50 hover:border-slate-500"}`}>
                  <div className="flex justify-between items-start gap-2">
                    <div className="font-semibold text-sm text-slate-200 leading-tight">{r.label}</div>
                    <div className="flex items-center gap-1 shrink-0">
                      {(r as any).isCustom && <span className="text-[9px] bg-purple-900/50 border border-purple-700 text-purple-300 px-1 py-0.5 rounded">CUSTOM</span>}
                      <span className="text-xs font-mono bg-slate-700/60 text-slate-300 px-1.5 py-0.5 rounded">{r.userCount}</span>
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">{r.level}</div>
                  <div className="flex gap-2 mt-1.5">
                    {r.mfaRequired && <div className="flex items-center gap-1"><Shield size={10} className="text-green-400" /><span className="text-[10px] text-green-400">MFA req.</span></div>}
                    <div className="flex items-center gap-1"><Clock size={10} className="text-slate-500" /><span className="text-[10px] text-slate-500">{r.sessionTimeoutMin}m</span></div>
                  </div>
                </button>
              ))}
            </div>

            <div className="md:col-span-2">
              {roleDetail ? (
                <div className="bg-slate-800/60 border border-slate-700 rounded-lg p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <div className="text-lg font-bold text-slate-200">{roleDetail.label}</div>
                        {(roleDetail as any).isCustom && <span className="text-[10px] bg-purple-900/50 border border-purple-700 text-purple-300 px-1.5 py-0.5 rounded">CUSTOM</span>}
                      </div>
                      <div className="text-xs text-slate-400 mt-1">{roleDetail.description}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-sm">
                    <div className="bg-slate-700/40 rounded p-3">
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Users</div>
                      <div className="text-xl font-bold font-mono text-amber-400">{roleDetail.userCount}</div>
                    </div>
                    <div className="bg-slate-700/40 rounded p-3">
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Session Timeout</div>
                      <div className="text-xl font-bold font-mono text-blue-400">{roleDetail.sessionTimeoutMin}m</div>
                    </div>
                    <div className="bg-slate-700/40 rounded p-3">
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">MFA Enforcement</div>
                      <div className={`text-sm font-bold mt-1 ${roleDetail.mfaRequired ? "text-green-400" : "text-slate-500"}`}>
                        {roleDetail.mfaRequired ? "Required" : "Optional"}
                      </div>
                    </div>
                  </div>
                  {roleDetail.permissions.length > 0 && (
                    <div>
                      <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Permission Scopes</div>
                      <div className="flex flex-wrap gap-1.5">
                        {roleDetail.permissions.map((p: string) => (
                          <span key={p} className="text-xs px-2 py-0.5 bg-slate-700/60 text-slate-300 border border-slate-600 rounded font-mono">{p}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {roleDetail.sensitiveModules.length > 0 && (
                    <div>
                      <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1"><AlertTriangle size={11} />Sensitive Module Access</div>
                      <div className="flex flex-wrap gap-1.5">
                        {roleDetail.sensitiveModules.map((m: string) => (
                          <span key={m} className="text-xs px-2 py-0.5 bg-amber-900/30 text-amber-300 border border-amber-700 rounded">{m}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {roleDetail.sensitiveModules.length === 0 && (
                    <div className="text-xs text-slate-500 flex items-center gap-1"><CheckCircle2 size={11} className="text-green-500" />No sensitive module access granted for this role</div>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full min-h-48 bg-slate-800/30 border border-slate-700 rounded-lg">
                  <div className="text-center text-slate-500 text-sm">
                    <Lock size={24} className="mx-auto mb-2 opacity-40" />
                    Select a role to view permission details
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Permission Matrix tab ── */}
      {tab === "matrix" && (
        <div className="space-y-3">
          <div className="text-xs text-slate-400 flex flex-wrap gap-3 items-center">
            <span className="font-semibold text-slate-300">Legend:</span>
            {ACTION_META.map(a => (
              <span key={a.key} className={`text-[10px] px-1.5 py-0.5 rounded border ${a.color}`}>{a.label} = {a.title}</span>
            ))}
            <span className="text-slate-600">– = no access</span>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-700">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-800 border-b border-slate-700">
                  <th className="text-left px-3 py-2.5 text-slate-400 font-semibold uppercase tracking-wider w-56 sticky left-0 bg-slate-800">Module</th>
                  <th className="text-center px-1 py-2.5 text-slate-400 font-mono w-8 text-[10px]">Code</th>
                  {ROLE_IDS.map(id => (
                    <th key={id} className="text-center px-2 py-2.5 text-slate-400 font-semibold uppercase tracking-wide min-w-[80px]">
                      <div className="truncate">{ROLE_SHORT[id]}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrix.map((row: any, i: number) => (
                  <tr key={row.code} className={`border-b border-slate-700/50 ${i % 2 === 0 ? "bg-slate-900/30" : "bg-slate-800/20"} hover:bg-slate-700/20 transition-colors`}>
                    <td className="px-3 py-2 text-slate-300 font-medium sticky left-0 bg-inherit">{row.module}</td>
                    <td className="px-1 py-2 text-center text-slate-500 font-mono text-[10px]">{row.code}</td>
                    {ROLE_IDS.map(roleId => (
                      <td key={roleId} className="px-2 py-2 text-center">
                        {row.permissions[roleId]
                          ? <ActionCell actions={row.permissions[roleId]} />
                          : <span className="text-slate-700 text-[10px]">n/a</span>
                        }
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Data Policy tab ── */}
      {tab === "data-policy" && (
        <div className="space-y-3">
          <div className="text-xs text-slate-400">Data-level permissions define jurisdiction scope, PII visibility, row filtering, and export format per role — enforced at query time.</div>
          <div className="overflow-x-auto rounded-lg border border-slate-700">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-800 border-b border-slate-700">
                  {[["Role", "w-40"], ["Jurisdiction Scope", "w-56"], ["PII Access", "w-36"], ["Row-Level Filter", "w-36"], ["Column Masking", "w-64"], ["Export Format", "w-44"]].map(([h, w]) => (
                    <th key={h} className={`text-left px-3 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wider ${w}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {policies.map((p: any, i: number) => {
                  const piiColor = p.piiAccess === "Full PII" ? "text-red-400" : p.piiAccess.includes("county") ? "text-amber-400" : p.piiAccess === "None — aggregate" ? "text-green-400" : "text-slate-300";
                  return (
                    <tr key={p.roleId} className={`border-b border-slate-700/50 ${i % 2 === 0 ? "bg-slate-900/30" : "bg-slate-800/20"}`}>
                      <td className="px-3 py-2.5 font-semibold text-slate-200">{p.label}</td>
                      <td className="px-3 py-2.5 text-slate-400">{p.jurisdiction}</td>
                      <td className={`px-3 py-2.5 font-medium ${piiColor}`}>{p.piiAccess}</td>
                      <td className="px-3 py-2.5 text-slate-400">{p.rowLevel}</td>
                      <td className="px-3 py-2.5 text-slate-400 text-[10px]">{p.columnMasking}</td>
                      <td className="px-3 py-2.5 text-slate-400 font-mono text-[10px]">{p.exportFormat}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="bg-slate-800/40 border border-slate-700 rounded-lg p-3 text-xs text-slate-400 flex gap-2">
            <Shield size={13} className="text-blue-400 mt-0.5 shrink-0" />
            <span>Data policies are enforced server-side at the query layer. County officers receive a row-filter injection limiting results to their county FIPS code. PII columns (National ID, DOB, contact) are masked or hidden based on role tier before response serialisation.</span>
          </div>
        </div>
      )}

      {/* ── Policy Rules tab ── */}
      {tab === "policy-rules" && (
        <div className="space-y-3">
          <div className="text-xs text-slate-400">Active enforcement rules governing access decisions, session behaviour, and data handling across all roles. Reviewed quarterly by the Data Protection Officer.</div>
          <div className="space-y-2">
            {policyRules.map((rule: any) => {
              const isReview = rule.status === "review";
              return (
                <div key={rule.id} className={`rounded-lg border p-4 flex gap-4 items-start ${isReview ? "border-amber-700/60 bg-amber-900/10" : "border-slate-700 bg-slate-800/40"}`}>
                  <div className={`p-2 rounded-md shrink-0 ${isReview ? "bg-amber-900/30" : "bg-slate-700/60"}`}>
                    <Filter size={14} className={isReview ? "text-amber-400" : "text-blue-400"} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-slate-200">{rule.rule}</span>
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase ${isReview ? "bg-amber-900/40 border-amber-700 text-amber-300" : "bg-green-900/30 border-green-700 text-green-400"}`}>{rule.status}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span className="text-[10px] text-slate-500">Enforcement: </span>
                      <span className="text-[10px] bg-blue-900/30 border border-blue-800 text-blue-300 px-1.5 py-0.5 rounded font-mono">{rule.enforcement}</span>
                      <span className="text-[10px] text-slate-600 ml-1">Last reviewed: {rule.lastReviewed}</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {rule.appliesTo.map((r: string) => (
                        <span key={r} className="text-[10px] bg-slate-700/60 text-slate-400 border border-slate-600 px-1.5 py-0.5 rounded font-mono">{ROLE_SHORT[r] ?? r}</span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Access Reviews tab ── */}
      {tab === "access-reviews" && (
        <div className="space-y-3">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <div className="text-xs text-slate-400">Periodic access review — users flagged for excessive inactivity, missing MFA, or risk indicators. DPO sign-off required.</div>
            <Button size="sm" variant="outline" className="gap-1.5 h-8 text-xs border-slate-600 text-slate-300 hover:bg-slate-700"
              onClick={() => qc.invalidateQueries({ queryKey: ["admin-access-reviews"] })}>
              <RefreshCw size={12} />Refresh
            </Button>
          </div>

          <div className="rounded-lg border border-slate-700 overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-800 border-b border-slate-700">
                  {["User", "Role", "County", "Days Since Review", "Risk Flag", "Recommendation", "Action"].map(h => (
                    <th key={h} className="text-left px-3 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {(accessReviews as any[]).map(r => {
                  const resolved = r.status !== "pending";
                  return (
                    <tr key={r.id} className={`${resolved ? "opacity-50" : ""} hover:bg-slate-800/50 transition-colors ${r.daysSinceReview > 180 ? "bg-red-950/20" : "bg-slate-900/30"}`}>
                      <td className="px-3 py-2.5">
                        <div className="font-medium text-slate-200">{r.userName}</div>
                        <div className="text-slate-500 font-mono text-[10px]">{r.userId}</div>
                      </td>
                      <td className="px-3 py-2.5 text-slate-400">{ROLE_SHORT[r.role] ?? r.role}</td>
                      <td className="px-3 py-2.5 text-slate-400">{r.county}</td>
                      <td className="px-3 py-2.5">
                        <span className={`font-mono font-bold ${r.daysSinceReview > 180 ? "text-red-400" : r.daysSinceReview > 120 ? "text-amber-400" : "text-slate-300"}`}>{r.daysSinceReview}d</span>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-start gap-1">
                          <AlertTriangle size={10} className="text-amber-400 mt-0.5 shrink-0" />
                          <span className="text-amber-300 leading-tight">{r.riskFlag}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-slate-400 text-[10px]">{r.recommendation}</td>
                      <td className="px-3 py-2.5">
                        {resolved ? (
                          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase ${r.status === "approved" ? "bg-green-900/30 border-green-700 text-green-400" : r.status === "deferred" ? "bg-slate-700 border-slate-600 text-slate-400" : "bg-red-900/30 border-red-700 text-red-400"}`}>{r.status}</span>
                        ) : (
                          <div className="flex gap-1">
                            <button onClick={() => reviewMutation.mutate({ id: r.id, status: "approved" })}
                              className="px-2 py-1 bg-green-900/40 border border-green-700 text-green-300 rounded text-[10px] hover:bg-green-800/50 transition-colors" title="Approve / Retain access">
                              <Check size={10} />
                            </button>
                            <button onClick={() => reviewMutation.mutate({ id: r.id, status: "revoked" })}
                              className="px-2 py-1 bg-red-900/40 border border-red-700 text-red-300 rounded text-[10px] hover:bg-red-800/50 transition-colors" title="Revoke access">
                              <X size={10} />
                            </button>
                            <button onClick={() => reviewMutation.mutate({ id: r.id, status: "deferred" })}
                              className="px-2 py-1 bg-slate-700/60 border border-slate-600 text-slate-400 rounded text-[10px] hover:bg-slate-600/50 transition-colors" title="Defer review">
                              <MinusCircle size={10} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Pending Review", value: (accessReviews as any[]).filter(r => r.status === "pending").length, color: "text-amber-400" },
              { label: "Access Approved", value: (accessReviews as any[]).filter(r => r.status === "approved").length, color: "text-green-400" },
              { label: "Revoked / Deferred", value: (accessReviews as any[]).filter(r => ["revoked","deferred"].includes(r.status)).length, color: "text-red-400" },
            ].map(s => (
              <div key={s.label} className="bg-slate-800/40 border border-slate-700 rounded-lg p-3 text-center">
                <div className={`text-2xl font-bold font-mono ${s.color}`}>{s.value}</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wide mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Bulk Onboarding ──────────────────────────────────────────────────────────
function BulkOnboarding() {
  const { toast } = useToast();
  const [county, setCounty] = React.useState("");
  const [role, setRole] = React.useState("");
  const [batchSize, setBatchSize] = React.useState<number>(10);
  const [preview, setPreview] = React.useState<any[] | null>(null);
  const [step, setStep] = React.useState<"config" | "preview" | "done">("config");
  const [loading, setLoading] = React.useState(false);

  const ready = !!county && !!role;

  async function handlePreview() {
    if (!ready) return;
    setLoading(true);
    const res = await fetch(`${BASE}/api/admin/onboarding/preview`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ county, role, batchSize }),
    });
    const data = await res.json();
    setPreview(data.preview);
    setStep("preview");
    setLoading(false);
  }

  async function handleConfirm() {
    setLoading(true);
    const res = await fetch(`${BASE}/api/admin/onboarding/confirm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ county, role, batchSize }),
    });
    const data = await res.json();
    setStep("done");
    setLoading(false);
    toast({ title: "Onboarding queued", description: data.message });
  }

  if (step === "done") {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <CheckCircle2 size={48} className="text-green-400" />
        <div className="text-xl font-bold text-slate-200">Onboarding Job Queued</div>
        <div className="text-slate-400 text-sm text-center max-w-md">
          {batchSize} user accounts will be provisioned for <strong className="text-slate-200">{county}</strong> with role <strong className="text-slate-200">{ROLES_LIST.find(r => r.id === role)?.label}</strong>. Welcome emails and temporary passwords will be issued by the identity service.
        </div>
        <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700 mt-4"
          onClick={() => { setStep("config"); setPreview(null); setCounty(""); setRole(""); setBatchSize(10); }}>
          Onboard Another Batch
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
      <div className="md:col-span-2 space-y-4">
        <div className="bg-slate-800/60 border border-slate-700 rounded-lg p-5 space-y-4">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Configuration</div>

          <div>
            <label className="text-xs text-slate-400 uppercase tracking-wide block mb-1.5">Target County</label>
            <Select value={county} onValueChange={setCounty}>
              <SelectTrigger className="bg-slate-700/50 border-slate-600 text-slate-200 text-sm"><SelectValue placeholder="Select county…" /></SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-600">
                {COUNTIES.map(c => <SelectItem key={c} value={c} className="text-slate-200">{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-xs text-slate-400 uppercase tracking-wide block mb-1.5">Role</label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="bg-slate-700/50 border-slate-600 text-slate-200 text-sm"><SelectValue placeholder="Select role…" /></SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-600">
                {ROLES_LIST.map(r => <SelectItem key={r.id} value={r.id} className="text-slate-200">{r.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-xs text-slate-400 uppercase tracking-wide block mb-1.5">Batch Size</label>
            <div className="grid grid-cols-4 gap-2">
              {BATCH_SIZES.map(s => (
                <button key={s} onClick={() => setBatchSize(s)}
                  className={`py-2 text-sm font-mono rounded border transition-all ${batchSize === s ? "bg-amber-600 border-amber-500 text-white" : "bg-slate-700/50 border-slate-600 text-slate-300 hover:border-slate-400"}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2">
            {step === "config" && (
              <Button disabled={!ready || loading} onClick={handlePreview}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white text-sm disabled:opacity-40">
                {loading ? "Generating preview…" : "Preview Accounts"}
              </Button>
            )}
            {step === "preview" && (
              <div className="space-y-2">
                <Button disabled={loading} onClick={handleConfirm}
                  className="w-full bg-green-700 hover:bg-green-600 text-white text-sm">
                  {loading ? "Queuing…" : `Confirm — Create ${batchSize} Users`}
                </Button>
                <Button variant="outline" onClick={() => setStep("config")}
                  className="w-full border-slate-600 text-slate-300 hover:bg-slate-700 text-sm">
                  Back to Configuration
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="md:col-span-3">
        {preview && step === "preview" ? (
          <div className="bg-slate-800/60 border border-slate-700 rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-700 flex justify-between items-center">
              <div className="text-sm font-semibold text-slate-200">Account Preview — {preview.length} of {batchSize}</div>
              <span className="text-xs text-slate-400 bg-amber-900/30 border border-amber-700 px-2 py-0.5 rounded text-amber-300">pending creation</span>
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-700/50">
              {preview.map((u, i) => (
                <div key={i} className="px-4 py-3 flex justify-between items-start">
                  <div>
                    <div className="text-sm text-slate-200">{u.name}</div>
                    <div className="text-xs text-slate-500 font-mono">{u.email}</div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded border ${STATUS_BADGE.pending}`}>pending</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full min-h-64 bg-slate-800/30 border border-slate-700 rounded-lg border-dashed">
            <div className="text-center text-slate-500 text-sm">
              <UserPlus size={24} className="mx-auto mb-2 opacity-40" />
              Configure and preview batch accounts here
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Auth Event Log ───────────────────────────────────────────────────────────
function AuthLog() {
  const [eventFilter, setEventFilter] = React.useState("all");
  const [countyFilter, setCountyFilter] = React.useState("all");

  const { data: logs = [], isLoading } = useQuery<AuthLog[]>({
    queryKey: ["admin-auth-logs", eventFilter, countyFilter],
    queryFn: () => {
      const p = new URLSearchParams();
      if (eventFilter !== "all") p.set("event", eventFilter);
      if (countyFilter !== "all") p.set("county", countyFilter);
      return fetch(`${BASE}/api/admin/auth-logs?${p}`).then(r => r.json());
    },
  });

  const eventTypes = Object.entries(EVENT_LABELS);
  const allCounties = ["National", ...COUNTIES];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Select value={eventFilter} onValueChange={setEventFilter}>
          <SelectTrigger className="w-52 h-9 bg-slate-800 border-slate-600 text-slate-200 text-sm"><SelectValue placeholder="All Events" /></SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-600 max-h-72">
            <SelectItem value="all" className="text-slate-200">All Events</SelectItem>
            {eventTypes.map(([k, v]) => <SelectItem key={k} value={k} className="text-slate-200">{v.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={countyFilter} onValueChange={setCountyFilter}>
          <SelectTrigger className="w-40 h-9 bg-slate-800 border-slate-600 text-slate-200 text-sm"><SelectValue placeholder="All Counties" /></SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-600 max-h-72">
            <SelectItem value="all" className="text-slate-200">All Counties</SelectItem>
            {allCounties.map(c => <SelectItem key={c} value={c} className="text-slate-200">{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="text-slate-500 text-sm py-8 text-center">Loading auth logs…</div>
      ) : (
        <div className="rounded-lg border border-slate-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-800 border-b border-slate-700">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Timestamp</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">User</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Event</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">County</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">IP Address</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">MFA</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {logs.map(l => {
                const ev = EVENT_LABELS[l.event] ?? { label: l.event, color: "text-slate-400" };
                const isRisk = ["login_failure","account_locked","mfa_bypass_attempt","account_suspended"].includes(l.event);
                return (
                  <tr key={l.id} className={`hover:bg-slate-800/50 transition-colors ${isRisk ? "bg-red-950/20" : "bg-slate-900/40"}`}>
                    <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap font-mono">{fmtDate(l.timestamp)}</td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-slate-200">{l.userName}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold ${ev.color}`}>{ev.label}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400">{l.county}</td>
                    <td className="px-4 py-3 text-xs text-slate-500 font-mono">{l.ip ?? "—"}</td>
                    <td className="px-4 py-3 text-center">
                      {l.mfaUsed
                        ? <ShieldCheck size={13} className="text-green-400 mx-auto" />
                        : <span className="text-slate-600 text-xs">—</span>}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 max-w-72 truncate" title={l.details}>{l.details}</td>
                  </tr>
                );
              })}
              {logs.length === 0 && (
                <tr><td colSpan={7} className="text-center text-slate-500 py-8 text-sm">No events match the selected filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── System Configuration ─────────────────────────────────────────────────────
const ENV_COLORS: Record<string, string> = {
  prod: "bg-red-900/40 text-red-300 border-red-700",
  staging: "bg-amber-900/40 text-amber-300 border-amber-700",
  dev: "bg-blue-900/40 text-blue-300 border-blue-700",
  all: "bg-slate-700/60 text-slate-300 border-slate-600",
};
const CAT_COLORS: Record<string, string> = {
  "Thresholds": "text-amber-400",
  "Feature Flags": "text-blue-400",
  "Environment": "text-green-400",
};

function SystemConfig() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [tab, setTab] = React.useState<"thresholds" | "flags" | "env" | "history">("thresholds");

  // ── Thresholds ──
  const { data: thresholds = [] } = useQuery<any[]>({
    queryKey: ["config-thresholds"],
    queryFn: () => fetch(`${BASE}/api/admin/config/thresholds`).then(r => r.json()),
    enabled: tab === "thresholds",
  });
  const [editingTh, setEditingTh] = React.useState<Record<string, string>>({});
  const [thReason, setThReason] = React.useState<Record<string, string>>({});
  const thresholdMutation = useMutation({
    mutationFn: ({ id, value, reason }: { id: string; value: number; reason: string }) =>
      fetch(`${BASE}/api/admin/config/thresholds/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value, reason }),
      }).then(r => r.json()),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["config-thresholds"] });
      qc.invalidateQueries({ queryKey: ["config-history"] });
      setEditingTh(prev => { const n = { ...prev }; delete n[data.id]; return n; });
      setThReason(prev => { const n = { ...prev }; delete n[data.id]; return n; });
      toast({ title: "Threshold updated", description: `${data.label} set to ${data.value} ${data.unit}` });
    },
  });

  // ── Feature Flags ──
  const { data: flags = [] } = useQuery<any[]>({
    queryKey: ["config-flags"],
    queryFn: () => fetch(`${BASE}/api/admin/config/feature-flags`).then(r => r.json()),
    enabled: tab === "flags",
  });
  const flagMutation = useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      fetch(`${BASE}/api/admin/config/feature-flags/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled }),
      }).then(r => r.json()),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["config-flags"] });
      qc.invalidateQueries({ queryKey: ["config-history"] });
      toast({ title: `Feature ${data.enabled ? "enabled" : "disabled"}`, description: data.label });
    },
  });

  // ── Environment ──
  const [envFilter, setEnvFilter] = React.useState<string>("all");
  const { data: envSettings = [] } = useQuery<any[]>({
    queryKey: ["config-env"],
    queryFn: () => fetch(`${BASE}/api/admin/config/environments`).then(r => r.json()),
    enabled: tab === "env",
  });
  const [editingEnv, setEditingEnv] = React.useState<Record<string, string>>({});
  const envMutation = useMutation({
    mutationFn: ({ id, value }: { id: string; value: string }) =>
      fetch(`${BASE}/api/admin/config/environments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
      }).then(r => r.json()),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["config-env"] });
      qc.invalidateQueries({ queryKey: ["config-history"] });
      setEditingEnv(prev => { const n = { ...prev }; delete n[data.id]; return n; });
      toast({ title: "Setting updated", description: `${data.key} updated` });
    },
  });

  // ── History ──
  const { data: history = [], refetch: refetchHistory } = useQuery<any[]>({
    queryKey: ["config-history"],
    queryFn: () => fetch(`${BASE}/api/admin/config/history`).then(r => r.json()),
    enabled: tab === "history",
  });
  const rollbackMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`${BASE}/api/admin/config/history/${id}/rollback`, { method: "POST" }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["config-history"] });
      qc.invalidateQueries({ queryKey: ["config-thresholds"] });
      qc.invalidateQueries({ queryKey: ["config-flags"] });
      qc.invalidateQueries({ queryKey: ["config-env"] });
      toast({ title: "Rollback applied", description: "Configuration restored to previous value." });
    },
  });

  const thGroups = React.useMemo(() => {
    const m: Record<string, any[]> = {};
    (thresholds as any[]).forEach(t => { if (!m[t.group]) m[t.group] = []; m[t.group].push(t); });
    return m;
  }, [thresholds]);

  const flagGroups = React.useMemo(() => {
    const m: Record<string, any[]> = {};
    (flags as any[]).forEach(f => { if (!m[f.group]) m[f.group] = []; m[f.group].push(f); });
    return m;
  }, [flags]);

  const filteredEnv = (envSettings as any[]).filter(e => envFilter === "all" || e.env === envFilter || e.env === "all");

  const innerTabs = [
    { id: "thresholds", label: "Thresholds & Policies", icon: Sliders },
    { id: "flags",      label: "Feature Flags",         icon: ToggleRight },
    { id: "env",        label: "Environment Settings",  icon: Server },
    { id: "history",    label: "Change History",        icon: History },
  ];

  return (
    <div className="space-y-4">
      {/* Inner tabs */}
      <div className="flex flex-wrap gap-1 border-b border-slate-700 pb-1">
        {innerTabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id as any)}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-t transition-colors ${tab === t.id ? "bg-slate-700 text-slate-100 border border-slate-600" : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"}`}>
            <t.icon size={12} />{t.label}
          </button>
        ))}
      </div>

      {/* ── Thresholds & Policies ── */}
      {tab === "thresholds" && (
        <div className="space-y-6">
          <div className="text-xs text-slate-400">RAG thresholds, anomaly limits, SLA timers, and policy parameters. Changes require justification and are logged to the audit trail.</div>
          {Object.entries(thGroups).map(([group, items]) => (
            <div key={group}>
              <div className="flex items-center gap-2 mb-3">
                <Sliders size={13} className="text-amber-400" />
                <div className="text-xs font-bold text-amber-400 uppercase tracking-widest">{group}</div>
                <div className="flex-1 h-px bg-amber-700/30" />
              </div>
              <div className="space-y-2">
                {items.map((th: any) => {
                  const isEditing = editingTh[th.id] !== undefined;
                  const draft = isEditing ? editingTh[th.id] : String(th.value);
                  return (
                    <div key={th.id} className={`bg-slate-800/50 border rounded-lg px-4 py-3 ${isEditing ? "border-amber-600/60" : "border-slate-700"}`}>
                      <div className="flex items-start gap-4 flex-wrap">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-sm font-semibold text-slate-200">{th.label}</span>
                            <span className="text-[10px] font-mono bg-slate-700/60 border border-slate-600 text-slate-400 px-1.5 py-0.5 rounded">{th.key}</span>
                          </div>
                          <div className="text-xs text-slate-500">{th.description}</div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-right">
                            <div className={`text-lg font-bold font-mono ${isEditing ? "text-amber-400" : "text-slate-200"}`}>
                              {isEditing ? draft : th.value}
                              <span className="text-xs text-slate-500 ml-1">{th.unit}</span>
                            </div>
                            <div className="text-[10px] text-slate-600">range: {th.min}–{th.max}</div>
                          </div>
                          {!isEditing ? (
                            <Button size="sm" variant="outline"
                              className="h-8 w-8 p-0 border-slate-600 text-slate-400 hover:text-amber-400 hover:border-amber-600"
                              onClick={() => setEditingTh(prev => ({ ...prev, [th.id]: String(th.value) }))}>
                              <Settings2 size={13} />
                            </Button>
                          ) : (
                            <div className="flex gap-1">
                              <button onClick={() => { setEditingTh(prev => { const n = { ...prev }; delete n[th.id]; return n; }); setThReason(prev => { const n = { ...prev }; delete n[th.id]; return n; }); }}
                                className="h-8 w-8 flex items-center justify-center rounded border border-slate-600 text-slate-400 hover:bg-slate-700">
                                <X size={12} />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                      {isEditing && (
                        <div className="mt-3 flex gap-2 flex-wrap items-end border-t border-slate-700 pt-3">
                          <div>
                            <label className="text-[10px] text-slate-400 block mb-1">New Value ({th.unit})</label>
                            <Input type="number" value={draft} min={th.min} max={th.max}
                              onChange={e => setEditingTh(prev => ({ ...prev, [th.id]: e.target.value }))}
                              className="bg-slate-700/60 border-amber-600/50 text-slate-200 h-8 text-sm w-32" />
                          </div>
                          <div className="flex-1 min-w-48">
                            <label className="text-[10px] text-slate-400 block mb-1">Justification *</label>
                            <Input placeholder="Reason for change…"
                              value={thReason[th.id] ?? ""}
                              onChange={e => setThReason(prev => ({ ...prev, [th.id]: e.target.value }))}
                              className="bg-slate-700/60 border-slate-600 text-slate-200 h-8 text-sm" />
                          </div>
                          <Button size="sm" className="h-8 gap-1.5 bg-amber-600 hover:bg-amber-700 text-white"
                            disabled={!thReason[th.id]?.trim() || thresholdMutation.isPending}
                            onClick={() => thresholdMutation.mutate({ id: th.id, value: parseFloat(draft), reason: thReason[th.id] })}>
                            <Save size={12} />Apply
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Feature Flags ── */}
      {tab === "flags" && (
        <div className="space-y-5">
          <div className="text-xs text-slate-400">Toggle features per environment and user group. Flags marked with <span className="text-amber-400">Approval Required</span> will be queued for admin sign-off before taking effect in production.</div>
          {Object.entries(flagGroups).map(([group, items]) => (
            <div key={group}>
              <div className="flex items-center gap-2 mb-3">
                <Cpu size={13} className="text-blue-400" />
                <div className="text-xs font-bold text-blue-400 uppercase tracking-widest">{group}</div>
                <div className="flex-1 h-px bg-blue-700/30" />
              </div>
              <div className="space-y-2">
                {items.map((flag: any) => {
                  const currentEnabled = flag.enabled;
                  const isPending = flagMutation.isPending && flagMutation.variables?.id === flag.id;
                  return (
                    <div key={flag.id} className={`bg-slate-800/50 border rounded-lg px-4 py-3 flex items-start gap-4 transition-colors ${currentEnabled ? "border-green-800/40" : "border-slate-700"}`}>
                      <button onClick={() => flagMutation.mutate({ id: flag.id, enabled: !currentEnabled })}
                        disabled={isPending}
                        className={`mt-0.5 shrink-0 transition-colors ${currentEnabled ? "text-green-400 hover:text-green-300" : "text-slate-600 hover:text-slate-400"}`}>
                        {currentEnabled ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-0.5">
                          <span className="text-sm font-semibold text-slate-200">{flag.label}</span>
                          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${ENV_COLORS[flag.environment] ?? ENV_COLORS.all}`}>
                            {flag.environment}
                          </span>
                          {flag.requiresApproval && (
                            <span className="text-[10px] bg-amber-900/40 border border-amber-700 text-amber-300 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                              <AlertTriangle size={9} />Approval Required
                            </span>
                          )}
                          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${currentEnabled ? "bg-green-900/30 border-green-700 text-green-400" : "bg-slate-700/60 border-slate-600 text-slate-500"}`}>
                            {currentEnabled ? "ENABLED" : "DISABLED"}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500">{flag.description}</div>
                        <div className="text-[10px] text-slate-600 mt-0.5 font-mono">{flag.key}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Environment Settings ── */}
      {tab === "env" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <div className="text-xs text-slate-400">Environment-specific configuration variables. Masked secrets are managed via the secrets vault and cannot be edited here.</div>
            <div className="flex gap-1">
              {["all", "prod", "staging", "dev"].map(e => (
                <button key={e} onClick={() => setEnvFilter(e)}
                  className={`text-[10px] px-2.5 py-1 rounded border transition-colors ${envFilter === e ? (ENV_COLORS[e] ?? "bg-slate-700 text-slate-200 border-slate-600") : "bg-slate-800/50 border-slate-700 text-slate-500 hover:border-slate-500"}`}>
                  {e === "all" ? "All Environments" : e.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            {filteredEnv.map((env: any) => {
              const isEditing = editingEnv[env.id] !== undefined;
              return (
                <div key={env.id} className={`bg-slate-800/50 border rounded-lg px-4 py-3 ${isEditing ? "border-blue-600/60" : "border-slate-700"}`}>
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span className="text-sm font-semibold text-slate-200 font-mono">{env.key}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded border ${ENV_COLORS[env.env] ?? ENV_COLORS.all}`}>{env.env}</span>
                        <span className="text-[10px] bg-slate-700/60 border border-slate-600 text-slate-400 px-1.5 py-0.5 rounded">{env.group}</span>
                        {!env.editable && <span className="text-[10px] bg-slate-800 border border-slate-600 text-slate-500 px-1.5 py-0.5 rounded flex items-center gap-0.5"><Shield size={8} />Vault-managed</span>}
                      </div>
                      <div className="text-xs text-slate-500">{env.description}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {isEditing ? (
                        <div className="flex gap-2 items-center">
                          <Input value={editingEnv[env.id]} onChange={e => setEditingEnv(prev => ({ ...prev, [env.id]: e.target.value }))}
                            className="bg-slate-700/60 border-blue-600/50 text-slate-200 h-8 text-sm w-56 font-mono text-xs" />
                          <button onClick={() => setEditingEnv(prev => { const n = { ...prev }; delete n[env.id]; return n; })}
                            className="h-8 w-8 flex items-center justify-center rounded border border-slate-600 text-slate-400 hover:bg-slate-700">
                            <X size={12} />
                          </button>
                          <Button size="sm" className="h-8 gap-1 bg-blue-700 hover:bg-blue-600 text-white"
                            disabled={envMutation.isPending}
                            onClick={() => envMutation.mutate({ id: env.id, value: editingEnv[env.id] })}>
                            <Save size={12} />Save
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <code className={`text-sm font-mono px-2 py-1 rounded ${env.masked ? "bg-slate-800 text-slate-500" : "bg-slate-700/60 text-slate-300"}`}>
                            {env.value}
                          </code>
                          {env.editable && (
                            <Button size="sm" variant="outline"
                              className="h-8 w-8 p-0 border-slate-600 text-slate-400 hover:text-blue-400 hover:border-blue-600"
                              onClick={() => setEditingEnv(prev => ({ ...prev, [env.id]: env.value }))}>
                              <Settings2 size={13} />
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Change History ── */}
      {tab === "history" && (
        <div className="space-y-3">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <div className="text-xs text-slate-400">Full versioned log of all configuration changes with rollback capability. Rollback restores the previous value and creates a new history entry.</div>
            <Button size="sm" variant="outline" className="gap-1.5 h-8 text-xs border-slate-600 text-slate-300 hover:bg-slate-700"
              onClick={() => qc.invalidateQueries({ queryKey: ["config-history"] })}>
              <RefreshCw size={12} />Refresh
            </Button>
          </div>
          <div className="rounded-lg border border-slate-700 overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-800 border-b border-slate-700">
                  {["Timestamp", "Changed By", "Category", "Config Key", "Old → New", "Reason", "Status", "Action"].map(h => (
                    <th key={h} className="text-left px-3 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {(history as any[]).map((h: any, i: number) => {
                  const isPending = h.status === "pending_approval";
                  const catColor = CAT_COLORS[h.category] ?? "text-slate-400";
                  return (
                    <tr key={h.id} className={`hover:bg-slate-800/50 transition-colors ${isPending ? "bg-amber-950/20" : i % 2 === 0 ? "bg-slate-900/30" : "bg-slate-800/20"}`}>
                      <td className="px-3 py-2.5 text-slate-500 font-mono text-[10px] whitespace-nowrap">
                        {new Date(h.timestamp).toLocaleString("en-KE", { dateStyle: "short", timeStyle: "short" })}
                      </td>
                      <td className="px-3 py-2.5 text-slate-300">{h.changedBy.split(" ").slice(-2).join(" ")}</td>
                      <td className={`px-3 py-2.5 font-semibold text-[10px] uppercase tracking-wide ${catColor}`}>{h.category}</td>
                      <td className="px-3 py-2.5 font-mono text-[10px] text-slate-400">{h.key}</td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-1 text-[10px]">
                          <span className="text-red-400 font-mono line-through">{h.oldValue}</span>
                          <ChevronRight size={10} className="text-slate-600" />
                          <span className="text-green-400 font-mono">{h.newValue}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-slate-400 max-w-[180px] truncate" title={h.reason}>{h.reason}</td>
                      <td className="px-3 py-2.5">
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${isPending ? "bg-amber-900/40 border-amber-700 text-amber-300" : "bg-green-900/20 border-green-800 text-green-500"}`}>
                          {isPending ? "Pending" : "Applied"}
                        </span>
                        {h.approvedBy && !isPending && (
                          <div className="text-[9px] text-slate-600 mt-0.5">by {h.approvedBy.split(" ").slice(-1)}</div>
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        {!isPending && (
                          <button onClick={() => rollbackMutation.mutate(h.id)}
                            disabled={rollbackMutation.isPending}
                            title="Rollback to previous value"
                            className="flex items-center gap-1 text-[10px] px-2 py-1 bg-slate-700/60 border border-slate-600 text-slate-400 rounded hover:text-amber-400 hover:border-amber-600 transition-colors">
                            <RotateCcw size={10} />Rollback
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Total Changes", value: (history as any[]).length, color: "text-slate-200" },
              { label: "Pending Approval", value: (history as any[]).filter((h: any) => h.status === "pending_approval").length, color: "text-amber-400" },
              { label: "Applied", value: (history as any[]).filter((h: any) => h.status === "applied").length, color: "text-green-400" },
            ].map(s => (
              <div key={s.label} className="bg-slate-800/40 border border-slate-700 rounded-lg p-3 text-center">
                <div className={`text-2xl font-bold font-mono ${s.color}`}>{s.value}</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wide mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// DATA GOVERNANCE & STEWARDSHIP — M05
// ═══════════════════════════════════════════════════════════════════════════════
function DataGovernance() {
  const [inner, setInner] = React.useState("datasets");
  const [certTarget, setCertTarget] = React.useState<string | null>(null);
  const [issueTarget, setIssueTarget] = React.useState<string | null>(null);
  const [issueNotes, setIssueNotes] = React.useState("");
  const [newPhase, setNewPhase] = React.useState("resolved");

  const qc = useQueryClient();

  const { data: datasets = [] } = useQuery<any[]>({
    queryKey: ["gov-datasets"],
    queryFn: () => fetch(`${BASE}/api/admin/governance/datasets`).then(r => r.json()),
  });
  const { data: issues = [] } = useQuery<any[]>({
    queryKey: ["gov-issues"],
    queryFn: () => fetch(`${BASE}/api/admin/governance/issues`).then(r => r.json()),
  });
  const { data: policies = [] } = useQuery<any[]>({
    queryKey: ["gov-policies"],
    queryFn: () => fetch(`${BASE}/api/admin/governance/policies`).then(r => r.json()),
  });

  const certMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      fetch(`${BASE}/api/admin/governance/datasets/${id}/certification`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["gov-datasets"] }); setCertTarget(null); },
  });

  const issueMut = useMutation({
    mutationFn: ({ id, status, resolution }: { id: string; status: string; resolution: string }) =>
      fetch(`${BASE}/api/admin/governance/issues/${id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, resolution }),
      }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["gov-issues"] }); setIssueTarget(null); setIssueNotes(""); },
  });

  const certColor = (c: string) =>
    c === "certified" ? "text-green-400 border-green-700 bg-green-900/20"
    : c === "provisional" ? "text-amber-400 border-amber-700 bg-amber-900/20"
    : "text-slate-400 border-slate-600 bg-slate-800/40";

  const sevColor = (s: string) =>
    s === "critical" ? "text-red-400 bg-red-900/20 border-red-700"
    : s === "high" ? "text-orange-400 bg-orange-900/20 border-orange-700"
    : s === "medium" ? "text-amber-400 bg-amber-900/20 border-amber-700"
    : "text-slate-300 bg-slate-800/40 border-slate-600";

  const statusColor = (s: string) =>
    s === "open" ? "text-red-400" : s === "in_progress" ? "text-amber-400" : s === "resolved" || s === "closed" ? "text-green-400" : "text-slate-400";

  const QualityBar = ({ value, label }: { value: number; label: string }) => {
    const color = value >= 90 ? "bg-green-500" : value >= 75 ? "bg-amber-500" : "bg-red-500";
    return (
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-slate-500 w-20 uppercase tracking-wide">{label}</span>
        <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
          <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
        </div>
        <span className={`text-[10px] font-mono ${value >= 90 ? "text-green-400" : value >= 75 ? "text-amber-400" : "text-red-400"}`}>{value}%</span>
      </div>
    );
  };

  const innerTabs = [
    { id: "datasets",  label: "Dataset Registry",  icon: Database },
    { id: "issues",    label: "Issue Tracker",      icon: AlertCircle },
    { id: "policies",  label: "Policies & Standards",icon: BookOpen },
  ];

  return (
    <div className="space-y-4">
      <div className="flex gap-1 bg-slate-900/60 border border-slate-700 rounded-lg p-1 w-fit">
        {innerTabs.map(t => (
          <button key={t.id} onClick={() => setInner(t.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${inner === t.id ? "bg-slate-700 text-slate-100" : "text-slate-400 hover:text-slate-200"}`}>
            <t.icon className="w-3 h-3" />{t.label}
          </button>
        ))}
      </div>

      {/* DATASET REGISTRY */}
      {inner === "datasets" && (
        <div className="space-y-3">
          <div className="grid grid-cols-4 gap-3">
            {(["certified","provisional","draft","all"] as const).map(cert => {
              const count = cert === "all" ? datasets.length : datasets.filter((d: any) => d.certification === cert).length;
              const label = cert === "all" ? "Total Datasets" : cert.charAt(0).toUpperCase() + cert.slice(1);
              const col = cert === "certified" ? "text-green-400" : cert === "provisional" ? "text-amber-400" : cert === "draft" ? "text-slate-400" : "text-slate-200";
              return (
                <div key={cert} className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 text-center">
                  <div className={`text-2xl font-bold font-mono ${col}`}>{count}</div>
                  <div className="text-[10px] text-slate-500 uppercase tracking-wide mt-1">{label}</div>
                </div>
              );
            })}
          </div>
          <div className="space-y-2">
            {datasets.map((ds: any) => (
              <div key={ds.id} className="bg-slate-800/40 border border-slate-700 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-slate-400" />
                      <span className="text-sm font-semibold text-slate-100">{ds.label}</span>
                      <span className={`text-[10px] border rounded px-1.5 py-0.5 font-medium uppercase tracking-wide ${certColor(ds.certification)}`}>{ds.certification}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1"><Tag className="w-3 h-3" />{ds.source}</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />Owner: {ds.owner}</span>
                      <span className="flex items-center gap-1"><UserCog className="w-3 h-3" />Steward: {ds.steward}</span>
                      <span className="flex items-center gap-1"><Database className="w-3 h-3" />{ds.recordCount.toLocaleString()} records</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {certTarget === ds.id ? (
                      <div className="flex items-center gap-1">
                        {["draft","provisional","certified"].map(s => (
                          <button key={s} onClick={() => certMut.mutate({ id: ds.id, status: s })}
                            className={`text-[10px] px-2 py-1 rounded border font-medium ${certColor(s)}`}>{s}</button>
                        ))}
                        <button onClick={() => setCertTarget(null)} className="text-slate-400 hover:text-slate-200"><X className="w-3 h-3" /></button>
                      </div>
                    ) : (
                      <button onClick={() => setCertTarget(ds.id)}
                        className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-slate-200 border border-slate-600 rounded px-2 py-1">
                        <FileCheck2 className="w-3 h-3" />Certify
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                  <QualityBar value={ds.quality.completeness} label="Completeness" />
                  <QualityBar value={ds.quality.accuracy} label="Accuracy" />
                  <QualityBar value={ds.quality.consistency} label="Consistency" />
                  <QualityBar value={ds.quality.timeliness} label="Timeliness" />
                </div>
                <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-600">
                  {ds.lastCertified && <span>Certified: {ds.lastCertified}</span>}
                  <span>Last sync: {new Date(ds.lastSync).toLocaleString("en-KE", { timeZone: "Africa/Nairobi" })}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ISSUE TRACKER */}
      {inner === "issues" && (
        <div className="space-y-3">
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: "Open", value: issues.filter((i: any) => i.status === "open").length, color: "text-red-400" },
              { label: "In Progress", value: issues.filter((i: any) => i.status === "in_progress").length, color: "text-amber-400" },
              { label: "Resolved", value: issues.filter((i: any) => i.status === "resolved").length, color: "text-green-400" },
              { label: "Critical/High", value: issues.filter((i: any) => ["critical","high"].includes(i.severity)).length, color: "text-red-300" },
            ].map(s => (
              <div key={s.label} className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 text-center">
                <div className={`text-2xl font-bold font-mono ${s.color}`}>{s.value}</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wide mt-1">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="space-y-2">
            {issues.map((issue: any) => (
              <div key={issue.id} className="bg-slate-800/40 border border-slate-700 rounded-lg p-4 space-y-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-2 flex-1">
                    <span className={`text-[10px] border rounded px-1.5 py-0.5 font-medium uppercase tracking-wide mt-0.5 ${sevColor(issue.severity)}`}>{issue.severity}</span>
                    <div>
                      <p className="text-sm text-slate-100 font-medium">{issue.title}</p>
                      <div className="flex items-center gap-3 mt-0.5 text-[10px] text-slate-500">
                        <span>{issue.dataset}</span>
                        <span>Dimension: {issue.dimension}</span>
                        <span>Steward: {issue.steward}</span>
                        <span>SLA: {issue.slaDeadline}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <span className={`text-[10px] font-medium uppercase ${statusColor(issue.status)}`}>{issue.status.replace("_"," ")}</span>
                    {issue.status !== "resolved" && issue.status !== "closed" && issueTarget !== issue.id && (
                      <button onClick={() => setIssueTarget(issue.id)}
                        className="text-[10px] border border-slate-600 text-slate-400 hover:text-slate-200 rounded px-2 py-1">Update</button>
                    )}
                  </div>
                </div>
                {issue.resolution && (
                  <p className="text-[11px] text-green-400/80 bg-green-900/10 border border-green-900/40 rounded px-2 py-1">Resolution: {issue.resolution}</p>
                )}
                {issueTarget === issue.id && (
                  <div className="border-t border-slate-700 pt-2 space-y-2">
                    <div className="flex items-center gap-2">
                      <select value={newPhase} onChange={e => setNewPhase(e.target.value)}
                        className="bg-slate-900 border border-slate-600 text-slate-200 text-xs rounded px-2 py-1">
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                    <textarea value={issueNotes} onChange={e => setIssueNotes(e.target.value)}
                      placeholder="Resolution notes (required)"
                      className="w-full bg-slate-900 border border-slate-600 text-slate-200 text-xs rounded px-2 py-1.5 h-16 resize-none" />
                    <div className="flex gap-2">
                      <button onClick={() => issueMut.mutate({ id: issue.id, status: newPhase, resolution: issueNotes })}
                        disabled={!issueNotes.trim()}
                        className="text-[10px] bg-green-800 hover:bg-green-700 text-green-100 px-3 py-1 rounded disabled:opacity-40">Save</button>
                      <button onClick={() => { setIssueTarget(null); setIssueNotes(""); }}
                        className="text-[10px] border border-slate-600 text-slate-400 hover:text-slate-200 px-3 py-1 rounded">Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* POLICIES */}
      {inner === "policies" && (
        <div className="space-y-2">
          <p className="text-xs text-slate-500">Governance policies, naming conventions, quality SLAs, and schema standards. Policy changes require approval and are version-controlled.</p>
          {policies.map((p: any) => {
            const categoryColor: Record<string, string> = { Naming: "text-blue-400 bg-blue-900/20 border-blue-800", Quality: "text-green-400 bg-green-900/20 border-green-800", Certification: "text-amber-400 bg-amber-900/20 border-amber-800", Workflow: "text-purple-400 bg-purple-900/20 border-purple-800", Schema: "text-orange-400 bg-orange-900/20 border-orange-800" };
            const cc = categoryColor[p.category] ?? "text-slate-400 bg-slate-800/40 border-slate-600";
            return (
              <div key={p.id} className="bg-slate-800/40 border border-slate-700 rounded-lg p-4 flex items-start gap-3">
                <BookOpen className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-slate-100">{p.title}</span>
                    <span className={`text-[10px] border rounded px-1.5 py-0.5 font-medium ${cc}`}>{p.category}</span>
                    <span className="text-[10px] text-slate-500">v{p.version}</span>
                    <span className={`text-[10px] font-medium ${p.status === "active" ? "text-green-400" : "text-amber-400"}`}>{p.status}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">{p.summary}</p>
                  <div className="text-[10px] text-slate-600 mt-1">Owner: {p.owner} · Last reviewed: {p.lastReviewed}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// AUDIT LOGGING & ACTIVITY TRACKING — M06
// ═══════════════════════════════════════════════════════════════════════════════
function AuditLog() {
  const [inner, setInner] = React.useState("events");
  const [actionFilter, setActionFilter] = React.useState("all");
  const [moduleFilter, setModuleFilter] = React.useState("all");
  const [outcomeFilter, setOutcomeFilter] = React.useState("all");
  const [expanded, setExpanded] = React.useState<string | null>(null);

  const { data: events = [] } = useQuery<any[]>({
    queryKey: ["audit-events", actionFilter, moduleFilter, outcomeFilter],
    queryFn: () => {
      const params = new URLSearchParams();
      if (actionFilter !== "all") params.set("action", actionFilter);
      if (moduleFilter !== "all") params.set("module", moduleFilter);
      if (outcomeFilter !== "all") params.set("outcome", outcomeFilter);
      return fetch(`${BASE}/api/admin/audit/events?${params}`).then(r => r.json());
    },
  });
  const { data: alerts = [] } = useQuery<any[]>({
    queryKey: ["audit-alerts"],
    queryFn: () => fetch(`${BASE}/api/admin/audit/alerts`).then(r => r.json()),
  });
  const { data: retention = [] } = useQuery<any[]>({
    queryKey: ["audit-retention"],
    queryFn: () => fetch(`${BASE}/api/admin/audit/retention`).then(r => r.json()),
  });

  const actionBadge = (a: string) => {
    const map: Record<string, string> = {
      VIEW: "text-blue-400 bg-blue-900/20 border-blue-800",
      EXPORT: "text-purple-400 bg-purple-900/20 border-purple-800",
      UPDATE: "text-amber-400 bg-amber-900/20 border-amber-800",
      CREATE: "text-green-400 bg-green-900/20 border-green-800",
      DELETE: "text-red-400 bg-red-900/20 border-red-800",
      LOGIN: "text-slate-300 bg-slate-700/40 border-slate-600",
      APPROVE: "text-emerald-400 bg-emerald-900/20 border-emerald-800",
    };
    return map[a] ?? "text-slate-400 bg-slate-800/40 border-slate-600";
  };

  const outcomeBadge = (o: string) =>
    o === "success" ? "text-green-400" : o === "denied" || o === "failed" ? "text-red-400" : "text-amber-400";

  const alertSev = (s: string) =>
    s === "critical" ? "border-red-700 bg-red-900/10 text-red-400"
    : s === "high" ? "border-orange-700 bg-orange-900/10 text-orange-400"
    : s === "medium" ? "border-amber-700 bg-amber-900/10 text-amber-400"
    : "border-slate-600 bg-slate-800/40 text-slate-400";

  const innerTabs = [
    { id: "events",    label: "Event Log",       icon: Activity },
    { id: "alerts",    label: "Anomaly Alerts",  icon: ShieldAlert },
    { id: "retention", label: "Retention Policies",icon: Archive },
  ];

  const allModules = Array.from(new Set((events as any[]).map((e: any) => e.module)));

  return (
    <div className="space-y-4">
      <div className="flex gap-1 bg-slate-900/60 border border-slate-700 rounded-lg p-1 w-fit">
        {innerTabs.map(t => (
          <button key={t.id} onClick={() => setInner(t.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${inner === t.id ? "bg-slate-700 text-slate-100" : "text-slate-400 hover:text-slate-200"}`}>
            <t.icon className="w-3 h-3" />{t.label}
            {t.id === "alerts" && (alerts as any[]).filter((a: any) => a.status === "open").length > 0 && (
              <span className="ml-0.5 bg-red-700 text-red-100 text-[9px] rounded-full w-4 h-4 flex items-center justify-center font-bold">
                {(alerts as any[]).filter((a: any) => a.status === "open").length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* EVENT LOG */}
      {inner === "events" && (
        <div className="space-y-3">
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: "Total Events", value: events.length, color: "text-slate-200" },
              { label: "Exports", value: (events as any[]).filter((e: any) => e.action === "EXPORT").length, color: "text-purple-400" },
              { label: "Denied / Failed", value: (events as any[]).filter((e: any) => ["denied","failed"].includes(e.outcome)).length, color: "text-red-400" },
              { label: "Config Changes", value: (events as any[]).filter((e: any) => e.module === "ADM" && e.action === "UPDATE").length, color: "text-amber-400" },
            ].map(s => (
              <div key={s.label} className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 text-center">
                <div className={`text-2xl font-bold font-mono ${s.color}`}>{s.value}</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wide mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            {[
              { label: "Action", value: actionFilter, set: setActionFilter, options: ["all","VIEW","EXPORT","UPDATE","CREATE","DELETE","LOGIN","APPROVE"] },
              { label: "Module", value: moduleFilter, set: setModuleFilter, options: ["all",...allModules] },
              { label: "Outcome", value: outcomeFilter, set: setOutcomeFilter, options: ["all","success","denied","failed","pending"] },
            ].map(f => (
              <select key={f.label} value={f.value} onChange={e => f.set(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded px-2 py-1">
                {f.options.map(o => <option key={o} value={o}>{f.label}: {o}</option>)}
              </select>
            ))}
          </div>

          <div className="space-y-1">
            {events.map((ev: any) => (
              <div key={ev.id}>
                <div
                  onClick={() => setExpanded(expanded === ev.id ? null : ev.id)}
                  className="flex items-center gap-3 bg-slate-800/40 border border-slate-700 rounded-lg px-3 py-2 cursor-pointer hover:bg-slate-800/70 transition-colors">
                  <span className="text-[10px] text-slate-600 font-mono w-32 shrink-0">{new Date(ev.timestamp).toLocaleString("en-KE",{timeZone:"Africa/Nairobi",month:"short",day:"2-digit",hour:"2-digit",minute:"2-digit"})}</span>
                  <span className={`text-[10px] border rounded px-1.5 py-0.5 font-medium uppercase w-14 text-center shrink-0 ${actionBadge(ev.action)}`}>{ev.action}</span>
                  <span className="text-xs text-slate-200 font-medium flex-1 truncate">{ev.actor}</span>
                  <span className="text-[10px] text-slate-500 truncate max-w-[200px] hidden lg:block">{ev.resource}</span>
                  <span className="text-[10px] text-slate-600 w-10 text-center shrink-0">{ev.module}</span>
                  <span className={`text-[10px] font-medium w-14 text-right shrink-0 ${outcomeBadge(ev.outcome)}`}>{ev.outcome}</span>
                  {expanded === ev.id ? <ChevronUp className="w-3 h-3 text-slate-500" /> : <ChevronRight className="w-3 h-3 text-slate-500" />}
                </div>
                {expanded === ev.id && (
                  <div className="bg-slate-900/60 border border-slate-700 border-t-0 rounded-b-lg px-4 py-3 space-y-1.5 -mt-0.5">
                    <div className="grid grid-cols-2 gap-x-6 text-[11px]">
                      <div><span className="text-slate-500">Event ID:</span> <span className="text-slate-300 font-mono">{ev.id}</span></div>
                      <div><span className="text-slate-500">Session:</span> <span className="text-slate-300 font-mono">{ev.sessionId ?? "—"}</span></div>
                      <div><span className="text-slate-500">Role:</span> <span className="text-slate-300">{ev.role}</span></div>
                      <div><span className="text-slate-500">IP Address:</span> <span className="text-slate-300 font-mono">{ev.ip}</span></div>
                      <div><span className="text-slate-500">Resource ID:</span> <span className="text-slate-300 font-mono">{ev.resourceId}</span></div>
                      <div><span className="text-slate-500">County:</span> <span className="text-slate-300">{ev.county}</span></div>
                      {ev.beforeValue && <div><span className="text-slate-500">Before:</span> <span className="text-red-400 font-mono">{ev.beforeValue}</span></div>}
                      {ev.afterValue && <div><span className="text-slate-500">After:</span> <span className="text-green-400 font-mono">{ev.afterValue}</span></div>}
                    </div>
                    <p className="text-[11px] text-slate-400 pt-1 border-t border-slate-800">{ev.details}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ANOMALY ALERTS */}
      {inner === "alerts" && (
        <div className="space-y-3">
          <p className="text-xs text-slate-500">System-detected suspicious patterns — excessive exports, auth anomalies, after-hours privileged actions, and repeated access denials.</p>
          <div className="space-y-2">
            {(alerts as any[]).map((al: any) => (
              <div key={al.id} className={`border rounded-lg p-4 space-y-1.5 ${alertSev(al.severity)}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4" />
                    <span className="text-sm font-semibold">{al.rule}</span>
                    <span className={`text-[10px] border rounded px-1.5 py-0.5 font-medium uppercase ${alertSev(al.severity)}`}>{al.severity}</span>
                  </div>
                  <span className={`text-[10px] font-medium uppercase ${al.status === "resolved" ? "text-green-400" : al.status === "dismissed" ? "text-slate-500" : "text-red-400"}`}>{al.status}</span>
                </div>
                <p className="text-[11px] opacity-80">{al.detail}</p>
                <div className="flex items-center gap-4 text-[10px] opacity-60">
                  <span>Actor: {al.actor}</span>
                  <span>Event: {al.event}</span>
                  <span>Count: {al.count} in {al.window}</span>
                  <span>{new Date(al.timestamp).toLocaleString("en-KE",{timeZone:"Africa/Nairobi"})}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RETENTION POLICIES */}
      {inner === "retention" && (
        <div className="space-y-2">
          <p className="text-xs text-slate-500">Configurable retention schedules by log class. Tiered storage: hot (queryable) → warm (compressed) → cold (archived). Governed by applicable Kenyan legislation.</p>
          <div className="rounded-lg border border-slate-700 overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-slate-800/80">
                <tr>{["Log Class","Retention","Storage Tiers","Legal Basis","Status"].map(h => (
                  <th key={h} className="text-left text-[10px] uppercase tracking-wide text-slate-500 px-3 py-2 font-medium">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {(retention as any[]).map((r: any) => (
                  <tr key={r.id} className="hover:bg-slate-800/30">
                    <td className="px-3 py-2.5 text-slate-200 font-medium">{r.logClass}</td>
                    <td className="px-3 py-2.5 text-amber-400 font-mono font-semibold">{r.retention}</td>
                    <td className="px-3 py-2.5 text-slate-400">{r.storage}</td>
                    <td className="px-3 py-2.5 text-slate-500 text-[10px]">{r.regulation}</td>
                    <td className="px-3 py-2.5"><span className="text-green-400 text-[10px] font-medium uppercase">{r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// COMPLIANCE & DATA PROTECTION — M07
// ═══════════════════════════════════════════════════════════════════════════════
function ComplianceModule() {
  const [inner, setInner] = React.useState("scorecard");
  const [incidentTarget, setIncidentTarget] = React.useState<string | null>(null);
  const [dsrTarget, setDsrTarget] = React.useState<string | null>(null);

  const qc = useQueryClient();

  const { data: scorecard = [] } = useQuery<any[]>({
    queryKey: ["compliance-scorecard"],
    queryFn: () => fetch(`${BASE}/api/admin/compliance/scorecard`).then(r => r.json()),
  });
  const { data: inventory = [] } = useQuery<any[]>({
    queryKey: ["compliance-inventory"],
    queryFn: () => fetch(`${BASE}/api/admin/compliance/inventory`).then(r => r.json()),
  });
  const { data: incidents = [] } = useQuery<any[]>({
    queryKey: ["compliance-incidents"],
    queryFn: () => fetch(`${BASE}/api/admin/compliance/incidents`).then(r => r.json()),
  });
  const { data: dsrList = [] } = useQuery<any[]>({
    queryKey: ["compliance-dsr"],
    queryFn: () => fetch(`${BASE}/api/admin/compliance/subject-rights`).then(r => r.json()),
  });

  const incidentMut = useMutation({
    mutationFn: ({ id, phase }: { id: string; phase: string }) =>
      fetch(`${BASE}/api/admin/compliance/incidents/${id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phase }),
      }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["compliance-incidents"] }); setIncidentTarget(null); },
  });
  const dsrMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      fetch(`${BASE}/api/admin/compliance/subject-rights/${id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["compliance-dsr"] }); setDsrTarget(null); },
  });

  const ragColor = (s: string) =>
    s === "green" ? "text-green-400 border-green-700 bg-green-900/10"
    : s === "amber" ? "text-amber-400 border-amber-700 bg-amber-900/10"
    : "text-red-400 border-red-700 bg-red-900/10";

  const classColor = (c: string) =>
    c === "Sensitive/PII" ? "text-red-400 bg-red-900/20 border-red-800"
    : c === "Internal/Restricted" ? "text-amber-400 bg-amber-900/20 border-amber-800"
    : "text-green-400 bg-green-900/20 border-green-800";

  const phaseBadge = (p: string) => {
    const map: Record<string, string> = {
      Assessing: "text-amber-400 bg-amber-900/20 border-amber-800",
      Contained: "text-blue-400 bg-blue-900/20 border-blue-800",
      Resolving: "text-purple-400 bg-purple-900/20 border-purple-800",
      Resolved: "text-green-400 bg-green-900/20 border-green-800",
      Closed: "text-slate-400 bg-slate-800/40 border-slate-600",
    };
    return map[p] ?? "text-slate-400 bg-slate-800/40 border-slate-600";
  };

  const sevColor = (s: string) =>
    s === "critical" ? "text-red-400 bg-red-900/20 border-red-700"
    : s === "high" ? "text-orange-400 bg-orange-900/20 border-orange-700"
    : "text-amber-400 bg-amber-900/20 border-amber-700";

  const innerTabs = [
    { id: "scorecard", label: "Compliance Scorecard", icon: Scale },
    { id: "inventory", label: "Data Inventory",       icon: Layers },
    { id: "incidents", label: "Incident Tracker",     icon: FileWarning },
    { id: "dsr",       label: "Subject Rights",       icon: Fingerprint },
  ];

  return (
    <div className="space-y-4">
      <div className="flex gap-1 bg-slate-900/60 border border-slate-700 rounded-lg p-1 w-fit flex-wrap">
        {innerTabs.map(t => (
          <button key={t.id} onClick={() => setInner(t.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${inner === t.id ? "bg-slate-700 text-slate-100" : "text-slate-400 hover:text-slate-200"}`}>
            <t.icon className="w-3 h-3" />{t.label}
            {t.id === "incidents" && (incidents as any[]).filter((i: any) => !["Resolved","Closed"].includes(i.phase)).length > 0 && (
              <span className="ml-0.5 bg-red-700 text-red-100 text-[9px] rounded-full w-4 h-4 flex items-center justify-center font-bold">
                {(incidents as any[]).filter((i: any) => !["Resolved","Closed"].includes(i.phase)).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* SCORECARD */}
      {inner === "scorecard" && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Green Controls", value: (scorecard as any[]).filter((c: any) => c.status === "green").length, color: "text-green-400" },
              { label: "At Risk (Amber)", value: (scorecard as any[]).filter((c: any) => c.status === "amber").length, color: "text-amber-400" },
              { label: "Failing (Red)", value: (scorecard as any[]).filter((c: any) => c.status === "red").length, color: "text-red-400" },
            ].map(s => (
              <div key={s.label} className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 text-center">
                <div className={`text-2xl font-bold font-mono ${s.color}`}>{s.value}</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wide mt-1">{s.label}</div>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500">Compliance controls assessed against Kenya Data Protection Act 2019, Public Finance Management Act, and internal Ministry policies. Last checked: 29 Jan 2024.</p>
          <div className="space-y-2">
            {(scorecard as any[]).map((ctrl: any) => (
              <div key={ctrl.id} className={`border rounded-lg p-3 flex items-center gap-3 ${ragColor(ctrl.status)}`}>
                <div className={`w-2 h-2 rounded-full shrink-0 ${ctrl.status === "green" ? "bg-green-400" : ctrl.status === "amber" ? "bg-amber-400" : "bg-red-400"}`} />
                <div className="flex-1">
                  <span className="text-sm font-medium">{ctrl.control}</span>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-mono font-bold">{ctrl.current}</div>
                  <div className="text-[10px] opacity-60">target: {ctrl.target}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DATA INVENTORY */}
      {inner === "inventory" && (
        <div className="space-y-2">
          <p className="text-xs text-slate-500">Complete data classification registry — all datasets tagged by sensitivity, PII fields identified, masking rules documented, legal basis recorded.</p>
          <div className="space-y-2">
            {(inventory as any[]).map((item: any) => (
              <div key={item.id} className="bg-slate-800/40 border border-slate-700 rounded-lg p-4 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Layers className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-sm font-semibold text-slate-100">{item.dataset}</span>
                      <span className={`text-[10px] border rounded px-1.5 py-0.5 font-medium ${classColor(item.classification)}`}>{item.classification}</span>
                      <span className="text-[10px] text-slate-500">{item.domain}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-500">
                      <span>{item.recordCount.toLocaleString()} records</span>
                      <span>Retention: {item.retentionYears}y</span>
                      <span>Last reviewed: {item.lastReviewed}</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-x-6 text-[11px]">
                  <div><span className="text-slate-500">PII Fields: </span><span className="text-red-300">{item.fields.join(", ")}</span></div>
                  <div><span className="text-slate-500">Masking: </span><span className="text-amber-300">{item.masking}</span></div>
                  <div className="col-span-2"><span className="text-slate-500">Legal Basis: </span><span className="text-slate-300">{item.legalBasis}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* INCIDENTS */}
      {inner === "incidents" && (
        <div className="space-y-3">
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: "Total Incidents", value: incidents.length, color: "text-slate-200" },
              { label: "Critical/High", value: (incidents as any[]).filter((i: any) => ["critical","high"].includes(i.severity)).length, color: "text-red-400" },
              { label: "Active", value: (incidents as any[]).filter((i: any) => !["Resolved","Closed"].includes(i.phase)).length, color: "text-amber-400" },
              { label: "Resolved", value: (incidents as any[]).filter((i: any) => ["Resolved","Closed"].includes(i.phase)).length, color: "text-green-400" },
            ].map(s => (
              <div key={s.label} className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 text-center">
                <div className={`text-2xl font-bold font-mono ${s.color}`}>{s.value}</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wide mt-1">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="space-y-3">
            {(incidents as any[]).map((inc: any) => (
              <div key={inc.id} className="bg-slate-800/40 border border-slate-700 rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-2 flex-1">
                    <FileWarning className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-slate-100">{inc.title}</span>
                        <span className={`text-[10px] border rounded px-1.5 py-0.5 font-medium ${sevColor(inc.severity)}`}>{inc.severity}</span>
                        <span className={`text-[10px] border rounded px-1.5 py-0.5 font-medium ${phaseBadge(inc.phase)}`}>{inc.phase}</span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-500">
                        <span>Reported: {inc.reportedDate} by {inc.reportedBy}</span>
                        {inc.affectedRecords > 0 && <span className="text-red-400">Affected records: {inc.affectedRecords.toLocaleString()}</span>}
                      </div>
                    </div>
                  </div>
                  {!["Resolved","Closed"].includes(inc.phase) && incidentTarget !== inc.id && (
                    <button onClick={() => setIncidentTarget(inc.id)}
                      className="text-[10px] border border-slate-600 text-slate-400 hover:text-slate-200 rounded px-2 py-1 ml-3">Advance Phase</button>
                  )}
                </div>

                <p className="text-[11px] text-slate-400">{inc.description}</p>

                <div className="flex flex-wrap gap-1.5">
                  {inc.actionsTaken.map((a: string, i: number) => (
                    <span key={i} className="text-[10px] bg-slate-700/50 border border-slate-600 rounded px-2 py-0.5 text-slate-300 flex items-center gap-1">
                      <Check className="w-3 h-3 text-green-400" />{a}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-4 text-[10px] text-slate-600">
                  {inc.containedDate && <span>Contained: {inc.containedDate}</span>}
                  {inc.notifiedDate && <span>Notified: {inc.notifiedDate}</span>}
                  {inc.resolvedDate && <span>Resolved: {inc.resolvedDate}</span>}
                </div>

                {incidentTarget === inc.id && (
                  <div className="border-t border-slate-700 pt-2 flex items-center gap-2">
                    {["Assessing","Contained","Resolving","Resolved","Closed"].filter(p => p !== inc.phase).map(p => (
                      <button key={p} onClick={() => incidentMut.mutate({ id: inc.id, phase: p })}
                        className={`text-[10px] border rounded px-2 py-1 font-medium ${phaseBadge(p)}`}>{p}</button>
                    ))}
                    <button onClick={() => setIncidentTarget(null)} className="text-[10px] border border-slate-600 text-slate-400 rounded px-2 py-1">Cancel</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DATA SUBJECT RIGHTS */}
      {inner === "dsr" && (
        <div className="space-y-3">
          <p className="text-xs text-slate-500">Data subject rights requests — Access, Correction, and Restriction — managed under Kenya Data Protection Act 2019, §26–32. 30-day SLA applies.</p>
          <div className="space-y-2">
            {(dsrList as any[]).map((dsr: any) => {
              const statusColor = dsr.status === "completed" ? "text-green-400" : dsr.status === "in_progress" ? "text-amber-400" : "text-red-400";
              const overdue = dsr.status !== "completed" && new Date(dsr.slaDeadline) < new Date();
              return (
                <div key={dsr.id} className="bg-slate-800/40 border border-slate-700 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Fingerprint className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="text-sm font-semibold text-slate-100">{dsr.type}</span>
                        <span className={`text-[10px] font-medium uppercase ${statusColor}`}>{dsr.status.replace("_"," ")}</span>
                        {overdue && <span className="text-[10px] text-red-400 font-medium border border-red-700 rounded px-1.5 py-0.5">SLA BREACHED</span>}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        <span className="font-medium text-slate-300">{dsr.subject}</span>
                        <span className="text-slate-600 mx-1">·</span>
                        <span>{dsr.email}</span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-500">
                        <span>Dataset: {dsr.dataset}</span>
                        <span>Submitted: {dsr.submitted}</span>
                        <span className={overdue ? "text-red-400" : ""}>SLA: {dsr.slaDeadline}</span>
                        {dsr.assignedTo && <span>Assigned: {dsr.assignedTo}</span>}
                      </div>
                    </div>
                    {dsr.status !== "completed" && dsrTarget !== dsr.id && (
                      <button onClick={() => setDsrTarget(dsr.id)}
                        className="text-[10px] border border-slate-600 text-slate-400 hover:text-slate-200 rounded px-2 py-1 ml-3">Update</button>
                    )}
                  </div>
                  {dsrTarget === dsr.id && (
                    <div className="border-t border-slate-700 pt-2 mt-2 flex items-center gap-2">
                      {["in_progress","completed"].filter(s => s !== dsr.status).map(s => (
                        <button key={s} onClick={() => dsrMut.mutate({ id: dsr.id, status: s })}
                          className="text-[10px] bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600 rounded px-3 py-1">{s.replace("_"," ")}</button>
                      ))}
                      <button onClick={() => setDsrTarget(null)} className="text-[10px] border border-slate-600 text-slate-400 rounded px-2 py-1">Cancel</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Admin() {
  const [section] = useSection("overview");

  const { data: stats } = useQuery<Stats>({
    queryKey: ["admin-stats"],
    queryFn: () => fetch(`${BASE}/api/admin/stats`).then(r => r.json()),
  });

  const meta = sectionMeta[section] ?? sectionMeta.overview;

  const tabs = [
    { id: "overview",   label: "Overview",             icon: LayoutDashboard },
    { id: "users",      label: "User Registry",        icon: Users },
    { id: "roles",      label: "Roles & Permissions",  icon: Lock },
    { id: "onboarding", label: "Bulk Onboarding",      icon: UserPlus },
    { id: "auth-log",   label: "Auth Event Log",       icon: LogIn },
    { id: "config",     label: "System Config",        icon: Settings2 },
  ];

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <UserCog size={18} className="text-amber-400" />
            <span className="text-xs font-semibold text-amber-400 uppercase tracking-widest">Admin — User Management</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100">{meta.title}</h1>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">{meta.description}</p>
        </div>
      </div>

      {/* Stat cards — overview only */}
      {section === "overview" && stats && (
        <Overview stats={stats} />
      )}

      {/* Tabs nav */}
      {section !== "overview" && (
        <>
          <Tabs value={section}>
            <TabsList className="bg-slate-800/60 border border-slate-700 h-auto p-1 flex flex-wrap gap-1">
              {tabs.map(t => (
                <TabsTrigger key={t.id} value={t.id} asChild>
                  <a href={`?section=${t.id}`}
                    className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded transition-colors ${section === t.id ? "bg-amber-600 text-white" : "text-slate-400 hover:text-slate-200"}`}>
                    <t.icon size={13} />
                    {t.label}
                  </a>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="mt-4">
            {section === "users"      && <UserRegistry />}
            {section === "roles"      && <RolesPanel />}
            {section === "onboarding" && <BulkOnboarding />}
            {section === "auth-log"   && <AuthLog />}
            {section === "config"     && <SystemConfig />}
          </div>
        </>
      )}

      {/* Overview quick-nav cards at bottom */}
      {section === "overview" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
          {tabs.slice(1).map(t => (
            <a key={t.id} href={`?section=${t.id}`}
              className="bg-slate-800/60 border border-slate-700 hover:border-amber-600/60 rounded-lg p-4 flex items-center gap-3 transition-colors group cursor-pointer">
              <div className="p-2 bg-slate-700/60 rounded-md group-hover:bg-amber-900/40 transition-colors">
                <t.icon size={16} className="text-amber-400" />
              </div>
              <span className="text-sm font-medium text-slate-300 group-hover:text-slate-100">{t.label}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
