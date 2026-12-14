import { Button } from "@base-ui/react";
import { Link } from "react-router-dom";

const btnStyle= "w-full h-11 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer";

interface BtnProps {
  type: "main" | "footer";
  label?: string;
  footerLinkLabel?: string;
  footerLinkTo?: string;
  isLoading?: boolean;
}

export default function Btn({
  type,
  label,
  footerLinkLabel,
  footerLinkTo,
  isLoading,
}: BtnProps) {
  return type === "main" ? (
    <Button
      type="submit"
      disabled={isLoading}
      className={`${btnStyle} shadow-sm text-white bg-button-gradient`}
    >
      {isLoading ? "Please wait..." : label}
    </Button>
  ) : (
    <Link
      to={footerLinkTo || ""}
      className={`${btnStyle} border border-text-sub bg-none text-text-sub  flex justify-center items-center p-2`}
    >
      {footerLinkLabel}
    </Link>
  );
}
