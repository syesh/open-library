"use client";
import { useCallback, useEffect, useRef, useState } from "react";
const MAX_CACHE_ENTRIES = 60;
const catalogCache = new Map();
function setCacheEntry(key, data) {
    if (catalogCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = catalogCache.keys().next().value;
        if (oldestKey)
            catalogCache.delete(oldestKey);
    }
    catalogCache.set(key, data);
}
function buildCatalogUrl(page, search, topic) {
    const params = new URLSearchParams({ page: String(page) });
    if (search.trim()) {
        params.set("search", search.trim());
    }
    else if (topic.trim()) {
        params.set("topic", topic.trim());
    }
    return `/api/catalog?${params.toString()}`;
}
export function useCatalog(page, search, topic, initialData) {
    const url = buildCatalogUrl(page, search, topic);
    // Seed client cache from SSR data if matching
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
            if (catalogCache.has(nextUrl))
                return;
            const prefetchController = new AbortController();
            prefetchControllerRef.current = prefetchController;
            fetch(nextUrl, { signal: prefetchController.signal })
                .then((res) => (res.ok ? res.json() : null))
                .then((data) => {
                if (data)
                    setCacheEntry(nextUrl, data);
            })
                .catch(() => {
                // Ignore prefetch aborts/errors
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
        fetch(url, { signal: controller.signal })
            .then((res) => {
            if (!res.ok) {
                throw new Error(`Failed to fetch book catalog (HTTP ${res.status}).`);
            }
            return res.json();
        })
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
                error: err instanceof Error
                    ? err.message
                    : "Error loading public domain catalog.",
            });
        });
        return () => {
            controller.abort();
            prefetchControllerRef.current?.abort();
        };
    }, [url, page, search, topic, retryToken]);
    const cachedData = catalogCache.get(url) ??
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
