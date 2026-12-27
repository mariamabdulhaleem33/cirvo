interface AttendanceMemberCellProps {
  name: string;
  initials: string;
  avatarBg: string;
  subtitle: string;
}

export default function AttendanceMemberCell({
  name,
  initials,
  avatarBg,
  subtitle,
}: AttendanceMemberCellProps) {
  return (
    <div className="flex items-center gap-3 min-w-0">
      <span
        style={{ backgroundColor: avatarBg }}
        className="w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
      >
        {initials}
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-text-ink truncate">{name}</p>
        <p className="text-xs text-text-sub truncate">{subtitle}</p>
      </div>
    </div>
  );
}
