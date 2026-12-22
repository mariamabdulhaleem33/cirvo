import { OFFICE_ZONES } from "@/constants/dashboard/virtualOfficeScene";

interface OfficeFurnitureLayerProps {
  zoom: number;
  panX: number;
  panY: number;
  toIso: (x: number, y: number) => { isoX: number; isoY: number };
}

export default function OfficeFurnitureLayer({
  zoom,
  panX,
  panY,
  toIso,
}: OfficeFurnitureLayerProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {OFFICE_ZONES.map((zone) => {
        const deskCenter = toIso(
          zone.x + zone.width * 0.5,
          zone.y + zone.depth * 0.55,
        );
        const plantPos = toIso(zone.x + 28, zone.y + 28);

        return (
          <div key={zone.id}>
            <div
              style={{
                transform: `translate3d(${deskCenter.isoX}px, ${deskCenter.isoY}px, 0) translate(-50%, -50%) scale(${zoom})`,
              }}
              className="absolute top-0 start-0 origin-center"
            >
              <svg width="110" height="64" viewBox="0 0 110 64" fill="none">
                <polygon
                  points="55,4 104,30 55,56 6,30"
                  fill="#312e81"
                  stroke="#818cf8"
                  strokeWidth="1.5"
                />
                <polygon points="6,30 55,56 55,63 6,37" fill="#1e1b4b" />
                <polygon points="104,30 55,56 55,63 104,37" fill="#0f172a" />

                <rect
                  x="43"
                  y="16"
                  width="24"
                  height="14"
                  rx="2"
                  fill="#38bdf8"
                  fillOpacity="0.85"
                />
              </svg>
            </div>

            <div
              style={{
                transform: `translate3d(${plantPos.isoX + panX * 0}, ${plantPos.isoY + panY * 0}px, 0) translate(-50%, -80%) scale(${zoom})`,
              }}
              className="absolute top-0 start-0 origin-bottom"
            >
              <div className="h-6 w-6 rounded-full bg-emerald-400/80 border-2 border-emerald-200/60 shadow-md" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
