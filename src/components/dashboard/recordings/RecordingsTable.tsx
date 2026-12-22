import { Video } from "lucide-react";
import RecordingUploadBadge from "@/components/dashboard/recordings/RecordingUploadBadge";
import type { RecordingItem } from "@/types/dashboard/recordings";
import Btn from "@/components/ui/Btn";

interface RecordingsTableProps {
  items: RecordingItem[];
  onRetryUpload: (id: string) => void;
  onOpenInDrive: (item: RecordingItem) => void;
}

export default function RecordingsTable({
  items,
  onRetryUpload,
  onOpenInDrive,
}: RecordingsTableProps) {
  return (
    <div className="rounded-3xl border border-[#e8ecf5] bg-white p-3 sm:p-4">
      <div className="overflow-x-auto">
        <table className="w-full min-w-195 border-collapse text-left">
          <thead>
            <tr className="bg-[#f8fafc] text-xs font-medium text-text-sub">
              <th className="py-3 px-4 rounded-l-xl">Session</th>
              <th className="py-3 px-3">Host</th>
              <th className="py-3 px-3">Duration</th>
              <th className="py-3 px-3">Size</th>
              <th className="py-3 px-3">Upload</th>
              <th className="py-3 px-4 rounded-r-xl text-right" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef2f7]">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-[#fafcff]">
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-[#eff6ff] text-[#2563eb] flex items-center justify-center shrink-0">
                      <Video className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-text-ink">
                        {item.sessionTitle}
                      </p>
                      <p className="text-[11px] text-text-sub">
                        {item.dateLabel}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="py-3.5 px-3 text-xs text-text-ink whitespace-nowrap">
                  {item.host}
                </td>
                <td className="py-3.5 px-3 text-xs text-text-sub tabular-nums whitespace-nowrap">
                  {item.duration}
                </td>
                <td className="py-3.5 px-3 text-xs text-text-sub tabular-nums whitespace-nowrap">
                  {item.size}
                </td>
                <td className="py-3.5 px-3">
                  <RecordingUploadBadge item={item} />
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  {item.status === "uploaded" && (
                    <Btn
                      type="secondary"
                      LinkLabel="Open in Drive"
                      LinkTo={item.driveUrl || "#"}
                      onClick={() => onOpenInDrive(item)}
                      width="w-auto px-4"
                    />
                  )}

                  {item.status === "failed" && (
                    <Btn
                      type="main"
                      label="Retry upload"
                      onClick={() => onRetryUpload(item.id)}
                      width="w-auto px-4"
                    />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}