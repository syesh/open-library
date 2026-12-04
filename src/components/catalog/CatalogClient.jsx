"use client";
import { Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, BookOpen, RefreshCw } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BookCard from "@/components/BookCard";
import BookOfTheDayHero from "@/components/catalog/BookOfTheDayHero";
import CategoryTabs from "@/components/catalog/CategoryTabs";
import PaginationBar from "@/components/catalog/PaginationBar";
import ErrorBoundary from "@/components/ui/ErrorBoundary";
import { useCatalog } from "@/hooks/useCatalog";
import { getBookOfTheDay } from "@/lib/bookUtils";
function CatalogContent({ initialCatalog }) {
    const searchParams = useSearchParams();
    const router = useRouter();
    const search = searchParams.get("search") || "";
    const topic = searchParams.get("topic") || "";
    const rawPage = Number.parseInt(searchParams.get("page") || "1", 10);
    const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
    const bookOfTheDay = useMemo(() => getBookOfTheDay(), []);
    const { books, totalCount, loading, error, hasNext, hasPrev, retry } = useCatalog(page, search, topic, initialCatalog);
    const showHero = !search && !topic && page === 1;
    const handleSelectTopic = (nextTopic) => {
        if (nextTopic) {
            router.push(`/?topic=${encodeURIComponent(nextTopic)}`);
        }
        else {
            router.push("/");
        }
    };
    const handlePageChange = (nextPage) => {
        const params = new URLSearchParams();
        if (search)
            params.set("search", search);
        else if (topic)
            params.set("topic", topic);
        if (nextPage > 1)
            params.set("page", String(nextPage));
        const queryString = params.toString();
        router.push(queryString ? `/?${queryString}` : "/");
        if (typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    };
    const headingText = search
        ? `Search Results for "${search}"`
        : topic
            ? `${topic.charAt(0).toUpperCase() + topic.slice(1)} Classics`
            : "Popular Public Domain Classics";
    return (<div className="flex min-h-screen flex-col bg-[var(--color-paper)] text-[var(--color-ink)]">
      <Header />

      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6">
        {showHero && <BookOfTheDayHero book={bookOfTheDay}/>}

        {/* Section Header & Category Filter */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {showHero ? (<h2 className="font-serif text-2xl font-bold tracking-tight text-[var(--color-ink)]">
                {headingText}
              </h2>) : (<h1 className="font-serif text-2xl font-bold tracking-tight text-[var(--color-ink)]">
                {headingText}
              </h1>)}
            {!loading && !error && totalCount > 0 && (<p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                {totalCount.toLocaleString()} free editions available to read in your browser
              </p>)}
          </div>

          {!search && (<CategoryTabs activeTopic={topic} onSelectTopic={handleSelectTopic}/>)}
        </div>

        {/* Skeleton Loading Grid */}
        {loading && (<div aria-label="Loading books" className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 md:grid-cols-4 lg:grid-cols-5">
            {Array.from({ length: 15 }).map((_, idx) => (<div key={idx} className="animate-pulse space-y-3 rounded-xl border border-gray-200 bg-white p-3">
                <div className="aspect-[2/3] w-full rounded-lg bg-gray-200"/>
                <div className="h-4 w-3/4 rounded bg-gray-200"/>
                <div className="h-3 w-1/2 rounded bg-gray-200"/>
              </div>))}
          </div>)}

        {/* Error State */}
        {error && !loading && (<div role="alert" className="my-12 flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 p-8 text-center">
            <AlertCircle className="mb-3 h-10 w-10 text-red-500" aria-hidden="true"/>
            <h3 className="text-base font-semibold text-red-800">
              Failed to Load Catalog
            </h3>
            <p className="mt-1 max-w-md text-xs text-red-600">{error}</p>
            <button type="button" onClick={retry} className="mt-4 flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 transition-colors">
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true"/>
              <span>Try Again</span>
            </button>
          </div>)}

        {/* Empty Results State */}
        {!loading && !error && books.length === 0 && (<div className="my-16 flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--color-outline-soft)] bg-white p-12 text-center">
            <BookOpen className="mb-3 h-12 w-12 text-[var(--color-ink-muted)] opacity-40" aria-hidden="true"/>
            <h3 className="font-serif text-lg font-bold text-[var(--color-ink)]">
              No Books Found
            </h3>
            <p className="mt-1 max-w-sm text-xs text-[var(--color-ink-muted)]">
              We couldn&rsquo;t find any public domain ebooks matching your
              search criteria.
            </p>
            <button type="button" onClick={() => router.push("/")} className="mt-4 rounded-lg bg-[var(--color-primary-scholarly)] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0c233c]">
              Clear Search &amp; Filters
            </button>
          </div>)}

        {/* Responsive Book Grid */}
        {!loading && !error && books.length > 0 && (<>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 md:grid-cols-4 lg:grid-cols-5">
              {books.map((book) => (<BookCard key={book.id} book={book}/>))}
            </div>

            <PaginationBar page={page} hasPrev={hasPrev} hasNext={hasNext} totalCount={totalCount} onPageChange={handlePageChange}/>
          </>)}
      </main>

      <Footer />
    </div>);
}
export default function CatalogClient({ initialCatalog }) {
    return (<ErrorBoundary fallbackTitle="Catalog Error">
      <Suspense fallback={<div className="p-8 text-center font-sans text-sm text-gray-500">
            Loading catalog...
          </div>}>
        <CatalogContent initialCatalog={initialCatalog}/>
      </Suspense>
    </ErrorBoundary>);
}
