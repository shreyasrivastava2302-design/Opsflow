import { useState, useEffect, useCallback, createContext, useContext } from "react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area
} from "recharts";
import {
  AlertTriangle, CheckCircle2, Clock, TrendingUp, TrendingDown,
  Plus, Search, Filter, ChevronDown, ChevronRight, X, Menu,
  ArrowUpRight, Package, Truck, Warehouse, Users, Settings,
  BarChart2, Home, Bell, User, LogOut, Edit, MessageSquare,
  Calendar, Flag, Tag, Activity, Zap, Shield, Eye, MoreHorizontal,
  SortAsc, RefreshCw, Download, Upload, ChevronUp, Circle,
  AlertCircle, CheckCheck, Flame, ArrowLeft, Send, Paperclip,
  Hash, Building, Globe, Mail, Lock, EyeOff
} from "lucide-react";

// ─── MOCK DATA ──────────────────────────────────────────────────────────────
const MOCK_USER = { id: "u1", name: "Priya Sharma", email: "priya@opsflow.io", role: "Operations Lead", avatar: "PS" };

const CATEGORIES = ["Shipment Delay", "Inventory Mismatch", "Warehouse Bottleneck", "Vendor Escalation", "Failed Delivery", "Quality Issue", "Customs Hold", "System Error"];
const PRIORITIES = ["Critical", "High", "Medium", "Low"];
const STATUSES = ["Open", "In Progress", "Escalated", "Resolved"];
const OWNERS = [
  { id: "u1", name: "Priya Sharma", avatar: "PS" },
  { id: "u2", name: "Arjun Mehta", avatar: "AM" },
  { id: "u3", name: "Neha Kapoor", avatar: "NK" },
  { id: "u4", name: "Rohan Das", avatar: "RD" },
  { id: "u5", name: "Sunita Rao", avatar: "SR" },
];

