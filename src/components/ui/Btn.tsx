import { Button } from "@base-ui/react";
import { Link } from "react-router-dom";

const btnStyle= "w-full h-10 rounded-lg text-sm font-medium hover:opacity-80 transition-opacity cursor-pointer p-2";

interface BtnProps {
  type: "main" | "secondary";
  label?: string;
  LinkLabel?: string;
  LinkTo?: string;
  isLoading?: boolean;
}

export default function Btn({
  type,
  label,
  LinkLabel,
  LinkTo,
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
      to={LinkTo || ""}
      className={`${btnStyle} border border-text-sub bg-none text-text-sub  flex justify-center items-center `}
    >
      {LinkLabel}
    </Link>
  );
}
