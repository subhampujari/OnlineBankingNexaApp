import React, { useState } from "react";
import { useGetAccounts, useCreateAccount, type CreateAccountRequestAccountType } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, CreditCard, Building, PiggyBank, X } from "lucide-react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function Accounts() {
  const { data: accounts, isLoading } = useGetAccounts();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newAccountName, setNewAccountName] = useState("");
  const [newAccountType, setNewAccountType] = useState<CreateAccountRequestAccountType>("checking");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createMutation = useCreateAccount({
    mutation: {
      onSuccess: () => {
        toast({ title: "Account Created", description: "Your new account is ready to use." });
        setIsCreateOpen(false);
        setNewAccountName("");
        queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
      }
    }
  });

  const getIcon = (type: string) => {
    switch(type) {
      case 'savings': return PiggyBank;
      case 'investment': return Building;
      default: return CreditCard;
    }
  };

  return (
    <DashboardLayout>
      <div className="flex justify-between items-end mb-8">
        <div>
          <p className="text-muted-foreground mb-1">Manage your wealth</p>
          <h1 className="text-3xl font-display font-bold">Your Accounts</h1>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Open Account
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          [1,2,3].map(i => <div key={i} className="h-48 bg-white/5 rounded-2xl animate-pulse" />)
        ) : (
          accounts?.map((account, i) => {
            const Icon = getIcon(account.accountType);
            return (
              <motion.div
                key={account.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Link href={`/accounts/${account.id}`}>
                  <Card className="h-full p-6 hover:border-primary/50 cursor-pointer transition-all duration-300 group">
                    <div className="flex justify-between items-start mb-8">
                      <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full border ${
                        account.status === 'active' ? 'border-success text-success bg-success/10' : 'border-muted text-muted bg-white/5'
                      } uppercase tracking-wider`}>
                        {account.status}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">{account.accountName}</p>
                      <h3 className="text-2xl font-bold text-white mb-4">
                        ${account.balance.toLocaleString('en-US', {minimumFractionDigits:2})}
                      </h3>
                      <div className="flex justify-between items-center text-sm font-mono text-muted-foreground">
                        <span>•••• {account.accountNumber.slice(-4)}</span>
                        <span>{account.currency}</span>
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            )
          })
        )}
      </div>

      {/* Create Account Modal */}
      <AnimatePresence>
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsCreateOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card border border-white/10 p-8 rounded-3xl shadow-2xl z-10 w-full max-w-md relative"
            >
              <button onClick={() => setIsCreateOpen(false)} className="absolute top-6 right-6 text-muted-foreground hover:text-white">
                <X className="h-5 w-5" />
              </button>
              
              <h2 className="text-2xl font-display font-bold mb-6">Open New Account</h2>
              <form onSubmit={(e) => {
                e.preventDefault();
                createMutation.mutate({ data: { accountName: newAccountName, accountType: newAccountType, currency: 'USD' } });
              }} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Account Name</label>
                  <Input 
                    value={newAccountName} onChange={e => setNewAccountName(e.target.value)}
                    placeholder="e.g. Vacation Fund" required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Account Type</label>
                  <select 
                    value={newAccountType} 
                    onChange={e => setNewAccountType(e.target.value as any)}
                    className="w-full h-12 bg-black/20 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-primary"
                  >
                    <option value="checking" className="bg-card">Checking</option>
                    <option value="savings" className="bg-card">Savings</option>
                    <option value="investment" className="bg-card">Investment</option>
                  </select>
                </div>
                <Button type="submit" className="w-full mt-4" isLoading={createMutation.isPending}>
                  Create Account
                </Button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
