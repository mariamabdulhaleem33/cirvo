interface AccessLinksStatsCardsProps {
  activeCount: number;
  guestsThisMonth: number;
  revokedCount: number;
}

export default function AccessLinksStatsCards({
  activeCount,
  guestsThisMonth,
  revokedCount,
}: AccessLinksStatsCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="rounded-3xl border border-[#e8ecf5] bg-white p-5 space-y-2">
        <p className="text-xs font-medium text-text-sub">Active links</p>
        <p className="text-3xl font-bold text-text-ink tabular-nums">
          {activeCount}
        </p>
      </div>

      <div className="rounded-3xl border border-[#e8ecf5] bg-white p-5 space-y-2">
        <p className="text-xs font-medium text-text-sub">Guests this month</p>
        <p className="text-3xl font-bold text-text-ink tabular-nums">
          {guestsThisMonth}
        </p>
      </div>

      <div className="rounded-3xl border border-[#e8ecf5] bg-white p-5 space-y-2">
        <p className="text-xs font-medium text-text-sub">Revoked links</p>
        <p className="text-3xl font-bold text-text-ink tabular-nums">
          {revokedCount}
        </p>
      </div>
    </div>
  );
}