const MOCK_ISSUES = [
  { id: "OPS-001", title: "FedEx shipment #FX8892341 delayed at Mumbai hub", description: "Shipment containing 240 units of SKU-EL-2204 has been stuck at Mumbai hub for 72 hours. Customer SLA breach imminent. Escalation required with FedEx ops team.", category: "Shipment Delay", priority: "Critical", owner: OWNERS[0], status: "Escalated", due_date: "2025-01-18", created_at: "2025-01-14T08:30:00Z", updated_at: "2025-01-16T14:22:00Z", escalation_flag: true, comments: [{ id: "c1", author: OWNERS[1], text: "Contacted FedEx escalation desk. They confirmed customs hold at BOM. ETA update expected by 5 PM.", created_at: "2025-01-15T11:00:00Z" }, { id: "c2", author: OWNERS[0], text: "Customer notified. Offering 15% discount on next order as compensation.", created_at: "2025-01-16T09:30:00Z" }], activity: [{ action: "Issue created", user: OWNERS[0], time: "2025-01-14T08:30:00Z" }, { action: "Status changed to Escalated", user: OWNERS[1], time: "2025-01-15T10:00:00Z" }] },
  { id: "OPS-002", title: "Inventory mismatch — SKU-TK-0078 shows 340 units in WMS, physical count 112", description: "Weekly physical count reveals a discrepancy of 228 units in SKU-TK-0078 (Teak Shelf Unit). WMS shows 340, physical is 112. Investigating whether shrinkage, misplacement, or system error.", category: "Inventory Mismatch", priority: "High", owner: OWNERS[2], status: "In Progress", due_date: "2025-01-20", created_at: "2025-01-13T10:15:00Z", updated_at: "2025-01-16T11:00:00Z", escalation_flag: false, comments: [{ id: "c3", author: OWNERS[2], text: "Warehouse team doing aisle-by-aisle check. Found 50 misplaced in Aisle G7.", created_at: "2025-01-14T14:00:00Z" }], activity: [{ action: "Issue created", user: OWNERS[2], time: "2025-01-13T10:15:00Z" }] },
  { id: "OPS-003", title: "Receiving dock backlog — 18 trucks queued, processing at 40% capacity", description: "Receiving dock at Pune warehouse is severely backlogged. Staff shortage due to 3 team members out sick. 18 trucks in queue, average wait 4.5 hours. Orders being delayed.", category: "Warehouse Bottleneck", priority: "Critical", owner: OWNERS[1], status: "In Progress", due_date: "2025-01-17", created_at: "2025-01-16T07:00:00Z", updated_at: "2025-01-16T16:30:00Z", escalation_flag: true, comments: [], activity: [{ action: "Issue created", user: OWNERS[1], time: "2025-01-16T07:00:00Z" }, { action: "Priority set to Critical", user: OWNERS[0], time: "2025-01-16T08:00:00Z" }] },
  { id: "OPS-004", title: "Vendor Apex Logistics refusing pickup — billing dispute Rs 2.4L pending", description: "Apex Logistics has put our account on hold citing unpaid invoice INV-2024-1847 (Rs 2,40,000). 34 orders scheduled for pickup today are at risk. Finance escalation needed urgently.", category: "Vendor Escalation", priority: "Critical", owner: OWNERS[3], status: "Escalated", due_date: "2025-01-17", created_at: "2025-01-16T09:45:00Z", updated_at: "2025-01-16T15:00:00Z", escalation_flag: true, comments: [{ id: "c4", author: OWNERS[3], text: "Finance team confirming invoice was paid on Jan 8. Sending proof to Apex.", created_at: "2025-01-16T12:00:00Z" }], activity: [{ action: "Issue created", user: OWNERS[3], time: "2025-01-16T09:45:00Z" }] },
  { id: "OPS-005", title: "Failed delivery cluster — Bengaluru South zone, 67 NDR in 48 hours", description: "Delivery partner reporting 67 failed deliveries in Bengaluru South zone over last 48 hours. Customer complaints rising. Root cause appears to be incorrect address data from last migration.", category: "Failed Delivery", priority: "High", owner: OWNERS[4], status: "Open", due_date: "2025-01-19", created_at: "2025-01-15T14:30:00Z", updated_at: "2025-01-15T14:30:00Z", escalation_flag: false, comments: [], activity: [{ action: "Issue created", user: OWNERS[4], time: "2025-01-15T14:30:00Z" }] },
  { id: "OPS-006", title: "Cold chain temperature breach — Pharma batch PH-2024-889", description: "Temperature logger on pharma shipment batch PH-2024-889 recorded 8.2°C (limit: 2-8°C). Batch of 1,200 units potentially compromised. Quarantine initiated. QA review required.", category: "Quality Issue", priority: "Critical", owner: OWNERS[0], status: "Escalated", due_date: "2025-01-16", created_at: "2025-01-15T22:10:00Z", updated_at: "2025-01-16T08:00:00Z", escalation_flag: true, comments: [{ id: "c5", author: OWNERS[0], text: "QA team quarantined batch. Lab testing initiated. Results expected 48 hours.", created_at: "2025-01-16T08:00:00Z" }], activity: [{ action: "Issue created", user: OWNERS[0], time: "2025-01-15T22:10:00Z" }, { action: "Escalated to QA Lead", user: OWNERS[0], time: "2025-01-16T07:00:00Z" }] },
  { id: "OPS-007", title: "SKU-AG-3301 reorder point breached — only 12 days stock remaining", description: "Auto-replenishment failed for SKU-AG-3301 (Garden Sprayer Pro). Current stock 180 units, daily velocity 15 units. Supplier lead time 21 days. Emergency PO needed.", category: "Inventory Mismatch", priority: "High", owner: OWNERS[2], status: "In Progress", due_date: "2025-01-18", created_at: "2025-01-14T11:00:00Z", updated_at: "2025-01-16T09:00:00Z", escalation_flag: false, comments: [], activity: [{ action: "Issue created", user: OWNERS[2], time: "2025-01-14T11:00:00Z" }] },
  { id: "OPS-008", title: "Delhivery API integration timeout — orders not syncing since 2 AM", description: "Delhivery webhook integration has been timing out since 2:15 AM IST. ~340 orders stuck in 'pending dispatch' state. Tech team needs to investigate connection pool exhaustion.", category: "System Error", priority: "High", owner: OWNERS[1], status: "In Progress", due_date: "2025-01-16", created_at: "2025-01-16T06:00:00Z", updated_at: "2025-01-16T10:30:00Z", escalation_flag: false, comments: [{ id: "c6", author: OWNERS[1], text: "Tech team on it. Connection pool limit increased, monitoring now.", created_at: "2025-01-16T10:30:00Z" }], activity: [{ action: "Issue created", user: OWNERS[1], time: "2025-01-16T06:00:00Z" }] },
  { id: "OPS-009", title: "Customs clearance hold — import shipment IMP-2025-0042 at JNPT", description: "Import container IMP-2025-0042 held at JNPT for additional documentation. Missing Form 15CB from chartered accountant. Duty payment of Rs 8.7L at risk of penalty.", category: "Customs Hold", priority: "Medium", owner: OWNERS[3], status: "Open", due_date: "2025-01-21", created_at: "2025-01-13T16:00:00Z", updated_at: "2025-01-13T16:00:00Z", escalation_flag: false, comments: [], activity: [{ action: "Issue created", user: OWNERS[3], time: "2025-01-13T16:00:00Z" }] },
  { id: "OPS-010", title: "Packaging material shortage — carton stock covers only 2 days", description: "Standard carton stock (12x10x8) down to 2-day supply. Primary vendor Packmate on strike. Alternate source identified but 30% higher cost. Approval needed to proceed.", category: "Warehouse Bottleneck", priority: "Medium", owner: OWNERS[4], status: "Open", due_date: "2025-01-18", created_at: "2025-01-15T09:30:00Z", updated_at: "2025-01-15T09:30:00Z", escalation_flag: false, comments: [], activity: [{ action: "Issue created", user: OWNERS[4], time: "2025-01-15T09:30:00Z" }] },
  { id: "OPS-011", title: "RTO surge — 340 returns from Flipkart sale, processing capacity exceeded", description: "Post-sale RTO surge at returns processing center. 340 units received vs 80 units/day capacity. Backlog building. Need temp staff allocation and extended processing window.", category: "Warehouse Bottleneck", priority: "Medium", owner: OWNERS[0], status: "In Progress", due_date: "2025-01-22", created_at: "2025-01-12T13:00:00Z", updated_at: "2025-01-15T16:00:00Z", escalation_flag: false, comments: [], activity: [{ action: "Issue created", user: OWNERS[0], time: "2025-01-12T13:00:00Z" }] },
  { id: "OPS-012", title: "Late delivery — 23 B2B orders for Reliance Retail at risk of penalty", description: "23 B2B orders for Reliance Retail due today. Carrier delay means 17 will miss cut-off. Reliance SLA penalty clause triggers at >3 late deliveries. Needs account manager intervention.", category: "Shipment Delay", priority: "High", owner: OWNERS[1], status: "Resolved", due_date: "2025-01-15", created_at: "2025-01-14T08:00:00Z", updated_at: "2025-01-15T18:30:00Z", escalation_flag: false, comments: [{ id: "c7", author: OWNERS[1], text: "Reliance account manager agreed to waive penalty for this instance. All orders delivered by 8 PM.", created_at: "2025-01-15T20:00:00Z" }], activity: [{ action: "Issue created", user: OWNERS[1], time: "2025-01-14T08:00:00Z" }, { action: "Status changed to Resolved", user: OWNERS[1], time: "2025-01-15T18:30:00Z" }] },
  { id: "OPS-013", title: "WMS system downtime — Hyderabad DC offline for 3 hours", description: "WMS at Hyderabad DC went offline at 11 AM. Orders cannot be picked, packed, or dispatched. IT team investigating server hardware failure.", category: "System Error", priority: "Critical", owner: OWNERS[2], status: "Resolved", due_date: "2025-01-14", created_at: "2025-01-14T11:00:00Z", updated_at: "2025-01-14T14:30:00Z", escalation_flag: false, comments: [], activity: [{ action: "Issue created", user: OWNERS[2], time: "2025-01-14T11:00:00Z" }, { action: "Status changed to Resolved", user: OWNERS[2], time: "2025-01-14T14:30:00Z" }] },
];

