import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Stuurt bezoekers zonder login naar /login en vernieuwt een verlopen sessie.
export async function proxy(request: NextRequest) {
    let response = NextResponse.next({ request });

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        {
            cookies: {
                getAll: () => request.cookies.getAll(),
                setAll: (cookiesToSet, headers) => {
                    cookiesToSet.forEach(({ name, value }) =>
                        request.cookies.set(name, value),
                    );
                    response = NextResponse.next({ request });
                    cookiesToSet.forEach(({ name, value, options }) =>
                        response.cookies.set(name, value, options),
                    );
                    Object.entries(headers).forEach(([key, value]) =>
                        response.headers.set(key, value),
                    );
                },
            },
        },
    );

    const { data } = await supabase.auth.getUser();
    const onLogin = request.nextUrl.pathname === "/login";
    if (Boolean(data.user) !== onLogin) return response;

    const target = NextResponse.redirect(
        new URL(onLogin ? "/" : "/login", request.url),
    );
    response.cookies.getAll().forEach((cookie) => target.cookies.set(cookie));
    target.headers.set("Cache-Control", "private, no-store");
    return target;
}

export const config = {
    // keep-alive wordt door Vercel Cron aangeroepen en toont geen gegevens.
    matcher: ["/((?!_next/static|_next/image|favicon\\.ico$|api/keep-alive$).*)"],
};
