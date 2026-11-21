// The database returns at most 1,000 rows per request. This keeps asking
// for the next batch so exports are never silently cut short.
type Page = PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>;

export async function fetchAll(
  build: (from: number, to: number) => Page
): Promise<Record<string, unknown>[]> {
  const out: Record<string, unknown>[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await build(from, from + 999);
    if (error) throw new Error(error.message);
    out.push(...((data ?? []) as Record<string, unknown>[]));
    if (!data || data.length < 1000) break;
  }
  return out;
}
