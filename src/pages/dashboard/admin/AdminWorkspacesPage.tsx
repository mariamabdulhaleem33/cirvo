import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, DoorOpen, LogIn, PencilRuler, Plus, Trash2, X } from "lucide-react";
import { useMutation, useQueries, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import Btn from "@/components/ui/Btn";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";
import { ListPageSkeleton } from "@/components/dashboard/skeletons";
import { useSettings } from "@/context/useSettings";
import { useWorkspacesQuery } from "@/hooks/queries/useOrgQueries";
import { apiErrorMessage } from "@/lib/apiError";
import { getSavedOrgId } from "@/lib/auth";
import { workspacesService } from "@/services/workspaces.service";
import { STARTER_MAP } from "@/features/virtual-office/lib/starterMap";
import { noop } from "@/lib/utils";

const ROOM_COUNTS_CACHE_KEY = "cirvo_workspace_rooms_count_v1";

interface WorkspaceItem {
  id: string;
  name: string;
  map?: { width?: number; height?: number; theme?: string; rooms?: { id: string }[] };
  rooms?: { id: string; name?: string }[];
  rooms_count?: number;
  roomsCount?: number;
}

function readCachedCounts(): Record<string, number> {
  try {
    const raw = localStorage.getItem(ROOM_COUNTS_CACHE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function writeCachedCount(workspaceId: string, count: number) {
  try {
    const current = readCachedCounts();
    current[workspaceId] = count;
    localStorage.setItem(ROOM_COUNTS_CACHE_KEY, JSON.stringify(current));
  } catch {
      noop();
    }
}

function removeCachedCount(workspaceId: string) {
  try {
    const current = readCachedCounts();
    delete current[workspaceId];
    localStorage.setItem(ROOM_COUNTS_CACHE_KEY, JSON.stringify(current));
  } catch {
      noop();
    }
}

export default function AdminWorkspacesPage() {
  const { t } = useSettings();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const workspacesQuery = useWorkspacesQuery();
  const orgId = getSavedOrgId();

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("Main Office");
  const [deleting, setDeleting] = useState<WorkspaceItem | null>(null);
  const [cachedCounts, setCachedCounts] = useState<Record<string, number>>(() =>
    readCachedCounts(),
  );

  const workspaces = useMemo(
    () => (workspacesQuery.data?.data ?? []) as WorkspaceItem[],
    [workspacesQuery.data],
  );

  const detailQueries = useQueries({
    queries: workspaces.map((ws) => ({
      queryKey: ["workspace", orgId, ws.id],
      enabled: Boolean(orgId && ws.id),
      staleTime: 15_000,
      queryFn: () => workspacesService.get(orgId!, ws.id),
    })),
  });

  const liveCounts: Record<string, number> = {};
  workspaces.forEach((ws, idx) => {
    const detail = detailQueries[idx]?.data as
      | { data?: { rooms?: unknown[] }; rooms?: unknown[] }
      | undefined;
    const rooms = detail?.data?.rooms ?? detail?.rooms ?? ws.rooms;
    if (Array.isArray(rooms)) {
      liveCounts[ws.id] = rooms.length;
    }
  });
  const liveCountsKey = JSON.stringify(liveCounts);

  useEffect(() => {
    if (liveCountsKey === "{}") return;
    try {
      const merged = { ...readCachedCounts(), ...JSON.parse(liveCountsKey) };
      localStorage.setItem(ROOM_COUNTS_CACHE_KEY, JSON.stringify(merged));
    } catch {
      noop();
    }
  }, [liveCountsKey]);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["workspaces"] });
    queryClient.invalidateQueries({ queryKey: ["workspace"] });
  };

  const createMutation = useMutation({
    mutationFn: (workspaceName: string) =>
      workspacesService.create(orgId!, {
        name: workspaceName,
        map: STARTER_MAP,
      }),
    onSuccess: (res) => {
      toast.success(t("Workspace created", "تم إنشاء المكتب"));
      invalidate();
      setCreateOpen(false);
      const createdId = (res as { data?: { id?: string } })?.data?.id;
      if (createdId) {
        writeCachedCount(createdId, 0);
        navigate(`/admin/workspaces/${createdId}/rooms`, {
          state: { workspaceId: createdId, workspaceName: name },
        });
      }
    },
    onError: (err) =>
      toast.error(apiErrorMessage(err, t("Couldn't create workspace.", "تعذّر إنشاء المكتب."))),
  });

  const deleteMutation = useMutation({
    mutationFn: (workspaceId: string) =>
      workspacesService.remove(orgId!, workspaceId),
    onSuccess: (_res, workspaceId) => {
      toast.success(t("Workspace deleted", "تم حذف المكتب"));
      removeCachedCount(workspaceId);
      setCachedCounts(readCachedCounts());
      setDeleting(null);
      invalidate();
    },
    onError: (err) =>
      toast.error(apiErrorMessage(err, t("Couldn't delete workspace.", "تعذّر حذف المكتب."))),
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || !orgId) return;
    createMutation.mutate(trimmed);
  };

  if (workspacesQuery.isLoading) {
    return <ListPageSkeleton />;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
            {t("Workspaces", "المكاتب")}
          </h1>
          <p className="text-sm text-text-sub">
            {t(
              "Manage your company offices and open their rooms.",
              "إدارة مكاتب الشركة والدخول إلى الغرف التابعة لكل مكتب.",
            )}
          </p>
        </div>

        <div className="w-full sm:w-auto sm:min-w-44">
          <Btn
            type="main"
            label={t("New workspace", "مكتب جديد")}
            ico={<Plus className="w-4 h-4" />}
            onClick={() => setCreateOpen(true)}
          />
        </div>
      </div>

      {workspaces.length === 0 ? (
        <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-10 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f1f5f9] dark:bg-white/5 text-text-ink">
            <Building2 className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-text-ink">
              {t("No workspaces yet", "لا توجد مكاتب بعد")}
            </h2>
            <p className="text-sm text-text-sub">
              {t(
                "Create your first workspace with default map bounds to start adding rooms.",
                "أنشئ أول مكتب بإعدادات خريطة افتراضية لتتمكن من إضافة الغرف.",
              )}
            </p>
          </div>
          <div className="flex justify-center">
            <Btn
              type="main"
              width="w-auto"
              className="px-6"
              label={t("Create workspace", "إنشاء مكتب")}
              onClick={() => setCreateOpen(true)}
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {workspaces.map((ws, idx) => {
            const mapW = ws.map?.width ?? 20;
            const mapH = ws.map?.height ?? 16;

            const q = detailQueries[idx];
            const detail = q?.data as
              | { data?: { rooms?: unknown[] }; rooms?: unknown[] }
              | undefined;
            const detailRooms = detail?.data?.rooms ?? detail?.rooms;

            const roomsCount = Array.isArray(detailRooms)
              ? detailRooms.length
              : Array.isArray(ws.rooms)
                ? ws.rooms.length
                : typeof ws.rooms_count === "number"
                  ? ws.rooms_count
                  : typeof ws.roomsCount === "number"
                    ? ws.roomsCount
                    : (liveCounts[ws.id] ?? cachedCounts[ws.id]);

            return (
              <article
                key={ws.id}
                className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-text-ink truncate">
                      {ws.name}
                    </h2>
                    <span className="shrink-0 rounded-full bg-[#f1f5f9] dark:bg-white/10 px-2.5 py-0.5 text-xs font-medium text-text-sub tabular-nums">
                      {mapW} × {mapH}
                    </span>
                  </div>
                  <p className="text-xs text-text-sub tabular-nums">
                    {q?.isLoading && roomsCount === undefined
                      ? t("Loading rooms...", "جاري تحميل عدد الغرف...")
                      : t(
                          `${roomsCount ?? 0} rooms`,
                          `${roomsCount ?? 0} غرفة`,
                        )}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <Btn
                    type="secondary"
                    LinkLabel={t("Enter", "دخول")}
                    ico={<LogIn className="w-4 h-4" />}
                    onClick={() =>
                      navigate("/admin/virtual-office", {
                        state: { workspaceId: ws.id },
                      })
                    }
                  />
                  <Btn
                    type="secondary"
                    LinkLabel={t("Edit the map", "تعديل الخريطة")}
                    LinkTo={`/admin/workspaces/${ws.id}/layout`}
                    ico={<PencilRuler className="w-4 h-4" />}
                  />
                  <Btn
                    type="secondary"
                    LinkLabel={t("View rooms", "عرض الغرف")}
                    ico={<DoorOpen className="w-4 h-4" />}
                    onClick={() =>
                      navigate(`/admin/workspaces/${ws.id}/rooms`, {
                        state: { workspaceId: ws.id, workspaceName: ws.name },
                      })
                    }
                  />
                  <Btn
                    type="secondary"
                    LinkLabel={t("Delete", "حذف")}
                    ico={<Trash2 className="w-4 h-4" />}
                    className="border-red-500/30 text-red-600 dark:text-red-400"
                    onClick={() => setDeleting(ws)}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}

      {deleting && (
        <ConfirmDeleteModal
          title={t(`Delete “${deleting.name}”?`, `حذف «${deleting.name}»؟`)}
          description={t(
            "Its map and rooms are deleted for everyone. This cannot be undone.",
            "ستُحذف خريطته وغرفه لدى الجميع، ولا يمكن التراجع عن ذلك.",
          )}
          confirmLabel={t("Delete workspace", "حذف المكتب")}
          isDeleting={deleteMutation.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={() => deleteMutation.mutate(deleting.id)}
        />
      )}

      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-text-ink">
                  {t("New workspace", "مكتب جديد")}
                </h2>
                <p className="text-sm text-text-sub">
                  {t(
                    "A 24×18 starter office map will be configured automatically.",
                    "سيتم ضبط خريطة مكتب افتراضية 24×18 تلقائيًا.",
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label={t("Close modal", "إغلاق النافذة")}
                className="rounded-lg p-1.5 text-text-sub hover:bg-[#f1f5f9] dark:bg-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-text-ink">
                  {t("Workspace name", "اسم المكتب")}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 text-sm font-medium text-text-ink focus:outline-none focus:border-[#2589f5]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <Btn
                  type="secondary"
                  width="w-auto"
                  LinkLabel={t("Cancel", "إلغاء")}
                  onClick={() => setCreateOpen(false)}
                />
                <Btn
                  type="main"
                  buttonType="submit"
                  width="w-auto"
                  className="px-6"
                  label={t("Create", "إنشاء")}
                  isLoading={createMutation.isPending}
                />
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
