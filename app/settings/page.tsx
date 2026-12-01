"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  Mail,
  Palette,
  Shield,
  LogOut,
  Leaf,
  Moon,
  Sun,
  Monitor,
  Settings,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function SettingsPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [appearance, setAppearance] = useState("dark");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadSettings() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setEmail(user.email || "");
      }

      const savedAppearance = localStorage.getItem("elora-appearance");
      if (savedAppearance) {
        setAppearance(savedAppearance);
      }

      setLoading(false);
    }

    loadSettings();
  }, []);

  function changeAppearance(value: string) {
    setAppearance(value);
    localStorage.setItem("elora-appearance", value);
    setMessage("Appearance preference saved.");
    setTimeout(() => setMessage(""), 2500);
  }

  async function handleSignOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage("Unable to sign out. Please try again.");
      return;
    }

    window.location.href = "/login";
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b1712] flex items-center justify-center text-[#b8cbbd]">
        Loading settings...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b1712] text-[#e4eee5]">
      <div className="max-w-5xl mx-auto px-6 py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[#9bb5a2] hover:text-white transition mb-8"
        >
          <ArrowLeft size={18} />
          Back to Your Space
        </Link>

        <div className="flex items-center gap-4 mb-10">
          <div className="w-14 h-14 rounded-2xl bg-[#1c3527] flex items-center justify-center">
            <Settings size={26} className="text-[#a7c8ad]" />
          </div>

          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>
            <p className="text-[#91a997] mt-1">
              Make ELORA feel like your own space.
            </p>
          </div>
        </div>

        {message && (
          <div className="mb-6 rounded-xl bg-[#203a2b] border border-[#385743] px-4 py-3 text-sm text-[#c4dec8]">
            {message}
          </div>
        )}

        {/* Profile */}
        <section className="bg-[#12231a] border border-[#263b2d] rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <User size={20} className="text-[#a5c4ad]" />
            <h2 className="text-xl font-medium">Your Account</h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#294635] flex items-center justify-center text-2xl font-semibold text-[#c4ddca]">
              {email ? email[0].toUpperCase() : "E"}
            </div>

            <div>
              <p className="font-medium text-lg">ELORA Member</p>
              <p className="text-sm text-[#93ac9b]">
                Your personal growth account
              </p>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-[#0c1912] border border-[#263b2d]">
            <div className="flex items-center gap-3 mb-2">
              <Mail size={16} className="text-[#91b29b]" />
              <span className="text-sm text-[#9fb4a4]">Email address</span>
            </div>
            <p className="text-sm break-all">{email || "Not available"}</p>
          </div>
        </section>

        {/* Appearance */}
        <section className="bg-[#12231a] border border-[#263b2d] rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-3">
            <Palette size={20} className="text-[#a5c4ad]" />
            <h2 className="text-xl font-medium">Appearance</h2>
          </div>

          <p className="text-sm text-[#91a997] mb-5">
            Choose the visual atmosphere of your space.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: "dark", label: "Dark", icon: Moon },
              { id: "light", label: "Light", icon: Sun },
              { id: "system", label: "System", icon: Monitor },
            ].map((option) => {
              const Icon = option.icon;
              const selected = appearance === option.id;

              return (
                <button
                  key={option.id}
                  onClick={() => changeAppearance(option.id)}
                  className={`p-4 rounded-xl border transition text-left ${
                    selected
                      ? "bg-[#294635] border-[#648c6d] text-[#e1f0e4]"
                      : "bg-[#0c1912] border-[#263b2d] text-[#9db4a2] hover:border-[#48644f]"
                  }`}
                >
                  <Icon size={20} className="mb-3" />
                  <p className="font-medium">{option.label}</p>
                  <p className="text-xs mt-1 opacity-70">
                    {selected ? "Currently selected" : "Select appearance"}
                  </p>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[#82998a] mt-4">
            Appearance selection is currently stored as a preference. Theme
            switching will be integrated across the app separately.
          </p>
        </section>

        {/* Personalization */}
        <section className="bg-[#12231a] border border-[#263b2d] rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-5">
            <Leaf size={20} className="text-[#a5c4ad]" />
            <h2 className="text-xl font-medium">Your Space</h2>
          </div>

          <div className="rounded-xl bg-[#0c1912] border border-[#263b2d] p-4">
            <p className="font-medium">Personal growth</p>
            <p className="text-sm text-[#91a997] mt-2 leading-relaxed">
              ELORA is designed to help you grow physically, mentally,
              academically and professionally, at your own pace.
            </p>
          </div>
        </section>

        {/* Security */}
        <section className="bg-[#12231a] border border-[#263b2d] rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-5">
            <Shield size={20} className="text-[#a5c4ad]" />
            <h2 className="text-xl font-medium">Security</h2>
          </div>

          <div className="rounded-xl bg-[#0c1912] border border-[#263b2d] p-4">
            <p className="font-medium">Protected account</p>
            <p className="text-sm text-[#91a997] mt-2 leading-relaxed">
              Your ELORA data is associated with your authenticated account.
              Account-level data access is protected through Supabase
              authentication and database security policies.
            </p>
          </div>
        </section>

        {/* Sign Out */}
        <section className="bg-[#12231a] border border-[#263b2d] rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-5">
            <LogOut size={20} className="text-red-400" />
            <h2 className="text-xl font-medium">Session</h2>
          </div>

          <p className="text-sm text-[#91a997] mb-5">
            Sign out of your ELORA account on this device.
          </p>

          <button
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-red-950/40 border border-red-900/60 text-red-300 hover:bg-red-950/70 transition"
          >
            <LogOut size={17} />
            Sign Out
          </button>
        </section>

        <footer className="text-center text-xs text-[#718878] mt-10">
          ELORA · A Space to Become
        </footer>
      </div>
    </div>
  );
}