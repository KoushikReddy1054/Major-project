import { motion } from "framer-motion";
import {
  FileCheck,
  FileX,
  Upload,
  Clock,
  TrendingUp,
  Shield,
  Activity,
  Link as LinkIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatCard } from "@/components/ui/StatCard";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Link } from "react-router-dom";
import { useWeb3 } from "@/context/Web3Context";
import { fetchEvidenceRegistry } from "@/services/registryService";
import { crossDomainVerify } from "@/utils/crossDomainVerify";

interface DashboardProps {
  walletAddress: string;
  onDisconnect: () => void;
}

export default function Dashboard({
  walletAddress,
  onDisconnect,
}: DashboardProps) {
  const { provider } = useWeb3();

  const [stats, setStats] = useState({
    total: 0,
    verified: 0,
    tampered: 0,
    pending: 0,
  });

  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    if (!provider) return;

    async function loadDashboard() {
      const registry = await fetchEvidenceRegistry(provider);

      let total = 0;
      let verified = 0;
      let tampered = 0;
      let pending = 0;

      const recent: any[] = [];

      Object.entries(registry).forEach(([evidenceId, records]) => {
        total++;

        const verification = crossDomainVerify(records);
        const hasMismatch = verification.some(
          (v) => v.status === "MISMATCH"
        );
        const hasMissing = verification.some(
          (v) => v.status === "MISSING"
        );

        if (hasMismatch) tampered++;
        else if (hasMissing) pending++;
        else verified++;

        // Latest record for recent activity
        const latest = [...records].sort(
          (a, b) => b.timestamp - a.timestamp
        )[0];

        recent.push({
          id: evidenceId,
          hash: latest.evidenceHash,
          status: hasMismatch ? "tampered" : "authentic",
          timestamp: new Date(latest.timestamp * 1000).toLocaleString(),
          type: latest.domain,
        });
      });

      setStats({ total, verified, tampered, pending });

      setRecentActivity(
        recent.sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1)).slice(0, 5)
      );
    }

    loadDashboard();
  }, [provider]);

  return (
    <AppLayout walletAddress={walletAddress} onDisconnect={onDisconnect}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold font-display mb-2">
          Evidence <span className="neon-text">Command Center</span>
        </h1>
        <p className="text-muted-foreground">
          Monitor your blockchain-verified digital evidence
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Evidence"
          value={stats.total.toString()}
          icon={FileCheck}
          variant="primary"
          delay={0.1}
        />
        <StatCard
          title="Verified"
          value={stats.verified.toString()}
          icon={Shield}
          variant="success"
          delay={0.2}
        />
        <StatCard
          title="Tampered Detected"
          value={stats.tampered.toString()}
          icon={FileX}
          variant="destructive"
          delay={0.3}
        />
        <StatCard
          title="Pending"
          value={stats.pending.toString()}
          icon={Clock}
          variant="warning"
          delay={0.4}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <GlassCard className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold font-display flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Recent Activity
            </h2>
            <Link to="/registry">
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </Link>
          </div>

          <div className="space-y-4">
            {recentActivity.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="flex items-center gap-4 p-4 rounded-lg bg-muted/30 border border-border/30 hover:border-primary/30 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-sm text-primary">
                      {item.id}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      • {item.type}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-muted-foreground truncate">
                    {item.hash}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={item.status} size="sm" />
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {item.timestamp}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </GlassCard>

        {/* Quick Actions & Info */}
        <div className="space-y-6">
          <GlassCard>
            <h2 className="text-xl font-semibold font-display mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Quick Actions
            </h2>
            <div className="space-y-3">
              <Link to="/upload" className="block">
                <Button variant="cyber" className="w-full justify-start">
                  <Upload className="w-4 h-4" />
                  Upload New Evidence
                </Button>
              </Link>
              <Link to="/verify" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <Shield className="w-4 h-4" />
                  Verify Evidence
                </Button>
              </Link>
            </div>
          </GlassCard>

          <GlassCard>
            <h2 className="text-xl font-semibold font-display mb-4 flex items-center gap-2">
              <LinkIcon className="w-5 h-5 text-primary" />
              Blockchain Info
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-muted-foreground uppercase tracking-wider">
                  Network
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <span className="w-2 h-2 rounded-full bg-success" />
                  <span className="font-medium">Sepolia Testnet</span>
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground uppercase tracking-wider">
                  Gas Usage
                </label>
                <p className="font-mono text-sm">Dynamic</p>
              </div>
            </div>
          </GlassCard>

          <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
            <div className="flex gap-3">
              <Shield className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-primary mb-1">
                  Security Notice
                </p>
                <p className="text-muted-foreground text-xs">
                  All evidence hashes are cryptographically secured. Files
                  are never stored on the blockchain.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
