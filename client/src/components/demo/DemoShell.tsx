import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldAlert, 
  ShieldCheck, 
  Info, 
  Play, 
  RotateCcw,
  Code
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface DemoShellProps {
  title: string;
  description: string;
  vulnName: string;
  difficulty: "Easy" | "Medium" | "Hard";
  children: (props: { 
    mode: "insecure" | "secure"; 
    isRunning: boolean;
    startSimulation: () => void;
    resetSimulation: () => void;
  }) => React.ReactNode;
  explanation: React.ReactNode;
  codeSnippet: {
    insecure: string;
    secure: string;
  };
}

export function DemoShell({
  title,
  description,
  vulnName,
  difficulty,
  children,
  explanation,
  codeSnippet,
}: DemoShellProps) {
  const [mode, setMode] = useState<"insecure" | "secure">("insecure");
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState("demo");

  const startSimulation = () => {
    setIsRunning(true);
  };

  const resetSimulation = () => {
    setIsRunning(false);
  };

  const difficultyColor = {
    Easy: "bg-green-500/10 text-green-500 border-green-500/20",
    Medium: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    Hard: "bg-red-500/10 text-red-500 border-red-500/20",
  }[difficulty];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="font-mono text-xs uppercase tracking-wider">
              {vulnName}
            </Badge>
            <Badge variant="outline" className={difficultyColor}>
              {difficulty}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl text-lg">
            {description}
          </p>
        </div>
        
        <div className="flex items-center gap-4 bg-card p-2 rounded-lg border shadow-sm">
          <span className="text-sm font-medium pl-2">Mode:</span>
          <Select
            value={mode}
            onValueChange={(v) => {
              setMode(v as "insecure" | "secure");
              resetSimulation();
            }}
          >
            <SelectTrigger className={`w-[140px] ${mode === 'secure' ? 'border-success text-success' : 'border-destructive text-destructive'}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="insecure" className="text-destructive font-medium">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4" />
                  Insecure
                </div>
              </SelectItem>
              <SelectItem value="secure" className="text-success font-medium">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  Secure
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
          <TabsTrigger value="demo">Interactive Demo</TabsTrigger>
          <TabsTrigger value="code">Code & Explanation</TabsTrigger>
        </TabsList>
        
        <TabsContent value="demo" className="mt-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Interactive Area */}
            <div className="lg:col-span-3">
              {children({ mode, isRunning, startSimulation, resetSimulation })}
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="code" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="h-5 w-5 text-primary" />
                  Implementation Logic
                </CardTitle>
                <CardDescription>
                  Comparing the underlying code for both modes.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-destructive flex items-center gap-1">
                        <ShieldAlert className="h-3 w-3" /> Insecure Code
                      </span>
                    </div>
                    <pre className="bg-muted p-4 rounded-md text-xs font-mono overflow-x-auto border-l-2 border-destructive">
                      <code>{codeSnippet.insecure}</code>
                    </pre>
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-success flex items-center gap-1">
                        <ShieldCheck className="h-3 w-3" /> Secure Code
                      </span>
                    </div>
                    <pre className="bg-muted p-4 rounded-md text-xs font-mono overflow-x-auto border-l-2 border-success">
                      <code>{codeSnippet.secure}</code>
                    </pre>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5 text-primary" />
                  How it Works
                </CardTitle>
              </CardHeader>
              <CardContent className="prose dark:prose-invert prose-sm max-w-none">
                {explanation}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
