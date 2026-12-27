import type { ReactNode } from "react";
import { X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useSettings } from "@/context/useSettings";
import { IconAction } from "./parts";

interface OfficeDialogProps {
  title: string;
  description?: string;
  wide?: boolean;
  onClose: () => void;
  children: ReactNode;
}

export default function OfficeDialog({ title, description, wide = false, onClose, children }: OfficeDialogProps) {
  const { t } = useSettings();
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className={`max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto rounded-3xl bg-white p-6 dark:bg-bg-secondary ${wide ? "sm:max-w-2xl" : "sm:max-w-md"}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <DialogTitle className="text-lg font-bold text-text-ink">{title}</DialogTitle>
            {description && (
              <DialogDescription className="leading-relaxed text-text-sub">{description}</DialogDescription>
            )}
          </div>
          <IconAction label={t("Close", "إغلاق")} onClick={onClose}>
            <X className="size-4.5" />
          </IconAction>
        </div>
        {children}
      </DialogContent>
    </Dialog>
  );
}