const CHART_TREND_DATA = [
  { day: "Jan 10", open: 8, resolved: 5, escalated: 2 },
  { day: "Jan 11", open: 11, resolved: 7, escalated: 3 },
  { day: "Jan 12", open: 9, resolved: 8, escalated: 2 },
  { day: "Jan 13", open: 14, resolved: 6, escalated: 4 },
  { day: "Jan 14", open: 12, resolved: 9, escalated: 3 },
  { day: "Jan 15", open: 10, resolved: 11, escalated: 2 },
  { day: "Jan 16", open: 13, resolved: 8, escalated: 4 },
];

const RESOLUTION_DATA = [
  { category: "Shipment Delay", avg_hours: 18.4 },
  { category: "Inventory", avg_hours: 31.2 },
  { category: "Warehouse", avg_hours: 12.1 },
  { category: "Vendor", avg_hours: 24.8 },
  { category: "Failed Delivery", avg_hours: 8.6 },
  { category: "Quality", avg_hours: 48.0 },
  { category: "System Error", avg_hours: 4.2 },
];

const SLA_DATA = [
  { month: "Sep", compliance: 87 }, { month: "Oct", compliance: 82 },
  { month: "Nov", compliance: 91 }, { month: "Dec", compliance: 79 },
  { month: "Jan", compliance: 85 },
];

// ─── THEME & UTILS ───────────────────────────────────────────────────────────
const PRIORITY_CONFIG = {
  Critical: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", dot: "bg-red-500", icon: <Flame size={11} /> },
  High: { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200", dot: "bg-orange-400", icon: <AlertTriangle size={11} /> },
  Medium: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", dot: "bg-amber-400", icon: <AlertCircle size={11} /> },
  Low: { bg: "bg-blue-50", text: "text-blue-600", border: "border-blue-200", dot: "bg-blue-400", icon: <Circle size={11} /> },
};

const STATUS_CONFIG = {
  Open: { bg: "bg-slate-100", text: "text-slate-600", icon: <Circle size={11} /> },
  "In Progress": { bg: "bg-blue-50", text: "text-blue-600", icon: <RefreshCw size={11} /> },
  Escalated: { bg: "bg-red-50", text: "text-red-600", icon: <Zap size={11} /> },
  Resolved: { bg: "bg-green-50", text: "text-green-700", icon: <CheckCircle2 size={11} /> },
};

const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const fmtTime = (d) => new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const isOverdue = (d, status) => status !== "Resolved" && new Date(d) < new Date();

// ─── CONTEXT ────────────────────────────────────────────────────────────────
const AppContext = createContext(null);
const useApp = () => useContext(AppContext);

// ─── SUB-COMPONENTS ──────────────────────────────────────────────────────────
const Avatar = ({ initials, size = "sm", color = "bg-indigo-100 text-indigo-700" }) => {
  const sz = size === "sm" ? "w-7 h-7 text-xs" : size === "md" ? "w-9 h-9 text-sm" : "w-12 h-12 text-base";
  return <div className={`${sz} ${color} rounded-full flex items-center justify-center font-semibold flex-shrink-0`}>{initials}</div>;
};

const Badge = ({ priority }) => {
  const c = PRIORITY_CONFIG[priority];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${c.bg} ${c.text} ${c.border}`}>
      {c.icon}{priority}
    </span>
  );
};

const StatusBadge = ({ status }) => {
  const c = STATUS_CONFIG[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${c.bg} ${c.text}`}>
      {c.icon}{status}
    </span>
  );
};

