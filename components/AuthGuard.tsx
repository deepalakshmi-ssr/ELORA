
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function AuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/login");
      } else if (mounted) {
        setLoading(false);
      }
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.replace("/login");
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [router]);

  if (loading) {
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
