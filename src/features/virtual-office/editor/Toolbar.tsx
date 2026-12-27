import { Armchair, BrickWall, Eraser, MapPin, MousePointer2, Redo2, SquareDashed, Undo2 } from "lucide-react";
import { useSettings } from "@/context/useSettings";
import { IconAction } from "../components/parts";
import type { Tool } from "./LayoutEditor";
import { useEditor, useEditorValue } from "./use-editor";

export default function Toolbar() {
  const { t } = useSettings();
  const editor = useEditor();
  const current = useEditorValue("tool");
  const canUndo = useEditorValue("canUndo");
  const canRedo = useEditorValue("canRedo");
  const tools: { tool: Tool; label: string; key: string; icon: typeof Eraser }[] = [
    { tool: "select", label: t("Select", "تحديد"), key: "V", icon: MousePointer2 },
    { tool: "room", label: t("Room", "غرفة"), key: "M", icon: SquareDashed },
    { tool: "wall", label: t("Wall", "حائط"), key: "W", icon: BrickWall },
    { tool: "furniture", label: t("Furniture", "أثاث"), key: "F", icon: Armchair },
    { tool: "erase", label: t("Erase", "مسح"), key: "E", icon: Eraser },
    { tool: "arrival", label: t("Arrival", "مكان الوصول"), key: "S", icon: MapPin },
  ];
  return (
    <div
      role="toolbar"
      aria-label={t("Drawing tools", "أدوات الرسم")}
      className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-[#e8ecf5] bg-white px-3 py-1.5 dark:border-white/10 dark:bg-bg-secondary"
    >
      {tools.map(({ tool, label, key, icon: Icon }) => (
        <button
          key={tool}
          type="button"
          aria-pressed={current === tool}
          aria-keyshortcuts={key}
          title={`${label} (${key})`}
          onClick={() => editor.setTool(tool)}
          className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs sm:px-3 font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#4f3fe3] focus-visible:ring-offset-2 dark:focus-visible:ring-[#a99cff] ${
            current === tool
              ? "bg-[#4f3fe3] text-white"
              : "text-text-ink hover:bg-[#f1f5f9] dark:hover:bg-white/10"
          }`}
        >
          <Icon className="size-4" />
          <span className="sr-only sm:not-sr-only">{label}</span>
        </button>
      ))}
      <span aria-hidden="true" className="mx-1.5 h-6 w-px shrink-0 bg-[#dce3ef] dark:bg-white/15" />
      <IconAction label={t("Undo", "تراجع")} aria-keyshortcuts="Control+Z" disabled={!canUndo} onClick={editor.undo}>
        <Undo2 className="size-4.5" />
      </IconAction>
      <IconAction
        label={t("Redo", "إعادة")}
        aria-keyshortcuts="Control+Shift+Z"
        disabled={!canRedo}
        onClick={editor.redo}
      >
        <Redo2 className="size-4.5" />
      </IconAction>
    </div>
  );
}
