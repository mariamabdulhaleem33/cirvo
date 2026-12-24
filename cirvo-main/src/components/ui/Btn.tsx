import { Button } from "@base-ui/react";
import type { ReactElement } from "react";
import { Link } from "react-router-dom";
import { useSettings } from "@/context/SettingsContext";

const btnStyle =
  "flex items-center justify-center gap-2 h-10 rounded-lg text-sm font-medium hover:opacity-80 transition-opacity cursor-pointer px-4 py-2";

interface BtnProps {
  type: "main" | "secondary";
  label?: string;
  LinkLabel?: string;
  LinkTo?: string;
  isLoading?: boolean;
  disabled?: boolean
  ico?: ReactElement;
  onClick?: () => void;
  width?: string;
  className?: string;
  buttonType?: "button" | "submit";
}

export default function Btn({
  disabled,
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
  const { t } = useSettings();
  if (type === "main") {
    const mainClasses = `${btnStyle} ${width} shadow-sm text-white bg-button-gradient ${className}`;

    if (LinkTo && !buttonType) {
      return (
        <Link to={LinkTo} onClick={onClick} className={mainClasses}>
          {ico}
          {isLoading ? t("Please wait...", "لحظة من فضلك...") : label ?? LinkLabel}
        </Link>
      );
    }

    return (
      <Button
        type={buttonType || "button"}
        onClick={onClick}
        disabled={disabled || isLoading}
        className={mainClasses}
      >
        {ico}
        {isLoading ? t("Please wait...", "لحظة من فضلك...") : label}
      </Button>
    );
  }

  const secondaryClasses = `${btnStyle} ${width} border border-text-sub dark:border-white/25 bg-none text-text-sub dark:text-slate-300 ${className}`;

  if (LinkTo && LinkTo !== "#") {
    return (
      <Link to={LinkTo} onClick={onClick} className={secondaryClasses}>
        {ico}
        {LinkLabel}
      </Link>
    );
  }

  return (
    <Button
      type="button"
      onClick={onClick}
      disabled={isLoading}
      className={secondaryClasses}
    >
      {ico}
      {LinkLabel}
    </Button>
  );
}