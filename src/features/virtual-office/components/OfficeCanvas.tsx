import { useEffect, useRef, useState } from "react";
import { LocateFixed, Minus, Plus } from "lucide-react";
import { useSettings } from "@/context/useSettings";
import { busyWithKeys } from "../lib/keys";
import { OfficeScene } from "../scene/OfficeScene";
import type { Direction } from "../types";
import { toast } from "../lib/toast";
import { useOffice } from "./office-context";

const KEYS: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyW: "up",
  KeyS: "down",
  KeyA: "left",
  KeyD: "right",
};

interface OfficeCanvasProps {

  hidden: boolean;
  onPerson: (id: string | null) => void;
}

export default function OfficeCanvas({ hidden, onPerson }: OfficeCanvasProps) {
  const { t } = useSettings();
  const { session } = useOffice();
  const { world, meeting } = session;
  const hostRef = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState<OfficeScene | null>(null);
  const [following, setFollowing] = useState(true);
  const [failed, setFailed] = useState(false);

  const events = useRef({ onPerson, t });
  useEffect(() => {
    events.current = { onPerson, t };
  });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let current: OfficeScene | null = null;
    let left = false;
    OfficeScene.create(host, world, meeting, {
      person: (id) => events.current.onPerson(id),
      closedRoom: (room) => {
        const text = events.current.t;
        toast.info(
          text(
            `“${room.name}” is for its members only.`,
            `«${room.name}» لأعضائها فقط.`,
          ),
        );
      },
      following: setFollowing,
    }).then(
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
  }, [world, meeting]);

  useEffect(() => {
    if (hidden) return;
    const press = (event: KeyboardEvent) => {
      const direction = KEYS[event.code];
      if (!direction || event.ctrlKey || event.metaKey || event.altKey) return;
      if (busyWithKeys(event.target)) return;
      event.preventDefault();
      if (event.repeat) return;
      world.hold(direction);
      scene?.recenter();
    };
    const release = (event: KeyboardEvent) => {
      const direction = KEYS[event.code];
      if (direction) world.letGo(direction);
    };
    const releaseAll = () => world.letGo();
    window.addEventListener("keydown", press);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", releaseAll);
    return () => {
      window.removeEventListener("keydown", press);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", releaseAll);
      world.letGo();
    };
  }, [world, scene, hidden]);

  const round =
    "inline-flex size-10 items-center justify-center rounded-xl bg-white/95 text-[#202226] shadow-md cursor-pointer hover:bg-white outline-none focus-visible:ring-3 focus-visible:ring-[#a99cff] dark:bg-[#151b36]/95 dark:text-white dark:hover:bg-[#1d2547]";

  return (
    <>
      <div
        ref={hostRef}
        tabIndex={0}
        role="application"
        aria-label={t(
          "Office map. Walk with the arrow keys. The Rooms and People panels do the same without the map.",
          "خريطة المكتب. تحرك بأسهم لوحة المفاتيح. لوحتا الغرف والأشخاص تقومان بالمهمة نفسها بدون الخريطة.",
        )}
        className="absolute inset-0 overflow-hidden outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-[#a99cff]"
      />
      {failed && (
        <p className="absolute inset-0 flex items-center justify-center p-8 text-center text-sm text-white">
          {t(
            "This browser cannot draw the map (WebGL is off). You can still move with the Rooms and People panels.",
            "المتصفح لا يستطيع رسم الخريطة (WebGL غير مفعّل). ما زال بإمكانك التنقل من لوحتي الغرف والأشخاص.",
          )}
        </p>
      )}
      <div className="absolute bottom-4 end-4 flex flex-col gap-2">
        {!following && (
          <button
            type="button"
            className={round}
            onClick={() => scene?.recenter()}
            aria-label={t("Back to me", "العودة إلى مكاني")}
            title={t("Back to me", "العودة إلى مكاني")}
          >
            <LocateFixed className="size-5" />
          </button>
        )}
        <button
          type="button"
          className={round}
          onClick={() => scene?.zoomBy(1.25)}
          aria-label={t("Zoom in", "تكبير")}
          title={t("Zoom in", "تكبير")}
        >
          <Plus className="size-5" />
        </button>
        <button
          type="button"
          className={round}
          onClick={() => scene?.zoomBy(0.8)}
          aria-label={t("Zoom out", "تصغير")}
          title={t("Zoom out", "تصغير")}
        >
          <Minus className="size-5" />
        </button>
      </div>
    </>
  );
}
