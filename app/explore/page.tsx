import type { Metadata } from "next";
import { Suspense } from "react";
import ExploreClient from "@/components/ExploreClient";
import GlobeSkeleton from "@/components/GlobeSkeleton";
import { getCountries } from "@/lib/countries";

export const metadata: Metadata = {
  title: "Jelajahi Globe",
  description:
    "Putar globe bumi 3D dan pilih negara untuk melihat detail lengkapnya.",
};

export const revalidate = 86_400;

export default async function ExplorePage() {
  const { countries, source } = await getCountries();

  return (
    <Suspense
      fallback={
        <main className="h-[100dvh] w-full bg-night-950">
          <GlobeSkeleton />
        </main>
      }
    >
      <ExploreClient countries={countries} source={source} />
    </Suspense>
  );
}
