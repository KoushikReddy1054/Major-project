import { motion } from "framer-motion";
import {
  User,
  Wallet,
  Shield,
  Activity,
  LogOut,
  Copy,
  Check,
  ExternalLink,
  Clock,
  FileCheck,
  Link as LinkIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/StatCard";
import { useWeb3 } from "@/context/Web3Context";
import { fetchEvidenceRegistry } from "@/services/registryService";
import { ethers } from "ethers";

interface ProfileProps {
  walletAddress: string;
  onDisconnect: () => void;
}

export default function Profile({ walletAddress, onDisconnect }: ProfileProps) {
  const { provider } = useWeb3();

  const [copied, setCopied] = useState(false);

  // 🔹 REAL DATA STATES
  const [totalUploads, setTotalUploads] = useState(0);
  const [verifications, setVerifications] = useState(0);
  const [lastActive, setLastActive] = useState("—");
  const [balance, setBalance] = useState("0.0");
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    if (!provider || !walletAddress) return;

    const loadProfileData = async () => {
      const registry = await fetchEvidenceRegistry(provider);

      let uploads = 0;
      let verifiedCount = 0;
      let latestTimestamp = 0;
      const activity: any[] = [];

      Object.values(registry).forEach((records: any[]) => {
        uploads += records.length;

        if (records.length === 3) verifiedCount++;

        records.forEach((r) => {
          if (r.timestamp > latestTimestamp) {
            latestTimestamp = r.timestamp;
          }

          if (r.uploader.toLowerCase() === walletAddress.toLowerCase()) {
            activity.push({
              action: "Uploaded evidence",
              id: r.evidenceId,
              time: new Date(r.timestamp * 1000).toLocaleString("en-IN"),
            });
          }
        });
      });

      const walletBalance = await provider.getBalance(walletAddress);

      setTotalUploads(uploads);
      setVerifications(verifiedCount);
      setBalance(Number(ethers.utils.formatEther(walletBalance)).toFixed(4));
      setLastActive(
        latestTimestamp
          ? new Date(latestTimestamp * 1000).toLocaleString("en-IN")
          : "—"
      );

      setRecentActivity(activity.slice(-5).reverse());
    };

    loadProfileData();
  }, [provider, walletAddress]);

  return (
    <AppLayout walletAddress={walletAddress} onDisconnect={onDisconnect}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold font-display mb-2">
          Wallet <span className="neon-text">Profile</span>
        </h1>
        <p className="text-muted-foreground">
          Manage your connected wallet and view activity
        </p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Profile Card */}
        <div className="lg:col-span-2 space-y-6">
          <GlassCard variant="gradient">
            <div className="flex flex-col md:flex-row items-start gap-6">
              <div className="relative">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                  <User className="w-12 h-12 text-primary-foreground" />
                </div>
                <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-success flex items-center justify-center border-4 border-background">
                  <Check className="w-4 h-4 text-success-foreground" />
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-xl font-bold font-display">
                    Connected Wallet
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-success/20 text-success text-xs font-medium">
                    Active
                  </span>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <code className="font-mono text-sm text-muted-foreground break-all">
                    {walletAddress}
                  </code>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={handleCopy}
                  >
                    {copied ? (
                      <Check className="w-3 h-3 text-success" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm">
                    <ExternalLink className="w-3 h-3" />
                    View on Etherscan
                  </Button>
                  <Button variant="destructive" size="sm" onClick={onDisconnect}>
                    <LogOut className="w-3 h-3" />
                    Disconnect Wallet
                  </Button>
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-4">
            <StatCard
              title="Total Uploads"
              value={totalUploads}
              icon={FileCheck}
              variant="primary"
            />
            <StatCard
              title="Verifications"
              value={verifications}
              icon={Shield}
              variant="success"
            />
            <StatCard
              title="Last Active"
              value={lastActive}
              icon={Clock}
            />
          </div>

          {/* Recent Activity */}
          <GlassCard>
            <h3 className="text-lg font-semibold font-display mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Recent Activity
            </h3>

            <div className="space-y-3">
              {recentActivity.length === 0 && (
                <div className="text-sm text-muted-foreground">
                  No recent activity
                </div>
              )}

              {recentActivity.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/30"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <span className="text-sm">{item.action}</span>
                    <code className="font-mono text-xs text-primary">
                      {item.id}
                    </code>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {item.time}
                  </span>
                </motion.div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <GlassCard>
            <h3 className="text-lg font-semibold font-display mb-4 flex items-center gap-2">
              <LinkIcon className="w-5 h-5 text-primary" />
              Network
            </h3>
            <div className="space-y-4">
              <div>
                <span className="text-xs text-muted-foreground uppercase">
                  Connected To
                </span>
                <div className="flex items-center gap-2 mt-1">
                  <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                  <span className="font-medium">Sepolia Testnet</span>
                </div>
              </div>
              <div>
                <span className="text-xs text-muted-foreground uppercase">
                  Chain ID
                </span>
                <p className="font-mono text-lg text-primary">11155111</p>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <h3 className="text-lg font-semibold font-display mb-4 flex items-center gap-2">
              <Wallet className="w-5 h-5 text-primary" />
              Balance
            </h3>
            <div className="text-center py-4">
              <p className="text-4xl font-bold font-display neon-text">
                {balance} <span className="text-lg">ETH</span>
              </p>
            </div>
          </GlassCard>
        </div>
      </div>
    </AppLayout>
  );
}
