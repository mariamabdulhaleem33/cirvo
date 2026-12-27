import { useSettings } from "@/context/useSettings";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { useMutation } from "@tanstack/react-query";
import { guestService } from "@/services/officeExtras.service";
import type { AcceptLinkPayload } from "@/services/officeExtras.service";
import { useState } from "react";
import type { FormEvent } from "react";
import Btn from "@/components/ui/Btn";
import { TEXT_BUTTON, fieldError, useAccept, useOpenOrganization, useSignIn } from "./logic";
import type { LinkProps } from "./logic";
import { Field, Loading, Refusal } from "./ui";

export function InviteLink({ token, link }: LinkProps) {
  const { t } = useSettings();
  const signIn = useSignIn();
  const openOrganization = useOpenOrganization();
  const me = useCurrentUserQuery();
  const accept = useAccept(token);
  const send = useMutation({ mutationFn: () => guestService.requestCode(token) });
  const [hasCode, setHasCode] = useState(false);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [repeated, setRepeated] = useState("");
  const [mismatch, setMismatch] = useState(false);

  const role = {
    admin: t("an admin", "مسؤولًا"),
    mentor: t("a mentor", "مرشدًا"),
    student: t("a student", "طالبًا"),
  }[link.role ?? ""];
  const intro = (
    <p className="text-sm leading-relaxed text-text-ink">
      {role
        ? t(`You are invited to join as ${role}.`, `أنت مدعو للانضمام بصفتك ${role}.`)
        : t("You are invited to join.", "أنت مدعو للانضمام.")}
    </p>
  );
  const join = (payload: AcceptLinkPayload) =>
    accept.mutate(payload, { onSuccess: () => openOrganization(link) });

  if (me.isPending) return <Loading />;
  if (me.data) {
    return (
      <div className="space-y-5">
        {intro}
        <Refusal error={accept.error} />
        <Btn
          type="main"
          label={t(`Join as ${me.data.name}`, `الانضمام باسم ${me.data.name}`)}
          isLoading={accept.isPending}
          onClick={() => join({})}
        />
      </div>
    );
  }

  const haveAccount = (
    <p className="text-sm text-text-sub">
      {t("Already have an account?", "لديك حساب بالفعل؟")}{" "}
      <button type="button" onClick={signIn} className={TEXT_BUTTON}>
        {t("Sign in first", "سجّل الدخول أولًا")}
      </button>
    </p>
  );
  if (!hasCode) {
    return (
      <div className="space-y-5">
        {intro}
        <p className="text-sm leading-relaxed text-text-sub">
          {t(
            "We text a code to the phone number that was invited, then you choose a password.",
            "نرسل رمزًا في رسالة إلى رقم الهاتف المدعو، ثم تختار كلمة مرور.",
          )}
        </p>
        <Refusal error={send.error} />
        <Btn
          type="main"
          label={t("Text me a code", "أرسل لي رمزًا")}
          isLoading={send.isPending}
          onClick={() => send.mutate(undefined, { onSuccess: () => setHasCode(true) })}
        />
        <p className="text-sm text-text-sub">
          <button type="button" onClick={() => setHasCode(true)} className={TEXT_BUTTON}>
            {t("I already have a code", "لدي رمز بالفعل")}
          </button>
        </p>
        {haveAccount}
      </div>
    );
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setMismatch(password !== repeated);
    if (password === repeated) join({ code, password, password_confirmation: repeated });
  };
  return (
    <form onSubmit={submit} className="space-y-5">
      {intro}
      {send.isSuccess && (
        <p role="status" className="text-sm text-text-sub">
          {t("The code is on its way to the invited phone.", "الرمز في طريقه إلى الهاتف المدعو.")}
        </p>
      )}
      <Field
        label={t("Code from the message", "الرمز الذي وصلك في الرسالة")}
        hint={t("6 digits", "6 أرقام")}
        error={fieldError(accept.error, "code")}
        dir="ltr"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        value={code}
        onChange={(event) => setCode(event.target.value)}
      />
      <Field
        label={t("New password", "كلمة مرور جديدة")}
        hint={t("8 to 72 characters", "من 8 إلى 72 حرفًا")}
        error={fieldError(accept.error, "password")}
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={72}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <Field
        label={t("Repeat the password", "أعد كتابة كلمة المرور")}
        error={mismatch ? t("The two passwords are different.", "كلمتا المرور مختلفتان.") : undefined}
        type="password"
        autoComplete="new-password"
        value={repeated}
        onChange={(event) => {
          setRepeated(event.target.value);
          setMismatch(false);
        }}
      />
      <Refusal error={accept.error ?? send.error} fields={["code", "password"]} />
      <Btn
        type="main"
        buttonType="submit"
        label={t(`Join ${link.organization.name}`, `الانضمام إلى ${link.organization.name}`)}
        isLoading={accept.isPending}
      />
      <p className="text-sm text-text-sub">
        {t("No code yet?", "لم يصل الرمز؟")}{" "}
        <button
          type="button"
          disabled={send.isPending}
          onClick={() => send.mutate()}
          className={`${TEXT_BUTTON} disabled:opacity-50`}
        >
          {t("Send another", "أرسل رمزًا آخر")}
        </button>
      </p>
      {haveAccount}
    </form>
  );
}
