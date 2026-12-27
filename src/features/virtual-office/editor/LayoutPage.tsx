import { useEffect, useState } from "react";
import { Link, useBlocker, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useSettings } from "@/context/useSettings";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { apiErrorMessage } from "@/lib/apiError";
import { workspacesService } from "@/services/workspaces.service";
import type { ApiWorkspace } from "@/types/api";
import OfficeDialog from "../components/OfficeDialog";
import OfficeMessage from "../components/OfficeMessage";
import { Action } from "../components/parts";
import { MAX_OFFICE_ROOMS } from "../lib/rooms";
import { toast } from "../lib/toast";
import EditorCanvas from "./EditorCanvas";
import { LayoutEditor, type EditorNotice } from "./LayoutEditor";
import NewRoomDialog from "./NewRoomDialog";
import SidePanel from "./SidePanel";
import Toolbar from "./Toolbar";
import { INPUT } from "./fields";
import { MIN_ROOM, layoutOf } from "./layout";
import { SaveError, saveLayout } from "./save";
import { EditorContext, useEditor, useEditorValue } from "./use-editor";
import { noop } from "@/lib/utils";

export default function LayoutPage() {
  const { t } = useSettings();
  const navigate = useNavigate();
  const { workspaceId = "" } = useParams();
  const orgId = useCurrentUserQuery().data?.activeMembership?.organization.id ?? null;

  const office = useQuery({
    queryKey: ["layout", orgId, workspaceId],
    queryFn: () => workspacesService.get(orgId!, workspaceId),
    enabled: !!orgId,
    staleTime: Infinity,
    gcTime: 0,
  });
  if (office.isError) {
    return (
      <OfficeMessage
        title={t("Couldn't open the plan", "تعذّر فتح المخطط")}
        actions={
          <>
            <Action onClick={() => navigate("/admin/workspaces")}>{t("Workspaces", "المكاتب")}</Action>
            <Action tone="solid" onClick={() => void office.refetch()}>
              {t("Try again", "حاول مرة أخرى")}
            </Action>
          </>
        }
      >
        <p>{apiErrorMessage(office.error, t("Check your connection.", "تحقق من اتصالك بالإنترنت."))}</p>
      </OfficeMessage>
    );
  }
  if (!orgId || office.isPending) {
    return <OfficeMessage busy title={t("Opening the plan…", "جارٍ فتح المخطط…")} />;
  }
  return <Plan key={workspaceId} orgId={orgId} workspace={office.data.data} />;
}

function Plan({ orgId, workspace }: { orgId: string; workspace: ApiWorkspace }) {
  const [editor] = useState(() => new LayoutEditor(layoutOf(workspace)));
  return (
    <EditorContext value={editor}>
      <PlanEditor orgId={orgId} workspaceId={workspace.id} />
    </EditorContext>
  );
}

