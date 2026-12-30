"use server";

import { createSupabase } from "@/lib/supabase";
import { redirect } from "next/navigation";

export async function login(_previous: string, formData: FormData) {
    const supabase = await createSupabase();
    const { error } = await supabase.auth.signInWithPassword({
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
    });

    if (error) {
        console.error("Inloggen mislukt:", error.code ?? error.name);
        if (error.code === "invalid_credentials")
            return "E-mailadres of wachtwoord klopt niet.";
        if (error.status === 429)
            return "Te veel pogingen. Wacht even en probeer opnieuw.";
        return "Inloggen lukt nu niet. Probeer het later opnieuw.";
    }

    redirect("/");
}

export async function logout() {
    const supabase = await createSupabase();
    await supabase.auth.signOut({ scope: "local" });
    redirect("/login");
}
