export default function Loading() {
  return (
    <div className="wrap py-14" role="status" aria-live="polite" aria-label="页面加载中">
      <div className="h-3 w-28 animate-pulse rounded-full bg-paper-deep" />
      <div className="mt-6 h-12 w-3/4 max-w-xl animate-pulse rounded-xl bg-paper-deep" />
      <div className="mt-4 h-4 w-full max-w-2xl animate-pulse rounded-full bg-paper-deep/70" />
      <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <div className="aspect-[16/10] animate-pulse rounded-xl bg-paper-deep" />
            <div className="mt-4 h-5 w-11/12 animate-pulse rounded-full bg-paper-deep/80" />
            <div className="mt-3 h-4 w-2/3 animate-pulse rounded-full bg-paper-deep/60" />
          </div>
        ))}
      </div>
      <span className="sr-only">正在加载页面内容…</span>
    </div>
  );
}
