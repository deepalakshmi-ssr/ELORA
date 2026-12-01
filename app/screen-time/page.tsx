
"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Smartphone,
  Clock,
  Plus,
  Trash2,
  Target,
  Hourglass,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { getEloraData, saveEloraData } from "@/lib/elora-data";

type AppUsage = {
  id: number;
  app: string;
  minutes: number;
};

type ScreenData = {
  limit: number;
  apps: AppUsage[];
};

type ScreenHistory = Record<string, ScreenData>;

const STORAGE_KEY = "elora-screen-time";
const MODULE = "screen-time";

export default function ScreenTimePage() {
  const [limit, setLimit] = useState(180);
  const [apps, setApps] = useState<AppUsage[]>([]);
  const [history, setHistory] = useState<ScreenHistory>({});
  const [appName, setAppName] = useState("");
  const [minutes, setMinutes] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState("Loading...");

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setSyncStatus("Loading cloud data...");

        const cloudData = await getEloraData<ScreenHistory | null>(
          MODULE,
          null
        );

        if (cancelled) return;

        let dataToLoad: ScreenHistory;

        if (cloudData) {
          dataToLoad = cloudData;
        } else {
          const localData = localStorage.getItem(STORAGE_KEY);

          if (localData) {
            try {
              dataToLoad = JSON.parse(localData) as ScreenHistory;
            } catch {
              dataToLoad = {};
            }
          } else {
            dataToLoad = {};
          }

          await saveEloraData(MODULE, dataToLoad);
        }

        if (cancelled) return;

        setHistory(dataToLoad);

        const todayData = dataToLoad[today];

        if (todayData) {
          setLimit(todayData.limit);
          setApps(todayData.apps || []);
        } else {
          setLimit(180);
          setApps([]);
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToLoad));

        setSyncStatus("Synced");
        setLoaded(true);
      } catch (error) {
        console.error("Screen-time cloud loading error:", error);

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
  }, [today]);

  useEffect(() => {
    if (!loaded) return;

    const updatedHistory: ScreenHistory = {
      ...history,
      [today]: { limit, apps },
    };

    setHistory(updatedHistory);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedHistory));

    const syncToCloud = async () => {
      try {
        await saveEloraData(MODULE, updatedHistory);
        setSyncStatus("Synced");
      } catch (error) {
        console.error("Screen-time cloud syncing error:", error);
        setSyncStatus("Sync error");
      }
    };

    syncToCloud();
  }, [limit, apps, loaded, today]);

  const totalMinutes = apps.reduce(
    (sum, item) => sum + item.minutes,
    0
  );

  const remaining = Math.max(limit - totalMinutes, 0);

  const progress =
    limit > 0
      ? Math.min((totalMinutes / limit) * 100, 100)
      : 100;

  const formatTime = (value: number) => {
    const hours = Math.floor(value / 60);
    const mins = value % 60;

    if (hours === 0) return `${mins} min`;
    if (mins === 0) return `${hours} hr`;

    return `${hours} hr ${mins} min`;
  };

  const addUsage = () => {
    if (!appName.trim() || !minutes || Number(minutes) <= 0) return;

    setApps((prev) => [
      ...prev,
      {
        id: Date.now(),
        app: appName.trim(),
        minutes: Number(minutes),
      },
    ]);

    setAppName("");
    setMinutes("");
  };

  const deleteUsage = (id: number) => {
    setApps((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <main className="min-h-screen bg-[#f6f5ef] px-5 py-8 text-[#35483c] md:px-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#78877a] transition hover:text-[#35483c]"
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </Link>

        <div className="mb-8">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e2e9df]">
            <Smartphone size={27} className="text-[#617966]" />
          </div>

          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Digital Wellness
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[#7a877b]">
            Build a healthier relationship with technology. Track your screen
            time, stay mindful and reclaim your time.
          </p>

          <p className="mt-3 text-xs text-[#8b9b87]">
            Cloud status: {syncStatus}
          </p>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-[#e8e8df] bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-[#829084]">Today's usage</span>
              <Clock size={20} className="text-[#8b9b87]" />
            </div>

            <p className="text-3xl font-semibold">
              {formatTime(totalMinutes)}
            </p>

            <p className="mt-2 text-xs text-[#8b978b]">
              Total recorded screen time
            </p>
          </div>

          <div className="rounded-3xl border border-[#e8e8df] bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-[#829084]">Time remaining</span>
              <Hourglass size={20} className="text-[#8b9b87]" />
            </div>

            <p className="text-3xl font-semibold">
              {formatTime(remaining)}
            </p>

            <p className="mt-2 text-xs text-[#8b978b]">
              Remaining within your daily goal
            </p>
          </div>

          <div className="rounded-3xl border border-[#e8e8df] bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-[#829084]">Daily limit</span>
              <Target size={20} className="text-[#8b9b87]" />
            </div>

            <p className="text-3xl font-semibold">
              {formatTime(limit)}
            </p>

            <p className="mt-2 text-xs text-[#8b978b]">
              Your personal screen-time goal
            </p>
          </div>
        </div>

        <div className="mb-8 rounded-3xl border border-[#e8e8df] bg-white p-6 md:p-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">
                Daily screen-time goal
              </h2>
              <p className="mt-1 text-sm text-[#899589]">
                Adjust how much screen time you allow yourself.
              </p>
            </div>

            <Target size={22} className="text-[#819581]" />
          </div>

          <div className="mb-6 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setLimit(60)}
              className="rounded-xl border border-[#e4e7de] px-4 py-2 text-sm transition hover:bg-[#edf1e9]"
            >
              1 hour
            </button>

            <button
              onClick={() => setLimit(120)}
              className="rounded-xl border border-[#e4e7de] px-4 py-2 text-sm transition hover:bg-[#edf1e9]"
            >
              2 hours
            </button>

            <button
              onClick={() => setLimit(180)}
              className="rounded-xl border border-[#e4e7de] px-4 py-2 text-sm transition hover:bg-[#edf1e9]"
            >
              3 hours
            </button>

            <button
              onClick={() => setLimit(240)}
              className="rounded-xl border border-[#e4e7de] px-4 py-2 text-sm transition hover:bg-[#edf1e9]"
            >
              4 hours
            </button>
          </div>

          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="text-[#7e8b7f]">Usage progress</span>
            <span className="font-medium">
              {Math.round(progress)}%
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-[#edf0e9]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                totalMinutes > limit
                  ? "bg-[#c98277]"
                  : "bg-[#9caf98]"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-[#8b978b]">
            <span>{formatTime(totalMinutes)} used</span>
            <span>{formatTime(limit)} goal</span>
          </div>
        </div>

        <div className="mb-8 rounded-3xl border border-[#e8e8df] bg-white p-6 md:p-8">
          <div className="mb-6">
            <h2 className="text-lg font-semibold">Track app usage</h2>
            <p className="mt-1 text-sm text-[#899589]">
              Manually record the time you spend on each application.
            </p>
          </div>

          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <input
              type="text"
              placeholder="App name (e.g. Instagram)"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              className="rounded-xl border border-[#e5e7df] bg-[#fafaf7] px-4 py-3 text-sm outline-none transition focus:border-[#a3b29d]"
            />

            <input
              type="number"
              min="1"
              placeholder="Minutes spent"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              className="rounded-xl border border-[#e5e7df] bg-[#fafaf7] px-4 py-3 text-sm outline-none transition focus:border-[#a3b29d]"
            />

            <button
              onClick={addUsage}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#667d68] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#526954]"
            >
              <Plus size={18} />
              Add usage
            </button>
          </div>

          {apps.length === 0 ? (
            <div className="rounded-2xl bg-[#fafaf7] py-12 text-center">
              <Smartphone
                size={30}
                className="mx-auto mb-3 text-[#a0ad9e]"
              />

              <p className="text-sm font-medium text-[#647465]">
                No app usage recorded yet
              </p>

              <p className="mt-2 text-xs text-[#9aa49a]">
                Start tracking your digital habits today.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {apps.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 rounded-2xl bg-[#fafaf7] p-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e6ebe2]">
                      <Smartphone
                        size={19}
                        className="text-[#758976]"
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-medium">{item.app}</p>

                      <p className="mt-1 text-xs text-[#899589]">
                        {formatTime(item.minutes)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => deleteUsage(item.id)}
                    className="rounded-lg p-2 text-[#a1a9a0] transition hover:bg-[#f3e8e5] hover:text-[#b36c61]"
                    aria-label={`Delete ${item.app}`}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-[#e8e8df] bg-[#e9eee5] p-6 md:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white">
              <ShieldCheck size={24} className="text-[#758976]" />
            </div>

            <div>
              <h2 className="font-semibold">
                Your digital wellbeing matters
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#748275]">
                Technology should support your life, not control it. Use this
                tracker to become more conscious of your habits, make space for
                meaningful activities and protect your focus.
              </p>

              <div className="mt-4 rounded-2xl bg-white/70 p-4">
                <p className="text-sm font-medium text-[#526954]">
                  {totalMinutes <= limit
                    ? "You're within your daily screen-time goal."
                    : "You've exceeded your screen-time goal. Consider taking a break."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
