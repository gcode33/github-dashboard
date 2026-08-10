interface Props {
  className?: string
}

export default function Skeleton({ className = '' }: Props) {
  return <div className={`skeleton ${className}`} />
}

export function SkeletonCard() {
  return (
    <div className="bg-bg-card border border-border-default rounded-xl p-5 space-y-3">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
    </div>
  )
}

export function SkeletonStat() {
  return (
    <div className="bg-bg-card border border-border-default rounded-xl p-4 flex items-center gap-3">
      <Skeleton className="w-8 h-8 rounded-lg" />
      <div className="space-y-1.5 flex-1">
        <Skeleton className="h-5 w-12" />
        <Skeleton className="h-3 w-20" />
      </div>
    </div>
  )
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 p-3">
      <Skeleton className="w-2.5 h-2.5 rounded-full" />
      <Skeleton className="h-4 flex-1" />
      <Skeleton className="h-4 w-16" />
    </div>
  )
}
