import React from "react";
import { useGetDashboardSummary } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, ArrowDownRight, Wallet, Activity, CreditCard, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: summary, isLoading } = useGetDashboardSummary();

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="animate-pulse space-y-8">
          <div className="h-32 bg-white/5 rounded-2xl"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1,2,3].map(i => <div key={i} className="h-40 bg-white/5 rounded-2xl"></div>)}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!summary) return null;

  // Mock data for chart since API doesn't provide time-series in summary
  const chartData = [
    { name: 'Jan', income: summary.monthlyIncome * 0.8, expense: summary.monthlyExpenses * 0.9 },
    { name: 'Feb', income: summary.monthlyIncome * 1.1, expense: summary.monthlyExpenses * 1.0 },
    { name: 'Mar', income: summary.monthlyIncome, expense: summary.monthlyExpenses },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        
        {/* Top Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="col-span-1 md:col-span-2 bg-gradient-to-br from-primary/20 via-card to-card border-primary/20">
            <div className="p-8">
              <p className="text-sm text-primary font-medium mb-2 tracking-widest uppercase">Total Portfolio Value</p>
              <h2 className="text-5xl font-display font-bold text-white mb-6">
                ${summary.totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h2>
              <div className="flex gap-4">
                <Link href="/transfer">
                  <Button variant="default" className="shadow-none">Transfer Funds</Button>
                </Link>
                <Link href="/accounts">
                  <Button variant="glass">View Accounts</Button>
                </Link>
              </div>
            </div>
          </Card>
          
          <div className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="h-10 w-10 rounded-full bg-success/10 flex items-center justify-center">
                  <ArrowDownRight className="text-success h-5 w-5" />
                </div>
                <span className="text-xs text-muted-foreground">Monthly Income</span>
              </div>
              <h3 className="text-2xl font-bold text-white">${summary.monthlyIncome.toLocaleString()}</h3>
            </Card>
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center">
                  <ArrowUpRight className="text-destructive h-5 w-5" />
                </div>
                <span className="text-xs text-muted-foreground">Monthly Expenses</span>
              </div>
              <h3 className="text-2xl font-bold text-white">${summary.monthlyExpenses.toLocaleString()}</h3>
            </Card>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Chart */}
          <Card className="col-span-1 lg:col-span-2 p-6">
            <div className="flex justify-between items-center mb-8">
              <h3 className="font-display font-semibold text-lg">Cash Flow</h3>
              <select className="bg-transparent border border-white/10 rounded-lg px-3 py-1 text-sm outline-none">
                <option>Last 3 Months</option>
              </select>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barSize={20}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                  <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  />
                  <Bar dataKey="income" fill="hsl(142 71% 45%)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" fill="hsl(0 84% 60%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Savings Rate & Quick Accounts */}
          <div className="space-y-8">
            <Card className="p-6 relative overflow-hidden">
              <div className="absolute right-0 top-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -mr-10 -mt-10" />
              <h3 className="font-display font-semibold text-lg mb-2">Savings Rate</h3>
              <div className="flex items-end gap-3 mb-4">
                <span className="text-4xl font-bold text-primary">{summary.savingsRate}%</span>
                <span className="text-sm text-muted-foreground mb-1">of income</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div className="bg-primary h-2 rounded-full" style={{ width: `${summary.savingsRate}%` }} />
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-display font-semibold text-lg">Your Cards</h3>
                <Link href="/accounts" className="text-xs text-primary hover:underline">View All</Link>
              </div>
              <div className="space-y-4">
                {summary.accounts.slice(0,2).map(acc => (
                  <div key={acc.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <CreditCard className="text-primary h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{acc.accountName}</p>
                        <p className="text-xs text-muted-foreground">••• {acc.accountNumber.slice(-4)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">${acc.balance.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground uppercase">{acc.currency}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>

        {/* Recent Transactions */}
        <Card className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-display font-semibold text-lg">Recent Transactions</h3>
            <Link href="/transactions">
              <Button variant="ghost" size="sm">View All <ChevronRight className="ml-1 h-4 w-4" /></Button>
            </Link>
          </div>
          <div className="space-y-1">
            {summary.recentTransactions.map(tx => (
              <div key={tx.id} className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center ${tx.type === 'credit' ? 'bg-success/10 text-success' : 'bg-white/5 text-white'}`}>
                    {tx.type === 'credit' ? <ArrowDownRight className="h-5 w-5" /> : <Activity className="h-5 w-5" />}
                  </div>
                  <div>
                    <p className="font-medium text-white">{tx.merchantName || tx.description}</p>
                    <p className="text-xs text-muted-foreground">{format(new Date(tx.createdAt), 'MMM dd, yyyy')}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${tx.type === 'credit' ? 'text-success' : 'text-white'}`}>
                    {tx.type === 'credit' ? '+' : '-'}${tx.amount.toLocaleString(undefined, {minimumFractionDigits: 2})}
                  </p>
                  <p className="text-xs text-muted-foreground capitalize">{tx.status}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
