import type { Metadata } from "next";
import FinerLogo from "@/components/finer-icon";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = { title: "Finer: inloggen" };

export default function LoginPage() {
    return (
        <main className="flex-1 flex items-center justify-center px-4 py-16">
            <div className="w-full max-w-sm space-y-6">
                <div className="flex items-center gap-2">
                    <FinerLogo />
                    <h1 className="text-2xl font-light tracking-tight text-zinc-100">
                        Persoonlijk Ledger
                    </h1>
                </div>
                <LoginForm />
            </div>
        </main>
    );
}
