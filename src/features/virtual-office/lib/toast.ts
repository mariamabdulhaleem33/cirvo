import { toast as sonner, type ExternalToast } from "sonner";

const show =
  (kind: "success" | "error" | "info" | "warning") =>
  (message: string, options?: ExternalToast): void => {
    sonner[kind](message, { position: "top-center", ...options });
  };

export const toast = {
  success: show("success"),
  error: show("error"),
  info: show("info"),
  warning: show("warning"),
};
