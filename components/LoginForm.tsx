"use client";

import { useActionState } from "react";
import { login } from "@/app/login/actions";

const inputStyle =
    "w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-base sm:text-sm text-zinc-100 focus:outline-none focus:border-zinc-500 transition-colors";

export default function LoginForm() {
    const [message, formAction, pending] = useActionState(login, "");

    return (
        <form
            action={formAction}
            className="bg-zinc-900/50 border border-zinc-800/80 rounded-xl p-4 space-y-4"
        >
            <label className="block space-y-1.5 text-xs font-mono text-zinc-400">
                <span>E-mailadres</span>
                <input
                    type="email"
                    name="email"
                    autoComplete="username"
                    required
                    className={inputStyle}
                />
            </label>
            <label className="block space-y-1.5 text-xs font-mono text-zinc-400">
                <span>Wachtwoord</span>
                <input
                    type="password"
                    name="password"
                    autoComplete="current-password"
                    required
                    className={inputStyle}
                />
            </label>
            {message && (
                <p role="alert" className="text-sm text-red-300">
                    {message}
                </p>
            )}
            <button
                type="submit"
                disabled={pending}
                className="w-full bg-zinc-100 text-zinc-950 hover:bg-white font-medium px-4 py-2 rounded-lg text-xs font-mono transition-all active:scale-95 disabled:opacity-60"
            >
                {pending ? "Even geduld..." : "Inloggen"}
            </button>
        </form>
    );
}
