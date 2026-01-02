import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Shield, ShieldAlert, Database, Globe, Lock, Search, ArrowRight } from "lucide-react";

export function Home() {
  const demos = [
    {
      title: "Cross-Site Scripting (XSS)",
      description: "Understand how attackers inject malicious scripts into trusted websites.",
      icon: ShieldAlert,
      href: "/xss",
      difficulty: "Easy",
      color: "text-red-500",
    },
    {
      title: "SQL Injection (SQLi)",
      description: "Learn how to manipulate database queries to bypass authentication.",
      icon: Database,
      href: "/sqli",
      difficulty: "Medium",
      color: "text-orange-500",
    },
    {
      title: "DNS & Networking",
      description: "Visualizing the hidden infrastructure of the internet.",
      icon: Globe,
      href: "/dns",
      difficulty: "Concept",
      color: "text-blue-500",
    },
    {
      title: "Reconnaissance",
      description: "Explore the tools used to gather intelligence on targets.",
      icon: Search,
      href: "/recon",
      difficulty: "Info",
      color: "text-purple-500",
    },
  ];

  return (
    <Layout>
      <div className="space-y-10 animate-in fade-in duration-700">
        {/* Hero Section */}
        <section className="text-center space-y-4 py-10">
          <Badge variant="outline" className="mb-4 bg-primary/10 text-primary border-primary/20 px-4 py-1">
            Interactive Security Lab
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/60">
            Learn Security by <span className="text-primary">Breaking It</span>
          </h1>
          <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto">
            A visual, interactive environment to demonstrate web vulnerabilities and secure coding practices.
          </p>
          <div className="flex justify-center gap-4 pt-4">
            <Link href="/xss">
              <Button size="lg" className="h-12 px-8">
                Start Learning <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>

        {/* Demos Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {demos.map((demo) => (
            <Link key={demo.href} href={demo.href}>
              <Card className="h-full hover:border-primary/50 transition-colors cursor-pointer group relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <div className={`p-2 rounded-lg bg-card border ${demo.color} bg-opacity-10`}>
                      <demo.icon className={`h-6 w-6 ${demo.color}`} />
                    </div>
                    <Badge variant="secondary" className="font-mono text-xs">
                      {demo.difficulty}
                    </Badge>
                  </div>
                  <CardTitle className="group-hover:text-primary transition-colors">
                    {demo.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    {demo.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </Link>
          ))}
        </section>

        {/* Stats / Info */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 py-8">
          <div className="p-6 rounded-lg bg-muted/30 border border-border/50 text-center space-y-2">
            <h3 className="text-3xl font-bold font-mono text-primary">0%</h3>
            <p className="text-sm text-muted-foreground">Real Risk</p>
          </div>
          <div className="p-6 rounded-lg bg-muted/30 border border-border/50 text-center space-y-2">
            <h3 className="text-3xl font-bold font-mono text-primary">100%</h3>
            <p className="text-sm text-muted-foreground">Browser Based</p>
          </div>
          <div className="p-6 rounded-lg bg-muted/30 border border-border/50 text-center space-y-2">
            <h3 className="text-3xl font-bold font-mono text-primary">4+</h3>
            <p className="text-sm text-muted-foreground">Interactive Modules</p>
          </div>
        </section>
      </div>
    </Layout>
  );
}
