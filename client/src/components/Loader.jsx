export function CardSkeleton() {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs animate-pulse">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="h-5 w-20 bg-slate-200 rounded-lg" />
          <div className="h-5 w-14 bg-slate-200 rounded-full" />
        </div>
        <div className="h-5 w-3/4 bg-slate-200 rounded-md mb-2" />
        <div className="h-4 w-1/3 bg-slate-100 rounded-md mb-3" />
        <div className="space-y-1.5 mb-4">
          <div className="h-3 w-full bg-slate-100 rounded" />
          <div className="h-3 w-5/6 bg-slate-100 rounded" />
        </div>
        <div className="flex gap-1.5 mb-4">
          <div className="h-5 w-16 bg-slate-100 rounded-lg" />
          <div className="h-5 w-14 bg-slate-100 rounded-lg" />
          <div className="h-5 w-16 bg-slate-100 rounded-lg" />
        </div>
      </div>
      <div>
        <div className="h-10 w-full bg-slate-100 rounded-xl mb-3" />
        <div className="flex justify-between items-center">
          <div className="h-3 w-20 bg-slate-100 rounded" />
          <div className="h-3 w-24 bg-slate-100 rounded" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

export default function Loader({ label = "Loading...", type = "spinner" }) {
  if (type === "cards") {
    return <SkeletonGrid />;
  }

  return (
    <div className="flex flex-col items-center justify-center py-16 text-sm text-slate-500">
      <div className="relative flex items-center justify-center">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-[#00072D]" />
        <span className="absolute h-3 w-3 rounded-full bg-amber-400" />
      </div>
      <p className="mt-3 text-xs font-medium text-slate-500">{label}</p>
    </div>
  );
}
