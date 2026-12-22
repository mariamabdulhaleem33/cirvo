import Btn from "@/components/ui/Btn";
import { Verified } from "lucide-react";
import { Link } from "react-router-dom";

export default function Success() {
  return (
    <div className="flex w-full">
      <div className="w-full flex flex-col justify-center items-center bg-bg-primary px-6 sm:px-12 lg:px-15 py-12 lg:py-20 space-y-6">
        <Verified color="green" />
        <h1 className="text-[1.75rem] font-bold text-text-ink">
          Password reset
        </h1>
        <p className="text-sm text-text-sub max-w-sm">
          You can now sign in with your new password.
        </p>
        <Link to="/auth/signin" className="w-full">
        <Btn type="main" label="Back to sign in" />
        </Link>
      </div>
    </div>
  );
}
