import Btn from "@/components/ui/Btn";

interface DangerZoneCardProps {
  onDeleteClick: () => void;
}

export default function DangerZoneCard({ onDeleteClick }: DangerZoneCardProps) {
  return (
    <div className="rounded-3xl border border-[#fca5a5] bg-white p-5 sm:p-6 space-y-3">
      <h2 className="text-sm font-bold text-text-ink">Danger zone</h2>
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-0.5 ">
          <p className="text-sm font-medium text-text-ink">
            Delete attendance data older than one year
          </p>
          <p className="text-xs text-text-sub">
            This can’t be undone, and it’s recorded in the audit log.
          </p>
        </div>
        <div className="w-1/4">
          <Btn
            type="secondary"
            LinkLabel="Delete data"
            onClick={onDeleteClick}
          />
        </div>
      </div>
    </div>
  );
}
