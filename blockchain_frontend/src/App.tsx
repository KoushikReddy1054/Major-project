import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import Verify from "./pages/Verify";
import Registry from "./pages/Registry";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import { useWeb3 } from "@/context/Web3Context";

const queryClient = new QueryClient();

export default function App() {
  const { isConnected, account, disconnectWallet } = useWeb3();

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route
              path="/"
              element={
                isConnected ? <Navigate to="/dashboard" /> : <Login />
              }
            />

            <Route
              path="/dashboard"
              element={
                isConnected ? (
                  <Dashboard
                    walletAddress={account}
                    onDisconnect={disconnectWallet}
                  />
                ) : (
                  <Navigate to="/" />
                )
              }
            />

            <Route
              path="/upload"
              element={
                isConnected ? (
                  <Upload
                    walletAddress={account}
                    onDisconnect={disconnectWallet}
                  />
                ) : (
                  <Navigate to="/" />
                )
              }
            />

            <Route
              path="/verify"
              element={
                isConnected ? (
                  <Verify
                    walletAddress={account}
                    onDisconnect={disconnectWallet}
                  />
                ) : (
                  <Navigate to="/" />
                )
              }
            />

            <Route
              path="/registry"
              element={
                isConnected ? (
                  <Registry
                    walletAddress={account}
                    onDisconnect={disconnectWallet}
                  />
                ) : (
                  <Navigate to="/" />
                )
              }
            />

            <Route
              path="/profile"
              element={
                isConnected ? (
                  <Profile
                    walletAddress={account}
                    onDisconnect={disconnectWallet}
                  />
                ) : (
                  <Navigate to="/" />
                )
              }
            />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