function PlanEditor({ orgId, workspaceId }: { orgId: string; workspaceId: string }) {
  const { t } = useSettings();
  const client = useQueryClient();
  const editor = useEditor();
  const name = useEditorValue("draft").name;
  const dirty = useEditorValue("dirty");
  const newRoom = useEditorValue("newRoom");

  useEffect(() => {
    const notices: Record<EditorNotice, string> = {
      "in-the-way": t("Something is in the way there.", "يوجد شيء في هذا المكان."),
      "no-space": t("There is no free space. Make the office bigger or move something.", "لا يوجد مكان فارغ. كبّر المكتب أو انقل شيئًا."),
      "small-room": t(
        `Drag further: a room needs at least ${MIN_ROOM} by ${MIN_ROOM} tiles.`,
        `اسحب أكثر: تحتاج الغرفة إلى ${MIN_ROOM} في ${MIN_ROOM} مربعات على الأقل.`,
      ),
      "room-limit": t(
        `An office can have up to ${MAX_OFFICE_ROOMS} rooms.`,
        `أقصى عدد للغرف في المكتب هو ${MAX_OFFICE_ROOMS}.`,
      ),
      "blocked-arrival": t("People can't arrive inside a wall or furniture.", "لا يمكن الوصول داخل حائط أو قطعة أثاث."),
    };

    return editor.onNotice((notice) => toast.info(notices[notice], { id: "plan" }));
  }, [editor, t]);

  const save = useMutation({
    mutationFn: () => {
      const { saved, draft } = editor.getSnapshot();
      return saveLayout(orgId, workspaceId, saved, draft, editor.roomCreated);
    },
    onSuccess: (layout) => {
      editor.markSaved(layout);
      toast.success(t("Saved. People in the office see it now.", "تم الحفظ. يراه الآن كل من في المكتب."));
    },
    onError: async (error) => {
      const room = error instanceof SaveError ? error.room : null;
      const reason = apiErrorMessage(
        error instanceof SaveError ? error.cause : error,
        t("Couldn't save the plan. Your changes are still here.", "تعذّر حفظ المخطط. تعديلاتك ما زالت هنا."),
      );
      if (room) editor.select({ type: "room", id: room.id });
      toast.error(room ? `${room.name}: ${reason}` : reason);

      try {
        editor.rebase(layoutOf((await workspacesService.get(orgId, workspaceId)).data));
      } catch {
      noop();
    }
    },
    onSettled: () => {
      void client.invalidateQueries({ queryKey: ["workspace"] });
      void client.invalidateQueries({ queryKey: ["workspaces"] });
    },
  });

  const submit = () => {
    const { draft } = editor.getSnapshot();
    const nameless = draft.rooms.find((room) => room.name.trim() === "");
    if (nameless) editor.select({ type: "room", id: nameless.id });
    if (nameless || draft.name.trim() === "") {
      toast.error(nameless ? t("This room needs a name.", "تحتاج هذه الغرفة إلى اسم.") : t("The office needs a name.", "يحتاج المكتب إلى اسم."));
      return;
    }
    save.mutate();
  };

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname,
  );
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const state = save.isPending
    ? t("Saving…", "جارٍ الحفظ…")
    : dirty
      ? t("Not saved yet", "لم يُحفظ بعد")
      : t("Saved", "محفوظ");

  return (
    <div className="flex h-full min-h-0 flex-col bg-white dark:bg-bg-secondary" inert={save.isPending}>
      <header className="flex min-h-13 shrink-0 items-center gap-2 border-b border-[#e8ecf5] px-3 py-1.5 dark:border-white/10">
        <Link
          to={`/admin/workspaces/${workspaceId}/rooms`}
          aria-label={t("Back to the rooms", "العودة إلى الغرف")}
          title={t("Back to the rooms", "العودة إلى الغرف")}
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-text-sub outline-none hover:bg-[#f1f5f9] hover:text-text-ink focus-visible:ring-2 focus-visible:ring-[#4f3fe3] dark:hover:bg-white/10"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <input
          type="text"
          maxLength={120}
          value={name}
          aria-label={t("Office name", "اسم المكتب")}
          aria-invalid={name.trim() === ""}
          onChange={(event) => editor.rename(event.target.value)}
          className={`${INPUT} min-w-24 max-w-64 font-bold`}
        />
        <p role="status" className="min-w-0 flex-1 truncate text-xs text-text-sub">
          {state}
        </p>
        <Action disabled={!dirty} onClick={editor.discard} className="shrink-0 whitespace-nowrap">
          {t("Undo all", "تراجع عن الكل")}
        </Action>
        <Action tone="solid" disabled={!dirty} onClick={submit}>
          {t("Save", "حفظ")}
        </Action>
      </header>
      <Toolbar />
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <EditorCanvas />
        <SidePanel />
      </div>
      {newRoom && <NewRoomDialog area={newRoom} />}
      {blocker.state === "blocked" && (
        <OfficeDialog
          title={t("Leave without saving?", "هل تريد الخروج بدون حفظ؟")}
          description={t("Your changes to the plan will be lost.", "ستفقد تعديلاتك على المخطط.")}
          onClose={() => blocker.reset()}
        >
          <div className="flex justify-end gap-2">
            <Action onClick={() => blocker.proceed()}>{t("Leave without saving", "الخروج بدون حفظ")}</Action>
            <Action tone="solid" onClick={() => blocker.reset()}>
              {t("Keep editing", "متابعة التعديل")}
            </Action>
          </div>
        </OfficeDialog>
      )}
    </div>
  );
}
