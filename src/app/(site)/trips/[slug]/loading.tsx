import { Skeleton } from "@/components/ui/Skeleton";

/** Trip page skeleton while GET /trips/:slug loads. */
export default function TripLoading() {
  return (
    <div aria-busy="true" className="flex min-w-0 flex-col">
      <span className="sr-only">Loading trip</span>
      <div className="bg-surface-1">
        <div className="container-page flex min-h-[26rem] flex-col justify-end gap-4 pt-24 pb-10 sm:min-h-[34rem]">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-14 w-3/4 max-w-2xl" />
          <Skeleton className="h-6 w-2/3 max-w-xl" />
        </div>
      </div>
      <div className="container-page grid grid-cols-1 gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
        <Skeleton className="hidden h-96 w-full lg:block" />
      </div>
    </div>
  );
}
