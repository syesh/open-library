export const CATALOG_CATEGORIES = [
    { id: "all", label: "All Classics", topic: "" },
    { id: "fiction", label: "Fiction", topic: "fiction" },
    { id: "philosophy", label: "Philosophy", topic: "philosophy" },
    { id: "history", label: "History", topic: "history" },
    { id: "science", label: "Science", topic: "science" },
    { id: "poetry", label: "Poetry", topic: "poetry" },
];
export const DAILY_FEATURED_CLASSICS = [
    {
        id: 1342,
        title: "Pride and Prejudice",
        author: "Jane Austen",
        description: "A timeless masterpiece of romantic friction, wit, and social hierarchy in 19th-century England.",
        coverUrl: "https://gutenberg.pglaf.org/cache/epub/1342/pg1342.cover.medium.jpg",
        readTime: "7 hrs read",
    },
    {
        id: 84,
        title: "Frankenstein",
        author: "Mary Wollstonecraft Shelley",
        description: "The foundational gothic science fiction novel exploring creation, monsterhood, and ambition.",
        coverUrl: "https://gutenberg.pglaf.org/cache/epub/84/pg84.cover.medium.jpg",
        readTime: "5.5 hrs read",
    },
    {
        id: 2701,
        title: "Moby Dick; Or, The Whale",
        author: "Herman Melville",
        description: "An epic nautical journey of obsession, fate, and the relentless pursuit of the white whale.",
        coverUrl: "https://gutenberg.pglaf.org/cache/epub/2701/pg2701.cover.medium.jpg",
        readTime: "14 hrs read",
    },
    {
        id: 1661,
        title: "The Adventures of Sherlock Holmes",
        author: "Arthur Conan Doyle",
        description: "Twelve iconic detective mysteries featuring the legendary detective Sherlock Holmes and Dr. Watson.",
        coverUrl: "https://gutenberg.pglaf.org/cache/epub/1661/pg1661.cover.medium.jpg",
        readTime: "6 hrs read",
    },
    {
        id: 11,
        title: "Alice's Adventures in Wonderland",
        author: "Lewis Carroll",
        description: "A whimsical journey down the rabbit hole into a surreal realm of mad hatters and Cheshire cats.",
        coverUrl: "https://gutenberg.pglaf.org/cache/epub/11/pg11.cover.medium.jpg",
        readTime: "2.5 hrs read",
    },
    {
        id: 345,
        title: "Dracula",
        author: "Bram Stoker",
        description: "The classic epistolary horror novel that introduced Count Dracula to modern dark fantasy.",
        coverUrl: "https://gutenberg.pglaf.org/cache/epub/345/pg345.cover.medium.jpg",
        readTime: "10 hrs read",
    },
    {
        id: 98,
        title: "A Tale of Two Cities",
        author: "Charles Dickens",
        description: "'It was the best of times, it was the worst of times' — a sweeping drama set during the French Revolution.",
        coverUrl: "https://gutenberg.pglaf.org/cache/epub/98/pg98.cover.medium.jpg",
        readTime: "9 hrs read",
    },
];
export function getBookOfTheDay(date = new Date()) {
    const startOfYear = new Date(date.getFullYear(), 0, 0);
    const diff = date.getTime() - startOfYear.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    const dayOfYear = Math.floor(diff / oneDay);
    return DAILY_FEATURED_CLASSICS[Math.abs(dayOfYear) % DAILY_FEATURED_CLASSICS.length];
}
export function formatAuthors(authors) {
    if (!authors || authors.length === 0) {
        return "Unknown Author";
    }
    return authors
        .map((a) => a.name
        .split(",")
        .reverse()
        .map((part) => part.trim())
        .filter(Boolean)
        .join(" "))
        .join(", ");
}
/**
 * Rewrites Gutenberg cover URLs to reliable PGLAF mirror first, with fallback candidates.
 */
export function buildCoverCandidates(rawUrl, bookId) {
    const urls = [];
    if (bookId && isValidBookId(bookId)) {
        urls.push(`https://gutenberg.pglaf.org/cache/epub/${bookId}/pg${bookId}.cover.medium.jpg`, `https://aleph.pglaf.org/cache/epub/${bookId}/pg${bookId}.cover.medium.jpg`);
    }
    if (rawUrl) {
        try {
            const parsed = new URL(rawUrl);
            if (parsed.protocol === "http:")
                parsed.protocol = "https:";
            if (parsed.protocol === "https:") {
                // Also mirror www.gutenberg.org paths onto gutenberg.pglaf.org
                if (parsed.hostname.endsWith("gutenberg.org")) {
                    urls.unshift(`https://gutenberg.pglaf.org${parsed.pathname}`);
                }
                urls.push(parsed.href);
            }
        }
        catch {
            // ignore invalid URL
        }
    }
    return Array.from(new Set(urls));
}
export function getCoverUrl(book) {
    const candidates = buildCoverCandidates(book.formats?.["image/jpeg"] || "", book.id);
    return candidates[0] || "";
}
export function getEpubProxyUrl(book) {
    if (isValidBookId(book.id)) {
        return `/api/proxy-epub?bookId=${book.id}`;
    }
    const rawUrl = book.formats?.["application/epub+zip"] ||
        book.formats?.["application/epub+zip; charset=utf-8"] ||
        book.formats?.["application/epub3+zip"];
    if (!rawUrl)
        return null;
    return `/api/proxy-epub?url=${encodeURIComponent(rawUrl)}`;
}
export function isValidBookId(id) {
    return Number.isInteger(id) && id > 0 && id < 10_000_000;
}
export function sanitizeRedirectPath(rawPath) {
    if (!rawPath)
        return "/";
    if (!rawPath.startsWith("/") || rawPath.startsWith("//")) {
        return "/";
    }
    return rawPath;
}
