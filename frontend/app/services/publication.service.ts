const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not defined");
}

/* =======================
   TYPES
======================= */
export type Publication = {
  id: number;
  title: string;
  authors: string;
  journal: string;
  cited: number;
};

export type PublicationResponse = {
  data: Publication[];
  meta: {
    current_page: number;
    total_pages: number;
    total: number;
  };
};

/* =======================
   FETCH PUBLICATIONS
======================= */
export async function getPublications({
  q,
  page = 1,
  limit = 5,
  sort,
}: {
  q?: string;
  page?: number;
  limit?: number;
  sort?: string;
}): Promise<PublicationResponse> {
  const params = new URLSearchParams();

  if (q) params.set("q", q);
  params.set("page", page.toString());
  params.set("limit", limit.toString());
  if (sort) params.set("sort", sort);

  const url = `${API_URL}/api/publications?${params.toString()}`;

  console.log("[FETCH]", url); // 🔥 bantu debug

  const res = await fetch(url, {
    method: "GET",
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to fetch publications: ${res.status} ${text}`);
  }

  return res.json();
}
