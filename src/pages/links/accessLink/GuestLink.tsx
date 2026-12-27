import { useSettings } from "@/context/useSettings";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import type { FormEvent } from "react";
import Btn from "@/components/ui/Btn";
import { fieldError, useAccept } from "./logic";
import type { LinkProps } from "./logic";
import { Field, Refusal } from "./ui";

export function GuestLink({ token, link }: LinkProps) {
  const { t } = useSettings();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const accept = useAccept(token);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    accept.mutate(
      { display_name: name.trim() },
      { onSuccess: () => navigate("/guest", { replace: true, state: { token } }) },
    );
  };
  return (
    <form onSubmit={submit} className="space-y-5">
      <p className="text-sm leading-relaxed text-text-ink">
        {link.room
          ? t(`You are invited as a guest to “${link.room.name}”.`, `أنت مدعو كضيف إلى «${link.room.name}».`)
          : t("You are invited as a guest.", "أنت مدعو كضيف.")}{" "}
        {t("You only see what is shared with guests.", "سترى فقط ما يُشارك مع الضيوف.")}{" "}
        {link.requires_approval &&
          t("A host lets you in, so you may wait a moment.", "يسمح لك المضيف بالدخول، فقد تنتظر قليلًا.")}
      </p>
      <Field
        label={t("Your name", "اسمك")}
        hint={t("Everyone in the office sees it.", "يراه كل من في المكتب.")}
        error={fieldError(accept.error, "display_name")}
        autoComplete="name"
        maxLength={80}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <Refusal error={accept.error} fields={["display_name"]} />
      <Btn type="main" buttonType="submit" label={t("Join as a guest", "الدخول كضيف")} isLoading={accept.isPending} />
    </form>
  );
}
