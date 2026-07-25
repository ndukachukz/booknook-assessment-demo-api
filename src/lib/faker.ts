import { faker } from "@faker-js/faker";
import type { Book, CartItem, User } from "../schemas";

// ── Constants ───────────────────────────────────────────────────────

const PUBLISHERS = [
  "Penguin Random House",
  "HarperCollins",
  "Simon & Schuster",
  "Macmillan Publishers",
  "Hachette Book Group",
  "Scholastic",
  "Wiley",
  "Oxford University Press",
  "Cambridge University Press",
  "Bloomsbury",
];

const CATEGORIES = [
  { id: "fiction", name: "Fiction" },
  { id: "non-fiction", name: "Non-Fiction" },
  { id: "science-fiction", name: "Science Fiction" },
  { id: "fantasy", name: "Fantasy" },
  { id: "mystery", name: "Mystery" },
  { id: "thriller", name: "Thriller" },
  { id: "romance", name: "Romance" },
  { id: "biography", name: "Biography" },
  { id: "history", name: "History" },
  { id: "science", name: "Science" },
  { id: "self-help", name: "Self-Help" },
  { id: "poetry", name: "Poetry" },
];

const COVER_COLORS = [
  "#8599FF",
  "#FF6B6B",
  "#4ECDC4",
  "#FFD93D",
  "#6C5CE7",
  "#A8E6CF",
  "#FF8B94",
  "#B8D4E3",
  "#C9B1FF",
  "#FFB7B2",
];

// ── Helpers ─────────────────────────────────────────────────────────

function generateIsbn(): string {
  return [
    faker.string.numeric(3),
    faker.string.numeric(1),
    faker.string.numeric(2),
    faker.string.numeric(6),
    faker.string.numeric(1),
  ].join("-");
}

function randomDate(yearsBack: number): string {
  const d = faker.date.past({ years: Math.max(yearsBack, 1) });
  return d.toISOString();
}

// ── Book ────────────────────────────────────────────────────────────

let bookCache: Book[] | null = null;

export function createBook(isbn: string): Book {
  const pages = faker.number.int({ min: 80, max: 1200 });
  const year = faker.date.past({ years: 10 }).getFullYear();
  const month = String(faker.number.int({ min: 1, max: 12 })).padStart(
    2,
    "0",
  );
  const day = String(faker.number.int({ min: 1, max: 28 })).padStart(2, "0");

  return {
    isbn,
    title: faker.book.title(),
    subTitle: faker.datatype.boolean({ probability: 0.3 })
      ? faker.book.title()
      : undefined,
    author: faker.person.fullName(),
    publish_date: `${year}-${month}-${day}`,
    publisher: faker.helpers.arrayElement(PUBLISHERS),
    pages,
    description: faker.lorem.paragraphs({ min: 1, max: 3 }),
    website: faker.datatype.boolean({ probability: 0.2 })
      ? faker.internet.url()
      : undefined,
    category: faker.helpers.arrayElement(CATEGORIES).name,
    rating: parseFloat(
      faker.number.float({ min: 1, max: 5, fractionDigits: 1 }).toFixed(1),
    ),
    coverColor: faker.helpers.arrayElement(COVER_COLORS),
  };
}

export function getOrCreateBook(isbn: string): Book {
  if (!bookCache) {
    generateBooks(50);
  }

  const book = bookCache!.find((b) => b.isbn === isbn);
  if (book) {
    return book;
  }

  const newBook = createBook(isbn);
  bookCache!.push(newBook);
  return newBook;
}

export function generateBooks(count: number): Book[] {
  if (bookCache && bookCache.length >= count) {
    return bookCache.slice(0, count);
  }

  const generatedCount = bookCache ? bookCache.length : 0;
  const needed = count - generatedCount;

  const newBooks: Book[] = Array.from({ length: needed }, () =>
    createBook(generateIsbn()),
  );

  if (!bookCache) {
    bookCache = newBooks;
  } else {
    bookCache.push(...newBooks);
  }

  return bookCache.slice(0, count);
}

export function generateBook(): Book {
  return generateBooks(1)[0];
}

