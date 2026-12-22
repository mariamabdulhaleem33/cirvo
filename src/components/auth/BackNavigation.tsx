import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import type { AuthFormConfig } from "@/types/auth";


export function BackNavigation({
  backLink,
  onBack,
}: {
  backLink: NonNullable<AuthFormConfig["backLink"]>;
  onBack?: () => void;
}) {
  const className =
    "inline-flex items-center self-start gap-1.5 text-xs font-medium text-text-sub hover:text-text-ink transition-colors cursor-pointer";

  if (onBack) {
    return (
      <button type="button" onClick={onBack} className={className}>
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>{backLink.label}</span>
      </button>
    );
  }

  return (
    <Link to={backLink.to ?? "/auth/signin"} className={className}>
      <ArrowLeft className="w-3.5 h-3.5" />
      <span>{backLink.label}</span>
    </Link>
  );
}