"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Circle,
  Clock,
  Plus,
  Trash2,
} from "lucide-react";
import { getEloraData, saveEloraData } from "@/lib/elora-data";

type PlannerTask = {
  id: number;
  title: string;
  time: string;
  done: boolean;
};

type DailyTasks = Record<string, PlannerTask[]>;

export default function MyDayPage() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dailyTasks, setDailyTasks] = useState<DailyTasks>({});
  const [newTask, setNewTask] = useState("");
  const [newTime, setNewTime] = useState("");
  const [storageLoaded, setStorageLoaded] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");
  const [notificationPermission, setNotificationPermission] = useState<
  NotificationPermission | "unsupported"
>("default");

  const getDateKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const selectedDateKey = getDateKey(selectedDate);
  const tasks = dailyTasks[selectedDateKey] ?? [];
  useEffect(() => {
  if ("Notification" in window) {
    setNotificationPermission(Notification.permission);
  } else {
    setNotificationPermission("unsupported");
  }
}, []);

const enableNotifications = async () => {
  if (!("Notification" in window)) {
    setNotificationPermission("unsupported");
    return;
  }

  const permission = await Notification.requestPermission();
  setNotificationPermission(permission);
};

useEffect(() => {
  if (notificationPermission !== "granted") return;

  const checkReminders = () => {
    const now = new Date();
    const todayKey = getDateKey(now);

    if (selectedDateKey !== todayKey) return;

    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    tasks.forEach((task) => {
      if (task.done || task.time === "Anytime") return;
      if (task.time !== currentTime) return;

      const reminderKey = `elora-reminded-${todayKey}-${task.id}`;

      if (localStorage.getItem(reminderKey)) return;

      new Notification("ELORA · Task Reminder", {
        body: task.title,
      });

      localStorage.setItem(reminderKey, "true");
    });
  };

  checkReminders();

  const interval = setInterval(checkReminders, 15000);

  return () => clearInterval(interval);
}, [tasks, selectedDateKey, notificationPermission]);

  // Load cloud data first, migrate local data if cloud is empty
  useEffect(() => {
    let cancelled = false;

    async function loadTasks() {
      try {
        const cloudTasks = await getEloraData<DailyTasks | null>(
          "my-day",
          null
        );

        if (cancelled) return;

        if (cloudTasks !== null) {
          setDailyTasks(cloudTasks);
        } else {
          const savedTasks = localStorage.getItem(
            "elora-daily-planner"
          );

          let localTasks: DailyTasks = {};

          if (savedTasks) {
            try {
              localTasks = JSON.parse(savedTasks);
            } catch {
              localTasks = {};
            }
          }

          setDailyTasks(localTasks);

          // Import existing local planner into the cloud
          if (Object.keys(localTasks).length > 0) {
            await saveEloraData("my-day", localTasks);
          }
        }

        if (!cancelled) {
          setSyncMessage("");
          setStorageLoaded(true);
        }
      } catch (error) {
        if (!cancelled) {
          setSyncMessage(
            error instanceof Error
              ? error.message
              : "Unable to load planner data."
          );
          setStorageLoaded(true);
        }
      }
    }

    loadTasks();

    return () => {
      cancelled = true;
    };
  }, []);

  // Keep local backup and cloud synchronized
  useEffect(() => {
    if (!storageLoaded) return;

    localStorage.setItem(
      "elora-daily-planner",
      JSON.stringify(dailyTasks)
    );

    async function syncTasks() {
      try {
        await saveEloraData("my-day", dailyTasks);
        setSyncMessage("");
      } catch (error) {
        setSyncMessage(
          error instanceof Error
            ? error.message
            : "Cloud synchronization failed."
        );
      }
    }

    syncTasks();
  }, [dailyTasks, storageLoaded]);

  const updateTasks = (updatedTasks: PlannerTask[]) => {
    setDailyTasks((prev) => ({
      ...prev,
      [selectedDateKey]: updatedTasks,
    }));
  };

  const changeDate = (days: number) => {
    const nextDate = new Date(selectedDate);
    nextDate.setDate(nextDate.getDate() + days);
    setSelectedDate(nextDate);
  };

  const formattedDate = selectedDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const addTask = () => {
    if (!newTask.trim()) return;

    updateTasks([
      ...tasks,
      {
        id: Date.now(),
        title: newTask.trim(),
        time: newTime || "Anytime",
        done: false,
      },
    ]);

    setNewTask("");
    setNewTime("");
  };

  const toggleTask = (id: number) => {
    updateTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  };

  const deleteTask = (id: number) => {
    updateTasks(tasks.filter((task) => task.id !== id));
  };

  const completed = tasks.filter((task) => task.done).length;

  if (!storageLoaded) {
    return (
      <main className="min-h-screen bg-[#f7f6f2] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-[#65765b] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-[#777a72]">
            Loading your planner...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f6f2] px-5 py-8 text-[#282b27] sm:px-10">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        {/* Header */}
<div className="mb-10">
  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <p className="text-xs tracking-[3px] text-[#92958d]">
        ELORA · YOUR DAILY SPACE
      </p>

      <h1 className="mt-3 font-display text-4xl sm:text-5xl">
        My Day
      </h1>

      <p className="mt-3 text-sm text-[#777a72]">
        Give your day a little direction.
      </p>
    </div>

    <div className="flex flex-col gap-2">
      <button
        onClick={enableNotifications}
        disabled={
          notificationPermission === "granted" ||
          notificationPermission === "unsupported"
        }
        className="rounded-xl bg-[#65765b] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#536449] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {notificationPermission === "granted"
          ? "Notifications enabled"
          : notificationPermission === "unsupported"
          ? "Notifications unavailable"
          : notificationPermission === "denied"
          ? "Notifications blocked"
          : "Enable notifications"}
      </button>

      <p className="text-xs text-[#92958d]">
        {notificationPermission === "granted"
          ? "ELORA can send browser notifications."
          : notificationPermission === "denied"
          ? "Allow notifications in your browser settings."
          : "Enable reminders for your daily tasks."}
      </p>
    </div>
  </div>
</div>

        {/* Date Navigation */}
        <section className="rounded-[28px] border border-[#e9e8e1] bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={() => changeDate(-1)}
              className="rounded-xl border border-[#e9e8e1] p-3 transition hover:bg-[#f7f6f2]"
              aria-label="Previous day"
            >
              <ArrowLeft size={18} />
            </button>

            <div className="text-center">
              <CalendarDays
                size={22}
                className="mx-auto text-[#8c9b82]"
              />

              <h2 className="mt-3 text-lg font-medium">
                {formattedDate}
              </h2>
            </div>

            <button
              onClick={() => changeDate(1)}
              className="rounded-xl border border-[#e9e8e1] p-3 transition hover:bg-[#f7f6f2]"
              aria-label="Next day"
            >
              <ArrowRight size={18} />
            </button>
          </div>

          <button
            onClick={() => setSelectedDate(new Date())}
            className="mt-5 block mx-auto text-xs font-medium text-[#65765b] hover:underline"
          >
            Return to today
          </button>
        </section>

        {/* Daily Progress */}
        <section className="mt-6 rounded-[28px] bg-[#65765b] p-6 text-white sm:p-8">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs tracking-[2px] text-white/70">
                DAILY PROGRESS
              </p>

              <p className="mt-4 font-display text-4xl">
                {completed} / {tasks.length}
              </p>

              <p className="mt-2 text-sm text-white/70">
                Tasks completed
              </p>
            </div>

            <p className="text-2xl font-medium">
              {tasks.length
                ? Math.round((completed / tasks.length) * 100)
                : 0}%
            </p>
          </div>

          <div className="mt-6 h-2 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-white transition-all duration-500"
              style={{
                width: `${
                  tasks.length
                    ? (completed / tasks.length) * 100
                    : 0
                }%`,
              }}
            />
          </div>
        </section>

        {/* Add Task */}
        <section className="mt-6 rounded-[28px] border border-[#e9e8e1] bg-white p-6 sm:p-8">
          <h2 className="font-display text-2xl">
            Plan something meaningful.
          </h2>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addTask();
              }}
              placeholder="What do you want to accomplish?"
              className="min-w-0 flex-1 rounded-2xl border border-[#e9e8e1] bg-[#f7f6f2] px-4 py-3 text-sm outline-none focus:border-[#65765b]"
            />

            <input
              type="time"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              className="rounded-2xl border border-[#e9e8e1] bg-[#f7f6f2] px-4 py-3 text-sm outline-none focus:border-[#65765b]"
            />

            <button
              onClick={addTask}
              className="flex items-center justify-center gap-2 rounded-2xl bg-[#65765b] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#536449]"
            >
              <Plus size={17} />
              Add
            </button>
          </div>
        </section>

        {/* Task List */}
        <section className="mt-6 rounded-[28px] border border-[#e9e8e1] bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">
              Your schedule
            </h2>

            <p className="text-xs text-[#92958d]">
              {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
            </p>
          </div>

          <div className="mt-7 space-y-3">
            {tasks
              .slice()
              .sort((a, b) => a.time.localeCompare(b.time))
              .map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-4 rounded-2xl border border-[#f0efe9] p-4 transition hover:bg-[#fafaf7]"
                >
                  <button
                    onClick={() => toggleTask(task.id)}
                    aria-label="Toggle task completion"
                  >
                    {task.done ? (
                      <Check
                        size={21}
                        className="text-[#65765b]"
                      />
                    ) : (
                      <Circle
                        size={21}
                        className="text-[#c5c7be]"
                      />
                    )}
                  </button>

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

                    <div className="mt-2 flex items-center gap-2 text-xs text-[#92958d]">
                      <Clock size={14} />

                      {task.time === "Anytime"
                        ? task.time
                        : new Date(
                            `2000-01-01T${task.time}`
                          ).toLocaleTimeString("en-US", {
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                    </div>
                  </div>

                  <button
                    onClick={() => deleteTask(task.id)}
                    className="rounded-xl p-2 text-[#92958d] transition hover:bg-[#f1e8e4] hover:text-[#b45d4d]"
                    aria-label="Delete task"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}

            {tasks.length === 0 && (
              <div className="rounded-2xl bg-[#f7f6f2] px-6 py-12 text-center">
                <CalendarDays
                  size={30}
                  className="mx-auto text-[#8c9b82]"
                />

                <p className="mt-4 text-sm text-[#777a72]">
                  Nothing planned yet.
                </p>

                <p className="mt-2 text-xs text-[#92958d]">
                  Give this day a little intention.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Sync Status */}
        {syncMessage && (
          <div className="mt-4 rounded-2xl border border-[#e5c9a8] bg-[#fff8ee] p-4 text-sm text-[#895f32]">
            Cloud sync issue: {syncMessage}
          </div>
        )}

        {!syncMessage && (
          <p className="mt-4 text-center text-xs text-[#92958d]">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#65765b]" />
              Your planner is synced with the cloud.
            </span>
          </p>
        )}

        {/* Footer */}
        <footer className="mt-10 py-6 text-center">
          <p className="font-display text-xl text-[#65765b]">
            elora
          </p>

          <p className="mt-2 text-xs text-[#92958d]">
            A space to become. A journey that is yours.
          </p>
        </footer>
      </div>
    </main>
  );
}