export function resetBookCache(): void {
  bookCache = null;
}

// ── Category ────────────────────────────────────────────────────────

export function generateCategories() {
  return CATEGORIES.map((c) => ({
    ...c,
    bookCount: faker.number.int({ min: 20, max: 200 }),
  }));
}

// ── Featured ────────────────────────────────────────────────────────

export function generateFeaturedSections() {
  const allBooks = generateBooks(50);
  const sections = [
    { title: "Trending Now", indices: [0, 1, 2, 3, 4] },
    { title: "New Releases", indices: [5, 6, 7, 8, 9] },
    { title: "Staff Picks", indices: [10, 11, 12, 13, 14] },
  ];
  return sections.map((s) => ({
    title: s.title,
    books: s.indices.map((i) => allBooks[i]),
  }));
}

// ── Cart ────────────────────────────────────────────────────────────

export function generateCartItem(): CartItem {
  const book = generateBook();
  return {
    isbn: book.isbn,
    title: book.title,
    author: book.author,
    price: parseFloat(faker.commerce.price({ min: 5.99, max: 49.99 })),
    quantity: faker.number.int({ min: 1, max: 5 }),
  };
}

// ── User ────────────────────────────────────────────────────────────

export function generateUser(): User {
  return {
    id: `usr_${faker.string.alphanumeric(8)}`,
    name: faker.person.fullName(),
    email: faker.internet.email(),
    avatar: faker.datatype.boolean({ probability: 0.7 })
      ? faker.image.avatar()
      : undefined,
    bio: faker.datatype.boolean({ probability: 0.6 })
      ? faker.lorem.sentence({ min: 4, max: 12 })
      : undefined,
    joinedAt: randomDate(2),
  };
}

export function generateUserStats() {
  const booksRead = faker.number.int({ min: 10, max: 80 });
  const booksReading = faker.number.int({ min: 1, max: 5 });
  const booksWantToRead = faker.number.int({ min: 3, max: 20 });
  return {
    totalBooks: booksRead + booksReading + booksWantToRead,
    booksRead,
    booksReading,
    booksWantToRead,
    totalPagesRead: faker.number.int({ min: 2000, max: 30000 }),
    averageRating: parseFloat(
      faker.number.float({ min: 3, max: 5, fractionDigits: 1 }).toFixed(1),
    ),
    reviewsWritten: faker.number.int({ min: 0, max: booksRead }),
    readingStreak: faker.number.int({ min: 0, max: 60 }),
  };
}

// ── Review ──────────────────────────────────────────────────────────

export function generateReviews(isbn: string, count: number) {
  return Array.from({ length: count }, () => ({
    id: `rev_${faker.string.alphanumeric(8)}`,
    isbn,
    userId: `usr_${faker.string.alphanumeric(8)}`,
    userName: faker.person.fullName(),
    rating: faker.number.int({ min: 1, max: 5 }),
    title: faker.lorem.sentence({ min: 3, max: 6 }),
    body: faker.lorem.paragraphs({ min: 1, max: 2 }),
    createdAt: randomDate(1),
  }));
}

export function generateReviewStats() {
  const total = faker.number.int({ min: 30, max: 200 });
  const avg = parseFloat(
    faker.number.float({ min: 3, max: 5, fractionDigits: 1 }).toFixed(1),
  );
  const d5 = faker.number.int({
    min: Math.floor(total * 0.25),
    max: Math.floor(total * 0.45),
  });
  const d4 = faker.number.int({
    min: Math.floor(total * 0.2),
    max: Math.floor(total * 0.35),
  });
  const d3 = faker.number.int({
    min: Math.floor(total * 0.1),
    max: Math.floor(total * 0.2),
  });
  const d2 = faker.number.int({
    min: Math.floor(total * 0.03),
    max: Math.floor(total * 0.1),
  });
  const d1 = total - d5 - d4 - d3 - d2;
  return {
    averageRating: avg,
    totalReviews: total,
    distribution: { "1": Math.max(d1, 0), "2": d2, "3": d3, "4": d4, "5": d5 },
  };
}
