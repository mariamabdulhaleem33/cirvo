import { Button } from "@base-ui/react";
import type { ReactElement } from "react";
import { Link } from "react-router-dom";

const btnStyle= "w-full flex items-center justify-center gap-2 h-10 rounded-lg text-sm font-medium hover:opacity-80 transition-opacity cursor-pointer p-2";

interface BtnProps {
  type: "main" | "secondary";
  label?: string;
  LinkLabel?: string;
  LinkTo?: string;
  isLoading?: boolean;
  ico?: ReactElement ;
}

export default function Btn({
  type,
  label,
  LinkLabel,
  LinkTo,
  isLoading,
  ico
}: BtnProps) {
  return type === "main" ? (
    <Button
      type="submit"
      disabled={isLoading}
      className={`${btnStyle} shadow-sm text-white bg-button-gradient`}
    >
      {ico}
      {isLoading ? "Please wait..." : label}
    </Button>
  ) : (
    <Link
      to={LinkTo || ""}
      className={`${btnStyle} border border-text-sub bg-none text-text-sub  flex justify-center items-center`}
    >
      {ico}
      {LinkLabel}
    </Link>
  );
}
