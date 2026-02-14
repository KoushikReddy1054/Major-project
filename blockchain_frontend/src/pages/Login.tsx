import { Wallet, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ROLES } from "@/config/roles";
import { useWeb3 } from "@/context/Web3Context";

export default function Login() {
  const navigate = useNavigate();
  const { connectWallet, setRole, role } = useWeb3();

  const handleConnect = async () => {
    if (!role) {
      alert("Please select your role");
      return;
    }
    await connectWallet();
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="glass-card p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-6 neon-text">
          ChainProof
        </h1>

        <div className="mb-6">
          <label className="text-sm">Select Authority Role</label>
          <select
            className="w-full mt-2 p-2 rounded bg-muted border"
            value={role ?? ""}
            onChange={(e) => setRole(e.target.value as any)}
          >
            <option value="">-- Select Role --</option>
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        <Button onClick={handleConnect} className="w-full">
          <Wallet className="w-4 h-4" />
          Connect Wallet
          <ChevronRight className="w-4 h-4 ml-auto" />
        </Button>
      </div>
    </div>
  );
}
