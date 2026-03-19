import React, { useState } from "react";
import { Link } from "wouter";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Mail, Lock, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useAuth();
  const { toast } = useToast();
  
  const loginMutation = useLogin({
    mutation: {
      onSuccess: (data) => {
        login(data.token, data.user);
        toast({ title: "Welcome back", description: "Successfully logged in." });
      },
      onError: (error: any) => {
        toast({ 
          title: "Login Failed", 
          description: error?.message || "Invalid credentials.",
          variant: "destructive"
        });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ data: { email, password } });
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-background">
      <div className="absolute inset-0 z-0">
        <img 
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`} 
          alt="Auth Background" 
          className="w-full h-full object-cover opacity-30 mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-transparent" />
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 z-10 relative">
        <Link href="/" className="absolute top-8 left-8 text-muted-foreground hover:text-white flex items-center gap-2 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          <div className="mb-10 flex flex-col items-center text-center">
            <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="h-16 w-16 mb-6" />
            <h1 className="text-4xl font-display font-bold mb-2">Welcome Back</h1>
            <p className="text-muted-foreground">Sign in to manage your wealth.</p>
          </div>

          <Card className="p-8 backdrop-blur-2xl bg-black/40">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <Input 
                  type="email" 
                  placeholder="Email Address" 
                  icon={<Mail className="h-5 w-5" />}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <Input 
                  type="password" 
                  placeholder="Password" 
                  icon={<Lock className="h-5 w-5" />}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <div className="flex justify-end">
                <a href="#" className="text-sm text-primary hover:underline">Forgot password?</a>
              </div>
              <Button 
                type="submit" 
                className="w-full" 
                size="lg"
                isLoading={loginMutation.isPending}
              >
                Sign In
              </Button>
            </form>

            <div className="mt-8 text-center text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link href="/register" className="text-primary hover:underline font-medium">
                Apply now
              </Link>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
