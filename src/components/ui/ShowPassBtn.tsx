import { Eye, EyeOff } from "lucide-react";

interface ShowPassBtnProps {
  onClick: () => void;
  isVisible: boolean;
}

export default function ShowPassBtn({ onClick, isVisible }: ShowPassBtnProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isVisible ? "Hide password" : "Show password"}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-ink hover:text-text-hint transition-colors cursor-pointer"
    >
      {isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" /> }
    </button>
  );
}
