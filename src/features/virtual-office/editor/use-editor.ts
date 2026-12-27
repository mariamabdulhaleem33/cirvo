import { createContext, use, useSyncExternalStore } from "react";
import type { EditorSnapshot, LayoutEditor } from "./LayoutEditor";

export const EditorContext = createContext<LayoutEditor | null>(null);

export function useEditor(): LayoutEditor {
  const editor = use(EditorContext);
  if (!editor) throw new Error("The floor plan's parts belong inside LayoutPage");
  return editor;
}

export function useEditorValue<K extends keyof EditorSnapshot>(key: K): EditorSnapshot[K] {
  const editor = useEditor();
  return useSyncExternalStore(editor.subscribe, () => editor.getSnapshot()[key]);
}
