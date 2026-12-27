import { BrickWall, Trash2 } from "lucide-react";
import { useSettings } from "@/context/useSettings";
import { FLOORS, PATTERN, floorMarkup } from "../art/floors";
import { svgUrl } from "../art/svg";
import { Action } from "../components/parts";
import { MIN_ROOM, mayHaveWalls, type RoomDraft } from "./layout";
import MemberPicker from "./MemberPicker";
import { INPUT, Section, Stepper, Toggle } from "./fields";
import { useEditor, useEditorValue } from "./use-editor";

export default function RoomForm({ room }: { room: RoomDraft }) {
  const { t } = useSettings();
  const editor = useEditor();
  const { map } = useEditorValue("draft");
  const change = (patch: Partial<RoomDraft>, series?: string) =>
    editor.updateRoom({ ...room, ...patch }, series);
  const { x, y, w, h } = room.bounds;
  const isPrivate = room.privacy === "private";

  const floors = {
    wood: t("Wood", "خشب"),
    carpet: t("Carpet", "سجاد"),
    tiles: t("Tiles", "بلاط"),
    stone: t("Stone", "حجر"),
    grass: t("Grass", "عشب"),
  };

  return (
    <div className="space-y-5">
      <Section title={t("Room name", "اسم الغرفة")}>
        <input
          type="text"
          maxLength={120}
          value={room.name}
          aria-label={t("Room name", "اسم الغرفة")}
          aria-invalid={room.name.trim() === ""}
          onChange={(event) => change({ name: event.target.value }, "room-name")}
          className={INPUT}
        />
      </Section>

      <Section title={t("Size in tiles", "المقاس بالمربعات")}>
        <div className="flex gap-3">
          <Stepper
            label={t("Width", "العرض")}
            less={t("Narrower", "أضيق")}
            more={t("Wider", "أعرض")}
            value={w}
            min={MIN_ROOM}
            max={map.width - x}
            onChange={(width) => editor.resizeRoom(room, width, h)}
          />
          <Stepper
            label={t("Height", "الارتفاع")}
            less={t("Shorter", "أقصر")}
            more={t("Taller", "أطول")}
            value={h}
            min={MIN_ROOM}
            max={map.height - y}
            onChange={(height) => editor.resizeRoom(room, w, height)}
          />
        </div>
        <p aria-live="polite" className="text-xs leading-relaxed text-text-sub">
          {t(
            `Column ${x + 1}, row ${y + 1}. Drag the room or use the arrow keys to move it.`,
            `العمود ${x + 1}، الصف ${y + 1}. اسحب الغرفة أو استخدم الأسهم لتحريكها.`,
          )}
        </p>
        <Action
          icon={<BrickWall className="size-4" />}
          disabled={!mayHaveWalls(room.bounds)}
          onClick={() => editor.buildWalls(room)}
        >
          {t("Build walls with a door", "بناء حوائط بباب")}
        </Action>
      </Section>

      <Section title={t("Floor", "الأرضية")}>
        <div className="grid grid-cols-6 gap-1.5">
          {[null, ...FLOORS].map((floor) => (
            <label key={floor ?? "plain"} className="cursor-pointer text-center text-[11px] text-text-sub">
              <input
                type="radio"
                name="floor"
                checked={(FLOORS.find((kind) => kind === room.floor) ?? null) === floor}
                onChange={() => change({ floor })}
                className="peer sr-only"
              />
              <span
                style={
                  floor
                    ? { backgroundImage: `url("${svgUrl(floorMarkup(floor))}")`, backgroundSize: PATTERN / 2 }
                    : undefined
                }
                className="mb-1 block h-9 rounded-lg bg-[#e7e9fb] ring-1 ring-black/15 peer-checked:ring-3 peer-checked:ring-[#4f3fe3] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-[#4f3fe3] dark:peer-checked:ring-[#a99cff]"
              />
              {floor ? floors[floor] : t("Plain", "سادة")}
            </label>
          ))}
        </div>
      </Section>

      <Section title={t("Who may enter", "من يمكنه الدخول")}>
        <Toggle
          label={t("Private room", "غرفة خاصة")}
          hint={
            isPrivate
              ? t("Only admins and the people below.", "المسؤولون والأشخاص المحددون بالأسفل فقط.")
              : t("Every member may enter now.", "يمكن لكل الأعضاء الدخول الآن.")
          }
          checked={isPrivate}
          onChange={(checked) => change({ privacy: checked ? "private" : "public" })}
        />
        {isPrivate ? (
          <MemberPicker selected={room.members} onChange={(members) => change({ members })} />
        ) : (
          <Toggle
            label={t("Guests may enter", "السماح للضيوف بالدخول")}
            checked={room.guestsAllowed}
            onChange={(guestsAllowed) => change({ guestsAllowed })}
          />
        )}
      </Section>

      <Section title={t("What people may use", "ما يمكن استخدامه")}>
        <Toggle
          label={t("Microphone", "الميكروفون")}
          checked={room.microphone}
          onChange={(microphone) => change({ microphone })}
        />
        <Toggle label={t("Camera", "الكاميرا")} checked={room.camera} onChange={(camera) => change({ camera })} />
        <Toggle
          label={t("Screen sharing", "مشاركة الشاشة")}
          checked={room.screenShare}
          onChange={(screenShare) => change({ screenShare })}
        />
        <Toggle
          label={t("Recording", "التسجيل")}
          checked={room.recording}
          onChange={(recording) => change({ recording })}
        />
      </Section>

      <Action
        icon={<Trash2 className="size-4" />}
        onClick={editor.removeSelected}
        className="text-[#a11a1a]! dark:text-[#fecaca]!"
      >
        {t("Delete the room", "حذف الغرفة")}
      </Action>
    </div>
  );
}
