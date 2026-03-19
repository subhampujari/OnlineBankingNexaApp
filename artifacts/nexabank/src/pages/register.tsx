import React, { useState } from "react";
import { Link } from "wouter";
import { useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Mail, Lock, User, Phone, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function Register() {
  const [formData, setFormData] = useState({
    firstName: "", lastName: "", email: "", password: "", phone: ""
  });
  const { login } = useAuth();
  const { toast } = useToast();
  
  const registerMutation = useRegister({
    mutation: {
      onSuccess: (data) => {
        login(data.token, data.user);
        toast({ title: "Account Created", description: "Welcome to NexaBank." });
      },
      onError: (error: any) => {
        toast({ 
          title: "Registration Failed", 
          description: error?.message || "Please check your inputs.",
          variant: "destructive"
        });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate({ data: formData });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-background">
      <div className="absolute inset-0 z-0">
        <img 
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`} 
          alt="Auth Background" 
          className="w-full h-full object-cover opacity-30 mix-blend-luminosity transform scale-x-[-1]"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-background via-background/90 to-transparent" />
      </div>

      <div className="w-full lg:w-1/2 ml-auto flex items-center justify-center p-8 z-10 relative">
        <Link href="/" className="absolute top-8 right-8 text-muted-foreground hover:text-white flex items-center gap-2 transition-colors">
          Back to Home <ArrowLeft className="h-4 w-4 rotate-180" /> 
        </Link>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          <div className="mb-10 flex flex-col items-center text-center">
            <h1 className="text-4xl font-display font-bold mb-2">Open an Account</h1>
            <p className="text-muted-foreground">Join the elite. Start your journey today.</p>
          </div>

          <Card className="p-8 backdrop-blur-2xl bg-black/40">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  name="firstName" placeholder="First Name" 
                  icon={<User className="h-4 w-4" />}
                  value={formData.firstName} onChange={handleChange} required
                />
                <Input 
                  name="lastName" placeholder="Last Name" 
                  value={formData.lastName} onChange={handleChange} required
                />
              </div>
              <Input 
                name="email" type="email" placeholder="Email Address" 
                icon={<Mail className="h-4 w-4" />}
                value={formData.email} onChange={handleChange} required
              />
              <Input 
                name="phone" type="tel" placeholder="Phone Number" 
                icon={<Phone className="h-4 w-4" />}
                value={formData.phone} onChange={handleChange}
              />
              <Input 
                name="password" type="password" placeholder="Create Password (min 8 chars)" 
                icon={<Lock className="h-4 w-4" />}
                value={formData.password} onChange={handleChange} required minLength={8}
              />
              
              <Button 
                type="submit" 
                className="w-full mt-4" 
                size="lg"
                isLoading={registerMutation.isPending}
              >
                Submit Application
              </Button>
            </form>

            <div className="mt-8 text-center text-sm text-muted-foreground">
              Already a client?{" "}
              <Link href="/login" className="text-primary hover:underline font-medium">
                Sign in here
              </Link>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
