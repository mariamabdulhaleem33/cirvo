import { useMemo, useState } from "react";
import { Lock, Plus, RotateCw, Trash2, TriangleAlert } from "lucide-react";
import { useSettings } from "@/context/useSettings";
import { FURNITURE, furnitureArt } from "../art/furniture";
import { svgMarkup, svgUrl } from "../art/svg";
import { Action } from "../components/parts";
import { MAX_OFFICE_ROOMS } from "../lib/rooms";
import { THEMES, paletteOf, type ThemeName } from "../scene/palette";
import type { FurniturePiece } from "../types";
import { roomAt } from "../world/grid";
import { toast } from "../lib/toast";
import RoomForm from "./RoomForm";
import { INPUT, Section } from "./fields";
import { MAX_SIDE, MIN_SIDE, closedOffRooms, type Layout } from "./layout";
import { useEditor, useEditorValue } from "./use-editor";

const pictureOf = (kind: string, w: number, h: number) => {
  const art = furnitureArt({ kind, w, h, rotated: false });
  return svgUrl(svgMarkup(art.width, art.height, art.body));
};

function useKindName() {
  const { t } = useSettings();
  return (kind: string) => {
    const known = FURNITURE.find((entry) => entry.kind === kind);
    return known ? t(...known.name) : kind;
  };
}

function FurnitureTab() {
  const { t } = useSettings();
  const editor = useEditor();
  const kind = useEditorValue("kind");
  const turned = useEditorValue("turned");
  return (
    <div className="space-y-5">
      <Section title={t("Choose a piece, then click the floor", "اختر قطعة ثم اضغط على الأرض")}>
        <div className="grid grid-cols-3 gap-2">
          {FURNITURE.map((entry) => (
            <label key={entry.kind} className="cursor-pointer">
              <input
                type="radio"
                name="furniture"
                checked={kind === entry.kind}
                onChange={() => editor.setKind(entry.kind)}
                className="peer sr-only"
              />
              <span className="flex h-24 flex-col items-center justify-end gap-1 rounded-xl bg-[#eef0fb] p-1.5 text-center text-[11px] font-medium text-[#1c2050] ring-1 ring-black/10 peer-checked:ring-3 peer-checked:ring-[#4f3fe3] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#4f3fe3] dark:peer-checked:ring-[#a99cff]">
                <img src={pictureOf(entry.kind, entry.w, entry.h)} alt="" className="h-14 max-w-full object-contain" />
                {t(...entry.name)}
              </span>
            </label>
          ))}
        </div>
      </Section>
      <div className="flex flex-wrap gap-2">
        <Action icon={<RotateCw className="size-4" />} aria-pressed={turned} onClick={editor.turn}>
          {t("Turn", "تدوير")}
        </Action>
        <Action icon={<Plus className="size-4" />} onClick={editor.placeInFreeSpot}>
          {t("Put it in a free spot", "ضعها في مكان فارغ")}
        </Action>
      </div>
    </div>
  );
}

function PieceTab({ piece }: { piece: FurniturePiece }) {
  const { t } = useSettings();
  const editor = useEditor();
  const nameOf = useKindName();
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <img
          src={pictureOf(piece.kind, piece.w, piece.h)}
          alt=""
          className="size-16 rounded-xl bg-[#eef0fb] object-contain p-1"
        />
        <div>
          <h3 className="text-sm font-bold text-text-ink">{nameOf(piece.kind)}</h3>
          <p aria-live="polite" className="text-xs text-text-sub">
            {t(`Column ${piece.x + 1}, row ${piece.y + 1}`, `العمود ${piece.x + 1}، الصف ${piece.y + 1}`)}
          </p>
        </div>
      </div>
      <p className="text-xs leading-relaxed text-text-sub">
        {piece.solid
          ? t("People walk around it. Drag it or use the arrow keys to move it.", "يمشي الناس حولها. اسحبها أو استخدم الأسهم لتحريكها.")
          : t("People can walk over it. Drag it or use the arrow keys to move it.", "يمكن المشي فوقها. اسحبها أو استخدم الأسهم لتحريكها.")}
      </p>
      <div className="flex flex-wrap gap-2">
        <Action icon={<RotateCw className="size-4" />} onClick={editor.turn}>
          {t("Turn", "تدوير")}
        </Action>
        <Action
          icon={<Trash2 className="size-4" />}
          onClick={editor.removeSelected}
          className="text-[#a11a1a]! dark:text-[#fecaca]!"
        >
          {t("Remove", "إزالة")}
        </Action>
      </div>
    </div>
  );
}

