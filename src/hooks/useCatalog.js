"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { queryFallbackCatalog } from "@/lib/fallbackCatalog";

const MAX_CACHE_ENTRIES = 60;
const catalogCache = new Map();

function setCacheEntry(key, data) {
  if (catalogCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = catalogCache.keys().next().value;
    if (oldestKey) catalogCache.delete(oldestKey);
  }
  catalogCache.set(key, data);
}

function buildParams(page, search, topic) {
  const params = new URLSearchParams({ page: String(page) });
  if (search.trim()) {
    params.set("search", search.trim());
  } else if (topic.trim()) {
    params.set("topic", topic.trim());
  }
  return params.toString();
}

function buildCatalogUrl(page, search, topic) {
  return `/api/catalog?${buildParams(page, search, topic)}`;
}

function buildDirectGutendexUrl(page, search, topic) {
  return `https://gutendex.com/books/?${buildParams(page, search, topic)}`;
}

async function fetchCatalogWithFallback(page, search, topic, signal) {
  const apiUrl = buildCatalogUrl(page, search, topic);
  const directUrl = buildDirectGutendexUrl(page, search, topic);

  // 1. Try server-cached /api/catalog first
  try {
    const res = await fetch(apiUrl, { signal });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
  }

  // 2. Fallback: fetch Gutendex directly from the browser (bypasses Vercel/AWS IP throttling)
  try {
    const directRes = await fetch(directUrl, { signal });
    if (directRes.ok) {
      return await directRes.json();
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
  }

  // 3. Final fallback: curated classics so the app never shows a dead error screen
  if (page === 1) {
    return queryFallbackCatalog({ search, topic });
  }

  throw new Error("Unable to reach the book catalog right now. Please try again.");
}

export function useCatalog(page, search, topic, initialData) {
  const url = buildCatalogUrl(page, search, topic);

  if (initialData && initialData.key === url && !catalogCache.has(url)) {
    setCacheEntry(url, initialData.data);
  }

  const [retryToken, setRetryToken] = useState(0);
  const [fetchState, setFetchState] = useState({
    url: "",
    data: null,
    error: null,
  });

  const prefetchControllerRef = useRef(null);

  const retry = useCallback(() => {
    catalogCache.delete(url);
    setFetchState({ url: "", data: null, error: null });
    setRetryToken((n) => n + 1);
  }, [url]);

  useEffect(() => {
    const controller = new AbortController();
    prefetchControllerRef.current?.abort();

    const prefetchNextPage = (nextPage) => {
      const nextUrl = buildCatalogUrl(nextPage, search, topic);
      if (catalogCache.has(nextUrl)) return;
      const prefetchController = new AbortController();
      prefetchControllerRef.current = prefetchController;
      fetchCatalogWithFallback(nextPage, search, topic, prefetchController.signal)
        .then((data) => {
          if (data) setCacheEntry(nextUrl, data);
        })
        .catch(() => {
          // Ignore prefetch errors
        });
    };

    const cached = catalogCache.get(url);
    if (cached) {
      if (cached.next) {
        prefetchNextPage(page + 1);
      }
      return () => {
        controller.abort();
        prefetchControllerRef.current?.abort();
      };
    }

    fetchCatalogWithFallback(page, search, topic, controller.signal)
      .then((data) => {
        setCacheEntry(url, data);
        setFetchState({ url, data, error: null });
        if (data.next) {
          prefetchNextPage(page + 1);
        }
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setFetchState({
          url,
          data: null,
          error:
            err instanceof Error
              ? err.message
              : "Error loading public domain catalog.",
        });
      });

    return () => {
      controller.abort();
      prefetchControllerRef.current?.abort();
    };
  }, [url, page, search, topic, retryToken]);

  const cachedData =
    catalogCache.get(url) ??
    (fetchState.url === url ? fetchState.data : null);
  const error = fetchState.url === url ? fetchState.error : null;
  const loading = !cachedData && !error;

  return {
    books: cachedData?.results ?? [],
    totalCount: cachedData?.count ?? 0,
    loading,
    error,
    hasNext: Boolean(cachedData?.next),
    hasPrev: Boolean(cachedData?.previous),
    retry,
  };
}
