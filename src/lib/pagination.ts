import type { PaginatedResponse } from "../types";

function encodeCursor(offset: number): string {
  return btoa(String(offset));
}

function decodeCursor(cursor: string): number {
  try {
    return parseInt(atob(cursor), 10);
  } catch {
    throw new Error("Invalid cursor");
  }
}

export function paginate<T>(
  items: T[],
  cursor?: string,
  limit: number = 10,
): PaginatedResponse<T> {
  const safeLimit = Math.min(Math.max(limit, 1), 100);
  const offset = cursor ? decodeCursor(cursor) : 0;

  const paginatedItems = items.slice(offset, offset + safeLimit);
  const total = items.length;
  const hasMore = offset + safeLimit < total;
  const hasPrev = offset > 0;

  return {
    data: paginatedItems,
    meta: {
      total,
      limit: safeLimit,
      nextCursor: hasMore ? encodeCursor(offset + safeLimit) : null,
      prevCursor: hasPrev ? encodeCursor(Math.max(0, offset - safeLimit)) : null,
    },
  };
}
