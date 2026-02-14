import { createContext, useContext, useEffect, useState } from "react";
import { ethers } from "ethers";
import type { UserRole } from "@/config/roles";

interface Web3ContextType {
  account: string;
  isConnected: boolean;
  role: UserRole | null;
  setRole: (role: UserRole) => void;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  provider: ethers.providers.Web3Provider | null;
}

const Web3Context = createContext<Web3ContextType | null>(null);

export const Web3Provider = ({ children }: { children: React.ReactNode }) => {
  const [account, setAccount] = useState("");
  const [provider, setProvider] =
    useState<ethers.providers.Web3Provider | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);

  const isConnected = Boolean(account);

  const connectWallet = async () => {
    const ethereum = (window as any).ethereum;
    if (!ethereum) {
      alert("MetaMask is not installed");
      return;
    }

    // ✅ ethers v5 correct provider
    const web3Provider = new ethers.providers.Web3Provider(ethereum);

    // 🔥 THIS LINE TRIGGERS METAMASK POPUP
    const accounts = await web3Provider.send("eth_requestAccounts", []);

    setProvider(web3Provider);
    setAccount(accounts[0]);
  };

  const disconnectWallet = () => {
    setAccount("");
    setProvider(null);
    setRole(null);
  };

  useEffect(() => {
    const autoConnect = async () => {
      const ethereum = (window as any).ethereum;
      if (!ethereum) return;

      const web3Provider = new ethers.providers.Web3Provider(ethereum);
      const accounts = await web3Provider.listAccounts();

      if (accounts.length > 0) {
        setProvider(web3Provider);
        setAccount(accounts[0]);
      }
    };

    autoConnect();
  }, []);

  return (
    <Web3Context.Provider
      value={{
        account,
        isConnected,
        role,
        setRole,
        connectWallet,
        disconnectWallet,
        provider,
      }}
    >
      {children}
    </Web3Context.Provider>
  );
};

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error("useWeb3 must be used within Web3Provider");
  }
  return context;
};
