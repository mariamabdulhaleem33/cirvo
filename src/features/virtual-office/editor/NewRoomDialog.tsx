import { useState } from "react";
import { useSettings } from "@/context/useSettings";
import OfficeDialog from "../components/OfficeDialog";
import { Action } from "../components/parts";
import type { Rect } from "../types";
import { mayHaveWalls } from "./layout";
import { INPUT, Toggle } from "./fields";
import { useEditor } from "./use-editor";

let drafts = 0;

export default function NewRoomDialog({ area }: { area: Rect }) {
  const { t } = useSettings();
  const editor = useEditor();
  const canHaveWalls = mayHaveWalls(area);
  const [name, setName] = useState("");
  const [walls, setWalls] = useState(canHaveWalls);
  const close = () => editor.drawRoom(null);
  return (
    <OfficeDialog
      title={t("New room", "غرفة جديدة")}
      description={t(
        `${area.w} by ${area.h} tiles. You can set who may enter next.`,
        `${area.w} في ${area.h} مربعات. يمكنك بعدها تحديد من يمكنه الدخول.`,
      )}
      onClose={close}
    >
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          editor.addRoom(
            {
              id: `draft-${++drafts}`,
              name: name.trim(),
              privacy: "public",
              bounds: area,
              floor: null,
              canEnter: true,
              guestsAllowed: false,
              microphone: true,
              camera: true,
              screenShare: true,
              recording: false,
              members: [],
            },
            walls,
          );
        }}
      >
        <label className="block space-y-1.5 text-xs font-bold text-text-ink">
          {t("Room name", "اسم الغرفة")}
          <input
            autoFocus
            type="text"
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={`${INPUT} font-normal`}
          />
        </label>
        <Toggle
          label={t("Walls with a door", "حوائط بباب")}
          hint={
            canHaveWalls
              ? t("Without walls people walk in from any side.", "بدون حوائط يدخل الناس من أي جهة.")
              : t("The room is too small for walls.", "الغرفة أصغر من أن تُحاط بحوائط.")
          }
          checked={walls}
          disabled={!canHaveWalls}
          onChange={setWalls}
        />
        <div className="flex justify-end gap-2">
          <Action onClick={close}>{t("Cancel", "إلغاء")}</Action>
          <Action type="submit" tone="solid" disabled={name.trim() === ""}>
            {t("Add the room", "إضافة الغرفة")}
          </Action>
        </div>
      </form>
    </OfficeDialog>
  );
}
