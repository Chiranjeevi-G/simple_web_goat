import React, { useState } from 'react';
import { Link, useLocation } from "wouter";
import { 
  ShieldAlert, 
  ShieldCheck, 
  Terminal, 
  Search, 
  Database, 
  Globe, 
  LayoutDashboard,
  Menu,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "XSS Vulnerability", icon: Terminal, href: "/xss" },
  { label: "SQL Injection", icon: Database, href: "/sqli" },
  { label: "DNS Resolution", icon: Globe, href: "/dns" },
  { label: "Reconnaissance", icon: Search, href: "/recon" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const NavContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-sidebar-border">
        <Link href="/">
          <div className="flex items-center gap-2 font-bold text-xl text-primary cursor-pointer hover:opacity-80 transition-opacity">
            <ShieldCheck className="h-6 w-6" />
            <span>SecLab</span>
          </div>
        </Link>
      </div>
      <ScrollArea className="flex-1 py-4">
        <nav className="px-4 space-y-2">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-md transition-colors cursor-pointer text-sm font-medium",
                  location === item.href
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
                onClick={() => setIsMobileOpen(false)}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </div>
            </Link>
          ))}
        </nav>
      </ScrollArea>
      <div className="p-4 border-t border-sidebar-border">
        <div className="bg-sidebar-accent/50 p-4 rounded-md border border-sidebar-border">
          <p className="text-xs text-muted-foreground font-mono">
            Environment: <span className="text-success">Simulated</span>
          </p>
          <p className="text-xs text-muted-foreground mt-1 font-mono">
            Backend: <span className="text-muted-foreground">Mocked</span>
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 border-r border-sidebar-border bg-sidebar shrink-0">
        <NavContent />
      </aside>

      {/* Mobile Sidebar */}
      <div className="md:hidden absolute top-4 left-4 z-50">
        <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="md:hidden bg-background">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72 bg-sidebar border-r border-sidebar-border">
             <NavContent />
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-auto relative">
        <div className="h-full w-full max-w-7xl mx-auto p-4 md:p-8 lg:p-10">
          {children}
        </div>
      </main>
    </div>
  );
}
