"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AuthLayoutGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function checkAuth() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session && pathname !== "/login") {
        router.replace("/login");
        return;
      }

      if (session && pathname === "/login") {
        router.replace("/");
        return;
      }

      if (mounted) {
        setLoading(false);
      }
    }

    checkAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session && pathname !== "/login") {
        router.replace("/login");
      }

      if (session && pathname === "/login") {
        router.replace("/");
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [pathname, router]);

  if (loading && pathname !== "/login") {
    return (
      <div className="min-h-screen bg-[#08120e] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-[#a3c99a] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#a3c99a] text-sm tracking-wide">
            Preparing your space...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}