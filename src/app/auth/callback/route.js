import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { sanitizeRedirectPath } from "@/lib/bookUtils";
export async function GET(request) {
    const { searchParams, origin } = request.nextUrl;
    const code = searchParams.get("code");
    const nextPath = sanitizeRedirectPath(searchParams.get("next"));
    if (code) {
        const supabase = await createSupabaseServerClient();
        if (supabase) {
            const { error } = await supabase.auth.exchangeCodeForSession(code);
            if (!error) {
                return NextResponse.redirect(`${origin}${nextPath}`);
            }
        }
    }
    return NextResponse.redirect(`${origin}/?authError=callback_failed`);
}