function SizeForm({ draft }: { draft: Layout }) {
  const { t } = useSettings();
  const editor = useEditor();
  const { width, height } = draft.map;
  const [typed, setTyped] = useState({ width: String(width), height: String(height) });
  const side = (value: string) => Math.max(MIN_SIDE, Math.min(MAX_SIDE, Math.round(Number(value)) || MIN_SIDE));
  const field = (key: "width" | "height", label: string) => (
    <label className="flex-1 space-y-1 text-xs text-text-sub">
      {label}
      <input
        type="number"
        required
        min={MIN_SIDE}
        max={MAX_SIDE}
        step={1}
        value={typed[key]}
        onChange={(event) => setTyped({ ...typed, [key]: event.target.value })}
        className={INPUT}
      />
    </label>
  );
  return (
    <form
      className="flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        editor.resize(side(typed.width), side(typed.height));
        const lost = draft.map.furniture.length - editor.getSnapshot().draft.map.furniture.length;
        if (lost > 0) {
          toast.warning(
            t(
              `${lost} pieces of furniture were outside the new size and were removed. You can undo this.`,
              `أزيلت ${lost} من قطع الأثاث لأنها خارج المقاس الجديد. يمكنك التراجع.`,
            ),
          );
        }
      }}
    >
      {field("width", t("Width", "العرض"))}
      {field("height", t("Height", "الارتفاع"))}
      <Action type="submit" className="min-h-10!">
        {t("Apply", "تطبيق")}
      </Action>
    </form>
  );
}

const ROW =
  "flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-start text-sm text-text-ink outline-none hover:bg-[#f1f5f9] focus-visible:ring-2 focus-visible:ring-[#4f3fe3] dark:hover:bg-white/10";

