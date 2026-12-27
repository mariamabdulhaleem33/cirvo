import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSettings } from "@/context/useSettings";
import { apiErrorMessage } from "@/lib/apiError";
import { profileService } from "@/services/profile.service";
import type { AvatarConfig } from "@/types/api";
import { avatarFigureUrl, avatarPortraitUrl } from "../art/avatar";
import { HAIR_COLORS, HAIR_STYLES, OUTFITS, SKINS, lookOf, type HairStyle, type Look } from "../look";
import { toast } from "../lib/toast";
import { useOffice, useWorld } from "./office-context";
import OfficeDialog from "./OfficeDialog";
import { Action } from "./parts";

interface SwatchesProps {
  label: string;
  name: string;
  colors: readonly string[];
  names: readonly string[];
  value: string;
  onChange: (color: string) => void;
}

function Swatches({ label, name, colors, names, value, onChange }: SwatchesProps) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-bold text-text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {colors.map((color, index) => (
          <label key={color} title={names[index]} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              checked={value === color}
              onChange={() => onChange(color)}
              aria-label={names[index]}
              className="peer sr-only"
            />
            <span
              style={{ backgroundColor: color }}
              className="block size-9 rounded-full border-3 border-white ring-1 ring-black/15 peer-checked:ring-3 peer-checked:ring-[#4f3fe3] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-[#4f3fe3] dark:border-bg-secondary dark:ring-white/25 dark:peer-checked:ring-[#a99cff]"
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function AvatarDialog({ onClose }: { onClose: () => void }) {
  const { t } = useSettings();
  const client = useQueryClient();
  const { session } = useOffice();
  const { people, selfId } = useWorld();
  const me = people.find((person) => person.id === selfId);
  const [look, setLook] = useState<Look>(() => lookOf(selfId ?? "", me?.avatar));
  const change = (patch: Partial<Look>) => setLook((before) => ({ ...before, ...patch }));

  const save = useMutation({
    mutationFn: (avatar: AvatarConfig | null) => profileService.updateAvatar(avatar),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["current-user"] });
      toast.success(t("Your new look is saved.", "تم حفظ شكلك الجديد."));

      session.world.rejoin();
      onClose();
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, t("Couldn't save your look.", "تعذّر حفظ الشكل."))),
  });

  const styles: Record<HairStyle, string> = {
    short: t("Short", "قصير"),
    buzz: t("Buzz cut", "حلاقة قصيرة"),
    curly: t("Curly", "مجعد"),
    long: t("Long", "طويل"),
    bun: t("Bun", "كعكة"),
    ponytail: t("Ponytail", "ذيل حصان"),
    hijab: t("Hijab", "حجاب"),
    bald: t("Bald", "بدون شعر"),
  };
  const outfits = [
    t("Violet", "بنفسجي"),
    t("Blue", "أزرق"),
    t("Cyan", "سماوي"),
    t("Green", "أخضر"),
    t("Teal", "تركواز"),
    t("Brown", "بني"),
    t("Red", "أحمر"),
    t("Indigo", "نيلي"),
  ];
  const hairColors = [
    t("Black", "أسود"),
    t("Dark brown", "بني غامق"),
    t("Brown", "بني"),
    t("Light brown", "بني فاتح"),
    t("Blond", "أشقر"),
    t("Grey", "رمادي"),
    t("Red", "أحمر"),
    t("Blue", "أزرق"),
  ];

  return (
    <OfficeDialog
      wide
      title={t("Change my look", "تغيير شكلي")}
      description={t("Everyone in the office sees it.", "يراه كل من في المكتب.")}
      onClose={onClose}
    >
      <div className="grid gap-6 sm:grid-cols-[11rem_1fr]">
        <div className="flex items-end justify-center gap-1 rounded-2xl bg-[#e7e9fb] px-3 pt-4 pb-3 sm:flex-col sm:items-center dark:bg-[#232a55]">
          <img src={avatarFigureUrl(look, "front")} alt={t("From the front", "من الأمام")} className="h-36" />
          <div className="flex gap-1">
            <img src={avatarFigureUrl(look, "side")} alt={t("From the side", "من الجانب")} className="h-20" />
            <img src={avatarFigureUrl(look, "back")} alt={t("From behind", "من الخلف")} className="h-20" />
          </div>
        </div>
        <div className="space-y-5">
          <fieldset className="space-y-2">
            <legend className="text-xs font-bold text-text-ink">{t("Hair", "الشعر")}</legend>
            <div className="grid grid-cols-4 gap-2">
              {HAIR_STYLES.map((hair) => (
                <label key={hair} className="cursor-pointer text-center">
                  <input
                    type="radio"
                    name="hair"
                    checked={look.hair === hair}
                    onChange={() => change({ hair })}
                    className="peer sr-only"
                  />
                  <img
                    src={avatarPortraitUrl({ ...look, hair })}
                    alt=""
                    className="mx-auto size-14 rounded-2xl ring-1 ring-black/10 peer-checked:ring-3 peer-checked:ring-[#4f3fe3] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-[#4f3fe3] dark:peer-checked:ring-[#a99cff]"
                  />
                  <span className="mt-1 block text-[11px] text-text-sub">{styles[hair]}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {look.hair !== "bald" && (
            <Swatches
              name="hair-color"
              label={look.hair === "hijab" ? t("Hijab colour", "لون الحجاب") : t("Hair colour", "لون الشعر")}
              colors={HAIR_COLORS}
              names={hairColors}
              value={look.hairColor}
              onChange={(hairColor) => change({ hairColor })}
            />
          )}
          <Swatches
            name="skin"
            label={t("Skin", "البشرة")}
            colors={SKINS}
            names={SKINS.map((_, index) => t(`Tone ${index + 1}`, `درجة ${index + 1}`))}
            value={look.skin}
            onChange={(skin) => change({ skin })}
          />
          <Swatches
            name="outfit"
            label={t("Clothes", "الملابس")}
            colors={OUTFITS}
            names={outfits}
            value={look.outfit}
            onChange={(outfit) => change({ outfit })}
          />
        </div>
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        <Action className="me-auto" disabled={save.isPending} onClick={() => save.mutate(null)}>
          {t("Use the automatic look", "استخدام الشكل التلقائي")}
        </Action>
        <Action disabled={save.isPending} onClick={onClose}>
          {t("Cancel", "إلغاء")}
        </Action>
        <Action
          tone="solid"
          disabled={save.isPending}
          onClick={() =>
            save.mutate({
              color: look.outfit,
              skin: look.skin,
              hair: look.hair,
              hair_color: look.hairColor,
              face: null,
            })
          }
        >
          {save.isPending ? t("Saving…", "جارٍ الحفظ…") : t("Save", "حفظ")}
        </Action>
      </div>
    </OfficeDialog>
  );
}
