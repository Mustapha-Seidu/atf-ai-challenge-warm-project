"use client";

import { useState, FormEvent, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/app/lib/api";
import { LoadingSpinner } from "@/components/loading-spinner";
import { useAuth } from "@/context/auth.context";
import { Icon } from "@/app/lib/icons";

export function AuthForm({ signup = false }: { signup?: boolean }) {
    const { user, loading, restore } = useAuth();
    const router = useRouter();
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    useEffect(() => {
        if (!loading && user) router.replace("/dashboard");
    }, [user, loading, router]);

    async function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setBusy(true);
        const form = new FormData(e.currentTarget);
        const email = String(form.get("email")).trim();
        const password = String(form.get("password"));
        try {
            if (signup)
                await api.signup({
                    email,
                    password,
                    name: String(form.get("name") || "").trim(),
                });
            await api.login({ email, password });
            await restore();
            router.replace("/dashboard");
        } catch (e) {
            setError(e instanceof Error ? e.message : "Unable to sign in");
        } finally {
            setBusy(false);
        }
    }
    return (
        <main
            className="
            grid min-h-screen place-items-center bg-[#f7f9f6]
            bg-[radial-gradient(circle_at_50%_0,#eaf2e9_0,transparent_38%)] p-7 max-[650px]:p-4
            "
        >
            <section
                className="
                w-full max-w-[430px] rounded-[14px] border border-[#dce5dc] bg-white px-10 pt-[38px]
                pb-[30px] shadow-[0_18px_55px_#233b2a12] max-[700px]:p-6 [&_h1]:m-0 [&_h1]:text-4xl
                [&_h1]:font-medium [&_h1]:tracking-[-0.7px] [&_h1]:text-[#1e3326]
                [&_h1]:[font-family:Georgia,serif] max-[650px]:[&_h1]:text-[32px]
                "
            >
                <Link
                    className="
                        mb-[34px] flex h-[35px] items-center gap-2.5 text-[21px] font-[750] tracking-[-1px]
                        text-[#192a21] no-underline
                    "
                    href="/"
                >
                    <span className="grid size-[29px] shrink-0 place-items-center rounded-[9px] bg-[#246b4d] text-white">
                        <Icon name="check" />
                    </span>
                    SurgiTech.
                </Link>
                <p className="mb-2.5 text-[13px] font-bold tracking-[1.5px] text-[#437751]">
                    YOUR CALMER WORKSPACE
                </p>
                <h1>{signup ? "Create your account." : "Welcome back."}</h1>
                <p className="mt-[9px] mb-[25px] text-sm text-[#657368]">
                    Keep your tasks close, wherever you are.
                </p>
                <form
                    className="
                        grid gap-[15px] [&_label]:grid [&_label]:gap-[7px] [&_label]:text-sm [&_label]:font-bold
                        [&_label]:text-[#354a3a] [&_input]:h-[42px] [&_input]:rounded-md [&_input]:border
                        [&_input]:border-[#ccd9cd] [&_input]:px-[11px] [&_input]:text-sm
                        [&_input]:text-[#26372b] [&_input]:placeholder:text-[#9aa59b]
                        [&_input]:focus:border-[#398057] [&_input]:focus:shadow-[0_0_0_3px_#3b80571a]
                        [&>button]:mt-[5px] [&>button]:h-[42px] [&>button]:rounded-md [&>button]:bg-[#286e4b]
                        [&>button]:text-sm [&>button]:font-bold [&>button]:text-white
                    "
                    onSubmit={submit}
                >
                    {signup && (
                        <label>
                            Your name
                            <input
                                name="name"
                                autoComplete="name"
                                maxLength={100}
                            />
                        </label>
                    )}
                    <label>
                        Email address
                        <input
                            name="email"
                            required
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                        />
                    </label>
                    <label>
                        Password
                        <input
                            name="password"
                            required
                            type="password"
                            autoComplete={
                                signup ? "new-password" : "current-password"
                            }
                            minLength={signup ? 8 : 1}
                            maxLength={signup ? 32 : undefined}
                        />
                    </label>
                    {signup && (
                        <p>
                            Use 8–32 characters with uppercase, lowercase, a
                            number and a symbol.
                        </p>
                    )}
                    {error && (
                        <p
                            className="m-0 rounded-[5px] border border-[#f0d2cd] bg-[#fff0ee] px-2.5 py-[9px] text-[13px] text-[#a53e3e]"
                            role="alert"
                        >
                            {error}
                        </p>
                    )}
                    <button
                        disabled={busy || loading}
                        aria-busy={busy || loading}
                    >
                        {busy || loading ? (
                            <LoadingSpinner
                                label={
                                    loading
                                        ? "Checking your session"
                                        : signup
                                          ? "Creating account"
                                          : "Signing in"
                                }
                            />
                        ) : signup ? (
                            "Create account"
                        ) : (
                            "Sign in"
                        )}
                    </button>
                </form>
                <p className="mt-5 text-center text-[13px] text-[#657368] [&_a]:font-bold [&_a]:text-[#286e4b] [&_a]:hover:underline">
                    {signup
                        ? "Already have an account? "
                        : "New to SurgiTech? "}
                    <Link href={signup ? "/auth/login" : "/auth/signup"}>
                        {signup ? "Sign in" : "Create an account"}
                    </Link>
                </p>
            </section>
        </main>
    );
}
