import React, { useState } from "react";
import { useGetAccounts, useCreateTransfer } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";

export default function Transfer() {
  const { data: accounts } = useGetAccounts();
  const [fromAccount, setFromAccount] = useState("");
  const [toAccount, setToAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  
  const { toast } = useToast();

  const transferMutation = useCreateTransfer({
    mutation: {
      onSuccess: () => {
        setIsSuccess(true);
        // Reset form
        setFromAccount("");
        setToAccount("");
        setAmount("");
        setDescription("");
      },
      onError: (error: any) => {
        toast({ title: "Transfer Failed", description: error?.message || "Insufficient funds or invalid details.", variant: "destructive" });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromAccount || !toAccount || !amount) return;
    
    transferMutation.mutate({
      data: {
        fromAccountId: parseInt(fromAccount),
        toAccountNumber: toAccount,
        amount: parseFloat(amount),
        description
      }
    });
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-display font-bold mb-8">Transfer Funds</h1>

        <AnimatePresence mode="wait">
          {isSuccess ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-card border border-success/30 p-12 rounded-3xl text-center shadow-2xl shadow-success/10"
            >
              <div className="h-20 w-20 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="h-10 w-10 text-success" />
              </div>
              <h2 className="text-3xl font-display font-bold mb-4">Transfer Complete</h2>
              <p className="text-muted-foreground mb-8">Your funds have been successfully transferred and are on their way.</p>
              <div className="flex justify-center gap-4">
                <Button onClick={() => setIsSuccess(false)} variant="outline">Make another transfer</Button>
                <Link href="/dashboard"><Button>Return to Dashboard</Button></Link>
              </div>
            </motion.div>
          ) : (
            <motion.div key="form" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="p-8">
                <form onSubmit={handleSubmit} className="space-y-8">
                  
                  {/* From Account */}
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">From Account</label>
                    <div className="relative">
                      <select 
                        value={fromAccount} 
                        onChange={e => setFromAccount(e.target.value)}
                        required
                        className="w-full h-14 bg-black/20 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-primary appearance-none"
                      >
                        <option value="" disabled className="bg-card">Select funding account</option>
                        {accounts?.map(acc => (
                          <option key={acc.id} value={acc.id} className="bg-card">
                            {acc.accountName} (•••• {acc.accountNumber.slice(-4)}) - ${acc.balance.toLocaleString()}
                          </option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
                        ▼
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <div className="h-10 w-10 rounded-full bg-white/5 flex items-center justify-center">
                      <ArrowRight className="h-5 w-5 text-muted-foreground rotate-90 md:rotate-0" />
                    </div>
                  </div>

                  {/* To Account */}
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">Recipient Details</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input 
                        placeholder="Recipient Account Number" 
                        value={toAccount} 
                        onChange={e => setToAccount(e.target.value)}
                        required
                        className="h-14"
                      />
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-lg">$</span>
                        <Input 
                          type="number"
                          step="0.01"
                          placeholder="0.00" 
                          value={amount} 
                          onChange={e => setAmount(e.target.value)}
                          required
                          className="h-14 pl-8 text-xl font-medium"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">Reference (Optional)</label>
                    <Input 
                      placeholder="e.g. Invoice Payment" 
                      value={description} 
                      onChange={e => setDescription(e.target.value)}
                      className="h-14"
                    />
                  </div>

                  <div className="pt-6 border-t border-white/5">
                    <Button 
                      type="submit" 
                      size="lg" 
                      className="w-full text-lg h-14"
                      isLoading={transferMutation.isPending}
                    >
                      Authorize Transfer
                    </Button>
                    <p className="text-center text-xs text-muted-foreground mt-4">
                      By authorizing, you agree to our transfer terms and conditions.
                    </p>
                  </div>

                </form>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
}
