import React from "react";
import { useGetDashboardSummary } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ArrowUpRight, ArrowDownRight, Wallet, CreditCard,
  ChevronRight, Send, Plus, ArrowLeftRight, ShieldCheck,
  TrendingUp, PiggyBank
} from "lucide-react";
import { Link } from "wouter";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { format } from "date-fns";

const CATEGORY_IMAGES: Record<string, { img: string; bg: string }> = {
  income:        { img: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=80&h=80&fit=crop", bg: "bg-emerald-500/15" },
  housing:       { img: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=80&h=80&fit=crop", bg: "bg-blue-500/15" },
  food:          { img: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=80&h=80&fit=crop", bg: "bg-orange-500/15" },
  entertainment: { img: "https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=80&h=80&fit=crop", bg: "bg-purple-500/15" },
  transport:     { img: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=80&h=80&fit=crop", bg: "bg-yellow-500/15" },
  health:        { img: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=80&h=80&fit=crop", bg: "bg-red-500/15" },
  software:      { img: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=80&h=80&fit=crop", bg: "bg-cyan-500/15" },
  utilities:     { img: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=80&h=80&fit=crop", bg: "bg-amber-500/15" },
  savings:       { img: "https://images.unsplash.com/photo-1633158829875-e5316a358c6f?w=80&h=80&fit=crop", bg: "bg-teal-500/15" },
  investment:    { img: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=80&h=80&fit=crop", bg: "bg-indigo-500/15" },
  transfer:      { img: "https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?w=80&h=80&fit=crop", bg: "bg-sky-500/15" },
};

const ACCOUNT_TYPE_CONFIG: Record<string, { img: string; gradient: string; icon: React.ReactNode }> = {
  checking:   {
    img: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=400&h=200&fit=crop",
    gradient: "from-blue-900/80 via-blue-800/60 to-transparent",
    icon: <CreditCard className="h-5 w-5" />,
  },
  savings:    {
    img: "https://images.unsplash.com/photo-1633158829875-e5316a358c6f?w=400&h=200&fit=crop",
    gradient: "from-emerald-900/80 via-emerald-800/60 to-transparent",
    icon: <PiggyBank className="h-5 w-5" />,
  },
  investment: {
    img: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400&h=200&fit=crop",
    gradient: "from-purple-900/80 via-purple-800/60 to-transparent",
    icon: <TrendingUp className="h-5 w-5" />,
  },
};

const QUICK_ACTIONS = [
  { label: "Transfer", icon: Send, href: "/transfer", img: "https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?w=120&h=120&fit=crop", color: "from-blue-600 to-blue-800" },
  { label: "New Account", icon: Plus, href: "/accounts", img: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=120&h=120&fit=crop", color: "from-emerald-600 to-emerald-800" },
  { label: "Exchange", icon: ArrowLeftRight, href: "/transfer", img: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=120&h=120&fit=crop", color: "from-violet-600 to-violet-800" },
  { label: "Security", icon: ShieldCheck, href: "/profile", img: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=120&h=120&fit=crop", color: "from-amber-600 to-amber-800" },
];

const SPENDING_COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

function getCategoryImage(category: string | null, type: string) {
  const key = category || (type === "credit" ? "income" : "transfer");
  return CATEGORY_IMAGES[key] || CATEGORY_IMAGES["transfer"];
}

export default function Dashboard() {
  const { data: summary, isLoading } = useGetDashboardSummary();

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="animate-pulse space-y-8">
          <div className="h-52 bg-white/5 rounded-2xl"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1,2,3].map(i => <div key={i} className="h-40 bg-white/5 rounded-2xl"></div>)}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-28 bg-white/5 rounded-2xl"></div>)}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!summary) return null;

  const chartData = [
    { name: "Jan", income: +(summary.monthlyIncome * 0.78).toFixed(0), expense: +(summary.monthlyExpenses * 0.85).toFixed(0) },
    { name: "Feb", income: +(summary.monthlyIncome * 1.05).toFixed(0), expense: +(summary.monthlyExpenses * 1.1).toFixed(0) },
    { name: "Mar", income: +summary.monthlyIncome.toFixed(0), expense: +summary.monthlyExpenses.toFixed(0) },
  ];

  const spendingData = [
    { name: "Housing", value: 1200 },
    { name: "Food", value: 266 },
    { name: "Transport", value: 65 },
    { name: "Health", value: 250 },
    { name: "Software", value: 150 },
    { name: "Other", value: 189 },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* ── Hero Banner ── */}
        <div className="relative rounded-2xl overflow-hidden h-52">
          <img
            src="https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&h=400&fit=crop"
            alt="Finance hero"
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0f1e]/95 via-[#0a0f1e]/70 to-transparent" />
          <div className="relative z-10 h-full flex flex-col justify-center px-8">
            <p className="text-xs text-primary font-semibold tracking-widest uppercase mb-2">Total Portfolio Value</p>
            <h2 className="text-5xl font-bold text-white mb-4">
              ${summary.totalBalance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
            <div className="flex gap-3">
              <Link href="/transfer">
                <Button size="sm" className="shadow-none gap-2"><Send className="h-4 w-4" /> Transfer Funds</Button>
              </Link>
              <Link href="/accounts">
                <Button size="sm" variant="outline" className="gap-2 border-white/20 text-white hover:bg-white/10"><Plus className="h-4 w-4" /> Add Account</Button>
              </Link>
            </div>
          </div>
          {/* Decorative coin stack image */}
          <img
            src="https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=300&h=300&fit=crop"
            alt=""
            className="absolute right-0 bottom-0 h-full w-72 object-cover opacity-20 rounded-r-2xl"
          />
        </div>

        {/* ── Stats Row ── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <Card className="p-5 flex items-center gap-4 relative overflow-hidden">
            <img src="https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=200&h=200&fit=crop" alt="" className="absolute inset-0 w-full h-full object-cover opacity-5" />
            <div className="relative h-12 w-12 rounded-xl bg-emerald-500/15 flex items-center justify-center shrink-0">
              <ArrowDownRight className="h-6 w-6 text-emerald-400" />
            </div>
            <div className="relative">
              <p className="text-xs text-muted-foreground mb-0.5">Monthly Income</p>
              <h3 className="text-2xl font-bold text-white">${summary.monthlyIncome.toLocaleString()}</h3>
            </div>
          </Card>
          <Card className="p-5 flex items-center gap-4 relative overflow-hidden">
            <img src="https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=200&h=200&fit=crop" alt="" className="absolute inset-0 w-full h-full object-cover opacity-5" />
            <div className="relative h-12 w-12 rounded-xl bg-red-500/15 flex items-center justify-center shrink-0">
              <ArrowUpRight className="h-6 w-6 text-red-400" />
            </div>
            <div className="relative">
              <p className="text-xs text-muted-foreground mb-0.5">Monthly Expenses</p>
              <h3 className="text-2xl font-bold text-white">${summary.monthlyExpenses.toLocaleString()}</h3>
            </div>
          </Card>
          <Card className="p-5 flex items-center gap-4 relative overflow-hidden">
            <img src="https://images.unsplash.com/photo-1633158829875-e5316a358c6f?w=200&h=200&fit=crop" alt="" className="absolute inset-0 w-full h-full object-cover opacity-5" />
            <div className="relative h-12 w-12 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
              <Wallet className="h-6 w-6 text-primary" />
            </div>
            <div className="relative">
              <p className="text-xs text-muted-foreground mb-0.5">Savings Rate</p>
              <h3 className="text-2xl font-bold text-primary">{summary.savingsRate}%</h3>
            </div>
          </Card>
        </div>

        {/* ── Quick Actions ── */}
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {QUICK_ACTIONS.map(action => (
              <Link key={action.label} href={action.href}>
                <div className="relative rounded-xl overflow-hidden h-28 cursor-pointer group">
                  <img src={action.img} alt={action.label} className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" />
                  <div className={`absolute inset-0 bg-gradient-to-br ${action.color} opacity-75 group-hover:opacity-85 transition-opacity`} />
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                    <action.icon className="h-6 w-6 text-white" />
                    <span className="text-sm font-semibold text-white">{action.label}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* ── Accounts Cards ── */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest">Your Accounts</h3>
            <Link href="/accounts" className="text-xs text-primary hover:underline flex items-center gap-1">View All <ChevronRight className="h-3 w-3" /></Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {summary.accounts.map(acc => {
              const cfg = ACCOUNT_TYPE_CONFIG[acc.accountType] || ACCOUNT_TYPE_CONFIG["checking"];
              return (
                <Link key={acc.id} href={`/accounts/${acc.id}`}>
                  <div className="relative rounded-2xl overflow-hidden h-40 cursor-pointer group border border-white/10 hover:border-primary/40 transition-colors">
                    <img
                      src={cfg.img}
                      alt={acc.accountType}
                      className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-60 transition-opacity"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-br ${cfg.gradient}`} />
                    <div className="absolute inset-0 p-5 flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xs text-white/70 uppercase tracking-widest mb-1">{acc.accountType}</p>
                          <p className="text-sm font-medium text-white">{acc.accountName}</p>
                        </div>
                        <div className="h-9 w-9 rounded-xl bg-white/15 flex items-center justify-center text-white backdrop-blur-sm">
                          {cfg.icon}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-white/60 mb-1">••• ••• {acc.accountNumber.slice(-4)}</p>
                        <p className="text-2xl font-bold text-white">${Number(acc.balance).toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* ── Charts Row ── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Cash Flow Bar Chart */}
          <Card className="col-span-1 lg:col-span-3 p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-semibold text-lg">Cash Flow</h3>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-sm bg-emerald-500"></span>Income</span>
                <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-sm bg-red-500"></span>Expenses</span>
              </div>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barSize={22} barGap={6}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 11 }} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                  <Tooltip
                    cursor={{ fill: "rgba(255,255,255,0.04)" }}
                    contentStyle={{ backgroundColor: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", fontSize: "12px" }}
                    formatter={(v: number) => [`$${v.toLocaleString()}`, ""]}
                  />
                  <Bar dataKey="income" fill="#10b981" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="expense" fill="#ef4444" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Spending Breakdown Pie */}
          <Card className="col-span-1 lg:col-span-2 p-6">
            <h3 className="font-semibold text-lg mb-4">Spending Breakdown</h3>
            <div className="flex flex-col items-center">
              <div className="h-36 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={spendingData} dataKey="value" cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3}>
                      {spendingData.map((_, i) => (
                        <Cell key={i} fill={SPENDING_COLORS[i % SPENDING_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", fontSize: "12px" }}
                      formatter={(v: number) => [`$${v}`, ""]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full space-y-1.5 mt-2">
                {spendingData.slice(0, 4).map((item, i) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: SPENDING_COLORS[i] }}></span>
                      {item.name}
                    </span>
                    <span className="font-medium text-white">${item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* ── Recent Transactions ── */}
        <Card className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-lg">Recent Transactions</h3>
            <Link href="/transactions">
              <Button variant="ghost" size="sm">View All <ChevronRight className="ml-1 h-4 w-4" /></Button>
            </Link>
          </div>
          <div className="space-y-1">
            {summary.recentTransactions.map(tx => {
              const catInfo = getCategoryImage(tx.category ?? null, tx.type);
              return (
                <div key={tx.id} className="flex items-center justify-between py-3.5 border-b border-white/5 last:border-0 hover:bg-white/[0.03] px-2 rounded-xl transition-colors">
                  <div className="flex items-center gap-3.5">
                    <div className={`h-11 w-11 rounded-xl overflow-hidden shrink-0 ${catInfo.bg}`}>
                      <img
                        src={catInfo.img}
                        alt={tx.category || tx.type}
                        className="w-full h-full object-cover opacity-80"
                        onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white leading-tight">{tx.merchantName || tx.description || "Transaction"}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{format(new Date(tx.createdAt), "MMM dd, yyyy")} · <span className="capitalize">{tx.category || tx.type}</span></p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-semibold ${tx.type === "credit" ? "text-emerald-400" : "text-white"}`}>
                      {tx.type === "credit" ? "+" : "−"}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                    <span className={`text-xs px-1.5 py-0.5 rounded-md ${tx.status === "completed" ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"}`}>
                      {tx.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* ── Promotional Banner ── */}
        <div className="relative rounded-2xl overflow-hidden h-36">
          <img
            src="https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=1200&h=300&fit=crop"
            alt="Premium banking"
            className="absolute inset-0 w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-violet-700/80" />
          <div className="relative z-10 h-full flex items-center justify-between px-8">
            <div>
              <p className="text-xs text-white/70 uppercase tracking-widest mb-1">Exclusive Offer</p>
              <h3 className="text-xl font-bold text-white">Upgrade to NexaBank Premium</h3>
              <p className="text-sm text-white/80 mt-1">Higher limits · Zero fees · Priority support</p>
            </div>
            <div className="flex items-center gap-4">
              <img src="https://images.unsplash.com/photo-1622186477895-f2af6a0f5a97?w=120&h=120&fit=crop" alt="" className="h-20 w-20 rounded-xl object-cover opacity-70 hidden sm:block" />
              <Button variant="outline" className="border-white text-white hover:bg-white hover:text-primary shrink-0">
                Learn More
              </Button>
            </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
