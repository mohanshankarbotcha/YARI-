'use client'

interface SkeletonCardProps {
  count?: number
}

export function SkeletonCard({ count = 6 }: SkeletonCardProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="glass-card p-6 rounded-xl"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="h-6 w-24 shimmer rounded" />
            <div className="h-6 w-6 shimmer rounded" />
          </div>
          <div className="h-5 w-3/4 shimmer rounded mb-3" />
          <div className="flex gap-4 mb-4">
            <div className="h-4 w-20 shimmer rounded" />
            <div className="h-4 w-16 shimmer rounded" />
          </div>
          <div className="h-10 w-full shimmer rounded" />
        </div>
      ))}
    </>
  )
}
