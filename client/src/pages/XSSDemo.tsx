import { Layout } from "@/components/layout/Layout";
import { DemoShell } from "@/components/demo/DemoShell";
import { FlowVisualizer } from "@/components/demo/FlowVisualizer";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Terminal, Globe, Server, Monitor, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function XSSDemo() {
  const [inputValue, setInputValue] = useState('<script>alert("Hacked!")</script>');
  const [output, setOutput] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [showAlert, setShowAlert] = useState(false);

  const runSimulation = (mode: "insecure" | "secure", reset: () => void) => {
    setStep(0);
    setOutput(null);
    setShowAlert(false);

    // Step 1: Input
    setTimeout(() => setStep(1), 500);

    // Step 2: Processing (Sanitization check)
    setTimeout(() => {
      setStep(2);
      if (mode === "secure") {
        // Simple escape for demo
        const sanitized = inputValue.replace(/</g, "&lt;").replace(/>/g, "&gt;");
        setOutput(sanitized);
      } else {
        setOutput(inputValue);
      }
    }, 1500);

    // Step 3: Render
    setTimeout(() => {
      setStep(3);
      if (mode === "insecure" && inputValue.includes("<script>")) {
        setShowAlert(true);
      }
    }, 2500);
  };

  const steps = [
    { label: "User Input", icon: <Terminal className="h-5 w-5" /> },
    { label: "Server Processing", icon: <Server className="h-5 w-5" /> },
    { label: "Browser Rendering", icon: <Monitor className="h-5 w-5" /> },
  ];

  return (
    <Layout>
      <DemoShell
        title="Cross-Site Scripting (XSS)"
        description="Learn how malicious scripts can be injected into trusted websites and how to prevent it."
        vulnName="XSS Reflected"
        difficulty="Easy"
        codeSnippet={{
          insecure: `// ❌ VULNERABLE
// The application takes user input and renders it directly
// into the DOM without validation or escaping.
function renderComment(userInput) {
  document.getElementById("comments").innerHTML = userInput;
}`,
          secure: `// ✅ SECURE
// The input is escaped (sanitized) before rendering,
// treating it as text content rather than executable HTML.
function renderComment(userInput) {
  const sanitized = escapeHTML(userInput);
  document.getElementById("comments").textContent = sanitized;
}`
        }}
        explanation={
          <div className="space-y-4">
            <p>
              <strong>Cross-Site Scripting (XSS)</strong> occurs when an application includes untrusted data in a web page without proper validation or escaping.
            </p>
            <p>
              In the <strong>Insecure</strong> mode, the application takes your input and inserts it directly into the HTML. If you type a script tag, the browser executes it because it thinks it's legitimate code from the website.
            </p>
            <p>
              In the <strong>Secure</strong> mode, the application "escapes" special characters. <code>&lt;script&gt;</code> becomes <code>&amp;lt;script&amp;gt;</code>. The browser displays the text but does not run the code.
            </p>
          </div>
        }
      >
        {({ mode, isRunning, startSimulation, resetSimulation }) => (
          <div className="space-y-8">
            {/* Input Section */}
            <Card className="border-l-4 border-l-primary">
              <CardHeader>
                <CardTitle className="text-lg">1. Inject Payload</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4">
                  <Input
                    value={inputValue}
                    onChange={(e) => {
                      setInputValue(e.target.value);
                      resetSimulation();
                      setStep(0);
                      setOutput(null);
                      setShowAlert(false);
                    }}
                    placeholder="Enter a comment..."
                    className="font-mono"
                  />
                  <Button 
                    onClick={() => runSimulation(mode, resetSimulation)} 
                    disabled={step > 0 && step < 3}
                  >
                    {step > 0 && step < 3 ? "Processing..." : "Post Comment"}
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground">
                  Try: <code>&lt;script&gt;alert(1)&lt;/script&gt;</code> or <code>&lt;b&gt;Bold&lt;/b&gt;</code>
                </div>
              </CardContent>
            </Card>

            {/* Visualization Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">2. Data Flow Visualization</CardTitle>
              </CardHeader>
              <CardContent>
                <FlowVisualizer steps={steps} currentStep={step - 1} />
                
                {step >= 2 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 p-4 rounded-md bg-muted font-mono text-sm border border-border"
                  >
                    <div className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">
                      {mode === 'secure' ? 'Sanitized Data' : 'Raw Data'}
                    </div>
                    <div className={mode === 'secure' ? 'text-success' : 'text-destructive'}>
                      {output}
                    </div>
                  </motion.div>
                )}
              </CardContent>
            </Card>

            {/* Output Section */}
            <Card className="overflow-hidden">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Globe className="h-4 w-4" /> Browser View
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 relative min-h-[200px] bg-background">
                 {/* Browser Chrome Simulation */}
                 <div className="bg-muted/50 border-b p-2 flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-red-400/50" />
                      <div className="w-3 h-3 rounded-full bg-yellow-400/50" />
                      <div className="w-3 h-3 rounded-full bg-green-400/50" />
                    </div>
                    <div className="bg-background border rounded px-3 py-1 text-xs text-muted-foreground w-full max-w-[300px]">
                      vulnerable-site.com/comments
                    </div>
                 </div>
                 
                 <div className="p-6">
                    <h3 className="font-bold text-xl mb-4">Latest Comments</h3>
                    
                    {step >= 3 && (
                      <div className="p-4 border rounded-md bg-card shadow-sm animate-in fade-in slide-in-from-bottom-2">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">U</div>
                          <span className="font-medium">User123</span>
                          <span className="text-xs text-muted-foreground">Just now</span>
                        </div>
                        <div className="text-sm">
                          {/* We intentionally use different rendering based on mode to simulate the vuln */}
                          {mode === 'insecure' ? (
                             // In a real React app, we'd use dangerouslySetInnerHTML to demonstrate vulnerability
                             // But since we want to be safe, we simulate the visual result
                             inputValue.includes("<script>") ? (
                               <span className="text-muted-foreground italic opacity-50">
                                 (Script Executed - See Alert)
                               </span>
                             ) : (
                               // For non-script HTML in insecure mode, we can show it "rendered" 
                               // (Simplified for safety - in a real vulnerability this would be HTML)
                               <span className="font-mono text-destructive">{inputValue}</span>
                             )
                          ) : (
                             // Secure mode displays safe text
                             <span className="text-foreground">{output}</span>
                          )}
                        </div>
                      </div>
                    )}
                 </div>

                 <AnimatePresence>
                   {showAlert && (
                     <motion.div
                       initial={{ opacity: 0, scale: 0.8 }}
                       animate={{ opacity: 1, scale: 1 }}
                       exit={{ opacity: 0, scale: 0.8 }}
                       className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background border border-border shadow-2xl rounded-lg w-[300px] z-50 overflow-hidden"
                     >
                        <div className="bg-muted px-4 py-2 border-b flex justify-between items-center">
                          <span className="text-sm font-medium">vulnerable-site.com says</span>
                          <button onClick={() => setShowAlert(false)} className="hover:bg-muted-foreground/20 rounded p-1"><span className="sr-only">Close</span><div className="w-3 h-3 relative"><div className="absolute top-0 w-full h-[2px] bg-foreground rotate-45 top-1.5" /><div className="absolute top-0 w-full h-[2px] bg-foreground -rotate-45 top-1.5" /></div></button>
                        </div>
                        <div className="p-6 flex flex-col items-center gap-4">
                           <AlertTriangle className="h-10 w-10 text-destructive" />
                           <p className="text-center font-medium">Hacked!</p>
                           <Button size="sm" onClick={() => setShowAlert(false)} className="w-full">OK</Button>
                        </div>
                     </motion.div>
                   )}
                 </AnimatePresence>
                 
                 {showAlert && <div className="absolute inset-0 bg-background/50 backdrop-blur-[1px] z-40" />}
              </CardContent>
            </Card>
          </div>
        )}
      </DemoShell>
    </Layout>
  );
}