const MetricCard = ({ label, value, sub, icon, trend, color = "text-slate-800" }) => (
  <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">{label}</p>
        <p className={`text-3xl font-bold ${color}`}>{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
      </div>
      <div className="p-2.5 bg-slate-50 rounded-xl">{icon}</div>
    </div>
    {trend !== undefined && (
      <div className={`flex items-center gap-1 mt-3 text-xs font-medium ${trend > 0 ? "text-red-500" : "text-green-500"}`}>
        {trend > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
        {Math.abs(trend)}% vs last week
      </div>
    )}
  </div>
);

// ─── PAGES ───────────────────────────────────────────────────────────────────

// AUTH
const AuthPage = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("priya@opsflow.io");
  const [pass, setPass] = useState("password123");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin(MOCK_USER); }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-6">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
              <Activity size={18} className="text-white" />
            </div>
            <span className="text-xl font-bold text-slate-800 tracking-tight">OpsFlow</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-1">{isLogin ? "Welcome back" : "Create account"}</h1>
          <p className="text-slate-500 text-sm">{isLogin ? "Sign in to your workspace" : "Start tracking operational issues"}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1.5 block">Full name</label>
                <div className="relative">
                  <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" placeholder="Priya Sharma" />
                </div>
              </div>
            )}
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Work email</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={email} onChange={e => setEmail(e.target.value)} className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" placeholder="you@company.com" />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type={showPass ? "text" : "password"} value={pass} onChange={e => setPass(e.target.value)} className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" placeholder="••••••••" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl text-sm font-semibold transition-colors mt-2">
              {loading ? "Signing in..." : isLogin ? "Sign in" : "Create account"}
            </button>
          </form>
          <p className="text-center text-sm text-slate-500 mt-5">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => setIsLogin(!isLogin)} className="text-indigo-600 font-medium hover:underline">
              {isLogin ? "Sign up" : "Sign in"}
            </button>
          </p>
        </div>
        <p className="text-center text-xs text-slate-400 mt-6">Demo: use any credentials to sign in</p>
      </div>
    </div>
  );
};

