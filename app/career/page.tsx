
"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Target,
  Trophy,
  BookOpen,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  CalendarDays,
  Lightbulb,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { getEloraData, saveEloraData } from "@/lib/elora-data";

type CareerGoal = {
  id: number;
  title: string;
  category: string;
  deadline: string;
  completed: boolean;
};

type CareerActivity = {
  id: number;
  title: string;
  date: string;
};

type CareerData = {
  goals: CareerGoal[];
  activities: CareerActivity[];
};

const STORAGE_KEY = "elora-career-data";
const MODULE = "career";

const emptyData: CareerData = {
  goals: [],
  activities: [],
};

export default function CareerPage() {
  const [goals, setGoals] = useState<CareerGoal[]>([]);
  const [activities, setActivities] = useState<CareerActivity[]>([]);
  const [newGoal, setNewGoal] = useState("");
  const [category, setCategory] = useState("Skill Development");
  const [deadline, setDeadline] = useState("");
  const [newActivity, setNewActivity] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState("Loading...");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setSyncStatus("Loading cloud data...");

        const cloudData = await getEloraData<CareerData | null>(
          MODULE,
          null
        );

        if (cancelled) return;

        if (cloudData) {
          const normalized: CareerData = {
            goals: cloudData.goals || [],
            activities: cloudData.activities || [],
          };

          setGoals(normalized.goals);
          setActivities(normalized.activities);

          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(normalized)
          );
        } else {
          const localData = localStorage.getItem(STORAGE_KEY);

          if (localData) {
            try {
              const parsed = JSON.parse(localData);

              const migrated: CareerData = {
                goals: parsed.goals || [],
                activities: parsed.activities || [],
              };

              setGoals(migrated.goals);
              setActivities(migrated.activities);

              await saveEloraData(MODULE, migrated);
            } catch {
              await saveEloraData(MODULE, emptyData);
            }
          } else {
            await saveEloraData(MODULE, emptyData);
          }
        }

        if (!cancelled) {
          setSyncStatus("Synced");
          setLoaded(true);
        }
      } catch (error) {
        console.error("Career cloud loading error:", error);

        if (!cancelled) {
          setSyncStatus("Sync error");
          setLoaded(true);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;

    const data: CareerData = { goals, activities };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

    const syncToCloud = async () => {
      try {
        await saveEloraData(MODULE, data);
        setSyncStatus("Synced");
      } catch (error) {
        console.error("Career cloud syncing error:", error);
        setSyncStatus("Sync error");
      }
    };

    syncToCloud();
  }, [goals, activities, loaded]);

  const addGoal = () => {
    if (!newGoal.trim()) return;

    setGoals((prev) => [
      ...prev,
      {
        id: Date.now(),
        title: newGoal.trim(),
        category,
        deadline,
        completed: false,
      },
    ]);

    setNewGoal("");
    setDeadline("");
  };

  const toggleGoal = (id: number) => {
    setGoals((prev) =>
      prev.map((goal) =>
        goal.id === id
          ? { ...goal, completed: !goal.completed }
          : goal
      )
    );
  };

  const deleteGoal = (id: number) => {
    setGoals((prev) => prev.filter((goal) => goal.id !== id));
  };

  const addActivity = () => {
    if (!newActivity.trim()) return;

    setActivities((prev) => [
      {
        id: Date.now(),
        title: newActivity.trim(),
        date: new Date().toLocaleDateString(),
      },
      ...prev,
    ]);

    setNewActivity("");
  };

  const deleteActivity = (id: number) => {
    setActivities((prev) =>
      prev.filter((activity) => activity.id !== id)
    );
  };

  const completedGoals = goals.filter((goal) => goal.completed).length;

  const progress =
    goals.length > 0
      ? Math.round((completedGoals / goals.length) * 100)
      : 0;

  return (
    <main className="min-h-screen bg-[#F7F7F2] px-5 py-8 text-[#303D32] md:px-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#788579] transition hover:text-[#303D32]"
        >
          <ArrowLeft size={16} /> Back to Your Space
        </Link>

        <header className="mb-10">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E5EBE2]">
            <BriefcaseBusiness size={23} className="text-[#687D69]" />
          </div>

          <p className="mb-2 text-sm tracking-[0.2em] text-[#8B9A87]">
            YOUR FUTURE, YOUR PACE
          </p>

          <h1 className="text-3xl font-semibold md:text-4xl">
            Career Growth
          </h1>

          <p className="mt-3 max-w-2xl text-[#7D887D]">
            Build skills, set career goals, and take small steps towards the
            future you envision.
          </p>

          <p className="mt-3 text-xs text-[#8B9A87]">
            Cloud status: {syncStatus}
          </p>
        </header>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-3xl border border-[#E6E8DE] bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-[#879184]">Career goals</span>
              <Target size={20} className="text-[#879A82]" />
            </div>

            <p className="text-3xl font-semibold">{goals.length}</p>
            <p className="mt-2 text-sm text-[#9AA397]">Goals you've set</p>
          </div>

          <div className="rounded-3xl border border-[#E6E8DE] bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-[#879184]">Goals completed</span>
              <Trophy size={20} className="text-[#879A82]" />
            </div>

            <p className="text-3xl font-semibold">{completedGoals}</p>
            <p className="mt-2 text-sm text-[#9AA397]">Small wins matter</p>
          </div>

          <div className="rounded-3xl border border-[#E6E8DE] bg-white p-6 sm:col-span-2 lg:col-span-1">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-[#879184]">Growth progress</span>
              <TrendingUp size={20} className="text-[#879A82]" />
            </div>

            <p className="text-3xl font-semibold">{progress}%</p>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#EEF0E9]">
              <div
                className="h-full rounded-full bg-[#8CA18B] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mb-8 grid gap-8 lg:grid-cols-2">
          <section className="rounded-3xl border border-[#E6E8DE] bg-white p-6 md:p-8">
            <div className="mb-6">
              <h2 className="text-xl font-semibold">Career goals</h2>
              <p className="mt-2 text-sm text-[#929B90]">
                Define the milestones you want to reach.
              </p>
            </div>

            <div className="space-y-3">
              <input
                value={newGoal}
                onChange={(e) => setNewGoal(e.target.value)}
                placeholder="What do you want to achieve?"
                className="w-full rounded-2xl border border-[#E4E8DF] bg-[#FAFBF8] px-4 py-3 text-sm outline-none focus:border-[#91A48E]"
                onKeyDown={(e) => e.key === "Enter" && addGoal()}
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-2xl border border-[#E4E8DF] bg-[#FAFBF8] px-4 py-3 text-sm outline-none"
                >
                  <option>Skill Development</option>
                  <option>Internship</option>
                  <option>Placement</option>
                  <option>Certification</option>
                  <option>Portfolio</option>
                  <option>Networking</option>
                  <option>Personal Goal</option>
                </select>

                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="rounded-2xl border border-[#E4E8DF] bg-[#FAFBF8] px-4 py-3 text-sm outline-none"
                />
              </div>

              <button
                onClick={addGoal}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#697D69] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#526652]"
              >
                <Plus size={17} /> Add career goal
              </button>
            </div>

            <div className="mt-7 space-y-3">
              {goals.length === 0 ? (
                <div className="rounded-2xl bg-[#F8F9F5] py-8 text-center">
                  <Target size={26} className="mx-auto mb-3 text-[#A0AD9D]" />
                  <p className="text-sm text-[#8D978B]">
                    Your career goals will appear here.
                  </p>
                </div>
              ) : (
                goals.map((goal) => (
                  <div
                    key={goal.id}
                    className="flex items-start gap-3 rounded-2xl bg-[#F8F9F5] p-4"
                  >
                    <button
                      onClick={() => toggleGoal(goal.id)}
                      className="mt-1 shrink-0 text-[#7D937C]"
                    >
                      {goal.completed ? (
                        <CheckCircle2 size={20} />
                      ) : (
                        <Circle size={20} />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium ${
                          goal.completed
                            ? "text-[#9AA397] line-through"
                            : "text-[#384539]"
                        }`}
                      >
                        {goal.title}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="rounded-full bg-[#E8EDE5] px-3 py-1 text-xs text-[#788B77]">
                          {goal.category}
                        </span>

                        {goal.deadline && (
                          <span className="flex items-center gap-1 text-xs text-[#9AA397]">
                            <CalendarDays size={12} /> {goal.deadline}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => deleteGoal(goal.id)}
                      className="shrink-0 text-[#B1B8AE] transition hover:text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-[#E6E8DE] bg-white p-6 md:p-8">
            <div className="mb-6">
              <h2 className="text-xl font-semibold">Growth log</h2>
              <p className="mt-2 text-sm text-[#929B90]">
                Keep track of the things you do to grow.
              </p>
            </div>

            <div className="flex gap-3">
              <input
                value={newActivity}
                onChange={(e) => setNewActivity(e.target.value)}
                placeholder="What did you learn or work on?"
                className="min-w-0 flex-1 rounded-2xl border border-[#E4E8DF] bg-[#FAFBF8] px-4 py-3 text-sm outline-none focus:border-[#91A48E]"
                onKeyDown={(e) => e.key === "Enter" && addActivity()}
              />

              <button
                onClick={addActivity}
                className="flex shrink-0 items-center justify-center rounded-2xl bg-[#697D69] px-4 text-white transition hover:bg-[#526652]"
              >
                <Plus size={19} />
              </button>
            </div>

            <div className="mt-7 space-y-3">
              {activities.length === 0 ? (
                <div className="rounded-2xl bg-[#F8F9F5] py-8 text-center">
                  <BookOpen size={26} className="mx-auto mb-3 text-[#A0AD9D]" />
                  <p className="text-sm text-[#8D978B]">
                    Your learning and growth activities will appear here.
                  </p>
                </div>
              ) : (
                activities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 rounded-2xl bg-[#F8F9F5] p-4"
                  >
                    <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8EDE5]">
                      <Lightbulb size={17} className="text-[#82927F]" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#384539]">
                        {activity.title}
                      </p>

                      <p className="mt-2 text-xs text-[#9AA397]">
                        {activity.date}
                      </p>
                    </div>

                    <button
                      onClick={() => deleteActivity(activity.id)}
                      className="shrink-0 text-[#B1B8AE] transition hover:text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        <div className="rounded-3xl border border-[#E6E8DE] bg-[#EAEFE7] p-6 md:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white">
              <Lightbulb size={21} className="text-[#82927F]" />
            </div>

            <div>
              <h3 className="font-semibold">A gentle reminder</h3>

              <p className="mt-2 text-sm leading-6 text-[#758274]">
                You don't have to figure out your entire future today. Learn
                something, try something, and keep moving. Progress is built
                through the small steps you take consistently.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
