import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface AIPrediction {
  verdict: string;
  confidence: number;
  reasons: string[];
}

export function AIPredictionModal({
  open,
  onClose,
  result,
}: {
  open: boolean;
  onClose: () => void;
  result: AIPrediction | null;
}) {
  if (!result) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>AI Integrity Assessment</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          <div>
            <span className="font-semibold">AI Verdict:</span>{" "}
            <span
              className={
                result.verdict === "CLEAN"
                  ? "text-green-500"
                  : result.verdict === "WARNING"
                  ? "text-yellow-500"
                  : "text-red-500"
              }
            >
              {result.verdict}
            </span>
          </div>

          <div>
            <span className="font-semibold">Confidence:</span>{" "}
            {result.confidence}%
          </div>

          <div>
            <span className="font-semibold">
              Explanation (Court-Friendly):
            </span>
            <ul className="list-disc ml-5 mt-2 space-y-1">
              {result.reasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>

          <div className="text-xs text-muted-foreground pt-2">
            This AI analysis supplements blockchain verification and does not
            overwrite cryptographic integrity.
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