function OfficeTab({ draft }: { draft: Layout }) {
  const { t } = useSettings();
  const editor = useEditor();
  const nameOf = useKindName();
  const { map, rooms } = draft;
  const closedOff = useMemo(() => closedOffRooms(draft), [draft]);
  const arrivalRoom = roomAt(rooms, map.spawn.x, map.spawn.y);
  const themes: Record<ThemeName, string> = {
    midnight: t("Midnight", "ليلي"),
    daylight: t("Daylight", "نهاري"),
    timber: t("Timber", "خشبي"),
    garden: t("Garden", "حديقة"),
    slate: t("Slate", "رمادي"),
  };
  return (
    <div className="space-y-6">
      <Section title={`${t("Rooms", "الغرف")} (${rooms.length}/${MAX_OFFICE_ROOMS})`}>
        <ul>
          {rooms.map((room) => (
            <li key={room.id}>
              <button type="button" className={ROW} onClick={() => editor.select({ type: "room", id: room.id })}>
                <span className="min-w-0 flex-1 truncate">
                  <bdi>{room.name}</bdi>
                </span>
                {closedOff.includes(room) && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8a4b00] dark:text-[#fcd34d]">
                    <TriangleAlert className="size-4" />
                    {t("No way in", "لا مدخل لها")}
                  </span>
                )}
                {room.privacy === "private" && (
                  <Lock role="img" aria-label={t("Private", "خاصة")} className="size-3.5 text-text-sub" />
                )}
              </button>
            </li>
          ))}
        </ul>
        {arrivalRoom && (
          <p className="text-xs leading-relaxed text-[#8a4b00] dark:text-[#fcd34d]">
            {t(
              `People arrive inside “${arrivalRoom.name}”. Move the arrival spot out of the rooms, or whoever may not enter this one starts there anyway.`,
              `نقطة الوصول داخل «${arrivalRoom.name}». انقلها خارج الغرف، وإلا بدأ فيها حتى من لا يُسمح له بدخولها.`,
            )}
          </p>
        )}
        <Action
          icon={<Plus className="size-4" />}
          disabled={rooms.length >= MAX_OFFICE_ROOMS}
          onClick={editor.drawRoomAnywhere}
        >
          {t("Add a room", "إضافة غرفة")}
        </Action>
      </Section>

      <Section title={t("Theme", "الألوان")}>
        <div className="grid grid-cols-5 gap-1.5">
          {THEMES.map((theme) => {
            const palette = paletteOf(theme);
            return (
              <label key={theme} className="cursor-pointer text-center text-[11px] text-text-sub">
                <input
                  type="radio"
                  name="theme"
                  checked={map.theme === theme}
                  onChange={() => editor.setTheme(theme)}
                  className="peer sr-only"
                />
                <span
                  style={{ backgroundColor: palette.backdrop }}
                  className="mb-1 block h-11 rounded-lg p-1.5 ring-1 ring-black/15 peer-checked:ring-3 peer-checked:ring-[#4f3fe3] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-[#4f3fe3] dark:peer-checked:ring-[#a99cff]"
                >
                  <span
                    style={{ backgroundColor: palette.floor, borderColor: palette.wallTop }}
                    className="block size-full rounded border-2"
                  >
                    <span style={{ backgroundColor: palette.roomEdge }} className="block h-1/2 w-1/2 rounded-sm" />
                  </span>
                </span>
                {themes[theme]}
              </label>
            );
          })}
        </div>
      </Section>

      <Section title={t("Office size in tiles", "مقاس المكتب بالمربعات")}>
        <SizeForm key={`${map.width}x${map.height}`} draft={draft} />
      </Section>

      <details>
        <summary className="cursor-pointer text-xs font-bold text-text-ink">
          {t("Furniture list", "قائمة الأثاث")} ({map.furniture.length})
        </summary>
        <ul className="mt-2">
          {map.furniture.map((piece, index) => (
            <li key={index}>
              <button type="button" className={ROW} onClick={() => editor.select({ type: "piece", piece })}>
                <span className="min-w-0 flex-1 truncate">{nameOf(piece.kind)}</span>
                <span className="text-xs text-text-sub">
                  {t(`Column ${piece.x + 1}, row ${piece.y + 1}`, `العمود ${piece.x + 1}، الصف ${piece.y + 1}`)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

export default function SidePanel() {
  const { t } = useSettings();
  const editor = useEditor();
  const draft = useEditorValue("draft");
  const tool = useEditorValue("tool");
  const selection = useEditorValue("selection");
  const room = selection?.type === "room" && draft.rooms.find(({ id }) => id === selection.id);
  const back = selection && (
    <Action onClick={() => editor.select(null)}>{t("Whole office", "المكتب كله")}</Action>
  );
  return (
    <aside
      aria-label={t("Settings", "الإعدادات")}
      className="flex h-72 shrink-0 flex-col border-t border-[#e8ecf5] bg-white md:h-auto md:w-80 md:border-s md:border-t-0 dark:border-white/10 dark:bg-bg-secondary"
    >
      <div className="flex min-h-13 items-center justify-between gap-2 px-4 pt-2">
        <h2 className="text-sm font-bold text-text-ink">
          {tool === "furniture"
            ? t("Furniture", "الأثاث")
            : room
              ? t("Room", "غرفة")
              : selection
                ? t("Furniture", "الأثاث")
                : t("Office", "المكتب")}
        </h2>
        {back}
      </div>
      <div className="relative min-h-0 flex-1 overflow-y-auto p-4">
        {tool === "furniture" ? (
          <FurnitureTab />
        ) : room ? (
          <RoomForm key={room.id} room={room} />
        ) : selection?.type === "piece" ? (
          <PieceTab piece={selection.piece} />
        ) : (
          <OfficeTab draft={draft} />
        )}
      </div>
    </aside>
  );
}
