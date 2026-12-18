export default function Loading() {
  return (
    <div className="flex flex-col gap-6 py-8 animate-pulse">
      <div className="space-y-3">
        <div className="h-3 w-40 rounded bg-permukaan" />
        <div className="h-9 w-3/4 rounded bg-permukaan" />
        <div className="h-4 w-full rounded bg-permukaan" />
        <div className="h-12 w-full rounded-[12px] bg-permukaan" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="h-44 rounded-[12px] bg-permukaan" />
        <div className="h-44 rounded-[12px] bg-permukaan" />
      </div>
      <div className="h-40 rounded-[12px] bg-permukaan" />
    </div>
  );
}
