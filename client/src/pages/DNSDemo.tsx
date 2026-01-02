import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Laptop, Globe, Server, Database, ArrowRight, Search, FileText, CheckCircle2 } from "lucide-react";

export function DNSDemo() {
  const [activeStep, setActiveStep] = useState(0);
  
  const steps = [
    {
      id: "browser",
      title: "1. Browser Request",
      desc: "User types 'example.com'",
      icon: Laptop,
      target: "resolver"
    },
    {
      id: "resolver",
      title: "2. DNS Resolver",
      desc: "ISP's Resolver checks cache. If missing, asks Root.",
      icon: Search,
      target: "root"
    },
    {
      id: "root",
      title: "3. Root Server (.)",
      desc: "Directs to TLD Server for .com",
      icon: Globe,
      target: "tld"
    },
    {
      id: "tld",
      title: "4. TLD Server (.com)",
      desc: "Directs to Authoritative Server for example.com",
      icon: Database,
      target: "auth"
    },
    {
      id: "auth",
      title: "5. Authoritative Server",
      desc: "Returns the IP: 93.184.216.34",
      icon: Server,
      target: "resolver-back"
    }
  ];

  const handleNext = () => {
    setActiveStep((prev) => (prev + 1) % (steps.length + 1));
  };

  const handleReset = () => {
    setActiveStep(0);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">DNS Resolution</h1>
            <p className="text-muted-foreground mt-2 max-w-2xl">
              Understanding how domain names are translated into IP addresses.
            </p>
          </div>
          <Button onClick={handleNext} className="gap-2">
            {activeStep === steps.length ? "Restart" : "Next Step"} <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
          {/* Main Visualization Area */}
          <Card className="lg:col-span-2 relative bg-slate-950 overflow-hidden border-slate-800">
             <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px]" />
             
             <CardContent className="h-full p-10 flex flex-col justify-between relative z-10">
                {/* Top Row: User & Resolver */}
                <div className="flex justify-between">
                   <Node 
                     active={activeStep >= 0} 
                     icon={Laptop} 
                     label="User Browser" 
                     detail={activeStep === 0 ? "Querying example.com..." : activeStep === 6 ? "Got IP: 93.184.216.34" : ""}
                     highlight={activeStep === 0 || activeStep === 6}
                   />
                   <Node 
                     active={activeStep >= 1} 
                     icon={Search} 
                     label="Recursive Resolver"
                     detail={activeStep === 1 ? "Checking Cache..." : activeStep === 5 ? "Caching Result..." : ""}
                     highlight={activeStep === 1 || activeStep === 5}
                   />
                </div>

                {/* Bottom Row: Hierarchy */}
                <div className="flex justify-between items-end mt-auto">
                   <Node 
                     active={activeStep >= 2} 
                     icon={Globe} 
                     label="Root Server (.)"
                     highlight={activeStep === 2}
                   />
                   <Node 
                     active={activeStep >= 3} 
                     icon={Database} 
                     label="TLD Server (.com)"
                     highlight={activeStep === 3}
                   />
                   <Node 
                     active={activeStep >= 4} 
                     icon={Server} 
                     label="Authoritative NS"
                     highlight={activeStep === 4}
                   />
                </div>
                
                {/* Packets / Arrows (Simplified logic for demo) */}
                <AnimatePresence>
                  {activeStep === 0 && <Packet from="top-left" to="top-right" />}
                  {activeStep === 1 && <Packet from="top-right" to="bottom-left" />}
                  {activeStep === 2 && <Packet from="bottom-left" to="bottom-center" />}
                  {activeStep === 3 && <Packet from="bottom-center" to="bottom-right" />}
                  {activeStep === 4 && <Packet from="bottom-right" to="top-right" />}
                  {activeStep === 5 && <Packet from="top-right" to="top-left" />}
                </AnimatePresence>

             </CardContent>
          </Card>

          {/* Explanation Panel */}
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Resolution Steps</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {steps.map((step, idx) => (
                <div 
                  key={idx}
                  className={`p-4 rounded-lg border transition-all duration-300 ${
                    activeStep === idx 
                      ? "bg-primary/10 border-primary text-foreground scale-105 shadow-lg" 
                      : "bg-muted/30 border-transparent text-muted-foreground opacity-50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <step.icon className="h-5 w-5" />
                    <div className="font-semibold">{step.title}</div>
                  </div>
                  <p className="text-sm mt-1 pl-8">{step.desc}</p>
                </div>
              ))}
              
              {activeStep === steps.length && (
                <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/50 text-green-500">
                  <div className="font-semibold flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5" /> Resolution Complete
                  </div>
                  <p className="text-sm mt-1">The browser now connects to the IP address.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

// Helper Components for Visuals

function Node({ active, icon: Icon, label, detail, highlight }: any) {
  return (
    <div className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-500 bg-card ${
      highlight 
        ? "border-primary shadow-[0_0_20px_rgba(var(--primary),0.3)] scale-110 z-10" 
        : active 
          ? "border-muted-foreground/50 opacity-100" 
          : "border-transparent opacity-30 blur-[1px]"
    }`}>
      <div className={`p-3 rounded-full ${highlight ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div className="text-center">
        <div className="font-bold text-sm">{label}</div>
        {detail && <div className="text-xs text-primary mt-1 font-mono animate-pulse">{detail}</div>}
      </div>
    </div>
  );
}

function Packet({ from, to }: any) {
  // Positioning logic is simplified for the mockup; in a real app would use coordinates
  // For now we just simulate a moving dot
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0 }}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
    >
      <div className="bg-white rounded-full w-4 h-4 shadow-[0_0_10px_white] animate-ping" />
    </motion.div>
  );
}
