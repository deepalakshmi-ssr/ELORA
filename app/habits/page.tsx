"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Flame,
  Plus,
  Trash2,
  Leaf,
  CalendarDays,
} from "lucide-react";
import { getEloraData, saveEloraData } from "@/lib/elora-data";

type Habit = {
  id: number;
  name: string;
  createdAt: string;
  completions: string[];
};

const STORAGE_KEY = "elora-habits";

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [newHabit, setNewHabit] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");

  const today = new Date().toISOString().split("T")[0];

  // Load cloud data and migrate local habits if cloud is empty
  useEffect(() => {
    let cancelled = false;

    async function loadHabits() {
      try {
        const cloudHabits = await getEloraData<Habit[] | null>(
          "habits",
          null
        );

        if (cancelled) return;

        if (cloudHabits !== null) {
          setHabits(cloudHabits);
        } else {
          let localHabits: Habit[] = [];

          const saved = localStorage.getItem(STORAGE_KEY);

          if (saved) {
            try {
              localHabits = JSON.parse(saved);
            } catch {
              localHabits = [];
            }
          }

          setHabits(localHabits);

          if (localHabits.length > 0) {
            await saveEloraData("habits", localHabits);
          }
        }

        if (!cancelled) {
          setSyncMessage("");
          setLoaded(true);
        }
      } catch (error) {
        if (!cancelled) {
          setSyncMessage(
            error instanceof Error
              ? error.message
              : "Unable to load habits."
          );
          setLoaded(true);
        }
      }
    }

    loadHabits();

    return () => {
      cancelled = true;
    };
  }, []);

  // Local backup and cloud synchronization
  useEffect(() => {
    if (!loaded) return;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));

    async function syncHabits() {
      try {
        await saveEloraData("habits", habits);
        setSyncMessage("");
      } catch (error) {
        setSyncMessage(
          error instanceof Error
            ? error.message
            : "Cloud synchronization failed."
        );
      }
    }

    syncHabits();
  }, [habits, loaded]);

  const addHabit = () => {
    if (!newHabit.trim()) return;

    setHabits((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: newHabit.trim(),
        createdAt: today,
        completions: [],
      },
    ]);

    setNewHabit("");
  };

  const toggleHabit = (id: number) => {
    setHabits((prev) =>
      prev.map((habit) =>
        habit.id === id
          ? {
              ...habit,
              completions: habit.completions.includes(today)
                ? habit.completions.filter((date) => date !== today)
                : [...habit.completions, today],
            }
          : habit
      )
    );
  };

  const deleteHabit = (id: number) => {
    setHabits((prev) => prev.filter((habit) => habit.id !== id));
  };

  const getStreak = (habit: Habit) => {
    let streak = 0;
    const date = new Date();

    if (!habit.completions.includes(today)) {
      date.setDate(date.getDate() - 1);
    }

    while (true) {
      const formatted = date.toISOString().split("T")[0];

      if (habit.completions.includes(formatted)) {
        streak++;
        date.setDate(date.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  };

  const completedToday = habits.filter((habit) =>
    habit.completions.includes(today)
  ).length;

  const progress =
    habits.length > 0 ? (completedToday / habits.length) * 100 : 0;

  const getWeekDays = () => {
    const days = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      days.push({
        date: date.toISOString().split("T")[0],
        label: date.toLocaleDateString("en-US", {
          weekday: "short",
        }),
        number: date.getDate(),
      });
    }

    return days;
  };

  const weekDays = getWeekDays();

  if (!loaded) {
    return (
      <div className="min-h-screen bg-[#f7f6f2] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-[#65765b] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-[#777b72]">
            Loading your habits...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f6f2] px-6 py-10 md:px-12">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10">
          <p className="mb-3 text-sm font-medium tracking-[0.2em] text-[#65765b] uppercase">
            Small steps, lasting change
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-[#282b27]">
            Your Habits
          </h1>
          <p className="mt-3 max-w-xl text-[#777b72]">
            Build the routines that shape the person you want to become.
          </p>
        </div>

        {/* Progress Cards */}
        <div className="mb-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-[#e7e5dd] bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-[#777b72]">
                Today's progress
              </span>
              <Leaf size={19} className="text-[#65765b]" />
            </div>

            <div className="mb-3 flex items-end gap-2">
              <span className="text-4xl font-semibold text-[#282b27]">
                {completedToday}
              </span>
              <span className="pb-1 text-[#777b72]">
                / {habits.length} habits
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-[#eeeee8]">
              <div
                className="h-full rounded-full bg-[#65765b] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="rounded-3xl border border-[#e7e5dd] bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-[#777b72]">
                Active habits
              </span>
              <CalendarDays size={19} className="text-[#65765b]" />
            </div>

            <p className="text-4xl font-semibold text-[#282b27]">
              {habits.length}
            </p>

            <p className="mt-2 text-sm text-[#777b72]">
              Routines you're working on
            </p>
          </div>

          <div className="rounded-3xl border border-[#e7e5dd] bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-[#777b72]">
                Today's wins
              </span>
              <Flame size={19} className="text-[#65765b]" />
            </div>

            <p className="text-4xl font-semibold text-[#282b27]">
              {completedToday}
            </p>

            <p className="mt-2 text-sm text-[#777b72]">
              Habits completed today
            </p>
          </div>
        </div>

        {/* Create Habit */}
        <div className="mb-8 rounded-3xl border border-[#e7e5dd] bg-white p-7">
          <h2 className="mb-5 text-lg font-semibold text-[#282b27]">
            Create a new habit
          </h2>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={newHabit}
              onChange={(e) => setNewHabit(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addHabit()}
              placeholder="e.g. Read for 20 minutes"
              className="flex-1 rounded-2xl border border-[#e7e5dd] bg-[#fafaf7] px-5 py-3 text-[#282b27] outline-none transition focus:border-[#65765b]"
            />

            <button
              onClick={addHabit}
              className="flex items-center justify-center gap-2 rounded-2xl bg-[#65765b] px-6 py-3 font-medium text-white transition hover:bg-[#526449]"
            >
              <Plus size={18} />
              Add habit
            </button>
          </div>
        </div>

        {/* Weekly Rhythm */}
        <div className="mb-8 rounded-3xl border border-[#e7e5dd] bg-white p-7">
          <h2 className="mb-6 text-lg font-semibold text-[#282b27]">
            Your weekly rhythm
          </h2>

          <div className="grid grid-cols-7 gap-3">
            {weekDays.map((day) => (
              <div key={day.date} className="text-center">
                <p className="mb-2 text-xs text-[#777b72]">
                  {day.label}
                </p>

                <div
                  className={`mx-auto flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-medium ${
                    day.date === today
                      ? "bg-[#65765b] text-white"
                      : "bg-[#f3f3ee] text-[#282b27]"
                  }`}
                >
                  {day.number}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Routines */}
        <div className="rounded-3xl border border-[#e7e5dd] bg-white p-7">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-[#282b27]">
              Your routines
            </h2>
            <p className="mt-1 text-sm text-[#777b72]">
              Show up for yourself, one day at a time.
            </p>
          </div>

          {habits.length === 0 ? (
            <div className="rounded-2xl bg-[#fafaf7] px-6 py-12 text-center">
              <Leaf
                className="mx-auto mb-4 text-[#65765b]"
                size={30}
              />

              <p className="font-medium text-[#282b27]">
                Your habit journey starts here.
              </p>

              <p className="mt-2 text-sm text-[#777b72]">
                Add your first habit and make today count.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {habits.map((habit) => {
                const done = habit.completions.includes(today);
                const streak = getStreak(habit);

                return (
                  <div
                    key={habit.id}
                    className={`flex items-center justify-between rounded-2xl border p-5 transition ${
                      done
                        ? "border-[#dce5d7] bg-[#f5f8f3]"
                        : "border-[#e7e5dd] bg-[#fafaf7]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <button
                        onClick={() => toggleHabit(habit.id)}
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition ${
                          done
                            ? "border-[#65765b] bg-[#65765b] text-white"
                            : "border-[#d9dcd2] bg-white text-transparent hover:border-[#65765b]"
                        }`}
                      >
                        <Check size={19} />
                      </button>

                      <div className="min-w-0">
                        <h3
                          className={`font-medium ${
                            done
                              ? "text-[#65765b]"
                              : "text-[#282b27]"
                          }`}
                        >
                          {habit.name}
                        </h3>

                        <div className="mt-2 flex items-center gap-3 text-xs text-[#777b72]">
                          <span className="flex items-center gap-1">
                            <Flame size={14} className="text-[#65765b]" />
                            {streak} day streak
                          </span>

                          <span>
                            {habit.completions.length} total completions
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => deleteHabit(habit.id)}
                      className="ml-3 rounded-xl p-2 text-[#a3a59c] transition hover:bg-[#f0ebe7] hover:text-[#b05b4a]"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Reminder */}
        <div className="mt-8 rounded-3xl bg-[#e9ede4] p-7">
          <p className="text-sm font-medium text-[#65765b]">
            A gentle reminder
          </p>

          <p className="mt-3 text-lg leading-relaxed text-[#3d4738]">
            You don't need to be perfect. You just need to keep returning
            to the things that matter. Every small action counts.
          </p>
        </div>

        {/* Sync Status */}
        {syncMessage ? (
          <div className="mt-4 rounded-2xl border border-[#e5c9a8] bg-[#fff8ee] p-4 text-sm text-[#895f32]">
            Cloud sync issue: {syncMessage}
          </div>
        ) : (
          <p className="mt-4 text-center text-xs text-[#92958d]">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#65765b]" />
              Your habits are synced with the cloud.
            </span>
          </p>
        )}
      </div>
    </div>
  );
}