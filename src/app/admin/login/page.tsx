"use client";

import { FormEvent, useState } from "react";
import { usePageTransition } from "@/components/TransitionProvider";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";

export default function AdminLoginPage() {
  const router = useRouter();
  const { navigateWithTransition } = usePageTransition();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Authentication handshake failed. Check connection and try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen stark-drafting-grid text-[#F2EFE9] flex flex-col justify-between">
      {/* Top Bar */}
      <header className="h-10 bg-[#191816] border-b border-[#322F2A] px-4 flex items-center justify-between font-mono text-[11px]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={(e) =>
              navigateWithTransition(
                "/",
                { x: e.clientX, y: e.clientY },
                "to-paper"
              )
            }
            className="text-[#9C968B] hover:text-[#F2EFE9] transition-colors cursor-pointer"
          >
            ← PUBLIC SITE
          </button>
          <span className="text-[#4D4840]">|</span>
          <span className="text-[#F06A35] font-semibold">
            {PORTFOLIO_CONFIG.brand.adminOsStamp}
          </span>
        </div>
        <span className="text-[#9C968B]">SUPABASE SSR // RLS LOCKED</span>
      </header>

      {/* Center Auth Window */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-[440px] bg-[#191816] border border-[#4D4840]">
          {/* Window Titlebar */}
          <div className="h-7 bg-[#22201D] border-b border-[#322F2A] px-3 flex items-center justify-between font-mono text-[11px]">
            <span className="text-[#E5A93C] font-medium">WIN_00 // AUTH_GATE</span>
            <span className="text-[#9C968B]">UID VERIFIED</span>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div>
              <p className="font-mono text-[11px] text-[#F06A35] tracking-[0.08em] uppercase mb-1">
                RESTRICTED WORKSTATION
              </p>
              <h1 className="font-mono text-[18px] text-[#F2EFE9] font-medium">
                Authenticate operator session
              </h1>
              <p className="font-mono text-[11px] text-[#9C968B] mt-1">
                Cookie-based Supabase Auth. Write access restricted to admin UID.
              </p>
            </div>

            {error ? (
              <div className="bg-[#22201D] border border-[#F06A35] px-3 py-2 font-mono text-[11px] text-[#F06A35]">
                [AUTH_ERR] {error}
              </div>
            ) : null}

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="email"
                  className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#9C968B] mb-1.5"
                >
                  OPERATOR_EMAIL
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="operator@domain.com"
                  className="w-full bg-[#121110] border border-[#4D4840] focus:border-[#E5A93C] outline-none px-3 py-2 font-mono text-[12px] text-[#F2EFE9] placeholder:text-[#5E5A53]"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#9C968B] mb-1.5"
                >
                  ACCESS_KEY
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-[#121110] border border-[#4D4840] focus:border-[#E5A93C] outline-none px-3 py-2 font-mono text-[12px] text-[#F2EFE9] placeholder:text-[#5E5A53]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#C2450E] hover:bg-[#F06A35] disabled:opacity-60 text-[#FFFFFF] font-mono text-[12px] font-semibold tracking-[0.06em] uppercase py-2.5 transition-colors cursor-pointer"
            >
              {loading ? "VERIFYING SESSION..." : "MOUNT WORKSTATION →"}
            </button>
          </form>
        </div>
      </main>

      {/* Bottom Status Bar */}
      <footer className="h-8 bg-[#191816] border-t border-[#322F2A] px-4 flex items-center justify-between font-mono text-[11px] text-[#9C968B]">
        <span>STANDBY // AWAITING CREDENTIALS</span>
        <span>16:9 WORKSTATION READY</span>
      </footer>
    </div>
  );
}
