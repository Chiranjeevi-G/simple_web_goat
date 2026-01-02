import { Layout } from "@/components/layout/Layout";
import { DemoShell } from "@/components/demo/DemoShell";
import { FlowVisualizer } from "@/components/demo/FlowVisualizer";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Terminal, Globe, Server, Monitor, AlertTriangle, ArrowRight, ShieldCheck, ShieldAlert, Code } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function XSSDemo() {
  const [inputValue, setInputValue] = useState('<script>alert("Hacked!")</script>');
  const [step, setStep] = useState(0);
  const [showAlert, setShowAlert] = useState(false);

  const runSimulation = (mode: "insecure" | "secure", reset: () => void) => {
    setStep(0);
    setShowAlert(false);

    // Step 1: Client Sending
    setTimeout(() => setStep(1), 500);

    // Step 2: Server Processing
    setTimeout(() => setStep(2), 1500);

    // Step 3: Database View
    setTimeout(() => setStep(3), 2500);

    // Step 4: Browser Rendering
    setTimeout(() => {
      setStep(4);
      if (mode === "insecure" && inputValue.toLowerCase().includes("<script>")) {
        setShowAlert(true);
      }
    }, 3500);
  };

  const steps = [
    { label: "User Input", icon: <Terminal className="h-5 w-5" /> },
    { label: "Server Process", icon: <Server className="h-5 w-5" /> },
    { label: "Data Storage", icon: <Code className="h-5 w-5" /> },
    { label: "Browser Render", icon: <Monitor className="h-5 w-5" /> },
  ];

  const getSanitized = (val: string) => {
    return val.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  };

  return (
    <Layout>
      <DemoShell
        title="Cross-Site Scripting (XSS)"
        description="Detailed visualization of data transformation and interpretation across the stack."
        vulnName="XSS Reflected"
        difficulty="Easy"
        codeSnippet={{
          insecure: `// ❌ VULNERABLE: Direct rendering
app.get('/comment', (req, res) => {
  const comment = req.query.text;
  // What server sees is exactly what user sent
  res.send(\`<div>\${comment}</div>\`); 
});`,
          secure: `// ✅ SECURE: HTML Encoding
app.get('/comment', (req, res) => {
  const comment = req.query.text;
  // Transform < to &lt; and > to &gt;
  const safe = escapeHTML(comment);
  res.send(\`<div>\${safe}</div>\`);
});`
        }}
        explanation={
          <div className="space-y-4">
            <p><strong>The "Interpretation" Vulnerability:</strong> XSS isn't just about bad characters; it's about a <em>misinterpretation</em> of data as code.</p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Server View:</strong> Simply receives a string of bytes. It doesn't "know" it's malicious.</li>
              <li><strong>DB View:</strong> Stores the string. To the database, it's just a text blob.</li>
              <li><strong>Browser View:</strong> This is where the disaster happens. The browser's HTML parser sees <code>&lt;script&gt;</code> and switches from "Display Mode" to "Execution Mode".</li>
            </ul>
          </div>
        }
      >
        {({ mode, isRunning, startSimulation, resetSimulation }) => (
          <div className="space-y-6">
            <Card className="border-l-4 border-l-primary">
              <CardHeader>
                <CardTitle className="text-lg">Step 1: The Injection</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4">
                  <Input
                    value={inputValue}
                    onChange={(e) => {
                      setInputValue(e.target.value);
                      setStep(0);
                      setShowAlert(false);
                    }}
                    placeholder="Enter payload..."
                    className="font-mono"
                  />
                  <Button onClick={() => runSimulation(mode, resetSimulation)} disabled={step > 0 && step < 4}>
                    Run Simulation
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Step 1: What User Sends */}
              <TransformationCard 
                title="User Intent" 
                active={step >= 1} 
                content={inputValue} 
                badge="Client"
              />
              
              {/* Step 2: What Server Processes */}
              <TransformationCard 
                title="Server Logic" 
                active={step >= 2} 
                content={mode === 'secure' ? getSanitized(inputValue) : inputValue} 
                label={mode === 'secure' ? "Encoded" : "Raw"}
                status={mode === 'secure' ? 'secure' : 'insecure'}
                badge="Server"
              />

              {/* Step 3: What DB Stores */}
              <TransformationCard 
                title="Database View" 
                active={step >= 3} 
                content={mode === 'secure' ? getSanitized(inputValue) : inputValue} 
                badge="Storage"
              />

              {/* Step 4: Browser Interpretation */}
              <TransformationCard 
                title="Browser Action" 
                active={step >= 4} 
                content={mode === 'secure' ? "Display as Text" : "Execute as Script"} 
                status={mode === 'secure' ? 'secure' : 'insecure'}
                badge="Browser"
              />
            </div>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm uppercase font-mono text-muted-foreground">Pipeline Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <FlowVisualizer steps={steps} currentStep={step - 1} />
              </CardContent>
            </Card>

            <Card className="overflow-hidden border-2 border-muted">
              <div className="bg-muted p-2 flex items-center justify-between border-b">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
                </div>
                <div className="text-[10px] font-mono opacity-50">sandbox-render-context</div>
              </div>
              <CardContent className="p-8 min-h-[150px] bg-background relative">
                <div className="prose dark:prose-invert">
                  <h4>Page Content:</h4>
                  <div className="p-4 rounded border bg-card/50">
                    {step < 4 ? (
                      <span className="text-muted-foreground italic">Rendering in progress...</span>
                    ) : (
                      mode === 'secure' ? (
                        <div className="text-success">{getSanitized(inputValue)}</div>
                      ) : (
                        <div className="text-destructive font-mono">
                          {inputValue.toLowerCase().includes("<script>") ? "[SCRIPT EXECUTED]" : inputValue}
                        </div>
                      )
                    )}
                  </div>
                </div>

                <AnimatePresence>
                   {showAlert && (
                     <motion.div
                       initial={{ opacity: 0, scale: 0.9, y: 20 }}
                       animate={{ opacity: 1, scale: 1, y: 0 }}
                       exit={{ opacity: 0, scale: 0.9 }}
                       className="absolute inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
                     >
                       <div className="bg-card border-2 border-destructive shadow-2xl rounded-lg p-6 max-w-sm text-center space-y-4">
                         <AlertTriangle className="h-12 w-12 text-destructive mx-auto animate-bounce" />
                         <h2 className="text-xl font-bold">XSS Alert!</h2>
                         <p className="text-sm font-mono bg-muted p-2 rounded">Payload: {inputValue}</p>
                         <Button variant="destructive" onClick={() => setShowAlert(false)}>Close Sandbox Alert</Button>
                       </div>
                     </motion.div>
                   )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </div>
        )}
      </DemoShell>
    </Layout>
  );
}

function TransformationCard({ title, content, active, label, status, badge }: any) {
  return (
    <motion.div
      animate={{ opacity: active ? 1 : 0.3, y: active ? 0 : 10 }}
      className={`p-4 rounded-lg border bg-card flex flex-col h-full ${active && status === 'insecure' ? 'border-destructive/50' : active && status === 'secure' ? 'border-success/50' : 'border-border'}`}
    >
      <div className="flex justify-between items-start mb-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{badge}</span>
        {active && status && (
          status === 'secure' ? <ShieldCheck className="h-3 w-3 text-success" /> : <ShieldAlert className="h-3 w-3 text-destructive" />
        )}
      </div>
      <h3 className="text-xs font-bold mb-2">{title}</h3>
      <div className="flex-1 bg-muted/50 rounded p-2 font-mono text-[11px] break-all overflow-hidden">
        {active ? content : "???"}
      </div>
      {label && <div className="mt-2 text-[9px] font-bold text-center uppercase opacity-50">{label}</div>}
    </motion.div>
  );
}
