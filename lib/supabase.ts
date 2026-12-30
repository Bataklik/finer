import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Werkt namens de ingelogde gebruiker, zodat de regels in de database gelden.
export async function createSupabase() {
    const cookieStore = await cookies();

    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        {
            cookies: {
                getAll: () => cookieStore.getAll(),
                setAll: (cookiesToSet) => {
                    try {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            cookieStore.set(name, value, options),
                        );
                    } catch {
                        // Een pagina mag geen cookies zetten; proxy.ts vernieuwt de sessie.
                    }
                },
            },
        },
    );
}

// Gebruik dit op elke pagina en in elke actie die met transacties werkt.
export async function requireUser() {
    const supabase = await createSupabase();
    const { data } = await supabase.auth.getUser();
    if (!data.user) redirect("/login");
    return supabase;
}
