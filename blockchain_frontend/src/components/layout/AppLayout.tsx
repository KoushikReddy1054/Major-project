import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Upload,
  Shield,
  FileSearch,
  User,
  LogOut,
  Menu,
  X,
  Link as LinkIcon,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface AppLayoutProps {
  children: React.ReactNode;
  walletAddress?: string;
  onDisconnect?: () => void;
}

const navItems = [
  { path: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { path: "/upload", icon: Upload, label: "Upload Evidence" },
  { path: "/verify", icon: Shield, label: "Verify Evidence" },
  { path: "/registry", icon: FileSearch, label: "Evidence Registry" },
  { path: "/profile", icon: User, label: "Profile" },
];

export function AppLayout({ children, walletAddress, onDisconnect }: AppLayoutProps) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const shortenAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="min-h-screen cyber-grid">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-border/50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <LinkIcon className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="absolute -inset-1 rounded-lg bg-gradient-to-br from-primary to-secondary opacity-30 blur-sm -z-10" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold font-display neon-text">ChainProof</h1>
              <p className="text-xs text-muted-foreground">Evidence Verification</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path}>
                  <Button
                    variant={isActive ? "cyber" : "ghost"}
                    size="sm"
                    className={isActive ? "border-primary" : ""}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </nav>

          {/* Wallet Info & Mobile Menu */}
          <div className="flex items-center gap-3">
            {walletAddress && (
              <div className="hidden md:flex items-center gap-3">
                <div className="glass-card px-3 py-1.5 rounded-lg flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                  <span className="font-mono text-sm text-muted-foreground">
                    {shortenAddress(walletAddress)}
                  </span>
                </div>
                <Button variant="ghost" size="icon" onClick={onDisconnect}>
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="fixed top-16 left-0 right-0 z-40 glass-card border-b border-border/50 lg:hidden"
        >
          <nav className="container mx-auto px-4 py-4 flex flex-col gap-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button
                    variant={isActive ? "cyber" : "ghost"}
                    className="w-full justify-start"
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
            {walletAddress && (
              <>
                <div className="h-px bg-border my-2" />
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm text-muted-foreground">
                    {shortenAddress(walletAddress)}
                  </span>
                  <Button variant="ghost" size="sm" onClick={onDisconnect}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Disconnect
                  </Button>
                </div>
              </>
            )}
          </nav>
        </motion.div>
      )}

      {/* Main Content */}
      <main className="pt-20 pb-8 min-h-screen">
        <div className="container mx-auto px-4">{children}</div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-6">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" />
              <span>Blockchain stores proof, not files</span>
            </div>
            <div className="flex items-center gap-2">
              <span>Verification does not modify blockchain</span>
            </div>
            <div className="text-xs">
              © 2024 ChainProof. Forensics-grade evidence verification.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
