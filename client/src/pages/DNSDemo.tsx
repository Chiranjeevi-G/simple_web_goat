import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { ShieldAlert, ShieldCheck, Globe, Server, Laptop, Search, Database, AlertTriangle, ArrowRight, Info } from "lucide-react";
import * as d3 from "d3";

export function DNSDemo() {
  const [activeStep, setActiveStep] = useState(0);
  const [mode, setMode] = useState<"secure" | "attack">("secure");
  const svgRef = useRef<SVGSVGElement>(null);

  const nodes = [
    { id: "user", label: "User", x: 100, y: 100, type: "client" },
    { id: "resolver", label: "Resolver", x: 400, y: 100, type: "server" },
    { id: "attacker", label: "Attacker", x: 400, y: 300, type: "attacker" },
    { id: "root", label: "Root (.)", x: 700, y: 50, type: "server" },
    { id: "tld", label: "TLD (.com)", x: 700, y: 150, type: "server" },
    { id: "auth", label: "Authoritative", x: 700, y: 250, type: "server" },
  ];

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // Draw Links
    const links = [
      { source: "user", target: "resolver" },
      { source: "resolver", target: "root" },
      { source: "resolver", target: "tld" },
      { source: "resolver", target: "auth" },
      { source: "attacker", target: "resolver" },
    ];

    svg.selectAll("line")
      .data(links)
      .enter()
      .append("line")
      .attr("x1", (d: any) => nodes.find(n => n.id === d.source)!.x)
      .attr("y1", (d: any) => nodes.find(n => n.id === d.source)!.y)
      .attr("x2", (d: any) => nodes.find(n => n.id === d.target)!.x)
      .attr("y2", (d: any) => nodes.find(n => n.id === d.target)!.y)
      .attr("stroke", "#334155")
      .attr("stroke-width", 2)
      .attr("stroke-dasharray", "5,5");

    // Draw Nodes
    const nodeGroups = svg.selectAll("g")
      .data(nodes)
      .enter()
      .append("g")
      .attr("transform", (d: any) => `translate(${d.x},${d.y})`);

    nodeGroups.append("circle")
      .attr("r", 25)
      .attr("fill", (d: any) => d.type === 'attacker' ? '#ef444422' : '#3b82f622')
      .attr("stroke", (d: any) => d.type === 'attacker' ? '#ef4444' : '#3b82f6')
      .attr("stroke-width", 2);

    nodeGroups.append("text")
      .text((d: any) => d.label)
      .attr("dy", 40)
      .attr("text-anchor", "middle")
      .attr("fill", "currentColor")
      .attr("font-size", "12px")
      .attr("font-weight", "bold");
  }, [mode]);

  const runSimulation = () => {
    const svg = d3.select(svgRef.current);
    
    // Reset packets
    svg.selectAll(".packet").remove();

    const animatePacket = (fromId: string, toId: string, color: string, delay: number, callback?: () => void) => {
      const from = nodes.find(n => n.id === fromId)!;
      const to = nodes.find(n => n.id === toId)!;

      svg.append("circle")
        .attr("class", "packet")
        .attr("r", 6)
        .attr("fill", color)
        .attr("cx", from.x)
        .attr("cy", from.y)
        .transition()
        .delay(delay)
        .duration(800)
        .attr("cx", to.x)
        .attr("cy", to.y)
        .on("end", () => {
          if (callback) callback();
        });
    };

    if (mode === "secure") {
      animatePacket("user", "resolver", "#3b82f6", 0);
      animatePacket("resolver", "root", "#3b82f6", 800);
      animatePacket("root", "resolver", "#10b981", 1600);
      animatePacket("resolver", "user", "#10b981", 2400);
    } else {
      // DNS Poisoning / Spoofing
      animatePacket("user", "resolver", "#3b82f6", 0);
      // Attacker races to respond
      animatePacket("attacker", "resolver", "#ef4444", 400, () => {
        // Attacker wins!
        animatePacket("resolver", "user", "#ef4444", 800);
      });
      // Real response comes too late
      animatePacket("resolver", "root", "#3b82f6", 800);
      animatePacket("root", "resolver", "#3b82f6", 1600);
    }
  };

  return (
    <Layout>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className="font-mono text-xs uppercase">Network Security</Badge>
              <Badge variant="outline" className="bg-red-500/10 text-red-500">Medium</Badge>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">DNS Cache Poisoning</h1>
            <p className="text-muted-foreground mt-2 max-w-2xl">
              Visualize how attackers "race" against legitimate servers to inject malicious DNS records into a resolver's cache using D3.js.
            </p>
          </div>
          
          <div className="flex items-center gap-4 bg-card p-2 rounded-lg border shadow-sm">
            <Button 
              variant={mode === "secure" ? "default" : "outline"} 
              size="sm" 
              onClick={() => setMode("secure")}
              className="gap-2"
            >
              <ShieldCheck className="h-4 w-4" /> Secure
            </Button>
            <Button 
              variant={mode === "attack" ? "destructive" : "outline"} 
              size="sm" 
              onClick={() => setMode("attack")}
              className="gap-2"
            >
              <ShieldAlert className="h-4 w-4" /> Poisoning
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <Card className="lg:col-span-3 bg-slate-950 border-slate-800 relative overflow-hidden h-[500px]">
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <div className="h-full w-full bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:20px_20px]" />
            </div>
            <CardContent className="h-full p-0">
              <svg ref={svgRef} className="w-full h-full" />
              <div className="absolute bottom-6 right-6">
                <Button onClick={runSimulation} className="gap-2 shadow-2xl">
                  Start Simulation <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Info className="h-4 w-4 text-primary" />
                  The D3.js View
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs space-y-4 text-muted-foreground">
                <p>This visualization uses D3.js to render a network topology and simulate packet flow with precise timing.</p>
                {mode === 'secure' ? (
                  <p>The Resolver queries the legitimate server hierarchy. Notice the request-response latency which gives attackers a window of opportunity.</p>
                ) : (
                  <div className="space-y-2">
                    <p className="text-destructive font-bold uppercase">The DNS Race:</p>
                    <p>The Attacker (red) injects a spoofed response into the Resolver before the real server can reply. The Resolver then "poisons" its own cache with the attacker's data.</p>
                  </div>
                )}
                <div className="p-3 rounded bg-muted/50 border font-mono">
                  <div className="text-[10px] uppercase opacity-50 mb-1">Packet Data</div>
                  {mode === 'attack' ? (
                    <div className="text-red-400">SRC: Attacker IP<br/>DNS: example.com {"->"} 6.6.6.6</div>
                  ) : (
                    <div className="text-success">SRC: Root IP<br/>DNS: example.com {"->"} 93.184.216.34</div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className={mode === 'attack' ? 'border-destructive/50' : ''}>
               <CardHeader className="pb-2">
                 <CardTitle className="text-xs font-bold uppercase">Interpretation</CardTitle>
               </CardHeader>
               <CardContent className="text-xs space-y-2">
                  <div className="flex justify-between items-center">
                    <span>Query Confidence:</span>
                    <span className={mode === 'attack' ? 'text-destructive' : 'text-success'}>{mode === 'attack' ? 'Compromised' : 'High'}</span>
                  </div>
                  <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: "100%" }}
                      animate={{ width: mode === 'attack' ? "20%" : "100%" }}
                      className={`h-full ${mode === 'attack' ? 'bg-destructive' : 'bg-success'}`}
                    />
                  </div>
               </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
