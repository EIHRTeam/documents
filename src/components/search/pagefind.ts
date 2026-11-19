export interface SearchSection {
  title: string;
  url: string;
  excerpt: string;
}

interface SearchPage {
  url: string;
  excerpt: string;
  meta: { title?: string };
  sub_results: SearchSection[];
}

interface PagefindIndex {
  options: (options: { baseUrl: string }) => Promise<void>;
  search: (term: string) => Promise<{ results: { data: () => Promise<SearchPage> }[] }>;
}

const base = import.meta.env.BASE_URL;
let index: Promise<PagefindIndex> | undefined;

function loadIndex() {
  const indexUrl = `${base.replace(/\/$/, "")}/pagefind/pagefind.js`;
  index ??= (import(/* @vite-ignore */ indexUrl) as Promise<PagefindIndex>)
    .then(async (module) => {
      await module.options({ baseUrl: base });
      return module;
    })
    .catch((error: unknown) => {
      index = undefined;
      throw error;
    });
  return index;
}

export async function searchPages(term: string, limit: number) {
  const pagefind = await loadIndex();
  const { results } = await pagefind.search(term);
  return {
    count: results.length,
    pages: await Promise.all(results.slice(0, limit).map((result) => result.data())),
  };
}
