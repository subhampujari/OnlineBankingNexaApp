import React from "react";
import { useRoute } from "wouter";
import { useGetAccount, useGetAccountTransactions } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card } from "@/components/ui/card";
import { format } from "date-fns";
import { ArrowLeft, Download, ArrowDownRight, Activity } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function AccountDetail() {
  const [, params] = useRoute("/accounts/:id");
  const accountId = params?.id ? parseInt(params.id) : 0;

  const { data: account, isLoading: accountLoading } = useGetAccount(accountId);
  const { data: txData, isLoading: txLoading } = useGetAccountTransactions(accountId, { limit: 50 });

  if (accountLoading) return <DashboardLayout><div className="animate-pulse h-64 bg-white/5 rounded-2xl"></div></DashboardLayout>;
  if (!account) return <DashboardLayout>Account not found</DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="mb-6">
        <Link href="/accounts" className="text-primary hover:underline flex items-center gap-2 text-sm mb-4">
          <ArrowLeft className="h-4 w-4" /> Back to Accounts
        </Link>
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-display font-bold">{account.accountName}</h1>
            <p className="text-muted-foreground font-mono mt-1">{account.accountNumber}</p>
          </div>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" /> Statement
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-8 bg-gradient-to-br from-primary/10 to-transparent border-primary/20">
            <p className="text-sm text-muted-foreground mb-2 uppercase tracking-wider">Available Balance</p>
            <h2 className="text-4xl font-bold text-white mb-6">
              ${account.balance.toLocaleString('en-US', {minimumFractionDigits: 2})}
            </h2>
            <div className="space-y-3 pt-6 border-t border-white/10 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Type</span>
                <span className="capitalize text-white">{account.accountType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Currency</span>
                <span className="uppercase text-white">{account.currency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <span className="capitalize text-success">{account.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Opened</span>
                <span className="text-white">{format(new Date(account.createdAt), 'MMM dd, yyyy')}</span>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card className="p-6">
            <h3 className="font-display font-semibold text-lg mb-6">Transaction History</h3>
            
            {txLoading ? (
              <div className="animate-pulse space-y-4">
                {[1,2,3,4].map(i => <div key={i} className="h-16 bg-white/5 rounded-lg" />)}
              </div>
            ) : txData?.transactions.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Activity className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p>No transactions found for this account.</p>
              </div>
            ) : (
              <div className="space-y-1">
                {txData?.transactions.map(tx => (
                  <div key={tx.id} className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center ${tx.type === 'credit' ? 'bg-success/10 text-success' : 'bg-white/5 text-white'}`}>
                        {tx.type === 'credit' ? <ArrowDownRight className="h-5 w-5" /> : <Activity className="h-5 w-5" />}
                      </div>
                      <div>
                        <p className="font-medium text-white">{tx.merchantName || tx.description}</p>
                        <p className="text-xs text-muted-foreground">{format(new Date(tx.createdAt), 'MMM dd, yyyy • HH:mm')}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-semibold ${tx.type === 'credit' ? 'text-success' : 'text-white'}`}>
                        {tx.type === 'credit' ? '+' : '-'}${tx.amount.toLocaleString(undefined, {minimumFractionDigits: 2})}
                      </p>
                      <p className="text-xs text-muted-foreground font-mono mt-1">Ref: {tx.reference.slice(0,8)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
