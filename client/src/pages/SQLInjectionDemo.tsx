import { Layout } from "@/components/layout/Layout";
import { DemoShell } from "@/components/demo/DemoShell";
import { FlowVisualizer } from "@/components/demo/FlowVisualizer";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Database, User, Key, Server, CheckCircle2, XCircle, ShieldCheck, ShieldAlert, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function SQLInjectionDemo() {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("' OR '1'='1");
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<"success" | "failure" | null>(null);

  const runSimulation = (mode: "insecure" | "secure", reset: () => void) => {
    setStep(0);
    setResult(null);
    
    // 1: Client Sending
    setTimeout(() => setStep(1), 500);

    // 2: Server Query Building
    setTimeout(() => setStep(2), 1500);

    // 3: Database Interpretation
    setTimeout(() => {
      setStep(3);
      if (mode === "insecure" && (password.includes("' OR '1'='1"))) {
        setResult("success");
      } else {
        setResult("failure");
      }
    }, 2500);
  };

  const steps = [
    { label: "App Input", icon: <User className="h-5 w-5" /> },
    { label: "Query Builder", icon: <Key className="h-5 w-5" /> },
    { label: "DB Engine", icon: <Database className="h-5 w-5" /> },
    { label: "Auth Result", icon: <Server className="h-5 w-5" /> },
  ];

  return (
    <Layout>
      <DemoShell
        title="SQL Injection (SQLi)"
        description="Deep dive into how query interpretation changes between raw concatenation and prepared statements."
        vulnName="Auth Bypass"
        difficulty="Medium"
        codeSnippet={{
          insecure: `// ❌ INSECURE: String Concatenation
const sql = "SELECT * FROM users WHERE pass = '" + req.body.pass + "'";
// The engine sees: WHERE pass = '' OR '1'='1'
// Logic: (pass is empty) OR (true) -> ALWAYS TRUE`,
          secure: `// ✅ SECURE: Prepared Statements
const sql = "SELECT * FROM users WHERE pass = ?";
// The engine sees: WHERE pass = "' OR '1'='1"
// Logic: Looks for a password that LITERALLY equals the string.`
        }}
        explanation={
          <div className="space-y-4">
            <p><strong>The "Structural" Vulnerability:</strong> SQLi is a failure to separate <em>Code</em> from <em>Data</em>.</p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Insecure:</strong> The attacker's data becomes part of the SQL command itself, changing the code's logic.</li>
              <li><strong>Secure:</strong> We send the "Query Template" first, then the "Data" separately. The database engine <em>never</em> allows the data to be treated as a command.</li>
            </ul>
          </div>
        }
      >
        {({ mode, isRunning, startSimulation, resetSimulation }) => (
          <div className="space-y-6">
            <Card className="border-l-4 border-l-primary">
              <CardHeader>
                <CardTitle className="text-lg">Step 1: The Exploit Attempt</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-muted-foreground">Username</label>
                  <Input value={username} onChange={(e) => setUsername(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-muted-foreground">Password (Injection)</label>
                  <Input value={password} onChange={(e) => setPassword(e.target.value)} className="font-mono text-destructive" />
                </div>
                <Button className="md:col-span-2" onClick={() => runSimulation(mode, resetSimulation)} disabled={step > 0 && step < 3}>
                  Run SQL Pipeline
                </Button>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Server Processing */}
              <motion.div animate={{ opacity: step >= 2 ? 1 : 0.3 }} className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground">
                  <Server className="h-3 w-3" /> Step 2: Server Construction
                </div>
                <div className="p-4 bg-slate-950 rounded-lg border border-slate-800 font-mono text-[11px] text-blue-400 h-[120px] overflow-hidden flex flex-col justify-center">
                  {step >= 2 ? (
                    mode === "insecure" ? (
                      <div>
                        <span className="text-slate-500 italic">// String concatenation</span><br/>
                        "SELECT * FROM users WHERE pass = '<span className="text-red-400">{password}</span>'"
                      </div>
                    ) : (
                      <div>
                        <span className="text-slate-500 italic">// Prepared Statement</span><br/>
                        query: "SELECT * FROM users WHERE pass = ?"<br/>
                        params: ["{password}"]
                      </div>
                    )
                  ) : "Waiting..."}
                </div>
              </motion.div>

              {/* Database Interpretation */}
              <motion.div animate={{ opacity: step >= 3 ? 1 : 0.3 }} className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground">
                  <Database className="h-3 w-3" /> Step 3: Database Engine Logic
                </div>
                <div className="p-4 bg-slate-900 rounded-lg border border-slate-700 font-mono text-[11px] h-[120px] overflow-hidden flex flex-col justify-center">
                  {step >= 3 ? (
                    mode === "insecure" ? (
                      <div className="text-red-400">
                        <span className="text-slate-500 italic">!! Logic Altered !!</span><br/>
                        AUTH = (PASS == '') OR (TRUE)<br/>
                        RESULT = <span className="font-bold underline">ACCESS GRANTED</span>
                      </div>
                    ) : (
                      <div className="text-success">
                        <span className="text-slate-500 italic">!! Logic Protected !!</span><br/>
                        SEARCHING FOR PASS == "{password}"<br/>
                        RESULT = <span className="font-bold underline">0 ROWS FOUND</span>
                      </div>
                    )
                  ) : "Waiting..."}
                </div>
              </motion.div>

              {/* Final Result */}
              <motion.div animate={{ opacity: step >= 3 ? 1 : 0.3 }} className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground">
                  <CheckCircle2 className="h-3 w-3" /> Step 4: Final Outcome
                </div>
                <div className="h-[120px] flex items-center justify-center p-4 rounded-lg bg-card border">
                  {step >= 3 ? (
                    result === 'success' ? (
                      <div className="text-center">
                        <ShieldAlert className="h-8 w-8 text-destructive mx-auto mb-2 animate-pulse" />
                        <span className="text-destructive font-bold">BYPASS SUCCESS</span>
                      </div>
                    ) : (
                      <div className="text-center">
                        <ShieldCheck className="h-8 w-8 text-success mx-auto mb-2" />
                        <span className="text-success font-bold">BYPASS BLOCKED</span>
                      </div>
                    )
                  ) : "..."}
                </div>
              </motion.div>
            </div>

            <Card>
              <CardContent className="pt-6">
                <FlowVisualizer steps={steps} currentStep={step} />
              </CardContent>
            </Card>
          </div>
        )}
      </DemoShell>
    </Layout>
  );
}
