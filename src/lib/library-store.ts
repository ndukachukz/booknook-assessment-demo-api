import type { LibraryBook, ReadingStatus } from "../schemas";
import { getOrCreateBook } from "./faker";

/**
 * In-memory library. Starts empty — books appear only after POST /library/books.
 * Survives for the lifetime of the Worker isolate (dev server / warm production).
 */
const libraryByIsbn = new Map<string, LibraryBook>();

export interface ListLibraryOptions {
  status?: ReadingStatus;
  q?: string;
}

function matchesQuery(entry: LibraryBook, q: string): boolean {
  const needle = q.toLowerCase().trim();
  if (!needle) return true;

  const { book } = entry;
  return (
    book.title.toLowerCase().includes(needle) ||
    book.author.toLowerCase().includes(needle) ||
    book.publisher.toLowerCase().includes(needle) ||
    book.isbn.toLowerCase().includes(needle) ||
    (book.category?.toLowerCase().includes(needle) ?? false)
  );
}

/** Newest saves first. */
export function listLibraryBooks(options: ListLibraryOptions = {}): LibraryBook[] {
  let books = Array.from(libraryByIsbn.values());

  if (options.status) {
    books = books.filter((b) => b.status === options.status);
  }

  if (options.q) {
    books = books.filter((b) => matchesQuery(b, options.q!));
  }

  return books.sort(
    (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime(),
  );
}

export function getLibraryBook(isbn: string): LibraryBook | undefined {
  return libraryByIsbn.get(isbn);
}

export function addLibraryBook(
  isbn: string,
  status: ReadingStatus = "want_to_read",
): LibraryBook {
  const existing = libraryByIsbn.get(isbn);
  if (existing) {
    return existing;
  }

  const book = getOrCreateBook(isbn);
  const now = new Date().toISOString();
  const entry: LibraryBook = {
    book,
    status,
    progress: status === "read" ? 100 : 0,
    startedAt: status !== "want_to_read" ? now : undefined,
    finishedAt: status === "read" ? now : null,
    addedAt: now,
  };

  libraryByIsbn.set(isbn, entry);
  return entry;
}

export function updateLibraryBook(
  isbn: string,
  status: ReadingStatus,
  progress?: number,
): LibraryBook | undefined {
  const existing = libraryByIsbn.get(isbn);
  if (!existing) return undefined;

  const now = new Date().toISOString();
  const resolvedProgress =
    progress ??
    (status === "read" ? 100 : status === "want_to_read" ? 0 : existing.progress || 50);

  const updated: LibraryBook = {
    ...existing,
    status,
    progress: resolvedProgress,
    startedAt:
      status === "want_to_read"
        ? undefined
        : (existing.startedAt ?? now),
    finishedAt: status === "read" ? (existing.finishedAt ?? now) : null,
  };

  libraryByIsbn.set(isbn, updated);
  return updated;
}

export function removeLibraryBook(isbn: string): boolean {
  return libraryByIsbn.delete(isbn);
}

export function getLibraryStats() {
  const books = Array.from(libraryByIsbn.values());
  const booksRead = books.filter((b) => b.status === "read").length;
  const booksReading = books.filter((b) => b.status === "reading").length;
  const booksWantToRead = books.filter((b) => b.status === "want_to_read").length;
  const totalPagesRead = books
    .filter((b) => b.status === "read")
    .reduce((sum, b) => sum + (b.book.pages ?? 0), 0);

  return {
    totalBooks: books.length,
    booksRead,
    booksReading,
    booksWantToRead,
    totalPagesRead,
    averageRating: 0,
    reviewsWritten: 0,
    readingStreak: booksReading > 0 ? Math.min(books.length, 7) : 0,
  };
}

/** Test / reset helper. */
export function clearLibraryStore(): void {
  libraryByIsbn.clear();
}
