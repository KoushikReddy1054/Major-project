import { useState } from "react";
import {
  Upload as UploadIcon,
  File,
  Image,
  Video,
  FileText,
  Check,
  Loader2,
  X,
} from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";
import { HashDisplay } from "@/components/ui/HashDisplay";
import { Input } from "@/components/ui/input";
import { useWeb3 } from "@/context/Web3Context";
import { uploadEvidenceToBlockchain } from "@/services/evidenceService";
import { extractMetadata, FileMetadata } from "@/ai/metadataExtractor";
import {
  detectMetadataAnomalies,
  AnomalyResult,
} from "@/ai/metadataAnomalyDetector";

type UploadStep = "select" | "hashing" | "confirm" | "uploading" | "complete";

export default function Upload({
  walletAddress,
  onDisconnect,
}: {
  walletAddress: string;
  onDisconnect: () => void;
}) {
  const { isConnected, role, provider } = useWeb3();

  if (!isConnected || !provider || !role) {
    return (
      <AppLayout walletAddress={walletAddress} onDisconnect={onDisconnect}>
        <GlassCard className="text-center p-12">
          <p>Please connect wallet and select role.</p>
        </GlassCard>
      </AppLayout>
    );
  }

  const [step, setStep] = useState<UploadStep>("select");
  const [file, setFile] = useState<File | null>(null);
  const [evidenceId, setEvidenceId] = useState("");
  const [hash, setHash] = useState("");
  const [txHash, setTxHash] = useState("");
  const [metadata, setMetadata] = useState<FileMetadata | null>(null);
  const [aiResult, setAiResult] = useState<AnomalyResult | null>(null);

  const getFileIcon = (type: string) => {
    if (type.startsWith("image/")) return Image;
    if (type.startsWith("video/")) return Video;
    if (type.includes("pdf")) return FileText;
    return File;
  };

  const generateSHA256 = async (file: File): Promise<string> => {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  };

  const handleFileSelect = async (selectedFile: File) => {
    setFile(selectedFile);
    setStep("hashing");

    const meta = await extractMetadata(selectedFile);
    setMetadata(meta);

    const ai = detectMetadataAnomalies(meta, Date.now());
    setAiResult(ai);

    const generatedHash = await generateSHA256(selectedFile);
    setHash(generatedHash);

    setStep("confirm");
  };

  const handleUpload = async () => {
    if (!evidenceId) {
      alert("Evidence ID is required");
      return;
    }

    setStep("uploading");

    try {
      const tx = await uploadEvidenceToBlockchain(
        provider,
        evidenceId,
        hash,
        role
      );
      setTxHash(tx);
      setStep("complete");
    } catch (err) {
      console.error(err);
      alert("Blockchain upload failed");
      setStep("confirm");
    }
  };

  const reset = () => {
    setStep("select");
    setFile(null);
    setHash("");
    setEvidenceId("");
    setTxHash("");
    setMetadata(null);
    setAiResult(null);
  };

  const FileIcon = file ? getFileIcon(file.type) : File;

  return (
    <AppLayout walletAddress={walletAddress} onDisconnect={onDisconnect}>
      <h1 className="text-3xl font-bold mb-6">
        Upload <span className="neon-text">Evidence</span>
      </h1>

      {step === "select" && (
        <GlassCard>
          <div
            className="border-2 border-dashed p-10 text-center cursor-pointer"
            onClick={() => document.getElementById("file")?.click()}
          >
            <input
              id="file"
              type="file"
              hidden
              onChange={(e) =>
                e.target.files && handleFileSelect(e.target.files[0])
              }
            />
            <UploadIcon className="mx-auto mb-4 w-12 h-12" />
            <p>Select evidence file</p>
          </div>
        </GlassCard>
      )}

      {step === "hashing" && (
        <GlassCard className="text-center p-10">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" />
          <p>Generating SHA-256 hash…</p>
        </GlassCard>
      )}

      {step === "confirm" && file && metadata && aiResult && (
        <GlassCard>
          <div className="flex items-center gap-3 mb-4">
            <FileIcon className="w-6 h-6" />
            <span>{file.name}</span>
            <Button size="icon" variant="ghost" onClick={reset}>
              <X />
            </Button>
          </div>

          <HashDisplay hash={hash} label="SHA-256 Hash" />

          <div className="mt-4 text-sm space-y-1">
            <div>Type: {metadata.fileType}</div>
            <div>Size: {metadata.fileSizeKB} KB</div>
            <div>Modified: {metadata.modifiedAt}</div>
            <div className="font-semibold mt-2">
              AI Verdict: {aiResult.verdict} ({aiResult.confidence})
            </div>
            {aiResult.reasons.map((r, i) => (
              <div key={i} className="text-muted-foreground">
                • {r}
              </div>
            ))}
          </div>

          <Input
            className="mt-4"
            placeholder="Enter Evidence ID (same for all domains)"
            value={evidenceId}
            onChange={(e) => setEvidenceId(e.target.value)}
          />

          <Button className="mt-6 w-full" onClick={handleUpload}>
            Upload Evidence to Blockchain
          </Button>
        </GlassCard>
      )}

      {step === "complete" && (
        <GlassCard className="text-center">
          <Check className="w-12 h-12 mx-auto text-success mb-4" />
          <p className="mb-4">Evidence stored on blockchain</p>
          <HashDisplay hash={txHash} label="Transaction Hash" />
          <Button className="mt-4" onClick={reset}>
            Upload Another
          </Button>
        </GlassCard>
      )}
    </AppLayout>
  );
}
