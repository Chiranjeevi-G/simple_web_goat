import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Terminal, Shield, Search, Globe, Crosshair, Server } from "lucide-react";
import { useState, useEffect, useRef } from "react";

export function ReconDemo() {
  const [consoleOutput, setConsoleOutput] = useState<string[]>([
    "root@kali:~# Initializing reconnaissance module...",
    "root@kali:~# Ready for target selection."
  ]);
  const [target, setTarget] = useState("example.com");
  const [isScanning, setIsScanning] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [consoleOutput]);

  const addToConsole = (text: string, delay = 0) => {
    setTimeout(() => {
      setConsoleOutput(prev => [...prev, `root@kali:~# ${text}`]);
    }, delay);
  };

  const addRawOutput = (text: string, delay = 0) => {
    setTimeout(() => {
      setConsoleOutput(prev => [...prev, text]);
    }, delay);
  };

  const runNmap = () => {
    if (isScanning) return;
    setIsScanning(true);
    setConsoleOutput(["root@kali:~# nmap -sV -p- " + target]);
    
    addToConsole("Starting Nmap 7.92 ( https://nmap.org ) at 2024-03-21 14:00 EST", 500);
    addToConsole("Nmap scan report for " + target + " (93.184.216.34)", 1500);
    addRawOutput("Host is up (0.0023s latency).", 1600);
    addRawOutput("Not shown: 65532 closed tcp ports (reset)", 1700);
    addRawOutput("PORT   STATE SERVICE VERSION", 1800);
    addRawOutput("22/tcp open  ssh     OpenSSH 8.2p1 Ubuntu", 2000);
    addRawOutput("80/tcp open  http    Apache httpd 2.4.41 ((Ubuntu))", 2200);
    addRawOutput("443/tcp open ssl/http Apache httpd 2.4.41", 2400);
    addToConsole("Nmap done: 1 IP address (1 host up) scanned in 3.45 seconds", 3000);
    
    setTimeout(() => setIsScanning(false), 3100);
  };

  const runSublist3r = () => {
    if (isScanning) return;
    setIsScanning(true);
    setConsoleOutput(["root@kali:~# python3 sublist3r.py -d " + target]);
    
    addRawOutput(`
                 ____        _     _ _     _   _____
                / ___| _   _| |__ | (_)___| |_|___ / _ __
                \\___ \\| | | | '_ \\| | / __| __| |_ \\| '__|
                 ___) | |_| | |_) | | \\__ \\ |_ ___) | |
                |____/ \\__,_|_.__/|_|_|___/\\__|____/|_|
    `, 500);
    
    addToConsole("Enumerating subdomains for " + target, 1000);
    addRawOutput("[-] Searching now in Baidu..", 1200);
    addRawOutput("[-] Searching now in Yahoo..", 1400);
    addRawOutput("[-] Searching now in Google..", 1600);
    addRawOutput("[-] Searching now in Bing..", 1800);
    
    addRawOutput("[+] Found: mail." + target, 2200);
    addRawOutput("[+] Found: dev." + target, 2400);
    addRawOutput("[+] Found: admin." + target, 2600);
    addRawOutput("[+] Found: api." + target, 2800);
    
    addToConsole("Total Unique Subdomains Found: 4", 3000);
    setTimeout(() => setIsScanning(false), 3100);
  };

  const runDirb = () => {
    if (isScanning) return;
    setIsScanning(true);
    setConsoleOutput(["root@kali:~# dirb http://" + target]);
    
    addRawOutput("-----------------", 500);
    addRawOutput("DIRB v2.22", 600);
    addRawOutput("By The Dark Raver", 700);
    addRawOutput("-----------------", 800);
    
    addRawOutput("START_TIME: Fri Mar 21 14:05:00 2024", 1000);
    addRawOutput("URL_BASE: http://" + target + "/", 1100);
    addRawOutput("WORDLIST_FILES: /usr/share/dirb/wordlists/common.txt", 1200);
    
    addRawOutput("GENERATED WORDS: 4612", 1500);
    addRawOutput("Scanning URL: http://" + target + "/", 1600);
    
    addRawOutput("+ http://" + target + "/index.html (CODE:200|SIZE:1234)", 2000);
    addRawOutput("+ http://" + target + "/robots.txt (CODE:200|SIZE:45)", 2200);
    addRawOutput("+ http://" + target + "/admin (CODE:403|SIZE:0)", 2500);
    addRawOutput("+ http://" + target + "/uploads (CODE:200|SIZE:0) [DIRECTORY]", 2800);
    
    addToConsole("DOWNLOADED: 4612 - FOUND: 4", 3200);
    setTimeout(() => setIsScanning(false), 3300);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
           <h1 className="text-3xl font-bold tracking-tight">Reconnaissance Lab</h1>
           <p className="text-muted-foreground mt-2 max-w-2xl">
             Simulate standard industry tools used for information gathering.
             These tools help security researchers identify attack surfaces.
           </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-4">
             <Card>
               <CardHeader>
                 <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">Target Configuration</CardTitle>
               </CardHeader>
               <CardContent>
                 <div className="flex gap-2">
                   <Input 
                     value={target} 
                     onChange={(e) => setTarget(e.target.value)}
                     className="font-mono bg-muted/50"
                   />
                 </div>
               </CardContent>
             </Card>

             <Card className="hover:border-primary/50 transition-colors cursor-pointer" onClick={runNmap}>
               <CardHeader className="pb-2">
                 <CardTitle className="flex items-center gap-2">
                   <Server className="h-5 w-5 text-blue-500" />
                   Port Scanning (Nmap)
                 </CardTitle>
               </CardHeader>
               <CardContent>
                 <p className="text-sm text-muted-foreground">
                   Identifies open ports and running services on the target server.
                 </p>
                 <Button variant="outline" className="w-full mt-4" disabled={isScanning}>Run Scan</Button>
               </CardContent>
             </Card>

             <Card className="hover:border-primary/50 transition-colors cursor-pointer" onClick={runSublist3r}>
               <CardHeader className="pb-2">
                 <CardTitle className="flex items-center gap-2">
                   <Globe className="h-5 w-5 text-green-500" />
                   Subdomain Enum
                 </CardTitle>
               </CardHeader>
               <CardContent>
                 <p className="text-sm text-muted-foreground">
                   Finds hidden subdomains (dev., test., etc.) that might be less secure.
                 </p>
                 <Button variant="outline" className="w-full mt-4" disabled={isScanning}>Run Enum</Button>
               </CardContent>
             </Card>

             <Card className="hover:border-primary/50 transition-colors cursor-pointer" onClick={runDirb}>
               <CardHeader className="pb-2">
                 <CardTitle className="flex items-center gap-2">
                   <Search className="h-5 w-5 text-orange-500" />
                   Directory Brute Force
                 </CardTitle>
               </CardHeader>
               <CardContent>
                 <p className="text-sm text-muted-foreground">
                   Discovers hidden directories and files using a wordlist.
                 </p>
                 <Button variant="outline" className="w-full mt-4" disabled={isScanning}>Run Dirb</Button>
               </CardContent>
             </Card>
          </div>

          <div className="lg:col-span-2">
             <Card className="h-full bg-[#0d1117] border-slate-800 flex flex-col">
               <div className="flex items-center gap-2 px-4 py-3 bg-slate-900 border-b border-slate-800">
                 <Terminal className="h-4 w-4 text-slate-400" />
                 <span className="text-xs font-mono text-slate-400">root@kali: ~</span>
               </div>
               <ScrollArea className="flex-1 p-4 font-mono text-sm">
                 <div ref={scrollRef} className="space-y-1">
                   {consoleOutput.map((line, i) => (
                     <div key={i} className="text-green-500/90 whitespace-pre-wrap break-all">
                       {line}
                     </div>
                   ))}
                   {isScanning && (
                     <div className="text-green-500/90 animate-pulse">_</div>
                   )}
                 </div>
               </ScrollArea>
             </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
