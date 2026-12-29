export function ServiceCardSkeleton() {
  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm flex flex-col h-full animate-pulse overflow-hidden">
      {/* Skeleton Banner */}
      <div className="w-full aspect-[16/10] bg-fill-strong" />

      {/* Skeleton Content */}
      <div className="p-6 flex flex-col flex-grow">
        <div className="mb-3 h-5 w-3/4 rounded bg-fill-strong" />
        <div className="mb-5 h-4 w-1/4 rounded bg-fill-strong" />
        
        <div className="mb-2 h-3.5 w-full rounded bg-fill-strong" />
        <div className="mb-6 h-3.5 w-5/6 rounded bg-fill-strong" />

        {/* Skeleton Info Row */}
        <div className="h-12 w-full rounded-2xl bg-fill-strong mb-6 mt-auto" />

        {/* Skeleton Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <div className="h-10 rounded-xl bg-fill-strong" />
          <div className="h-10 rounded-xl bg-fill-strong" />
        </div>
      </div>
    </div>
  );
}
