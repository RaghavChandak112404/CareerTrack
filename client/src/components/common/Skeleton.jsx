export function SkeletonBox({ className = 'h-4 w-full' }) {
  return <div className={`animate-pulse bg-slate-200/70 rounded ${className}`} />;
}

export function DashboardSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-8 space-y-4">
        <SkeletonBox className="h-24 w-full rounded-xl" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <SkeletonBox className="h-20 rounded-xl" />
          <SkeletonBox className="h-20 rounded-xl" />
          <SkeletonBox className="h-20 rounded-xl" />
          <SkeletonBox className="h-20 rounded-xl" />
        </div>
        <SkeletonBox className="h-56 w-full rounded-xl" />
      </div>
      <div className="lg:col-span-4 space-y-4">
        <SkeletonBox className="h-36 w-full rounded-xl" />
        <SkeletonBox className="h-64 w-full rounded-xl" />
      </div>
    </div>
  );
}
