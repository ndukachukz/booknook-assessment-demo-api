// Pure TypeScript types that can't be expressed as Zod schemas (generics).
// API contracts live in schemas/index.ts — prefer importing from there.

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    limit: number;
    nextCursor: string | null;
    prevCursor: string | null;
  };
}