// DASHBOARD
const Dashboard = ({ issues, onNavigate, onOpenCreate }) => {
  const open = issues.filter(i => i.status !== "Resolved");
  const escalated = issues.filter(i => i.escalation_flag);
  const resolvedToday = issues.filter(i => i.status === "Resolved" && i.updated_at?.startsWith("2025-01-16"));
  const critical = issues.filter(i => i.priority === "Critical" && i.status !== "Resolved");
  const overdue = issues.filter(i => isOverdue(i.due_date, i.status));
  const sla = Math.round((1 - overdue.length / Math.max(open.length, 1)) * 100);

  const catDist = CATEGORIES.map(c => ({ name: c.split(" ")[0], value: issues.filter(i => i.category === c).length })).filter(d => d.value > 0);
  const COLORS = ["#6366f1", "#f59e0b", "#ef4444", "#10b981", "#3b82f6", "#8b5cf6", "#f97316", "#06b6d4"];

  const priorityDist = PRIORITIES.map(p => ({ name: p, value: issues.filter(i => i.priority === p && i.status !== "Resolved").length }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Operations Dashboard</h1>
          <p className="text-sm text-slate-400 mt-0.5">Thursday, 16 January 2025 · Pune DC</p>
        </div>
        <button onClick={onOpenCreate} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-colors">
          <Plus size={15} />New Issue
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Open Issues" value={open.length} sub={`${critical.length} critical`} icon={<AlertCircle size={18} className="text-slate-400" />} trend={12} />
        <MetricCard label="Escalated" value={escalated.length} sub="needs attention" icon={<Zap size={18} className="text-red-400" />} color="text-red-600" trend={8} />
        <MetricCard label="Resolved Today" value={resolvedToday.length} sub="of 8 target" icon={<CheckCircle2 size={18} className="text-green-400" />} color="text-green-600" trend={-15} />
        <MetricCard label="SLA Compliance" value={`${sla}%`} sub="last 7 days" icon={<Shield size={18} className="text-indigo-400" />} color="text-indigo-600" trend={-3} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Issue Trend — Last 7 Days</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={CHART_TREND_DATA}>
              <defs>
                <linearGradient id="cOpen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="cRes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
              <Area type="monotone" dataKey="open" stroke="#6366f1" strokeWidth={2} fill="url(#cOpen)" name="Open" />
              <Area type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2} fill="url(#cRes)" name="Resolved" />
              <Area type="monotone" dataKey="escalated" stroke="#ef4444" strokeWidth={2} fill="none" strokeDasharray="4 2" name="Escalated" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Category Distribution</h3>
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie data={catDist} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                {catDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {catDist.slice(0, 4).map((d, i) => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i] }} />
                  <span className="text-slate-600">{d.name}</span>
                </div>
                <span className="font-semibold text-slate-700">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Priority + Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Priority Breakdown</h3>
          <div className="space-y-3">
            {priorityDist.map(p => {
              const max = Math.max(...priorityDist.map(x => x.value));
              const pct = max > 0 ? (p.value / max) * 100 : 0;
              const c = PRIORITY_CONFIG[p.name];
              return (
                <div key={p.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className={`font-medium ${c.text}`}>{p.name}</span>
                    <span className="text-slate-500">{p.value} issues</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full ${c.dot} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Overdue alert */}
          {overdue.length > 0 && (
            <div className="mt-5 p-3 bg-red-50 rounded-xl border border-red-100">
              <div className="flex items-center gap-2 text-red-600">
                <AlertTriangle size={14} />
                <span className="text-xs font-semibold">{overdue.length} issues overdue</span>
              </div>
              <p className="text-xs text-red-500 mt-0.5">Immediate attention required</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700">Recent Issues</h3>
            <button onClick={() => onNavigate("issues")} className="text-xs text-indigo-600 hover:underline font-medium">View all</button>
          </div>
          <div className="space-y-2">
            {issues.filter(i => i.status !== "Resolved").slice(0, 6).map(issue => (
              <div key={issue.id} onClick={() => onNavigate("issue-detail", issue)} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors group">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${PRIORITY_CONFIG[issue.priority].dot}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-400">{issue.id}</span>
                    {issue.escalation_flag && <Zap size={11} className="text-red-500" />}
                  </div>
                  <p className="text-sm text-slate-700 truncate font-medium">{issue.title}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <StatusBadge status={issue.status} />
                  <Avatar initials={issue.owner.avatar} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ISSUES LIST
const IssuesPage = ({ issues, onNavigate, onOpenCreate, onUpdateIssue }) => {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");
  const [filterOwner, setFilterOwner] = useState("All");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortDir, setSortDir] = useState("desc");

  const filtered = issues.filter(i => {
    const matchSearch = i.title.toLowerCase().includes(search.toLowerCase()) || i.id.toLowerCase().includes(search.toLowerCase()) || i.category.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || i.status === filterStatus;
    const matchPriority = filterPriority === "All" || i.priority === filterPriority;
    const matchOwner = filterOwner === "All" || i.owner.name === filterOwner;
    return matchSearch && matchStatus && matchPriority && matchOwner;
  }).sort((a, b) => {
    const dir = sortDir === "asc" ? 1 : -1;
    if (sortBy === "priority") {
      return (PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority)) * dir;
    }
    return (new Date(a[sortBy]) - new Date(b[sortBy])) * dir;
  });

  const toggleSort = (col) => {
    if (sortBy === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortBy(col); setSortDir("desc"); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Issues</h1>
          <p className="text-sm text-slate-400 mt-0.5">{filtered.length} of {issues.length} issues</p>
        </div>
        <button onClick={onOpenCreate} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-colors">
          <Plus size={15} />New Issue
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search issues..." className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {[["Status", STATUSES, filterStatus, setFilterStatus], ["Priority", PRIORITIES, filterPriority, setFilterPriority]].map(([label, opts, val, setter]) => (
              <div key={label} className="relative">
                <select value={val} onChange={e => setter(e.target.value)} className="appearance-none pl-3 pr-7 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white cursor-pointer">
                  <option value="All">All {label}s</option>
                  {opts.map(o => <option key={o}>{o}</option>)}
                </select>
                <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            ))}
            <div className="relative">
              <select value={filterOwner} onChange={e => setFilterOwner(e.target.value)} className="appearance-none pl-3 pr-7 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white cursor-pointer">
                <option value="All">All Owners</option>
                {OWNERS.map(o => <option key={o.id}>{o.name}</option>)}
              </select>
              <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
        {["All", ...STATUSES].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filterStatus === s ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
            {s} {s !== "All" && <span className="ml-1 text-slate-400">{issues.filter(i => i.status === s).length}</span>}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                {[["ID", "id"], ["Title", null], ["Priority", "priority"], ["Status", null], ["Owner", null], ["Category", null], ["Due Date", "due_date"]].map(([h, col]) => (
                  <th key={h} className={`text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide ${col ? "cursor-pointer hover:text-slate-600 select-none" : ""}`} onClick={() => col && toggleSort(col)}>
                    <div className="flex items-center gap-1">
                      {h}
                      {col && sortBy === col && (sortDir === "asc" ? <ChevronUp size={11} /> : <ChevronDown size={11} />)}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="text-center py-12 text-sm text-slate-400">No issues found</td></tr>
              )}
              {filtered.map(issue => (
                <tr key={issue.id} onClick={() => onNavigate("issue-detail", issue)} className="border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-mono text-slate-400">{issue.id}</span>
                      {issue.escalation_flag && <Zap size={10} className="text-red-500" />}
                    </div>
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    <p className="text-sm font-medium text-slate-700 truncate">{issue.title}</p>
                  </td>
                  <td className="px-4 py-3"><Badge priority={issue.priority} /></td>
                  <td className="px-4 py-3"><StatusBadge status={issue.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Avatar initials={issue.owner.avatar} size="sm" />
                      <span className="text-xs text-slate-600 hidden sm:block">{issue.owner.name.split(" ")[0]}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3"><span className="text-xs text-slate-500">{issue.category}</span></td>
                  <td className="px-4 py-3">
                    <span className={`text-xs ${isOverdue(issue.due_date, issue.status) ? "text-red-500 font-semibold" : "text-slate-500"}`}>
                      {fmtDate(issue.due_date)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ISSUE DETAIL
const IssueDetail = ({ issue, onBack, onUpdateIssue }) => {
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState(issue.status);
  const [localIssue, setLocalIssue] = useState(issue);

  const handleStatusChange = (newStatus) => {
    const updated = { ...localIssue, status: newStatus, updated_at: new Date().toISOString() };
    setLocalIssue(updated);
    setStatus(newStatus);
    onUpdateIssue(updated);
  };

  const handleComment = () => {
    if (!comment.trim()) return;
    const newComment = { id: `c${Date.now()}`, author: MOCK_USER, text: comment, created_at: new Date().toISOString() };
    const updated = { ...localIssue, comments: [...localIssue.comments, newComment] };
    setLocalIssue(updated);
    onUpdateIssue(updated);
    setComment("");
  };

  return (
    <div className="space-y-5 max-w-5xl">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors">
        <ArrowLeft size={15} />Back to issues
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-mono text-slate-400 bg-slate-50 px-2 py-0.5 rounded-lg">{localIssue.id}</span>
                  {localIssue.escalation_flag && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-50 text-red-600 text-xs font-medium rounded-full border border-red-200">
                      <Zap size={10} />Escalated
                    </span>
                  )}
                </div>
                <h1 className="text-lg font-bold text-slate-800 leading-snug">{localIssue.title}</h1>
              </div>
              <Badge priority={localIssue.priority} />
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{localIssue.description}</p>
          </div>

          {/* Comments */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
              <MessageSquare size={14} />Comments ({localIssue.comments.length})
            </h3>
            <div className="space-y-4 mb-4">
              {localIssue.comments.length === 0 && <p className="text-sm text-slate-400">No comments yet. Add the first one.</p>}
              {localIssue.comments.map(c => (
                <div key={c.id} className="flex gap-3">
                  <Avatar initials={c.author.avatar || c.author.name?.slice(0, 2)} size="sm" />
                  <div className="flex-1">
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-xs font-semibold text-slate-700">{c.author.name || c.author}</span>
                      <span className="text-xs text-slate-400">{fmtTime(c.created_at)}</span>
                    </div>
                    <p className="text-sm text-slate-600 bg-slate-50 rounded-xl p-3">{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-4">
              <input value={comment} onChange={e => setComment(e.target.value)} onKeyDown={e => e.key === "Enter" && handleComment()} placeholder="Add a comment..." className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <button onClick={handleComment} className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors">
                <Send size={14} />
              </button>
            </div>
          </div>

          {/* Activity */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2"><Activity size={14} />Activity Log</h3>
            <div className="space-y-3">
              {localIssue.activity.map((a, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <div className="w-5 h-5 rounded-full bg-indigo-50 border-2 border-indigo-200 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-600"><span className="font-medium">{a.user.name}</span> — {a.action}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{fmtTime(a.time)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-4">Details</h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-400 mb-1.5">Status</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {STATUSES.map(s => (
                    <button key={s} onClick={() => handleStatusChange(s)} className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-colors border ${status === s ? "border-indigo-300 bg-indigo-50 text-indigo-700" : "border-slate-200 text-slate-500 hover:bg-slate-50"}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1.5">Owner</p>
                <div className="flex items-center gap-2">
                  <Avatar initials={localIssue.owner.avatar} size="sm" />
                  <span className="text-sm font-medium text-slate-700">{localIssue.owner.name}</span>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1.5">Priority</p>
                <Badge priority={localIssue.priority} />
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1.5">Category</p>
                <span className="text-sm text-slate-700 flex items-center gap-1.5"><Tag size={12} className="text-slate-400" />{localIssue.category}</span>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1.5">Due Date</p>
                <span className={`text-sm flex items-center gap-1.5 ${isOverdue(localIssue.due_date, localIssue.status) ? "text-red-500 font-medium" : "text-slate-700"}`}>
                  <Calendar size={12} className="text-slate-400" />{fmtDate(localIssue.due_date)}
                  {isOverdue(localIssue.due_date, localIssue.status) && <span className="text-xs bg-red-50 text-red-500 px-1.5 py-0.5 rounded-md font-medium">Overdue</span>}
                </span>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1.5">Created</p>
                <span className="text-sm text-slate-600">{fmtTime(localIssue.created_at)}</span>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1.5">Last Updated</p>
                <span className="text-sm text-slate-600">{fmtTime(localIssue.updated_at)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// CREATE ISSUE MODAL
const CreateIssueModal = ({ onClose, onCreate }) => {
  const [form, setForm] = useState({ title: "", description: "", category: CATEGORIES[0], priority: "Medium", owner: OWNERS[0].id, due_date: "" });
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setLoading(true);
    setTimeout(() => {
      const owner = OWNERS.find(o => o.id === form.owner) || OWNERS[0];
      const newIssue = {
        id: `OPS-${String(MOCK_ISSUES.length + 1).padStart(3, "0")}`,
        ...form, owner, status: "Open", escalation_flag: false,
        created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
        comments: [], activity: [{ action: "Issue created", user: MOCK_USER, time: new Date().toISOString() }]
      };
      onCreate(newIssue);
      setLoading(false);
    }, 600);
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-800">Create New Issue</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1.5 block">Issue Title *</label>
            <input required value={form.title} onChange={e => set("title", e.target.value)} placeholder="e.g. Shipment #FX123 delayed at Delhi hub" className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Category</label>
              <div className="relative">
                <select value={form.category} onChange={e => set("category", e.target.value)} className="w-full appearance-none pl-3 pr-7 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
                <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Priority</label>
              <div className="relative">
                <select value={form.priority} onChange={e => set("priority", e.target.value)} className="w-full appearance-none pl-3 pr-7 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
                  {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                </select>
                <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Owner</label>
              <div className="relative">
                <select value={form.owner} onChange={e => set("owner", e.target.value)} className="w-full appearance-none pl-3 pr-7 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
                  {OWNERS.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
                <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Due Date</label>
              <input type="date" value={form.due_date} onChange={e => set("due_date", e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1.5 block">Description</label>
            <textarea value={form.description} onChange={e => set("description", e.target.value)} rows={4} placeholder="Describe the issue in detail — include affected SKUs, quantities, locations, and impact..." className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
          </div>
          <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-dashed border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors">
            <Paperclip size={14} className="text-slate-400" />
            <span className="text-xs text-slate-400">Attach files (screenshots, documents)</span>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl text-sm font-semibold transition-colors">
              {loading ? "Creating..." : "Create Issue"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ANALYTICS
const AnalyticsPage = ({ issues }) => {
  const resolvedIssues = issues.filter(i => i.status === "Resolved");
  const escalated = issues.filter(i => i.escalation_flag);
  const criticalCount = issues.filter(i => i.priority === "Critical").length;

  const ownerLoad = OWNERS.map(o => ({
    name: o.name.split(" ")[0],
    open: issues.filter(i => i.owner.id === o.id && i.status !== "Resolved").length,
    resolved: issues.filter(i => i.owner.id === o.id && i.status === "Resolved").length,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Analytics</h1>
        <p className="text-sm text-slate-400 mt-0.5">Operational performance overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Total Issues" value={issues.length} sub="all time" icon={<Hash size={18} className="text-slate-400" />} />
        <MetricCard label="Resolution Rate" value={`${Math.round((resolvedIssues.length / issues.length) * 100)}%`} sub={`${resolvedIssues.length} resolved`} icon={<CheckCheck size={18} className="text-green-400" />} color="text-green-600" />
        <MetricCard label="Escalation Rate" value={`${Math.round((escalated.length / issues.length) * 100)}%`} sub={`${escalated.length} escalated`} icon={<AlertTriangle size={18} className="text-red-400" />} color="text-red-600" />
        <MetricCard label="Critical Issues" value={criticalCount} sub="need immediate action" icon={<Flame size={18} className="text-orange-400" />} color="text-orange-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-700 mb-1">Avg. Resolution Time by Category</h3>
          <p className="text-xs text-slate-400 mb-4">Hours to close</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={RESOLUTION_DATA} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis dataKey="category" type="category" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} width={80} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} formatter={v => [`${v}h`, "Avg. Resolution"]} />
              <Bar dataKey="avg_hours" fill="#6366f1" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-700 mb-1">SLA Compliance Trend</h3>
          <p className="text-xs text-slate-400 mb-4">Monthly compliance %</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={SLA_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis domain={[70, 100]} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} formatter={v => [`${v}%`, "SLA Compliance"]} />
              <Line type="monotone" dataKey="compliance" stroke="#10b981" strokeWidth={2.5} dot={{ fill: "#10b981", r: 4, strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-700 mb-1">Issue Volume Trend</h3>
          <p className="text-xs text-slate-400 mb-4">Daily breakdown — last 7 days</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={CHART_TREND_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
              <Bar dataKey="open" stackId="a" fill="#6366f1" name="Open" radius={[0, 0, 0, 0]} />
              <Bar dataKey="resolved" stackId="a" fill="#10b981" name="Resolved" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-700 mb-1">Owner Workload</h3>
          <p className="text-xs text-slate-400 mb-4">Open vs resolved per owner</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={ownerLoad}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
              <Bar dataKey="open" fill="#6366f1" name="Open" radius={[2, 2, 0, 0]} />
              <Bar dataKey="resolved" fill="#10b981" name="Resolved" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

// SETTINGS
const SettingsPage = ({ user }) => {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [saved, setSaved] = useState(false);

  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Settings</h1>
        <p className="text-sm text-slate-400 mt-0.5">Manage your profile and workspace</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-700 mb-5 flex items-center gap-2"><User size={14} />Profile Settings</h2>
        <div className="flex items-center gap-4 mb-6 p-4 bg-slate-50 rounded-xl">
          <Avatar initials={user.avatar} size="lg" color="bg-indigo-100 text-indigo-700" />
          <div>
            <p className="font-semibold text-slate-800">{user.name}</p>
            <p className="text-sm text-slate-500">{user.role}</p>
          </div>
          <button className="ml-auto text-xs text-indigo-600 hover:underline font-medium">Change photo</button>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Full Name</label>
              <input value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Email</label>
              <input value={email} onChange={e => setEmail(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1.5 block">Role</label>
            <input defaultValue={user.role} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <button onClick={handleSave} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-colors">
            {saved ? "✓ Saved" : "Save changes"}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-700 mb-5 flex items-center gap-2"><Users size={14} />Team Management</h2>
        <div className="space-y-3">
          {OWNERS.map(o => (
            <div key={o.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <Avatar initials={o.avatar} size="sm" />
                <div>
                  <p className="text-sm font-medium text-slate-700">{o.name}</p>
                  <p className="text-xs text-slate-400">Operations Team</p>
                </div>
              </div>
              <span className="text-xs px-2 py-1 bg-green-50 text-green-600 rounded-full font-medium">Active</span>
            </div>
          ))}
        </div>
        <button className="mt-4 flex items-center gap-2 text-sm text-indigo-600 hover:underline font-medium">
          <Plus size={13} />Invite team member
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-700 mb-5 flex items-center gap-2"><Bell size={14} />Notification Preferences</h2>
        <div className="space-y-4">
          {[["Critical issue created", true], ["Issue assigned to me", true], ["SLA breach warning", true], ["Daily digest email", false], ["Weekly analytics report", false]].map(([label, def]) => (
            <div key={label} className="flex items-center justify-between">
              <span className="text-sm text-slate-600">{label}</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked={def} className="sr-only peer" />
                <div className="w-9 h-5 bg-slate-200 peer-focus:ring-2 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── SIDEBAR & LAYOUT ────────────────────────────────────────────────────────
const Sidebar = ({ page, onNavigate, user, onLogout, collapsed, onToggle, issueCount }) => {
  const nav = [
    { id: "dashboard", label: "Dashboard", icon: <Home size={17} /> },
    { id: "issues", label: "Issues", icon: <AlertCircle size={17} />, badge: issueCount },
    { id: "analytics", label: "Analytics", icon: <BarChart2 size={17} /> },
    { id: "settings", label: "Settings", icon: <Settings size={17} /> },
  ];

  return (
    <aside className={`${collapsed ? "w-16" : "w-56"} flex-shrink-0 bg-white border-r border-slate-100 flex flex-col transition-all duration-200 h-full`}>
      <div className="flex items-center gap-2.5 px-4 py-4 border-b border-slate-100">
        <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
          <Activity size={15} className="text-white" />
        </div>
        {!collapsed && <span className="text-base font-bold text-slate-800 tracking-tight">OpsFlow</span>}
        <button onClick={onToggle} className={`ml-auto p-1 rounded-lg hover:bg-slate-100 transition-colors text-slate-400 ${collapsed ? "hidden" : "block"} lg:block`}>
          <Menu size={14} />
        </button>
      </div>

      <nav className="flex-1 py-3 px-2 space-y-0.5">
        {nav.map(item => (
          <button key={item.id} onClick={() => onNavigate(item.id)} className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm font-medium transition-colors ${page === item.id ? "bg-indigo-50 text-indigo-700" : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"}`}>
            <span className="flex-shrink-0">{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
            {!collapsed && item.badge > 0 && (
              <span className="ml-auto text-xs bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded-full font-semibold">{item.badge}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-100">
        <div className={`flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer`}>
          <Avatar initials={user.avatar} size="sm" />
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-700 truncate">{user.name.split(" ")[0]}</p>
              <p className="text-xs text-slate-400 truncate">{user.role}</p>
            </div>
          )}
          {!collapsed && <button onClick={onLogout} className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"><LogOut size={13} /></button>}
        </div>
      </div>
    </aside>
  );
};

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function OpsFlow() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [issues, setIssues] = useState(MOCK_ISSUES);
  const [showCreate, setShowCreate] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = useCallback((p, data = null) => {
    setPage(p);
    if (p === "issue-detail" && data) setSelectedIssue(data);
    setMobileMenuOpen(false);
  }, []);

  const updateIssue = useCallback((updated) => {
    setIssues(prev => prev.map(i => i.id === updated.id ? updated : i));
    setSelectedIssue(updated);
  }, []);

  const createIssue = useCallback((newIssue) => {
    setIssues(prev => [newIssue, ...prev]);
    setShowCreate(false);
  }, []);

  if (!user) return <AuthPage onLogin={setUser} />;

  const openCount = issues.filter(i => i.status !== "Resolved").length;

  return (
    <div className="h-screen flex flex-col bg-slate-50 overflow-hidden">
      {/* Mobile header */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-indigo-600 rounded-xl flex items-center justify-center">
            <Activity size={13} className="text-white" />
          </div>
          <span className="text-base font-bold text-slate-800">OpsFlow</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowCreate(true)} className="p-2 bg-indigo-600 text-white rounded-xl"><Plus size={15} /></button>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-600"><Menu size={16} /></button>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileMenuOpen && (
        <div className="lg:hidden absolute top-14 left-0 right-0 bg-white border-b border-slate-100 z-40 shadow-lg">
          {[{ id: "dashboard", label: "Dashboard", icon: <Home size={15} /> }, { id: "issues", label: "Issues", icon: <AlertCircle size={15} /> }, { id: "analytics", label: "Analytics", icon: <BarChart2 size={15} /> }, { id: "settings", label: "Settings", icon: <Settings size={15} /> }].map(item => (
            <button key={item.id} onClick={() => navigate(item.id)} className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium ${page === item.id ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"}`}>
              {item.icon}{item.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-1 min-h-0">
        {/* Sidebar desktop */}
        <div className="hidden lg:flex h-full">
          <Sidebar page={page} onNavigate={navigate} user={user} onLogout={() => setUser(null)} collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} issueCount={openCount} />
        </div>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-5 lg:p-7 max-w-7xl mx-auto">
            {page === "dashboard" && <Dashboard issues={issues} onNavigate={navigate} onOpenCreate={() => setShowCreate(true)} />}
            {page === "issues" && <IssuesPage issues={issues} onNavigate={navigate} onOpenCreate={() => setShowCreate(true)} onUpdateIssue={updateIssue} />}
            {page === "issue-detail" && selectedIssue && <IssueDetail issue={selectedIssue} onBack={() => navigate("issues")} onUpdateIssue={updateIssue} />}
            {page === "analytics" && <AnalyticsPage issues={issues} />}
            {page === "settings" && <SettingsPage user={user} />}
          </div>
        </main>
      </div>

      {showCreate && <CreateIssueModal onClose={() => setShowCreate(false)} onCreate={createIssue} />}
    </div>
  );
}
