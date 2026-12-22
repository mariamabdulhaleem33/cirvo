import { Button } from "@base-ui/react";
import type { ReactElement } from "react";
import { Link } from "react-router-dom";

const btnStyle =
  "flex items-center justify-center gap-2 h-10 rounded-lg text-sm font-medium hover:opacity-80 transition-opacity cursor-pointer px-4 py-2";

interface BtnProps {
  type: "main" | "secondary";
  label?: string;
  LinkLabel?: string;
  LinkTo?: string;
  isLoading?: boolean;
  ico?: ReactElement;
  onClick?: () => void;
  width?: string;
  className?: string;
  buttonType?: "button" | "submit";
}

export default function Btn({
  type,
  label,
  LinkLabel,
  LinkTo,
  isLoading,
  ico,
  width = "w-full",
  className = "",
  buttonType,
  onClick,
}: BtnProps) {
  if (type === "main") {
    const mainClasses = `${btnStyle} ${width} shadow-sm text-white bg-button-gradient ${className}`;

    if (LinkTo && !buttonType) {
      return (
        <Link to={LinkTo} onClick={onClick} className={mainClasses}>
          {ico}
          {isLoading ? "Please wait..." : label ?? LinkLabel}
        </Link>
      );
    }

    return (
      <Button
        type={buttonType || "button"}
        onClick={onClick}
        disabled={isLoading}
        className={mainClasses}
      >
        {ico}
        {isLoading ? "Please wait..." : label}
      </Button>
    );
  }

  return (
    <Link
      to={LinkTo || ""}
      onClick={onClick}
      className={`${btnStyle} ${width} border border-text-sub bg-none text-text-sub ${className}`}
    >
      {ico}
      {LinkLabel}
    </Link>
  );
}