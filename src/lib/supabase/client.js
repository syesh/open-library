import { createBrowserClient } from "@supabase/ssr";
let clientInstance = null;
export function getSupabaseBrowserClient() {
    if (clientInstance)
        return clientInstance;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anonKey || url.includes("your-supabase-url")) {
        return null;
    }
    clientInstance = createBrowserClient(url, anonKey);
    return clientInstance;
}
