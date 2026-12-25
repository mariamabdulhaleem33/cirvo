import { Skeleton } from "@/components/ui/skeleton";

const CARD =
  "rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary";

export function PageHeaderSkeleton({ withButton = true }: { withButton?: boolean }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="space-y-2">
        <Skeleton className="h-7 w-44 sm:w-56" />
        <Skeleton className="h-4 w-64 max-w-[70vw]" />
      </div>
      {withButton && <Skeleton className="h-10 w-36 rounded-xl" />}
    </div>
  );
}

export function KpiCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`${CARD} p-4 space-y-3`}>
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-7 w-14" />
          <Skeleton className="h-3 w-24" />
        </div>
      ))}
    </div>
  );
}

export function TableCardSkeleton({
  rows = 6,
  withFilters = true,
}: {
  rows?: number;
  withFilters?: boolean;
}) {
  return (
    <div className={`${CARD} overflow-hidden`}>
      {withFilters && (
        <div className="flex flex-wrap items-center gap-2 p-4 border-b border-[#eef2f7] dark:border-white/5">
          <Skeleton className="h-9 w-56 max-w-full rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      )}
      <div className="p-4 space-y-3">
        <div className="flex gap-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-20 hidden sm:block" />
          <Skeleton className="h-4 w-16" />
        </div>
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="w-8 h-8 rounded-full shrink-0" />
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-6 w-16 rounded-full hidden sm:block" />
            <Skeleton className="h-4 w-14" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Bare table-rows skeleton — sits inside an existing table card. */
export function TableRowsSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="py-2 space-y-3">
      <div className="flex gap-3 px-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 flex-1" />
        <Skeleton className="h-4 w-20 hidden sm:block" />
        <Skeleton className="h-4 w-16" />
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-2">
          <Skeleton className="w-8 h-8 rounded-full shrink-0" />
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-6 w-16 rounded-full hidden sm:block" />
          <Skeleton className="h-4 w-14" />
        </div>
      ))}
    </div>
  );
}

export function CardListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`${CARD} p-4 sm:p-5 flex items-center justify-between gap-4`}>
          <div className="space-y-2 min-w-0">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3.5 w-64 max-w-[60vw]" />
            <Skeleton className="h-3 w-32" />
          </div>
          <div className="flex gap-2 shrink-0">
            <Skeleton className="h-9 w-20 rounded-lg" />
            <Skeleton className="h-9 w-20 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function BannerSkeleton() {
  return (
    <div className={`${CARD} p-5 sm:p-6 flex items-center gap-4`}>
      <Skeleton className="w-12 h-12 rounded-2xl shrink-0" />
      <div className="space-y-2 min-w-0 flex-1">
        <Skeleton className="h-4 w-52 max-w-[60%]" />
        <Skeleton className="h-3.5 w-72 max-w-[80%]" />
      </div>
      <Skeleton className="h-10 w-28 rounded-xl hidden sm:block" />
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <section className="space-y-6">
      <PageHeaderSkeleton withButton={false} />
      <BannerSkeleton />
      <KpiCardsSkeleton count={4} />
      <div className="grid gap-4 lg:grid-cols-2">
        <TableCardSkeleton rows={4} withFilters={false} />
        <TableCardSkeleton rows={4} withFilters={false} />
      </div>
    </section>
  );
}

