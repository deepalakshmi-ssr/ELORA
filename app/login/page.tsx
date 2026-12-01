
"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { Leaf, ArrowRight, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name,
            },
          },
        });

        if (error) throw error;

        if (data.session) {
          router.push("/");
          router.refresh();
        } else {
          setMessage("Account created! Check your email to verify your account.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        router.push("/");
        router.refresh();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0c1510] text-white flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#193d2b] text-[#b8e6c8]">
            <Leaf size={28} />
          </div>

          <h1 className="text-3xl font-semibold tracking-wide text-[#e4f2e8]">
            Elora
          </h1>

          <p className="mt-3 text-sm text-[#9aafa1]">
            A space to become the person you want to be.
          </p>
        </div>

        <div className="rounded-3xl border border-[#263a2d] bg-[#111e16] p-7 shadow-2xl sm:p-9">
          <div className="mb-7">
            <h2 className="text-2xl font-semibold">
              {mode === "login" ? "Welcome back" : "Create your space"}
            </h2>

            <p className="mt-2 text-sm text-[#91a598]">
              {mode === "login"
                ? "Continue your journey with Elora."
                : "Start building a better version of yourself."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === "signup" && (
              <div>
                <label className="mb-2 block text-sm text-[#b4c6b8]">
                  Your name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-[#2b4233] bg-[#0c1510] px-4 py-3 text-white outline-none transition focus:border-[#85c49b]"
                />
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm text-[#b4c6b8]">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#2b4233] bg-[#0c1510] px-4 py-3 text-white outline-none transition focus:border-[#85c49b]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-[#b4c6b8]">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-[#2b4233] bg-[#0c1510] px-4 py-3 pr-12 text-white outline-none transition focus:border-[#85c49b]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#91a598]"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-900/50 bg-red-950/30 p-3 text-sm text-red-300">
                {error}
              </div>
            )}

            {message && (
              <div className="rounded-xl border border-[#355c43] bg-[#193d2b]/40 p-3 text-sm text-[#b8e6c8]">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#b8e6c8] py-3.5 font-semibold text-[#102018] transition hover:bg-[#c9f0d5] disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                  ? "Sign in"
                  : "Create account"}

              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="mt-7 text-center text-sm text-[#91a598]">
            {mode === "login" ? "New to Elora?" : "Already have an account?"}

            <button
              onClick={() => {
                setMode(mode === "login" ? "signup" : "login");
                setError("");
                setMessage("");
              }}
              className="ml-2 font-medium text-[#b8e6c8] hover:underline"
            >
              {mode === "login" ? "Create account" : "Sign in"}
            </button>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-[#63796a]">
          Small steps. Real growth. Your own pace.
        </p>
      </div>
    </main>
  );
}
