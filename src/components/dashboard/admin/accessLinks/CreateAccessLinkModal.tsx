import { useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { toast } from "sonner";
import type {
  AccessLinkType,
  CreateAccessLinkPayload,
} from "@/types/dashboard/admin/accessLinks";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";

export interface RoomOption {
  id: string;
  name: string;
  guestsAllowed: boolean;
}

export interface MemberOption {
  /** membership id */
  id: string;
  name: string;
  role: string;
}

interface CreateAccessLinkModalProps {
  /** Rooms of the workspace (private/guest destinations). */
  rooms: RoomOption[];
  /** Org members (passwordless target picker). */
  members: MemberOption[];
  open: boolean;
  onClose: () => void;
  /** Creates the link; resolves to the one-time URL (null on failure). */
  onCreate: (payload: CreateAccessLinkPayload) => Promise<string | null>;
}

const inputCls =
  "w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3 text-sm text-text-ink focus:outline-none focus:border-[#2563eb]";

export default function CreateAccessLinkModal({
  rooms,
  members,
  open,
  onClose,
  onCreate,
}: CreateAccessLinkModalProps) {
  const { t } = useSettings();

  const [type, setType] = useState<AccessLinkType>("Public guest");
  const [label, setLabel] = useState("");
  const [roomId, setRoomId] = useState<string>("");
  const [expiresIn, setExpiresIn] = useState("7d");
  const [maxUses, setMaxUses] = useState(20);
  const [requiresApproval, setRequiresApproval] = useState(true);
  const [permissions, setPermissions] = useState({
    microphone: true,
    camera: true,
    screen_share: true,
    chat: true,
  });
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"admin" | "mentor" | "student">("student");
  const [membershipId, setMembershipId] = useState("");
  const [busy, setBusy] = useState(false);
  const [createdUrl, setCreatedUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const guestRooms = rooms.filter((r) => r.guestsAllowed);
  const roomChoices = type === "Public guest" ? guestRooms : rooms;

  // keep the selected room valid for the current type (render-phase adjust)
  const [prevType, setPrevType] = useState(type);
  if (prevType !== type) {
    setPrevType(type);
    if (roomId && !roomChoices.some((r) => r.id === roomId)) setRoomId("");
  }

  if (!open) return null;

  const reset = () => {
    setLabel("");
    setRoomId("");
    setExpiresIn("7d");
    setMaxUses(20);
    setRequiresApproval(true);
    setPermissions({ microphone: true, camera: true, screen_share: true, chat: true });
    setPhone("");
    setRole("student");
    setMembershipId("");
    setCreatedUrl(null);
    setCopied(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (type === "Member invite" && !phone.trim()) return;
    if (type === "Passwordless" && !membershipId) return;

    setBusy(true);
    try {
      const url = await onCreate({
        type,
        label: label.trim(),
        roomId: roomId || null,
        expiresIn,
        maxUses: type === "Public guest" ? maxUses : null,
        requiresApproval,
        permissions,
        phone: phone.trim(),
        role,
        membershipId: membershipId || null,
      });
      if (url) {
        // The token/URL is returned only once — show it for copying.
        setCreatedUrl(url);
      } else {
        // created but no URL came back (unexpected) — success toast already shown
        handleClose();
      }
    } finally {
      setBusy(false);
    }
  };

  const copyUrl = async () => {
    if (!createdUrl) return;
    try {
      await navigator.clipboard.writeText(createdUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t("Couldn't copy the link.", "تعذّر نسخ الرابط."));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-lg rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink">
              {createdUrl ? t("Link created", "تم إنشاء الرابط") : t("Create link", "أنشئ رابط")}
            </h2>
            <p className="text-sm text-text-sub">
              {createdUrl
                ? t("Copy it now — it won't be shown in full again.", "انسخه الآن — لن يظهر كاملًا مرة أخرى.")
                : t("Scoped access with optional expiration and usage cap.", "وصول محدود النطاق مع انتهاء اختياري وحد أقصى للاستخدام.")}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t("Close modal", "إغلاق النافذة")}
            className="rounded-lg p-1.5 text-text-sub hover:bg-[#f1f5f9] dark:hover:bg-white/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {createdUrl ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <input
                readOnly
                dir="ltr"
                value={createdUrl}
                onFocus={(e) => e.target.select()}
                className={`${inputCls} flex-1 font-mono text-xs`}
              />
              <button
                type="button"
                onClick={copyUrl}
                aria-label={t("Copy link", "نسخ الرابط")}
                className="h-11 w-11 shrink-0 rounded-xl bg-[#2563eb] text-white flex items-center justify-center hover:bg-[#1d4ed8] transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <div className="flex justify-end">
              <Btn
                type="main"
                label={t("Done", "تم")}
                onClick={handleClose}
                width="w-auto px-6"
              />
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-ink">{t("Type", "النوع")}</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as AccessLinkType)}
                  className={inputCls}
                >
                  <option value="Private space">{t("Private space", "مساحة خاصة")}</option>
                  <option value="Public guest">{t("Public guest", "ضيف عام")}</option>
                  <option value="Member invite">{t("Member invite", "دعوة عضو")}</option>
                  <option value="Passwordless">{t("Passwordless", "بدون كلمة مرور")}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-ink">{t("Label (optional)", "الاسم (اختياري)")}</label>
                <input
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  maxLength={120}
                  placeholder={t("e.g. Open day", "مثال: يوم مفتوح")}
                  className={inputCls}
                />
              </div>
            </div>

            {(type === "Private space" || type === "Public guest") && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-ink">{t("Destination room", "الغرفة المقصودة")}</label>
                <select
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  className={inputCls}
                >
                  <option value="">{t("Whole office", "المكتب كله")}</option>
                  {roomChoices.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.name}
                    </option>
                  ))}
                </select>
                {type === "Public guest" && guestRooms.length === 0 && (
                  <p className="text-[11px] text-[#c2410c]">
                    {t(
                      "No room allows guests — the link will open the whole office.",
                      "لا توجد غرفة تسمح بالضيوف — سيفتح الرابط المكتب كله.",
                    )}
                  </p>
                )}
              </div>
            )}

            {type === "Member invite" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-text-ink">{t("Phone number", "رقم الهاتف")}</label>
                  <input
                    type="tel"
                    dir="ltr"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+201000000000"
                    className={inputCls}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-text-ink">{t("Role", "الدور")}</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as typeof role)}
                    className={inputCls}
                  >
                    <option value="student">{t("Student", "طالب")}</option>
                    <option value="mentor">{t("Mentor", "منتور")}</option>
                    <option value="admin">{t("Admin", "أدمن")}</option>
                  </select>
                </div>
              </div>
            )}

            {type === "Passwordless" && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-ink">{t("Member", "العضو")}</label>
                <select
                  required
                  value={membershipId}
                  onChange={(e) => setMembershipId(e.target.value)}
                  className={inputCls}
                >
                  <option value="" disabled>
                    {t("Choose a member…", "اختر عضوًا…")}
                  </option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {(type === "Public guest" || type === "Private space" || type === "Passwordless") && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-text-ink">{t("Expires", "الانتهاء")}</label>
                  <select
                    value={expiresIn}
                    onChange={(e) => setExpiresIn(e.target.value)}
                    className={inputCls}
                  >
                    <option value="15m">{t("15 minutes", "15 دقيقة")}</option>
                    <option value="1h">{t("1 hour", "ساعة واحدة")}</option>
                    <option value="1d">{t("1 day", "يوم واحد")}</option>
                    <option value="7d">{t("7 days", "7 أيام")}</option>
                    <option value="30d">{t("30 days", "30 يومًا")}</option>
                    {type === "Private space" && (
                      <option value="never">{t("Never expires", "لا ينتهي أبدًا")}</option>
                    )}
                  </select>
                </div>

                {type === "Public guest" && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-text-ink">{t("Max uses", "أقصى استخدامات")}</label>
                    <input
                      type="number"
                      min={1}
                      max={100000}
                      value={maxUses}
                      onChange={(e) => setMaxUses(Math.max(1, Number(e.target.value)))}
                      className={`${inputCls} tabular-nums`}
                    />
                  </div>
                )}
              </div>
            )}

            {type === "Public guest" && (
              <div className="space-y-2.5 rounded-2xl border border-[#eef2f7] dark:border-white/10 p-3.5">
                <label className="flex items-center gap-2.5 text-xs font-medium text-text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requiresApproval}
                    onChange={(e) => setRequiresApproval(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#2563eb]"
                  />
                  {t("Require host approval before entering", "يتطلب موافقة المضيف قبل الدخول")}
                </label>
                <div className="border-t border-[#eef2f7] dark:border-white/10 pt-2.5">
                  <p className="text-xs font-medium text-text-ink mb-2">{t("Guest permissions", "صلاحيات الضيف")}</p>
                  <div className="flex flex-wrap gap-x-5 gap-y-2">
                    {(
                      [
                        ["microphone", t("Microphone", "الميكروفون")],
                        ["camera", t("Camera", "الكاميرا")],
                        ["screen_share", t("Screen share", "مشاركة الشاشة")],
                        ["chat", t("Chat", "الدردشة")],
                      ] as const
                    ).map(([key, labelText]) => (
                      <label
                        key={key}
                        className="flex items-center gap-2 text-xs text-text-sub cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={permissions[key]}
                          onChange={(e) =>
                            setPermissions((prev) => ({ ...prev, [key]: e.target.checked }))
                          }
                          className="h-4 w-4 rounded accent-[#2563eb]"
                        />
                        {labelText}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Btn
                type="secondary"
                LinkLabel={t("Cancel", "إلغاء")}
                onClick={handleClose}
                width="w-auto px-5"
              />
              <Btn
                type="main"
                buttonType="submit"
                disabled={busy}
                label={
                  busy
                    ? t("Creating…", "جارٍ الإنشاء…")
                    : t("Create link", "أنشئ رابط")
                }
                width="w-auto px-5"
              />
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
