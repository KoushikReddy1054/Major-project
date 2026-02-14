import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface AuditRecord {
  evidenceId: string;
  domain: string;
  evidenceHash: string;
  uploader: string;
  timestampFormatted: string;
  status: "MATCH" | "MISMATCH" | "MISSING";
}

export function AuditModal({
  open,
  onClose,
  record,
}: {
  open: boolean;
  onClose: () => void;
  record: AuditRecord | null;
}) {
  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Evidence Audit Trail</DialogTitle>
        </DialogHeader>

        <div className="space-y-3 text-sm">
          <div>
            <span className="font-semibold">Evidence ID:</span>{" "}
            {record.evidenceId}
          </div>

          <div>
            <span className="font-semibold">Domain:</span>{" "}
            {record.domain}
          </div>

          <div>
            <span className="font-semibold">Hash:</span>
            <div className="break-all">{record.evidenceHash}</div>
          </div>

          <div>
            <span className="font-semibold">Uploader:</span>
            <div className="break-all">{record.uploader}</div>
          </div>

          <div>
            <span className="font-semibold">Timestamp:</span>{" "}
            {record.timestampFormatted}
          </div>

          <div>
            <span className="font-semibold">Verification Status:</span>{" "}
            <span
              className={
                record.status === "MATCH"
                  ? "text-green-500"
                  : record.status === "MISMATCH"
                  ? "text-red-500"
                  : "text-yellow-500"
              }
            >
              {record.status}
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
