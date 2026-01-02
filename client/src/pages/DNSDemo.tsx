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
  const [isRunning, setIsRunning] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const animationRef = useRef<d3.Selection<SVGCircleElement, unknown, null, undefined>[]>([]);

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

    // Draw Links with gradient for better visual
    const defs = svg.append("defs");
    const gradient = defs.append("linearGradient")
      .attr("id", "linkGradient")
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "100%")
      .attr("y2", "0%");
    
    gradient.append("stop")
      .attr("offset", "0%")
      .attr("stop-color", "#334155")
      .attr("stop-opacity", 0.8);
    
    gradient.append("stop")
      .attr("offset", "100%")
      .attr("stop-color", "#475569")
      .attr("stop-opacity", 0.3);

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
      .attr("stroke", "url(#linkGradient)")
      .attr("stroke-width", 2)
      .attr("stroke-dasharray", "5,5")
      .attr("opacity", 0.6);

    // Draw Nodes with better styling
    const nodeGroups = svg.selectAll("g.node")
      .data(nodes)
      .enter()
      .append("g")
      .attr("class", "node")
      .attr("transform", (d: any) => `translate(${d.x},${d.y})`);

    // Add glow effect for nodes
    const nodeGlow = defs.append("filter")
      .attr("id", "glow")
      .append("feGaussianBlur")
      .attr("stdDeviation", "3")
      .attr("result", "coloredBlur");
    
    const feMerge = defs.select("#glow").append("feMerge");
    feMerge.append("feMergeNode").attr("in", "coloredBlur");
    feMerge.append("feMergeNode").attr("in", "SourceGraphic");

    nodeGroups.append("circle")
      .attr("r", 30)
      .attr("fill", (d: any) => {
        if (d.type === 'attacker') return '#ef4444';
        if (d.type === 'client') return '#3b82f6';
        return '#10b981';
      })
      .attr("fill-opacity", 0.2)
      .attr("stroke", (d: any) => {
        if (d.type === 'attacker') return '#ef4444';
        if (d.type === 'client') return '#3b82f6';
        return '#10b981';
      })
      .attr("stroke-width", 3)
      .attr("filter", "url(#glow)")
      .attr("class", "node-circle");

    // Add inner circle for depth
    nodeGroups.append("circle")
      .attr("r", 15)
      .attr("fill", (d: any) => {
        if (d.type === 'attacker') return '#ef4444';
        if (d.type === 'client') return '#3b82f6';
        return '#10b981';
      })
      .attr("fill-opacity", 0.4);

    nodeGroups.append("text")
      .text((d: any) => d.label)
      .attr("dy", 50)
      .attr("text-anchor", "middle")
      .attr("fill", "currentColor")
      .attr("font-size", "13px")
      .attr("font-weight", "600")
      .attr("class", "text-slate-200");
  }, [mode]);

  const runSimulation = () => {
    if (isRunning) return;
    setIsRunning(true);
    
    const svg = d3.select(svgRef.current);
    
    // Clear previous animations
    svg.selectAll(".packet").remove();
    svg.selectAll(".packet-trail").remove();
    animationRef.current = [];

    // Enhanced easing function for smoother animation
    const smoothEase = d3.easeCubicInOut;

    const animatePacket = (
      fromId: string, 
      toId: string, 
      color: string, 
      delay: number, 
      callback?: () => void,
      trailColor?: string
    ) => {
      const from = nodes.find(n => n.id === fromId)!;
      const to = nodes.find(n => n.id === toId)!;

      // Create packet with glow
      const packet = svg.append("circle")
        .attr("class", "packet")
        .attr("r", 8)
        .attr("fill", color)
        .attr("cx", from.x)
        .attr("cy", from.y)
        .attr("opacity", 0)
        .attr("filter", "url(#glow)");

      // Add trail effect
      const trail = svg.append("circle")
        .attr("class", "packet-trail")
        .attr("r", 12)
        .attr("fill", trailColor || color)
        .attr("fill-opacity", 0.3)
        .attr("cx", from.x)
        .attr("cy", from.y)
        .attr("opacity", 0);

      // Animate trail
      trail.transition()
        .delay(delay)
        .duration(1000)
        .ease(smoothEase)
        .attr("cx", to.x)
        .attr("cy", to.y)
        .attr("opacity", (t: any) => {
          return t < 0.3 ? t * 3 : 1 - (t - 0.3) * 1.43;
        })
        .on("end", () => trail.remove());

      // Animate main packet with smooth interpolation
      const t = d3.transition()
        .delay(delay)
        .duration(1200)
        .ease(smoothEase);

      packet.transition(t)
        .attr("cx", to.x)
        .attr("cy", to.y)
        .attr("opacity", (t: any) => {
          // Fade in quickly, fade out at end
          if (t < 0.1) return t * 10;
          if (t > 0.9) return (1 - t) * 10;
          return 1;
        })
        .on("end", () => {
          packet.remove();
          if (callback) callback();
        });

      // Add pulsing effect at destination
      const pulse = svg.append("circle")
        .attr("class", "packet-pulse")
        .attr("r", 8)
        .attr("fill", "none")
        .attr("stroke", color)
        .attr("stroke-width", 2)
        .attr("cx", to.x)
        .attr("cy", to.y)
        .attr("opacity", 0);

      pulse.transition()
        .delay(delay + 1200)
        .duration(400)
        .attr("r", 25)
        .attr("opacity", 0.6)
        .on("end", () => pulse.remove());

      animationRef.current.push(packet as any);
    };

    if (mode === "secure") {
      // Secure flow with smooth timing
      animatePacket("user", "resolver", "#3b82f6", 0, undefined, "#60a5fa");
      animatePacket("resolver", "root", "#3b82f6", 1000, undefined, "#60a5fa");
      animatePacket("root", "resolver", "#10b981", 2200, undefined, "#34d399");
      animatePacket("resolver", "user", "#10b981", 3400, () => setIsRunning(false), "#34d399");
    } else {
      // Attack flow - race condition
      animatePacket("user", "resolver", "#3b82f6", 0, undefined, "#60a5fa");
      // Attacker races to respond faster
      animatePacket("attacker", "resolver", "#ef4444", 300, () => {
        // Attacker wins!
        animatePacket("resolver", "user", "#ef4444", 1500, () => setIsRunning(false), "#f87171");
      }, "#f87171");
      // Real response comes too late
      animatePacket("resolver", "root", "#3b82f6", 800, undefined, "#60a5fa");
      animatePacket("root", "resolver", "#3b82f6", 2000, undefined, "#60a5fa");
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
              Visualize how attackers "race" against legitimate servers to inject malicious DNS records into a resolver's cache using D3.js with smooth animations.
            </p>
          </div>
          
          <div className="flex items-center gap-4 bg-card p-2 rounded-lg border shadow-sm">
            <Button 
              variant={mode === "secure" ? "default" : "outline"} 
              size="sm" 
              onClick={() => {
                setMode("secure");
                setIsRunning(false);
              }}
              className="gap-2"
              disabled={isRunning}
            >
              <ShieldCheck className="h-4 w-4" /> Secure
            </Button>
            <Button 
              variant={mode === "attack" ? "destructive" : "outline"} 
              size="sm" 
              onClick={() => {
                setMode("attack");
                setIsRunning(false);
              }}
              className="gap-2"
              disabled={isRunning}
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
                <Button 
                  onClick={runSimulation} 
                  className="gap-2 shadow-2xl"
                  disabled={isRunning}
                >
                  {isRunning ? "Running..." : "Start Simulation"} 
                  <ArrowRight className="h-4 w-4" />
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
                <p>This visualization uses D3.js with enhanced animations including:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Cubic easing for smooth motion</li>
                  <li>Particle trails for visual flow</li>
                  <li>Pulse effects at destinations</li>
                  <li>Glow effects on packets</li>
                </ul>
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
                      transition={{ duration: 0.5, ease: "easeInOut" }}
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
