"use client";

import {
  LayoutDashboard,
  CalendarDays,
  Heart,
  Brain,
  BookOpen,
  GraduationCap,
  BriefcaseBusiness,
  Smartphone,
  ChartNoAxesCombined,
  Settings,
  Plus,
  Sun,
  Leaf,
  CheckCircle2,
  Circle,
  Menu,
  X,
  Trash2,
  Flame,
  LogOut,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import { signOut } from "@/lib/auth";
import { getEloraData, saveEloraData } from "@/lib/elora-data";

const navigation = [
  { name: "Your Space", icon: LayoutDashboard },
  { name: "My Day", icon: CalendarDays },
  { name: "Habits", icon: Flame },
  { name: "Body", icon: Heart },
  { name: "Mind", icon: Brain },
  { name: "Library", icon: BookOpen },
  { name: "Academics", icon: GraduationCap },
  { name: "Career", icon: BriefcaseBusiness },
  { name: "Digital Balance", icon: Smartphone },
  { name: "My Journey", icon: ChartNoAxesCombined },
];

type PlannerTask = {
  id: number;
  title: string;
  time: string;
  done: boolean;
};

type DailyTasks = Record<string, PlannerTask[]>;
const EMPTY_TASKS: PlannerTask[] = [];

export default function Home() {
  const [dailyTasks, setDailyTasks] = useState<DailyTasks>({});
  const [menuOpen, setMenuOpen] = useState(false);
  const [showTaskInput, setShowTaskInput] = useState(false);
  const [newTaskName, setNewTaskName] = useState("");
  const [storageLoaded, setStorageLoaded] = useState(false);

  const [progressHistory, setProgressHistory] = useState<
    Record<string, { completed: number; total: number }>
  >({});

  const [historyLoaded, setHistoryLoaded] = useState(false);

  const getDateKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const todayKey = getDateKey(new Date());
  const tasks = dailyTasks[todayKey] ?? EMPTY_TASKS;
  const completed = tasks.filter((task) => task.done).length;
  const progress = tasks.length ? (completed / tasks.length) * 100 : 0;

  useEffect(() => {
    let cancelled = false;

    async function loadPlanner() {
      try {
        const cloudTasks = await getEloraData<DailyTasks>("dashboard-planner", {});
        if (Object.keys(cloudTasks).length > 0) {
          if (!cancelled) setDailyTasks(cloudTasks);
          localStorage.setItem("elora-daily-planner", JSON.stringify(cloudTasks));
        } else {
          const savedPlanner = localStorage.getItem("elora-daily-planner");
          let loadedTasks: DailyTasks = {};

          if (savedPlanner) {
            try {
              loadedTasks = JSON.parse(savedPlanner);
            } catch {
              localStorage.removeItem("elora-daily-planner");
            }
          }

          if (!loadedTasks[todayKey]) {
            const legacyTasks = localStorage.getItem("elora-tasks");
            if (legacyTasks) {
              try {
                loadedTasks[todayKey] = JSON.parse(legacyTasks);
              } catch {
                localStorage.removeItem("elora-tasks");
              }
            }
          }

          if (!cancelled) setDailyTasks(loadedTasks);
          await saveEloraData("dashboard-planner", loadedTasks);
        }
      } catch (error) {
        console.error("Could not load dashboard planner from cloud:", error);
        const savedPlanner = localStorage.getItem("elora-daily-planner");
        let loadedTasks: DailyTasks = {};
        if (savedPlanner) {
          try { loadedTasks = JSON.parse(savedPlanner); } catch {
            localStorage.removeItem("elora-daily-planner");
          }
        }
        if (!loadedTasks[todayKey]) {
          const legacyTasks = localStorage.getItem("elora-tasks");
          if (legacyTasks) {
            try { loadedTasks[todayKey] = JSON.parse(legacyTasks); } catch {
              localStorage.removeItem("elora-tasks");
            }
          }
        }
        if (!cancelled) setDailyTasks(loadedTasks);
      } finally {
        if (!cancelled) setStorageLoaded(true);
      }
    }

    loadPlanner();
    return () => { cancelled = true; };
  }, [todayKey]);

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      try {
        const cloudHistory = await getEloraData<Record<string, { completed: number; total: number }>>(
          "dashboard-history", {}
        );
        if (Object.keys(cloudHistory).length > 0) {
          if (!cancelled) setProgressHistory(cloudHistory);
          localStorage.setItem("elora-progress-history", JSON.stringify(cloudHistory));
        } else {
          const savedHistory = localStorage.getItem("elora-progress-history");
          let loadedHistory: Record<string, { completed: number; total: number }> = {};
          if (savedHistory) {
            try { loadedHistory = JSON.parse(savedHistory); } catch {
              localStorage.removeItem("elora-progress-history");
            }
          }
          if (!cancelled) setProgressHistory(loadedHistory);
          await saveEloraData("dashboard-history", loadedHistory);
        }
      } catch (error) {
        console.error("Could not load dashboard history from cloud:", error);
        const savedHistory = localStorage.getItem("elora-progress-history");
        let loadedHistory: Record<string, { completed: number; total: number }> = {};
        if (savedHistory) {
          try { loadedHistory = JSON.parse(savedHistory); } catch {
            localStorage.removeItem("elora-progress-history");
          }
        }
        if (!cancelled) setProgressHistory(loadedHistory);
      } finally {
        if (!cancelled) setHistoryLoaded(true);
      }
    }

    loadHistory();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!storageLoaded) return;
    localStorage.setItem("elora-daily-planner", JSON.stringify(dailyTasks));
    saveEloraData("dashboard-planner", dailyTasks).catch((error) =>
      console.error("Could not sync dashboard planner:", error)
    );
  }, [dailyTasks, storageLoaded]);

  useEffect(() => {
    if (!historyLoaded) return;
    localStorage.setItem("elora-progress-history", JSON.stringify(progressHistory));
    saveEloraData("dashboard-history", progressHistory).catch((error) =>
      console.error("Could not sync dashboard history:", error)
    );
  }, [progressHistory, historyLoaded]);

  const calculateStreak = () => {
    let streak = 0;
    const dateToCheck = new Date();

    const todayData = progressHistory[todayKey];

    if (!todayData || todayData.completed === 0) {
      dateToCheck.setDate(dateToCheck.getDate() - 1);
    }

    while (true) {
      const dateKey = getDateKey(dateToCheck);
      const dayData = progressHistory[dateKey];

      if (!dayData || dayData.completed === 0) {
        break;
      }

      streak++;
      dateToCheck.setDate(dateToCheck.getDate() - 1);
    }

    return streak;
  };

  const streak = calculateStreak();

  const weeklyData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));

    const dateKey = getDateKey(date);
    const dayData = progressHistory[dateKey];

    return {
      dateKey,
      day: date.toLocaleDateString("en-US", { weekday: "short" }),
      date: date.getDate(),
      completed: dayData?.completed ?? 0,
      total: dayData?.total ?? 0,
      isToday: index === 6,
    };
  });

  const activeDays = weeklyData.filter((day) => day.completed > 0).length;
  const weeklyConsistency = Math.round((activeDays / 7) * 100);

  useEffect(() => {
    if (!storageLoaded || !historyLoaded) return;

    setProgressHistory((prev) => ({
      ...prev,
      [todayKey]: {
        completed,
        total: tasks.length,
      },
    }));
  }, [tasks, completed, storageLoaded, historyLoaded, todayKey]);

  const toggleTask = (id: number) => {
    setDailyTasks((prev) => ({
      ...prev,
      [todayKey]: (prev[todayKey] ?? []).map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      ),
    }));
  };

  const deleteTask = (id: number) => {
    setDailyTasks((prev) => ({
      ...prev,
      [todayKey]: (prev[todayKey] ?? []).filter(
        (task) => task.id !== id
      ),
    }));
  };

  const addTask = () => {
    setShowTaskInput(true);
  };

  const saveTask = () => {
    if (!newTaskName.trim()) return;

    setDailyTasks((prev) => ({
      ...prev,
      [todayKey]: [
        ...(prev[todayKey] ?? []),
        {
          id: Date.now(),
          title: newTaskName.trim(),
          time: "Anytime",
          done: false,
        },
      ],
    }));

    setNewTaskName("");
    setShowTaskInput(false);
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#f7f6f2] text-[#282b27]">
        {/* Mobile Header */}
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[#e9e8e1] bg-[#f7f6f2]/95 px-5 py-4 backdrop-blur lg:hidden">
          <div>
            <h1 className="font-display text-2xl tracking-wide">Elora</h1>
            <p className="text-[10px] tracking-[3px] text-[#92958d]">
              A SPACE TO BECOME
            </p>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-xl p-2 hover:bg-[#efeee8]"
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </header>

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[#e9e8e1] bg-[#f7f6f2] px-6 py-8 transition-transform duration-300 lg:translate-x-0 ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="mb-12 hidden lg:block">
            <h1 className="font-display text-3xl tracking-wide">Elora</h1>
            <p className="mt-1 text-[10px] tracking-[3px] text-[#92958d]">
              A SPACE TO BECOME
            </p>
          </div>

          <div className="mb-4 text-[10px] font-semibold uppercase tracking-[2px] text-[#92958d]">
            Your world
          </div>

          <nav className="flex-1 space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              const destinations: Record<string, string> = {
                "Your Space": "/",
                "My Day": "/my-day",
                Habits: "/habits",
                Body: "/body",
                Mind: "/mind",
                Library: "/library",
                Academics: "/academics",
                "Digital Balance": "/screen-time",
                "My Journey": "/journey",
                Career: "/career",
              };

              if (destinations[item.name]) {
                const destination = destinations[item.name];

                return (
                  <Link
                    key={item.name}
                    href={destination}
                    onClick={() => setMenuOpen(false)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[13px] transition ${
                      item.name === "Your Space"
                        ? "bg-[#e6ebe2] font-semibold text-[#65765b]"
                        : "text-[#777a72] hover:bg-[#efeee8] hover:text-[#282b27]"
                    }`}
                  >
                    <Icon size={18} strokeWidth={1.7} />
                    {item.name}
                  </Link>
                );
              }

              return (
                <button
                  key={item.name}
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[13px] text-[#777a72] transition hover:bg-[#efeee8] hover:text-[#282b27]"
                >
                  <Icon size={18} strokeWidth={1.7} />
                  {item.name}
                </button>
              );
            })}
          </nav>

          <div className="mt-6 border-t border-[#e9e8e1] pt-5">
            <Link
  href="/settings"
  onClick={() => setMenuOpen(false)}
  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#777a72] transition hover:bg-[#efeee8] hover:text-[#282b27]"
>
  <Settings size={18} strokeWidth={1.7} />
  Settings
</Link>

            <button
              onClick={signOut}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#777a72] transition hover:bg-[#f1e8e4] hover:text-[#b45d4d]"
            >
              <LogOut size={18} strokeWidth={1.7} />
              Log out
            </button>

            <div className="mt-5 rounded-2xl bg-[#e9e8e1] p-4">
              <Leaf size={20} className="mb-3 text-[#65765b]" />
              <p className="font-display text-base">Slow growth is growth.</p>
              <p className="mt-2 text-xs leading-5 text-[#777a72]">
                You don't have to bloom all at once.
              </p>
            </div>
          </div>
        </aside>

        {/* Mobile Sidebar Backdrop */}
        {menuOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/20 lg:hidden"
            onClick={() => setMenuOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="min-h-screen lg:ml-[260px]">
          <div className="mx-auto max-w-[1400px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
            {/* Top Bar */}
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs tracking-wide text-[#92958d]">
                  {new Date()
                    .toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })
                    .toUpperCase()}
                </p>

                <h2 className="mt-2 font-display text-3xl sm:text-4xl">
                  Your space, your pace.
                </h2>
              </div>

              <div className="flex items-center gap-3 rounded-full border border-[#e9e8e1] bg-white px-4 py-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e6ebe2] text-[#65765b]">
                  <Sun size={19} />
                </div>

                <div>
                  <p className="text-xs font-medium">A new day</p>
                  <p className="text-[11px] text-[#92958d]">
                    A fresh opportunity
                  </p>
                </div>
              </div>
            </div>

            {/* Welcome Banner */}
            <section className="relative overflow-hidden rounded-[28px] bg-[#65765b] p-7 text-white sm:p-10">
              <div className="relative z-10 max-w-xl">
                <p className="text-xs uppercase tracking-[3px] text-white/70">
                  WELCOME TO ELORA
                </p>

                <h3 className="mt-5 font-display text-3xl leading-tight sm:text-5xl">
                  Become a little
                  <br />
                  more you, every day.
                </h3>

                <p className="mt-4 max-w-md text-sm leading-7 text-white/80">
                  Your goals don't need perfection. They need a little intention,
                  a little care and a space to grow.
                </p>

                <Link
                  href="/my-day"
                  className="mt-7 flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[#65765b] transition hover:bg-[#f2f1eb]"
                >
                  <Plus size={17} />
                  Plan your day
                </Link>
              </div>

              <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full border border-white/10 sm:h-80 sm:w-80" />
              <div className="pointer-events-none absolute -right-5 -top-8 h-52 w-52 rounded-full border border-white/10 sm:h-64 sm:w-64" />
              <div className="pointer-events-none absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-white/5 blur-3xl" />
            </section>

            {/* Overview Cards */}
            <section className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-[24px] border border-[#e9e8e1] bg-white p-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Today's progress</p>
                  <ChartNoAxesCombined size={19} className="text-[#8c9b82]" />
                </div>

                <div className="mt-6 flex items-end justify-between">
                  <div>
                    <p className="font-display text-4xl">
                      {completed}
                      <span className="text-xl text-[#92958d]">
                        / {tasks.length}
                      </span>
                    </p>

                    <p className="mt-2 text-xs text-[#92958d]">
                      Activities completed
                    </p>
                  </div>

                  <p className="text-sm font-medium text-[#65765b]">
                    {Math.round(progress)}%
                  </p>
                </div>

                <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#efeee8]">
                  <div
                    className="h-full rounded-full bg-[#8c9b82] transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <div className="rounded-[24px] border border-[#e9e8e1] bg-[#f1e8e4] p-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Growth streak</p>
                  <Leaf size={19} className="text-[#65765b]" />
                </div>

                <div className="mt-6 flex items-end gap-3">
                  <p className="font-display text-4xl">{streak}</p>
                  <p className="mb-1 text-sm text-[#92958d]">
                    {streak === 1 ? "day in a row" : "days in a row"}
                  </p>
                </div>

                <p className="mt-3 text-xs leading-5 text-[#777a72]">
                  {streak === 0
                    ? "Begin today. Every small step matters."
                    : streak === 1
                    ? "You've started. Keep nurturing the habit."
                    : "Consistency is quietly shaping your growth."}
                </p>
              </div>

              <div className="rounded-[24px] border border-[#e9e8e1] bg-[#eeece4] p-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">A thought to keep</p>
                  <Brain size={19} className="text-[#8c9b82]" />
                </div>

                <p className="mt-6 font-display text-2xl leading-relaxed">
                  "You are allowed to grow at your own pace."
                </p>

                <p className="mt-3 text-xs text-[#92958d]">
                  Let today be enough.
                </p>
              </div>

              <div className="rounded-[24px] border border-[#e9e8e1] bg-[#e6ebe2] p-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Today's intention</p>
                  <Leaf size={19} className="text-[#65765b]" />
                </div>

                <p className="mt-6 font-display text-2xl leading-relaxed">
                  Show up for yourself.
                </p>

                <p className="mt-3 text-xs leading-5 text-[#777a72]">
                  Small steps are still steps forward.
                </p>
              </div>
            </section>

            {/* Weekly Activity */}
            <section className="mt-8 rounded-3xl border border-[#e9e8e1] bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-[#282b27]">
                    Weekly Activity
                  </h2>
                  <p className="mt-1 text-sm text-[#92958d]">
                    Small steps, consistent growth.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#e6ebe2] px-4 py-3 text-right">
                  <p className="text-xl font-semibold text-[#65765b]">
                    {weeklyConsistency}%
                  </p>
                  <p className="text-xs text-[#65765b]">Consistency</p>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-3">
                {weeklyData.map((day) => {
                  const height =
                    day.total > 0
                      ? Math.max((day.completed / day.total) * 100, 8)
                      : 0;

                  return (
                    <div
                      key={day.dateKey}
                      className="flex flex-col items-center"
                    >
                      <div className="flex h-36 w-full items-end justify-center rounded-2xl bg-[#f7f6f2] p-2">
                        <div
                          className="w-full rounded-xl bg-[#8c9b82] transition-all duration-500"
                          style={{
                            height: `${height}%`,
                            opacity: day.completed > 0 ? 1 : 0.25,
                          }}
                        />
                      </div>

                      <p
                        className={`mt-3 text-xs ${
                          day.isToday
                            ? "font-semibold text-[#65765b]"
                            : "text-[#92958d]"
                        }`}
                      >
                        {day.day}
                      </p>

                      <p className="mt-1 text-sm font-medium text-[#282b27]">
                        {day.completed}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex items-center gap-2 text-sm text-[#92958d]">
                <Leaf size={16} className="text-[#8c9b82]" />
                <p>{activeDays} of 7 days active this week</p>
              </div>
            </section>

            {/* Tasks and Quick Access */}
            <section className="mt-10 grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_1fr]">
              <div className="rounded-[28px] border border-[#e9e8e1] bg-white p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[2px] text-[#92958d]">
                      Your checklist
                    </p>

                    <h3 className="mt-2 font-display text-2xl">
                      Today's priorities
                    </h3>
                  </div>

                  <button
                    onClick={addTask}
                    className="flex items-center gap-2 rounded-full bg-[#e6ebe2] px-4 py-2.5 text-xs font-medium text-[#65765b] transition hover:bg-[#dce5d5]"
                  >
                    <Plus size={16} />
                    Add task
                  </button>
                </div>

                <div className="mt-7 space-y-3">
                  {tasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center gap-3 rounded-2xl border border-[#f0efe9] p-4 transition hover:bg-[#fafaf7]"
                    >
                      <button
                        onClick={() => toggleTask(task.id)}
                        className="flex min-w-0 flex-1 items-center gap-4 text-left"
                      >
                        {task.done ? (
                          <CheckCircle2
                            size={21}
                            className="shrink-0 text-[#8c9b82]"
                          />
                        ) : (
                          <Circle
                            size={21}
                            className="shrink-0 text-[#c5c7be]"
                          />
                        )}

                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm ${
                              task.done
                                ? "text-[#92958d] line-through"
                                : "text-[#282b27]"
                            }`}
                          >
                            {task.title}
                          </p>

                          <p className="mt-1 text-xs text-[#92958d]">
                            {task.time}
                          </p>
                        </div>
                      </button>

                      <button
                        onClick={() => deleteTask(task.id)}
                        className="shrink-0 rounded-xl p-2 text-[#92958d] transition hover:bg-[#f1e8e4] hover:text-[#b45d4d]"
                        aria-label="Delete task"
                        title="Delete task"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))}

                  {showTaskInput && (
                    <div className="flex flex-col gap-3 rounded-2xl border border-[#e9e8e1] bg-[#fafaf7] p-4 sm:flex-row">
                      <input
                        type="text"
                        autoFocus
                        placeholder="What would you like to accomplish?"
                        value={newTaskName}
                        onChange={(e) => setNewTaskName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveTask();

                          if (e.key === "Escape") {
                            setShowTaskInput(false);
                            setNewTaskName("");
                          }
                        }}
                        className="min-w-0 flex-1 rounded-xl border border-[#e9e8e1] bg-white px-4 py-3 text-sm outline-none focus:border-[#65765b]"
                      />

                      <div className="flex gap-2">
                        <button
                          onClick={saveTask}
                          className="rounded-xl bg-[#65765b] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#536449]"
                        >
                          Add
                        </button>

                        <button
                          onClick={() => {
                            setShowTaskInput(false);
                            setNewTaskName("");
                          }}
                          className="rounded-xl border border-[#e9e8e1] px-4 py-3 text-sm text-[#777a72] transition hover:bg-[#efeee8]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {tasks.length === 0 && (
                  <p className="mt-8 text-center text-sm text-[#92958d]">
                    Your day is open. Add something you'd like to accomplish.
                  </p>
                )}

                <div className="mt-6 flex items-center gap-2 text-xs text-[#92958d]">
                  <CheckCircle2 size={15} className="text-[#8c9b82]" />
                  Every small accomplishment counts.
                </div>
              </div>

              {/* Quick Access */}
              <div className="rounded-[28px] border border-[#e9e8e1] bg-white p-6 sm:p-8">
                <p className="text-xs uppercase tracking-[2px] text-[#92958d]">
                  Explore
                </p>

                <h3 className="mt-2 font-display text-2xl">
                  Your growth spaces
                </h3>

                <div className="mt-7 space-y-3">
                  {[
                    {
                      name: "Mind & wellbeing",
                      desc: "Make room for yourself",
                      icon: Brain,
                      color: "#eeece4",
                      link: "/mind",
                    },
                    {
                      name: "Habit tracker",
                      desc: "Build routines that last",
                      icon: Flame,
                      color: "#e6ebe2",
                      link: "/habits",
                    },
                    {
                      name: "Physical wellness",
                      desc: "Care for your body",
                      icon: Heart,
                      color: "#f1e8e4",
                      link: "/body",
                    },
                    {
                      name: "Reading",
                      desc: "Grow through knowledge",
                      icon: BookOpen,
                      color: "#e6ebe2",
                      link: "/library",
                    },
                    {
                      name: "Academics",
                      desc: "Make learning intentional",
                      icon: GraduationCap,
                      color: "#e9e8f0",
                      link: "/academics",
                    },
                    {
                      name: "Career",
                      desc: "Build towards your future",
                      icon: BriefcaseBusiness,
                      color: "#f1ece3",
                      link: "/career",
                    },
                    {
                      name: "Digital balance",
                      desc: "Be present with your time",
                      icon: Smartphone,
                      color: "#e4eceb",
                      link: "/screen-time",
                    },
                    {
                      name: "My Journey",
                      desc: "Reflect on how far you've come",
                      icon: ChartNoAxesCombined,
                      color: "#e6ebe2",
                      link: "/journey",
                    },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <Link
                        href={item.link}
                        key={item.name}
                        className="flex items-center gap-4 rounded-2xl border border-[#f0efe9] p-4 transition hover:bg-[#fafaf7]"
                      >
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                          style={{ backgroundColor: item.color }}
                        >
                          <Icon size={19} strokeWidth={1.7} />
                        </div>

                        <div>
                          <p className="text-sm font-medium">{item.name}</p>
                          <p className="mt-1 text-xs text-[#92958d]">
                            {item.desc}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Footer */}
            <footer className="mt-12 border-t border-[#e9e8e1] py-8 text-center">
              <p className="font-display text-xl text-[#65765b]">elora</p>

              <p className="mt-2 text-xs text-[#92958d]">
                A space to become. A journey that is yours.
              </p>

              <p className="mt-4 text-[10px] tracking-wide text-[#b0b1a9]">
                MADE FOR YOUR GROWTH
              </p>
            </footer>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}