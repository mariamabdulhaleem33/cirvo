import { useState } from "react";
import { X } from "lucide-react";
import { ACCESS_LINK_DESTINATIONS } from "@/constants/dashboard/admin/accessLinksData";
import type {
  AccessLinkType,
  CreateAccessLinkPayload,
} from "@/types/dashboard/admin/accessLinks";
import Btn from "@/components/ui/Btn";

interface CreateAccessLinkModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: CreateAccessLinkPayload) => void;
}

export default function CreateAccessLinkModal({
  open,
  onClose,
  onCreate,
}: CreateAccessLinkModalProps) {
  const [type, setType] = useState<AccessLinkType>("Public guest");
  const [destination, setDestination] = useState<string>(
    ACCESS_LINK_DESTINATIONS[0]
  );
  const [expiresIn, setExpiresIn] = useState("7 days");
  const [maxUses, setMaxUses] = useState(20);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate({ type, destination, expiresIn, maxUses });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-lg rounded-3xl border border-[#e2e8f0] bg-white p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink">Create link</h2>
            <p className="text-sm text-text-sub">
              Scoped access with optional expiration and usage cap.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-text-sub hover:bg-[#f1f5f9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as AccessLinkType)}
                className="w-full h-11 rounded-xl border border-[#dce3ef] bg-white px-3 text-sm text-text-ink"
              >
                <option value="Private space">Private space</option>
                <option value="Public guest">Public guest</option>
                <option value="Member invite">Member invite</option>
                <option value="Passwordless">Passwordless</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">
                Destination
              </label>
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#dce3ef] bg-white px-3 text-sm text-text-ink"
              >
                {ACCESS_LINK_DESTINATIONS.map((dest) => (
                  <option key={dest} value={dest}>
                    {dest}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">
                Expires
              </label>
              <select
                value={expiresIn}
                onChange={(e) => setExpiresIn(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#dce3ef] bg-white px-3 text-sm text-text-ink"
              >
                <option value="15 minutes">15 minutes</option>
                <option value="7 days">7 days</option>
                <option value="30 days">30 days</option>
                <option value="Never expires">Never expires</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-ink">
                Max uses
              </label>
              <input
                type="number"
                min={1}
                value={maxUses}
                onChange={(e) => setMaxUses(Math.max(1, Number(e.target.value)))}
                className="w-full h-11 rounded-xl border border-[#dce3ef] bg-white px-3.5 text-sm text-text-ink tabular-nums"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Btn
              type="secondary"
              LinkLabel="Cancel"
              onClick={onClose}
              width="w-auto px-5"
            />
            <Btn type="main" label="Create link" width="w-auto px-5" />
          </div>
        </form>
      </div>
    </div>
  );
}