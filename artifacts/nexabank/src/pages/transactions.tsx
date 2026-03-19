import React, { useState } from "react";
import { useGetAllTransactions } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import { Search, Filter, ArrowDownRight, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Transactions() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetAllTransactions({ page, limit: 20 });

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Transactions</h1>
          <p className="text-muted-foreground mt-1">Review your complete financial history</p>
        </div>
        <div className="flex gap-3">
          <Input 
            placeholder="Search transactions..." 
            icon={<Search className="h-4 w-4" />}
            className="w-full md:w-64 h-10"
          />
          <Button variant="outline" size="icon" className="h-10 w-10 shrink-0">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-black/20 border-b border-white/5">
              <tr>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Description</th>
                <th className="px-6 py-4 font-medium">Reference</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={5} className="p-8 text-center animate-pulse">Loading data...</td></tr>
              ) : data?.transactions.map((tx) => (
                <tr key={tx.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-white">{format(new Date(tx.createdAt), 'MMM dd, yyyy')}</div>
                    <div className="text-xs text-muted-foreground">{format(new Date(tx.createdAt), 'HH:mm')}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${tx.type === 'credit' ? 'bg-success/10 text-success' : 'bg-white/5 text-white'}`}>
                        {tx.type === 'credit' ? <ArrowDownRight className="h-4 w-4" /> : <Activity className="h-4 w-4" />}
                      </div>
                      <span className="font-medium text-white">{tx.merchantName || tx.description}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-muted-foreground">{tx.reference.slice(0, 8)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-[10px] rounded-full uppercase tracking-wider ${
                      tx.status === 'completed' ? 'bg-success/10 text-success border border-success/20' : 
                      tx.status === 'pending' ? 'bg-primary/10 text-primary border border-primary/20' : 
                      'bg-destructive/10 text-destructive border border-destructive/20'
                    }`}>
                      {tx.status}
                    </span>
                  </td>
                  <td className={`px-6 py-4 text-right font-semibold whitespace-nowrap ${tx.type === 'credit' ? 'text-success' : 'text-white'}`}>
                    {tx.type === 'credit' ? '+' : '-'}${tx.amount.toLocaleString(undefined, {minimumFractionDigits: 2})}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {data && data.totalPages > 1 && (
          <div className="p-4 border-t border-white/5 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Showing page {page} of {data.totalPages}</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}>Previous</Button>
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(data.totalPages, p+1))} disabled={page === data.totalPages}>Next</Button>
            </div>
          </div>
        )}
      </Card>
    </DashboardLayout>
  );
}
