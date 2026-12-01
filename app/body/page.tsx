
"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  Droplets,
  Moon,
  Plus,
  Minus,
  Footprints,
  Dumbbell,
  Sun,
  Heart,
  Target,
  Trash2,
} from "lucide-react";
import { getEloraData, saveEloraData } from "@/lib/elora-data";

type BodyData = {
  water: number;
  sleep: number;
  steps: number;
  workouts: Workout[];
};

type Workout = {
  id: number;
  name: string;
  duration: number;
};

type StoredBodyData = {
  date: string;
  data: BodyData;
};

const STORAGE_KEY = "elora-body-data";

const defaultData: BodyData = {
  water: 0,
  sleep: 0,
  steps: 0,
  workouts: [],
};

export default function BodyPage() {
  const [data, setData] = useState<BodyData>(defaultData);
  const [loaded, setLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState("Loading...");
  const [workoutName, setWorkoutName] = useState("");
  const [workoutDuration, setWorkoutDuration] = useState("");
  const [showWorkoutForm, setShowWorkoutForm] = useState(false);

  const today = new Date().toDateString();

  useEffect(() => {
    async function loadBodyData() {
      try {
        const cloudData = await getEloraData<StoredBodyData | null>(
          "body",
          null
        );

        if (cloudData && cloudData.date === today) {
          setData(cloudData.data);
        } else if (!cloudData) {
          const saved = localStorage.getItem(STORAGE_KEY);

          if (saved) {
            try {
              const parsed: StoredBodyData = JSON.parse(saved);

              if (parsed.date === today) {
                setData(parsed.data);
                await saveEloraData("body", parsed);
              }
            } catch {
              localStorage.removeItem(STORAGE_KEY);
            }
          }
        } else {
          setData(defaultData);
        }

        setSyncStatus("Synced with cloud");
      } catch (error) {
        console.error("Body cloud loading error:", error);

        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
          try {
            const parsed: StoredBodyData = JSON.parse(saved);

            if (parsed.date === today) {
              setData(parsed.data);
            }
          } catch {
            localStorage.removeItem(STORAGE_KEY);
          }
        }

        setSyncStatus("Offline - local backup");
      } finally {
        setLoaded(true);
      }
    }

    loadBodyData();
  }, [today]);

  useEffect(() => {
    if (!loaded) return;

    const storedData: StoredBodyData = {
      date: today,
      data,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(storedData));

    async function syncBodyData() {
      try {
        await saveEloraData("body", storedData);
        setSyncStatus("Synced with cloud");
      } catch (error) {
        console.error("Body cloud sync error:", error);
        setSyncStatus("Offline - local backup");
      }
    }

    syncBodyData();
  }, [data, loaded, today]);

  const updateData = (key: keyof BodyData, value: number) => {
    setData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const addWorkout = () => {
    if (!workoutName.trim() || !workoutDuration) return;

    const duration = Number(workoutDuration);

    if (!Number.isFinite(duration) || duration <= 0) return;

    const workout: Workout = {
      id: Date.now(),
      name: workoutName.trim(),
      duration,
    };

    setData((prev) => ({
      ...prev,
      workouts: [...prev.workouts, workout],
    }));

    setWorkoutName("");
    setWorkoutDuration("");
    setShowWorkoutForm(false);
  };

  const deleteWorkout = (id: number) => {
    setData((prev) => ({
      ...prev,
      workouts: prev.workouts.filter((workout) => workout.id !== id),
    }));
  };

  const totalWorkoutMinutes = data.workouts.reduce(
    (total, workout) => total + workout.duration,
    0
  );

  const waterProgress = Math.min((data.water / 8) * 100, 100);
  const sleepProgress = Math.min((data.sleep / 8) * 100, 100);
  const stepsProgress = Math.min((data.steps / 10000) * 100, 100);

  const progressItems = [
    { label: "Water", value: waterProgress },
    { label: "Sleep", value: sleepProgress },
    { label: "Steps", value: stepsProgress },
  ];

  return (
    <div className="min-h-screen bg-[#f7f7f2] px-5 py-8 text-[#30392f] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-[#8b9485]">
              ELORA / BODY
            </p>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Your body, <span className="text-[#8c9b80]">your care.</span>
            </h1>
            <p className="mt-3 max-w-xl text-[#788073]">
              Small acts of care add up. Take care of your body, one day at a
              time.
            </p>
          </div>

          <div className="rounded-2xl border border-[#e5e7dd] bg-white px-5 py-4">
            <div className="flex items-center gap-3">
              <Sun size={20} className="text-[#b69b65]" />
              <div>
                <p className="text-sm font-medium">Today</p>
                <p className="text-xs text-[#8b9485]">
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-8 rounded-3xl bg-[#e5eadf] p-7 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-center">
            <div>
              <div className="mb-4 flex items-center gap-2 text-[#73856a]">
                <Heart size={18} />
                <span className="text-sm font-medium">Your daily wellness</span>
              </div>

              <h2 className="max-w-lg text-3xl font-semibold leading-tight sm:text-4xl">
                Showing up for yourself is enough.
              </h2>

              <p className="mt-4 max-w-lg text-sm leading-7 text-[#737f6d]">
                You don't need to be perfect. Drink some water, move a little,
                get enough rest and celebrate the small wins.
              </p>
            </div>

            <div className="rounded-3xl bg-white/70 p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#8b9485]">Daily progress</p>
                  <p className="mt-1 text-2xl font-semibold">
                    {Math.round(
                      (waterProgress + sleepProgress + stepsProgress) / 3
                    )}
                    %
                  </p>
                </div>
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#dce5d4]">
                  <Target size={25} className="text-[#73856a]" />
                </div>
              </div>

              {progressItems.map((item) => (
                <div key={item.label} className="mb-4 last:mb-0">
                  <div className="mb-2 flex justify-between text-xs">
                    <span className="text-[#7c8576]">{item.label}</span>
                    <span className="font-medium text-[#465241]">
                      {Math.round(item.value)}%
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#e9ece5]">
                    <div
                      className="h-full rounded-full bg-[#87977b] transition-all duration-500"
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-8 grid gap-5 md:grid-cols-3">
          <div className="rounded-3xl border border-[#e8e9e0] bg-white p-6">
            <div className="mb-5 flex items-start justify-between">
              <div className="rounded-2xl bg-[#e8f0e7] p-3">
                <Droplets size={22} className="text-[#668c75]" />
              </div>
              <span className="rounded-full bg-[#f4f6f0] px-3 py-1 text-xs text-[#84917d]">
                Hydration
              </span>
            </div>

            <p className="text-sm text-[#8b9485]">Water intake</p>
            <div className="mt-2 flex items-end gap-2">
              <span className="text-4xl font-semibold">{data.water}</span>
              <span className="pb-1 text-sm text-[#8b9485]">/ 8 glasses</span>
            </div>

            <div className="mt-5 flex gap-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-8 flex-1 rounded-full transition-all ${
                    i < data.water ? "bg-[#91b6a0]" : "bg-[#edf0eb]"
                  }`}
                />
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between">
              <button
                onClick={() => updateData("water", Math.max(0, data.water - 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e6e9e2] hover:bg-[#f6f7f3]"
              >
                <Minus size={16} />
              </button>
              <span className="text-xs text-[#8b9485]">1 glass ≈ 250 ml</span>
              <button
                onClick={() => updateData("water", Math.min(8, data.water + 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#829a86] text-white hover:bg-[#718875]"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-[#e8e9e0] bg-white p-6">
            <div className="mb-5 flex items-start justify-between">
              <div className="rounded-2xl bg-[#eee9f3] p-3">
                <Moon size={22} className="text-[#8b7a9e]" />
              </div>
              <span className="rounded-full bg-[#f6f3f8] px-3 py-1 text-xs text-[#9383a1]">
                Rest
              </span>
            </div>

            <p className="text-sm text-[#8b9485]">Sleep duration</p>
            <div className="mt-2 flex items-end gap-2">
              <span className="text-4xl font-semibold">{data.sleep}</span>
              <span className="pb-1 text-sm text-[#8b9485]">/ 8 hours</span>
            </div>

            <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#eeeaf2]">
              <div
                className="h-full rounded-full bg-[#a99abd] transition-all duration-500"
                style={{ width: `${sleepProgress}%` }}
              />
            </div>

            <div className="mt-5 flex items-center justify-between">
              <button
                onClick={() => updateData("sleep", Math.max(0, data.sleep - 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e6e9e2] hover:bg-[#f6f7f3]"
              >
                <Minus size={16} />
              </button>
              <span className="text-xs text-[#8b9485]">Hours slept</span>
              <button
                onClick={() => updateData("sleep", Math.min(24, data.sleep + 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#a99abd] text-white hover:bg-[#9687aa]"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-[#e8e9e0] bg-white p-6">
            <div className="mb-5 flex items-start justify-between">
              <div className="rounded-2xl bg-[#f2eadf] p-3">
                <Footprints size={22} className="text-[#b08a5f]" />
              </div>
              <span className="rounded-full bg-[#f8f4ee] px-3 py-1 text-xs text-[#b08a5f]">
                Movement
              </span>
            </div>

            <p className="text-sm text-[#8b9485]">Steps walked</p>
            <div className="mt-2 flex items-end gap-2">
              <span className="text-4xl font-semibold">
                {data.steps.toLocaleString()}
              </span>
              <span className="pb-1 text-sm text-[#8b9485]">/ 10,000</span>
            </div>

            <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#f0ece6]">
              <div
                className="h-full rounded-full bg-[#c6a47c] transition-all duration-500"
                style={{ width: `${stepsProgress}%` }}
              />
            </div>

            <div className="mt-5 flex items-center justify-between">
              <button
                onClick={() =>
                  updateData("steps", Math.max(0, data.steps - 1000))
                }
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e6e9e2] hover:bg-[#f6f7f3]"
              >
                <Minus size={16} />
              </button>
              <span className="text-xs text-[#8b9485]">1,000 steps</span>
              <button
                onClick={() =>
                  updateData("steps", Math.min(100000, data.steps + 1000))
                }
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#c6a47c] text-white hover:bg-[#b5926a]"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="mb-8 rounded-3xl border border-[#e8e9e0] bg-white p-7 sm:p-8">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-[#89947f]">
                <Dumbbell size={18} />
                <span className="text-sm font-medium">Movement journal</span>
              </div>
              <h2 className="text-2xl font-semibold">Today's workouts</h2>
              <p className="mt-2 text-sm text-[#8b9485]">
                {totalWorkoutMinutes} minutes of movement today
              </p>
            </div>

            <button
              onClick={() => setShowWorkoutForm(!showWorkoutForm)}
              className="flex items-center justify-center gap-2 rounded-2xl bg-[#829478] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#71856a]"
            >
              <Plus size={17} />
              Add workout
            </button>
          </div>

          {showWorkoutForm && (
            <div className="mb-6 rounded-2xl bg-[#f6f7f2] p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  value={workoutName}
                  onChange={(e) => setWorkoutName(e.target.value)}
                  placeholder="Workout name (e.g. Walking, Yoga)"
                  className="rounded-xl border border-[#e5e7dd] bg-white px-4 py-3 text-sm outline-none focus:border-[#9aaa8d]"
                />
                <input
                  value={workoutDuration}
                  onChange={(e) => setWorkoutDuration(e.target.value)}
                  type="number"
                  min="1"
                  placeholder="Duration in minutes"
                  className="rounded-xl border border-[#e5e7dd] bg-white px-4 py-3 text-sm outline-none focus:border-[#9aaa8d]"
                />
              </div>
              <div className="mt-4 flex gap-3">
                <button
                  onClick={addWorkout}
                  className="rounded-xl bg-[#829478] px-5 py-2.5 text-sm text-white hover:bg-[#71856a]"
                >
                  Save workout
                </button>
                <button
                  onClick={() => setShowWorkoutForm(false)}
                  className="rounded-xl border border-[#e1e4d9] px-5 py-2.5 text-sm text-[#788073]"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {data.workouts.length === 0 ? (
            <div className="rounded-2xl bg-[#f7f8f4] px-6 py-12 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8ede2]">
                <Activity size={24} className="text-[#829478]" />
              </div>
              <h3 className="font-medium text-[#495344]">
                Every movement counts
              </h3>
              <p className="mt-2 text-sm text-[#8b9485]">
                Record your activities to celebrate the effort you put in.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.workouts.map((workout) => (
                <div
                  key={workout.id}
                  className="flex items-center justify-between rounded-2xl bg-[#f7f8f4] px-5 py-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8ede2]">
                      <Dumbbell size={20} className="text-[#829478}" />
                    </div>
                    <div>
                      <p className="font-medium">{workout.name}</p>
                      <p className="mt-1 text-xs text-[#8b9485]">
                        {workout.duration} minutes
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteWorkout(workout.id)}
                    className="rounded-xl p-2 text-[#a4a99c] transition hover:bg-[#f0e9e5] hover:text-[#b36f60]"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl bg-[#ede9df] p-7 sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white">
              <Heart size={22} className="text-[#b18d75]" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">A gentle reminder</h3>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-[#7c8176]">
                Your worth isn't measured by steps, calories, hours or
                productivity. These trackers are simply tools to help you notice
                your habits and care for yourself. Rest is productive too.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-[#8b9485]">
          {syncStatus}
        </div>
      </div>
    </div>
  );
}
