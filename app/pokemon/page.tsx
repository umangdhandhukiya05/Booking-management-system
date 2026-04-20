"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

type PokemonListResponse = {
  next: string | null;
  results: Array<{
    name: string;
    url: string;
  }>;
};

const PAGE_SIZE = 10;

export default function Page() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, status } =
    useInfiniteQuery({
      queryKey: ["pokemon"],
      initialPageParam: 0,
      queryFn: async ({ pageParam }) => {
        const res = await fetch(
          `https://pokeapi.co/api/v2/pokemon?limit=${PAGE_SIZE}&offset=${pageParam}`,
        );

        if (!res.ok) {
          throw new Error("Failed to fetch pokemon");
        }

        return (await res.json()) as PokemonListResponse;
      },
      getNextPageParam: (lastPage, allPages) => {
        if (!lastPage.next) return undefined;
        return allPages.length * PAGE_SIZE;
      },
    });

  if (status === "pending") {
    return <div className="text-xl">Loading pokemon...</div>;
  }

  if (status === "error") {
    return <div className="text-xl">Failed to load pokemon.</div>;
  }

  const pokemon = data.pages.flatMap((page) => page.results);

  return (
    <div className="space-y-4">
      <div className="text-xl font-medium">Pokemon</div>
      <ul className="space-y-1">
        {pokemon.map((item) => (
          <li key={item.url} className="capitalize">
            {item.name}
          </li>
        ))}
      </ul>

      <button
        className="rounded-md border px-3 py-2 disabled:opacity-50"
        onClick={() => fetchNextPage()}
        disabled={!hasNextPage || isFetchingNextPage}
      >
        {isFetchingNextPage
          ? "Loading more..."
          : hasNextPage
            ? "Load more"
            : "No more pokemon"}
      </button>
    </div>
  );
}
