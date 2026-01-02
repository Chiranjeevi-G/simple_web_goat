import { Layout } from "@/components/layout/Layout";
import { DemoShell } from "@/components/demo/DemoShell";
import { FlowVisualizer } from "@/components/demo/FlowVisualizer";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Database, User, Key, Server, CheckCircle2, XCircle } from "lucide-react";
import { motion } from "framer-motion";

export function SQLInjectionDemo() {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("' OR '1'='1");
  const [step, setStep] = useState(0);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<"success" | "failure" | null>(null);

  const runSimulation = (mode: "insecure" | "secure", reset: () => void) => {
    setStep(0);
    setResult(null);
    
    // Step 1: Input
    setTimeout(() => {
      setStep(1);
      // Construct Query
      if (mode === "insecure") {
        setQuery(`SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`);
      } else {
        setQuery(`SELECT * FROM users WHERE username = ? AND password = ?`);
      }
    }, 500);

    // Step 2: Processing
    setTimeout(() => {
      setStep(2);
    }, 1500);

    // Step 3: DB Execution
    setTimeout(() => {
      setStep(3);
      if (mode === "insecure" && (password.includes("' OR '1'='1") || username.includes("' OR '1'='1"))) {
        setResult("success");
      } else if (mode === "secure") {
        setResult("failure"); // Parameterized queries treat the input as a string literal
      } else {
        // Normal login simulation
        if (username === "admin" && password === "secret") {
          setResult("success");
        } else {
          setResult("failure");
        }
      }
    }, 2500);
  };

  const steps = [
    { label: "Form Input", icon: <User className="h-5 w-5" /> },
    { label: "Query Construction", icon: <Key className="h-5 w-5" /> },
    { label: "DB Execution", icon: <Database className="h-5 w-5" /> },
    { label: "Result", icon: <Server className="h-5 w-5" /> },
  ];

  return (
    <Layout>
      <DemoShell
        title="SQL Injection (SQLi)"
        description="See how attackers bypass authentication by manipulating SQL queries."
        vulnName="Auth Bypass"
        difficulty="Medium"
        codeSnippet={{
          insecure: `// ❌ VULNERABLE
// User input is concatenated directly into the query string.
const query = "SELECT * FROM users WHERE username = '" + username + "' AND password = '" + password + "'";
db.execute(query);`,
          secure: `// ✅ SECURE
// Using Parameterized Queries (Prepared Statements).
// The database treats inputs as data, not executable code.
const query = "SELECT * FROM users WHERE username = $1 AND password = $2";
db.execute(query, [username, password]);`
        }}
        explanation={
          <div className="space-y-4">
            <p>
              <strong>SQL Injection</strong> happens when user input interferes with the query logic of the database.
            </p>
            <p>
              In the <strong>Insecure</strong> mode, the payload <code>' OR '1'='1</code> changes the logic of the WHERE clause. 
              The query becomes <code>... AND password = '' OR '1'='1'</code>. Since <code>'1'='1'</code> is always true, the database returns the first user (Admin) and bypasses the password check.
            </p>
            <p>
              In the <strong>Secure</strong> mode, we use "Parameterized Queries". The database driver ensures that the input is treated strictly as a string literal value for the password field, not as part of the SQL command structure.
            </p>
          </div>
        }
      >
        {({ mode, isRunning, startSimulation, resetSimulation }) => (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Login Form */}
              <Card className="border-l-4 border-l-primary h-full">
                <CardHeader>
                  <CardTitle className="text-lg">Login Portal</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Username</label>
                    <Input
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value);
                        resetSimulation();
                        setStep(0);
                        setResult(null);
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Password</label>
                    <Input
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        resetSimulation();
                        setStep(0);
                        setResult(null);
                      }}
                      className="font-mono text-destructive"
                    />
                    <p className="text-xs text-muted-foreground">
                      Try payload: <code>' OR '1'='1</code>
                    </p>
                  </div>
                  <Button 
                    className="w-full"
                    onClick={() => runSimulation(mode, resetSimulation)}
                    disabled={step > 0 && step < 3}
                  >
                    {step > 0 && step < 3 ? "Authenticating..." : "Login"}
                  </Button>
                </CardContent>
              </Card>

              {/* Backend View */}
              <Card className="h-full bg-slate-950 border-slate-800">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-300 font-mono flex items-center gap-2">
                    <Database className="h-4 w-4" /> Database Query Log
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-slate-900 rounded border border-slate-800 font-mono text-xs md:text-sm text-green-400 break-all">
                      {step >= 1 ? (
                        mode === "insecure" ? (
                           // Insecure highlighting
                           <span>
                             SELECT * FROM users WHERE username = '{username}' AND password = '
                             <span className="text-red-400 font-bold">{password}</span>'
                           </span>
                        ) : (
                           // Secure highlighting
                           <div className="space-y-2">
                             <div>PREPARE statement_1 AS</div>
                             <div>SELECT * FROM users WHERE username = $1 AND password = $2;</div>
                             <div className="text-blue-300">EXECUTE statement_1('{username}', '{password}');</div>
                           </div>
                        )
                      ) : (
                        <span className="text-slate-600 opacity-50">Waiting for request...</span>
                      )}
                    </div>

                    {step >= 3 && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className={`p-4 rounded border flex items-center gap-3 ${
                          result === 'success' 
                            ? 'bg-green-500/10 border-green-500/20 text-green-500' 
                            : 'bg-red-500/10 border-red-500/20 text-red-500'
                        }`}
                      >
                        {result === 'success' ? (
                          <>
                            <CheckCircle2 className="h-6 w-6" />
                            <div>
                              <p className="font-bold">Access Granted</p>
                              <p className="text-xs opacity-90">Welcome, Admin user.</p>
                            </div>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-6 w-6" />
                            <div>
                              <p className="font-bold">Access Denied</p>
                              <p className="text-xs opacity-90">Invalid credentials.</p>
                            </div>
                          </>
                        )}
                      </motion.div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Visualizer */}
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
