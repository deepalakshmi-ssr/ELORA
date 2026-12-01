
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Heart,
  Sun,
  Moon,
  Cloud,
  Smile,
  Meh,
  Frown,
  BookOpen,
  PenLine,
  Wind,
  Trash2,
} from "lucide-react";
import { getEloraData, saveEloraData } from "@/lib/elora-data";

type JournalEntry = {
  id: number;
  date: string;
  mood: string;
  text: string;
};

const moods = [
  { name: "Happy", icon: Smile },
  { name: "Calm", icon: Sun },
  { name: "Okay", icon: Meh },
  { name: "Low", icon: Cloud },
  { name: "Stressed", icon: Frown },
];

const STORAGE_KEY = "elora-mind-journal";

export default function MindPage() {
  const [selectedMood, setSelectedMood] = useState("");
  const [journalText, setJournalText] = useState("");
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState("Loading...");

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    async function loadEntries() {
      try {
        const cloudEntries = await getEloraData<JournalEntry[] | null>(
          "mind",
          null
        );

        if (cloudEntries !== null) {
          setEntries(cloudEntries);
        } else {
          const saved = localStorage.getItem(STORAGE_KEY);
          let localEntries: JournalEntry[] = [];

          if (saved) {
            try {
              localEntries = JSON.parse(saved);
            } catch {
              localStorage.removeItem(STORAGE_KEY);
            }
          }

          setEntries(localEntries);

          if (localEntries.length > 0) {
            await saveEloraData("mind", localEntries);
          }
        }

        setSyncStatus("Synced with cloud");
      } catch (error) {
        console.error("Mind cloud loading error:", error);

        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
          try {
            setEntries(JSON.parse(saved));
          } catch {
            localStorage.removeItem(STORAGE_KEY);
          }
        }

        setSyncStatus("Offline - local backup");
      } finally {
        setLoaded(true);
      }
    }

    loadEntries();
  }, []);

  useEffect(() => {
    if (!loaded) return;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));

    async function syncEntries() {
      try {
        await saveEloraData("mind", entries);
        setSyncStatus("Synced with cloud");
      } catch (error) {
        console.error("Mind cloud sync error:", error);
        setSyncStatus("Offline - local backup");
      }
    }

    syncEntries();
  }, [entries, loaded]);

  const todayEntry = entries.find((entry) => entry.date === today);

  const saveEntry = () => {
    if (!selectedMood || !journalText.trim()) return;

    const newEntry: JournalEntry = {
      id: Date.now(),
      date: today,
      mood: selectedMood,
      text: journalText.trim(),
    };

    setEntries((prev) => [
      newEntry,
      ...prev.filter((entry) => entry.date !== today),
    ]);

    setSelectedMood("");
    setJournalText("");
  };

  const deleteEntry = (id: number) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  };

  return (
    <main className="min-h-screen bg-[#f7f6f2] px-5 py-8 text-[#282b27] sm:px-10 lg:px-14">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-[#777a72] transition hover:text-[#65765b]"
        >
          <ArrowLeft size={17} />
          Back to your space
        </Link>

        <header className="mt-8">
          <p className="text-xs tracking-[3px] text-[#92958d]">
            YOUR INNER WORLD
          </p>

          <h1 className="mt-3 font-display text-4xl sm:text-5xl">
            Mind & wellbeing
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#777a72]">
            A space to pause, process, reflect and reconnect with yourself.
            You don't have to have everything figured out.
          </p>
        </header>

        {/* Welcome Card */}
        <section className="relative mt-10 overflow-hidden rounded-[30px] bg-[#e6ebe2] p-8 sm:p-10">
          <div className="relative z-10 max-w-xl">
            <Heart size={24} className="text-[#65765b]" />

            <h2 className="mt-5 font-display text-3xl leading-relaxed">
              Check in with yourself.
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#777a72]">
              Before taking care of everything else, take a moment to
              understand how you are feeling.
            </p>
          </div>

          <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full border border-[#65765b]/10" />
          <div className="pointer-events-none absolute -right-5 -top-5 h-48 w-48 rounded-full border border-[#65765b]/10" />
        </section>

        {/* Mood Check-in */}
        <section className="mt-8 rounded-[28px] border border-[#e9e8e1] bg-white p-6 sm:p-8">
          <div>
            <p className="text-xs tracking-[2px] text-[#92958d]">
              DAILY CHECK-IN
            </p>

            <h2 className="mt-2 font-display text-2xl">
              How are you feeling today?
            </h2>
          </div>

          {todayEntry ? (
            <div className="mt-7 rounded-2xl bg-[#f7f6f2] p-5">
              <p className="text-sm text-[#92958d]">
                You've already checked in today.
              </p>

              <p className="mt-3 text-lg font-medium text-[#65765b]">
                {todayEntry.mood}
              </p>

              <p className="mt-3 text-sm leading-7 text-[#777a72]">
                {todayEntry.text}
              </p>
            </div>
          ) : (
            <>
              <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-5">
                {moods.map((mood) => {
                  const Icon = mood.icon;
                  const isSelected = selectedMood === mood.name;

                  return (
                    <button
                      key={mood.name}
                      onClick={() => setSelectedMood(mood.name)}
                      className={`flex flex-col items-center gap-3 rounded-2xl border p-5 transition ${
                        isSelected
                          ? "border-[#65765b] bg-[#e6ebe2] text-[#65765b]"
                          : "border-[#e9e8e1] bg-white text-[#777a72] hover:bg-[#f7f6f2]"
                      }`}
                    >
                      <Icon size={26} strokeWidth={1.7} />

                      <span className="text-sm">{mood.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Reflection */}
              <div className="mt-8">
                <label className="text-sm font-medium">
                  What's on your mind?
                </label>

                <textarea
                  value={journalText}
                  onChange={(e) => setJournalText(e.target.value)}
                  placeholder="Write freely. This space is yours..."
                  rows={5}
                  className="mt-3 w-full resize-none rounded-2xl border border-[#e9e8e1] bg-[#fafaf7] p-5 text-sm leading-7 outline-none transition focus:border-[#65765b]"
                />
              </div>

              <button
                onClick={saveEntry}
                disabled={!selectedMood || !journalText.trim()}
                className="mt-5 rounded-full bg-[#65765b] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#536449] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Save my reflection
              </button>
            </>
          )}
        </section>

        {/* Mindful Pause */}
        <section className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-[28px] bg-[#eeece4] p-7">
            <Wind size={23} className="text-[#65765b]" />

            <h3 className="mt-5 font-display text-2xl">
              Take a breathing break
            </h3>

            <p className="mt-3 text-sm leading-7 text-[#777a72]">
              Inhale slowly for 4 seconds. Hold for 4 seconds. Exhale
              slowly for 6 seconds. Repeat a few times.
            </p>

            <div className="mt-6 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white">
                <Wind size={20} className="text-[#65765b]" />
              </div>

              <p className="text-xs leading-5 text-[#777a72]">
                Pause. Breathe.
                <br />
                Come back to the present.
              </p>
            </div>
          </div>

          <div className="rounded-[28px] bg-[#f1e8e4] p-7">
            <Moon size={23} className="text-[#8b6f65]" />

            <h3 className="mt-5 font-display text-2xl">
              A gentle reminder
            </h3>

            <p className="mt-4 font-display text-xl leading-relaxed">
              You don't need to earn your rest. You deserve it simply
              because you are human.
            </p>
          </div>
        </section>

        {/* Journal History */}
        <section className="mt-10">
          <div className="flex items-center gap-3">
            <BookOpen size={20} className="text-[#65765b]" />

            <div>
              <h2 className="font-display text-2xl">
                Your reflections
              </h2>

              <p className="mt-1 text-sm text-[#92958d]">
                A collection of moments with yourself.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {entries.length === 0 ? (
              <div className="rounded-[28px] border border-[#e9e8e1] bg-white p-8 text-center">
                <PenLine
                  size={25}
                  className="mx-auto text-[#8c9b82]"
                />

                <p className="mt-4 text-sm text-[#92958d]">
                  Your reflections will appear here.
                </p>
              </div>
            ) : (
              entries.map((entry) => (
                <article
                  key={entry.id}
                  className="rounded-[28px] border border-[#e9e8e1] bg-white p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs tracking-wide text-[#92958d]">
                        {new Date(
                          entry.date + "T12:00:00"
                        ).toLocaleDateString("en-US", {
                          weekday: "long",
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>

                      <p className="mt-3 text-sm font-medium text-[#65765b]">
                        Mood: {entry.mood}
                      </p>
                    </div>

                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="rounded-xl p-2 text-[#92958d] transition hover:bg-[#f1e8e4] hover:text-[#b45d4d]"
                      aria-label="Delete reflection"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#777a72]">
                    {entry.text}
                  </p>
                </article>
              ))
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-14 border-t border-[#e9e8e1] py-8 text-center">
          <p className="font-display text-xl text-[#65765b]">elora</p>

          <p className="mt-2 text-xs text-[#92958d]">
            Be gentle with yourself.
          </p>

          <p className="mt-3 text-[10px] text-[#a3a59d]">
            {syncStatus}
          </p>
        </footer>
      </div>
    </main>
  );
}
