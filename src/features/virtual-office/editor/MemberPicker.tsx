import { useState } from "react";
import { Search } from "lucide-react";
import { useSettings } from "@/context/useSettings";
import { useMembersQuery } from "@/hooks/queries/useOrgQueries";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { apiErrorMessage } from "@/lib/apiError";
import { INPUT } from "./fields";

export interface PickedMember {
  id: string;
  name: string;
}

interface MemberPickerProps {
  selected: readonly PickedMember[];
  onChange: (members: PickedMember[]) => void;
}

export default function MemberPicker({ selected, onChange }: MemberPickerProps) {
  const { t } = useSettings();
  const [search, setSearch] = useState("");
  const term = useDebouncedValue(search.trim());
  const members = useMembersQuery(term ? { search: term } : undefined);
  const others = (members.data?.data ?? [])
    .filter(({ role, status }) => role !== "admin" && status !== "suspended" && status !== "deactivated")
    .filter(({ id }) => !selected.some((member) => member.id === id))
    .map(({ id, user }) => ({ id, name: user?.name ?? "" }));

  const row = (member: PickedMember, checked: boolean) => (
    <li key={member.id}>
      <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-text-ink hover:bg-[#f1f5f9] dark:hover:bg-white/10">
        <input
          type="checkbox"
          checked={checked}
          onChange={() =>
            onChange(checked ? selected.filter(({ id }) => id !== member.id) : [...selected, member])
          }
          className="size-4.5 shrink-0 accent-[#4f3fe3]"
        />
        <span className="truncate">
          <bdi>{member.name || t("No name", "بدون اسم")}</bdi>
        </span>
      </label>
    </li>
  );

  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-bold text-text-ink">
        {t("Who may enter, besides admins", "من يمكنه الدخول غير المسؤولين")}
      </legend>
      <div className="relative">
        <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-3 size-4 text-text-sub" />
        <input
          type="search"
          maxLength={100}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label={t("Search members", "ابحث في الأعضاء")}
          placeholder={t("Search members", "ابحث في الأعضاء")}
          className={`${INPUT} ps-9`}
        />
      </div>
      <ul className="max-h-52 overflow-y-auto rounded-lg border border-[#e2e8f0] p-1 dark:border-white/15">
        {selected.map((member) => row(member, true))}
        {others.map((member) => row(member, false))}
        {(members.isPending || members.isError || others.length === 0) && (
          <li role="status" className="px-2 py-1.5 text-xs text-text-sub">
            {members.isPending
              ? t("Loading members…", "جارٍ تحميل الأعضاء…")
              : members.isError
                ? apiErrorMessage(members.error, t("Couldn't load the members.", "تعذّر تحميل الأعضاء."))
                : term
                  ? t("No other member has this name.", "لا يوجد عضو آخر بهذا الاسم.")
                  : t("There is nobody else to add.", "لا يوجد أحد آخر لإضافته.")}
          </li>
        )}
      </ul>
    </fieldset>
  );
}
