import { useEffect, useRef, useState } from "react";
import { Maximize, Minus, Plus } from "lucide-react";
import { useSettings } from "@/context/useSettings";
import { busyWithKeys } from "../lib/keys";
import { EditorScene } from "./EditorScene";
import type { Tool } from "./LayoutEditor";
import { useEditor, useEditorValue } from "./use-editor";

const TOOL_KEYS: Record<string, Tool> = {
  KeyV: "select",
  KeyM: "room",
  KeyW: "wall",
  KeyF: "furniture",
  KeyE: "erase",
  KeyS: "arrival",
};
const ARROWS: Record<string, readonly [number, number]> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

export default function EditorCanvas() {
  const { t } = useSettings();
  const editor = useEditor();
  const tool = useEditorValue("tool");
  const hostRef = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState<EditorScene | null>(null);
  const [failed, setFailed] = useState(false);

  const arrival = t("Arrival", "مكان الوصول");
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let current: EditorScene | null = null;
    let left = false;
    EditorScene.create(host, editor, arrival).then(
      (created) => {
        if (left) return created.destroy();
        current = created;
        setScene(created);
      },
      () => setFailed(true),
    );
    return () => {
      left = true;
      setScene(null);
      current?.destroy();
    };
  }, [editor, arrival]);

  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.altKey || busyWithKeys(event.target)) return;
      const arrow = ARROWS[event.code];
      if (event.ctrlKey || event.metaKey) {
        if (event.code === "KeyZ" && !event.shiftKey) editor.undo();
        else if (event.code === "KeyY" || event.code === "KeyZ") editor.redo();
        else return;
      } else if (arrow) {
        if (!editor.nudge(...arrow)) return;
      } else if (event.code === "Delete" || event.code === "Backspace") editor.removeSelected();
      else if (event.code === "KeyR") editor.turn();
      else if (event.code === "Escape") {
        editor.drop(true);
        editor.select(null);
      } else if (event.code in TOOL_KEYS) editor.setTool(TOOL_KEYS[event.code]);
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [editor]);

  const hints: Record<Tool, string> = {
    select: t(
      "Click a room or a piece to change it, then drag it. Drag the floor to move the view.",
      "اضغط على غرفة أو قطعة لتعديلها ثم اسحبها. اسحب الأرض لتحريك العرض.",
    ),
    room: t("Drag over the floor to draw a room.", "اسحب على الأرض لرسم غرفة."),
    wall: t("Drag to build a straight wall. Leave gaps for doors.", "اسحب لبناء حائط مستقيم. اترك فراغات للأبواب."),
    furniture: t("Click where the piece should stand. R turns it.", "اضغط حيث تريد وضع القطعة. زر R يديرها."),
    erase: t("Click or drag over walls and furniture to remove them.", "اضغط أو اسحب فوق الحوائط والأثاث لإزالتها."),
    arrival: t("Click the tile where people come in.", "اضغط على المربع الذي يصل إليه الناس عند الدخول."),
  };
  const round =
    "inline-flex size-10 items-center justify-center rounded-xl bg-white/95 text-[#202226] shadow-md cursor-pointer hover:bg-white outline-none focus-visible:ring-3 focus-visible:ring-[#a99cff] dark:bg-[#151b36]/95 dark:text-white dark:hover:bg-[#1d2547]";
  const controls = [
    { label: t("Zoom in", "تكبير"), icon: <Plus className="size-5" />, act: () => scene?.zoomBy(1.25) },
    { label: t("Zoom out", "تصغير"), icon: <Minus className="size-5" />, act: () => scene?.zoomBy(0.8) },
    { label: t("Show everything", "إظهار الكل"), icon: <Maximize className="size-5" />, act: () => scene?.fit() },
  ];

  return (
    <div className="relative min-h-0 min-w-0 flex-1 overflow-hidden bg-[#12153a]">
      <div
        ref={hostRef}
        tabIndex={0}
        role="application"
        aria-label={t(
          "Office plan. Choose a room or piece in the settings beside it, then move it with the arrow keys.",
          "مخطط المكتب. اختر غرفة أو قطعة من الإعدادات بجانبه ثم حركها بأسهم لوحة المفاتيح.",
        )}
        className="absolute inset-0 overflow-hidden outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-[#a99cff]"
      />
      {failed ? (
        <p className="absolute inset-0 flex items-center justify-center p-8 text-center text-sm text-white">
          {t(
            "This browser cannot draw the map (WebGL is off). The settings beside it still work.",
            "المتصفح لا يستطيع رسم الخريطة (WebGL غير مفعّل). ما زالت الإعدادات بجانبها تعمل.",
          )}
        </p>
      ) : (
        <p className="pointer-events-none absolute start-4 bottom-4 me-20 rounded-xl bg-[#0b0e23]/80 px-3 py-2 text-xs font-medium text-white">
          {hints[tool]}
        </p>
      )}
      <div className="absolute end-4 bottom-4 flex flex-col gap-2">
        {controls.map(({ label, icon, act }) => (
          <button key={label} type="button" className={round} onClick={act} aria-label={label} title={label}>
            {icon}
          </button>
        ))}
      </div>
    </div>
  );
}
