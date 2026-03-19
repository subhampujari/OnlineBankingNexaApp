import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ShieldCheck, Zap, LineChart, ChevronRight } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Navbar */}
      <nav className="absolute top-0 w-full z-50 px-6 lg:px-12 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="NexaBank" className="h-10 w-10" />
          <span className="font-display font-bold text-2xl tracking-wide gold-gradient-text">NexaBank</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="ghost" className="font-semibold text-white hover:text-primary">Sign In</Button>
          </Link>
          <Link href="/register">
            <Button className="font-semibold">Open Account</Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 px-6 lg:px-12 flex-1 flex items-center">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Premium Background" 
            className="w-full h-full object-cover opacity-60 mix-blend-screen"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />
        </div>

        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-12 items-center z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm font-medium text-white/80">The Future of Wealth Management</span>
            </div>
            <h1 className="text-5xl lg:text-7xl font-display font-bold leading-tight mb-6">
              Banking <br />
              <span className="gold-gradient-text italic tracking-wider">Reimagined.</span>
            </h1>
            <p className="text-lg lg:text-xl text-muted-foreground mb-10 max-w-lg leading-relaxed">
              Experience unparalleled security, lightning-fast transfers, and intelligent insights tailored for the modern elite. Your wealth, elevated.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/register">
                <Button size="lg" className="w-full sm:w-auto group">
                  Get Started <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="glass" size="lg" className="w-full sm:w-auto">
                  Client Portal
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Hero Visual Cards */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="relative hidden lg:block h-[500px]"
          >
            {/* landing page abstract financial card */}
            <img 
              src="https://pixabay.com/get/g91b2adcdf7ace48eaf35105f4fa42beb5f496119dedaad4c50448359c2f3c0552b22534fc2f5c3846fae29a45e7e51319b2178ef6fdc95f90e9355e8a49c5a63_1280.jpg" 
              alt="Premium Card" 
              className="absolute top-10 right-0 w-72 h-48 object-cover rounded-2xl border border-white/20 shadow-2xl shadow-primary/20 rotate-12 z-10"
            />
            <div className="absolute top-40 left-10 w-80 p-6 glass-panel rounded-2xl z-20">
              <div className="flex justify-between items-center mb-4">
                <span className="text-white/60 text-sm">Total Balance</span>
                <LineChart className="text-primary h-5 w-5" />
              </div>
              <h3 className="text-4xl font-display font-bold mb-1">$2,450,000<span className="text-xl text-white/40">.00</span></h3>
              <p className="text-success text-sm font-medium">+12.5% this month</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 lg:px-12 bg-card/30 border-y border-white/5 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: ShieldCheck, title: "Military-Grade Security", desc: "Your assets are protected by state-of-the-art encryption and continuous monitoring." },
              { icon: Zap, title: "Instant Transfers", desc: "Move your money across the globe in milliseconds, not days. Without borders." },
              { icon: LineChart, title: "Smart Analytics", desc: "AI-driven insights to help you grow your wealth and understand your spending." }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="p-8 rounded-3xl bg-black/20 border border-white/5 hover:border-primary/30 transition-colors duration-500"
              >
                <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 border border-primary/20">
                  <feature.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-xl font-display font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