export function ChartRowSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {[0, 1].map((i) => (
        <div key={i} className={`${CARD} p-5 space-y-4`}>
          <Skeleton className="h-4 w-36" />
          <div className="flex items-end gap-2 h-40">
            {[40, 70, 55, 85, 60, 75, 50, 65].map((h, j) => (
              <Skeleton key={j} className="flex-1" style={{ height: `${h}%` } as React.CSSProperties} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className={`${CARD} p-5 sm:p-6 space-y-5`}>
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      ))}
      <Skeleton className="h-10 w-32 rounded-xl" />
    </div>
  );
}

export function MessagesSkeleton() {
  return (
    <div className={`${CARD} overflow-hidden flex flex-col md:flex-row h-190 max-h-[calc(100vh-9.5rem)]`}>
      <div className="md:w-72 border-b md:border-b-0 md:border-e border-[#eef2f7] dark:border-white/5 p-4 space-y-3">
        <Skeleton className="h-9 w-full rounded-lg" />
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="w-9 h-9 rounded-full shrink-0" />
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-3.5 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
      <div className="flex-1 p-4 space-y-4 flex flex-col">
        <Skeleton className="h-4 w-40" />
        <div className="flex-1 space-y-3 pt-4">
          <Skeleton className="h-10 w-2/3 rounded-2xl" />
          <Skeleton className="h-10 w-1/2 rounded-2xl self-end ms-auto" />
          <Skeleton className="h-10 w-3/5 rounded-2xl" />
        </div>
        <Skeleton className="h-11 w-full rounded-xl" />
      </div>
    </div>
  );
}

/** Full-screen app frame skeleton — used by the route guard while /me loads. */
export function AppFrameSkeleton() {
  return (
    <div className="flex min-h-screen bg-[#f8fafc] dark:bg-bg-primary">
      <div className="hidden lg:flex w-50 shrink-0 flex-col gap-4 border-e border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5">
        <Skeleton className="h-8 w-24" />
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-9 w-full rounded-lg" />
        ))}
      </div>
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="h-16 border-b border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary px-4 sm:px-6 flex items-center justify-between">
          <Skeleton className="h-5 w-40" />
          <div className="flex items-center gap-2">
            <Skeleton className="w-9 h-9 rounded-lg" />
            <Skeleton className="w-9 h-9 rounded-lg" />
            <Skeleton className="w-8 h-8 rounded-full" />
          </div>
        </div>
        <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-360 w-full mx-auto">
          <PageHeaderSkeleton />
          <KpiCardsSkeleton />
          <TableCardSkeleton rows={5} />
        </div>
      </div>
    </div>
  );
}

/** Whole page: header + table card. */
export function TablePageSkeleton() {
  return (
    <section className="space-y-6">
      <PageHeaderSkeleton />
      <TableCardSkeleton />
    </section>
  );
}

/** Whole page: header + list of cards. */
export function ListPageSkeleton() {
  return (
    <section className="space-y-6">
      <PageHeaderSkeleton />
      <CardListSkeleton count={4} />
    </section>
  );
}

/** Whole page: header + KPIs + charts. */
export function ChartsPageSkeleton() {
  return (
    <section className="space-y-6">
      <PageHeaderSkeleton />
      <KpiCardsSkeleton />
      <ChartRowSkeleton />
    </section>
  );
}

/** Whole page: header + settings form. */
export function FormPageSkeleton() {
  return (
    <section className="space-y-6">
      <PageHeaderSkeleton withButton={false} />
      <FormSkeleton />
    </section>
  );
}

/** Mirrors AuthLayout + AuthForm: art panel on desktop, form column. */
export function AuthPageSkeleton() {
  return (
    <div className="flex flex-col lg:flex-row min-h-screen w-full bg-bg-primary">
      {/* Art panel placeholder — desktop only, like AuthLayout */}
      <div className="hidden lg:flex lg:w-1/3 shrink-0 flex-col justify-between gap-6 bg-[#eef0ff] dark:bg-white/5 p-14">
        <Skeleton className="h-9 w-24" />
        <div className="space-y-3">
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="h-7 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <Skeleton className="h-44 w-full rounded-2xl" />
      </div>

      {/* Form column — same container geometry as AuthForm */}
      <div className="flex-1 min-w-0 flex flex-col items-center lg:items-start px-4 sm:px-8 lg:px-14 py-8 sm:py-12 lg:py-16">
        <div className="w-full max-w-md lg:max-w-lg space-y-5 sm:space-y-6">
          {/* back link */}
          <Skeleton className="h-4 w-24" />

          {/* mobile logo (the real one shows below lg) */}
          <Skeleton className="h-12 w-24 rounded-xl lg:hidden" />

          {/* title + subtitle — centered on mobile, start-aligned on desktop */}
          <div className="space-y-2.5">
            <Skeleton className="h-7 w-52 max-w-full mx-auto lg:mx-0" />
            <Skeleton className="h-4 w-72 max-w-[85%] mx-auto lg:mx-0" />
          </div>

          {/* fields */}
          <div className="space-y-4 sm:space-y-5 w-full">
            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
            {/* submit button */}
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>

          {/* footer link */}
          <Skeleton className="h-4 w-52 mx-auto" />
        </div>
      </div>
    </div>
  );
}
