"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Sparkles,
  Flag,
  CalendarDays,
  Leaf,
  Heart,
} from "lucide-react";
import Link from "next/link";
import { getEloraData, saveEloraData } from "@/lib/elora-data";

type Milestone = {
  id: number;
  title: string;
  category: string;
  date: string;
  description: string;
};

const categories = [
  "Personal",
  "Academic",
  "Career",
  "Health",
  "Mind",
  "Other",
];

const STORAGE_KEY = "elora-journey";

export default function JourneyPage() {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Personal");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function loadJourney() {
      try {
        const cloudData = await getEloraData<Milestone[] | null>(
          "journey",
          null
        );

        if (cloudData !== null) {
          setMilestones(cloudData);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(cloudData));
        } else {
          const localData = localStorage.getItem(STORAGE_KEY);
          const parsedData: Milestone[] = localData
            ? JSON.parse(localData)
            : [];

          setMilestones(parsedData);

          if (parsedData.length > 0) {
            await saveEloraData("journey", parsedData);
          }
        }
      } catch (error) {
        console.error("Failed to load journey data:", error);

        const localData = localStorage.getItem(STORAGE_KEY);
        if (localData) {
          setMilestones(JSON.parse(localData));
        }
      } finally {
        setLoaded(true);
      }
    }

    loadJourney();
  }, []);

  useEffect(() => {
    if (!loaded) return;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(milestones));

    async function saveToCloud() {
      try {
        await saveEloraData("journey", milestones);
      } catch (error) {
        console.error("Failed to sync journey data:", error);
      }
    }

    saveToCloud();
  }, [milestones, loaded]);

  function addMilestone() {
    if (!title.trim() || !date) return;

    const newMilestone: Milestone = {
      id: Date.now(),
      title: title.trim(),
      category,
      date,
      description: description.trim(),
    };

    setMilestones((prev) =>
      [newMilestone, ...prev].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )
    );

    setTitle("");
    setCategory("Personal");
    setDate("");
    setDescription("");
  }

  function deleteMilestone(id: number) {
    setMilestones((prev) => prev.filter((item) => item.id !== id));
  }

  const sortedMilestones = [...milestones].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <main className="min-h-screen bg-[#f6f7f2] px-5 py-8 text-[#34483a] md:px-12">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#718170] transition hover:text-[#34483a]"
        >
          <ArrowLeft size={17} />
          Back to Your Space
        </Link>

        <div className="mb-10">
          <div className="mb-3 flex items-center gap-2 text-[#81977d]">
            <Sparkles size={18} />
            <span className="text-sm font-medium tracking-wide">
              YOUR PERSONAL STORY
            </span>
          </div>

          <h1 className="text-4xl font-semibold tracking-tight text-[#34483a] md:text-5xl">
            My Journey
          </h1>

          <p className="mt-3 max-w-xl text-[#7c897a]">
            Every small step counts. Keep track of the moments, milestones and
            growth that make you who you are becoming.
          </p>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-3xl border border-[#e5e9df] bg-white p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e8eee3] text-[#70866b]">
              <Flag size={20} />
            </div>
            <p className="text-sm text-[#899487]">Milestones achieved</p>
            <p className="mt-2 text-3xl font-semibold">{milestones.length}</p>
          </div>

          <div className="rounded-3xl border border-[#e5e9df] bg-white p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f2e9dd] text-[#a48668]">
              <CalendarDays size={20} />
            </div>
            <p className="text-sm text-[#899487]">Journey started</p>
            <p className="mt-2 text-3xl font-semibold">
              {milestones.length
                ? new Date(
                    Math.min(
                      ...milestones.map((m) => new Date(m.date).getTime())
                    )
                  ).toLocaleDateString("en-IN", {
                    month: "short",
                    year: "numeric",
                  })
                : "Your day 1"}
            </p>
          </div>

          <div className="rounded-3xl border border-[#e5e9df] bg-white p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f1e7e9] text-[#a37c87]">
              <Heart size={20} />
            </div>
            <p className="text-sm text-[#899487]">Growth mindset</p>
            <p className="mt-2 text-xl font-semibold">One step at a time</p>
          </div>
        </div>

        <div className="mb-10 rounded-3xl border border-[#e2e8dc] bg-[#eaf0e5] p-6 md:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#70866b]">
              <Plus size={22} />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Capture a milestone</h2>
              <p className="text-sm text-[#7b8977]">
                Celebrate something you accomplished or learned.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What did you accomplish?"
              className="w-full rounded-2xl border border-[#dce4d5] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#91a58b]"
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-2xl border border-[#dce4d5] bg-white px-4 py-3 text-sm outline-none"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-2xl border border-[#dce4d5] bg-white px-4 py-3 text-sm outline-none"
              />
            </div>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a little story behind this moment (optional)..."
              rows={3}
              className="w-full resize-none rounded-2xl border border-[#dce4d5] bg-white px-4 py-3 text-sm outline-none focus:border-[#91a58b]"
            />

            <button
              onClick={addMilestone}
              disabled={!title.trim() || !date}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#526b51] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#425a41] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus size={17} />
              Add milestone
            </button>
          </div>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Your timeline</h2>
            <p className="mt-1 text-sm text-[#899487]">
              A collection of moments that matter.
            </p>
          </div>
        </div>

        {sortedMilestones.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#d8dfd2] bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2e8] text-[#7c9276]">
              <Leaf size={25} />
            </div>
            <h3 className="text-lg font-medium">Your story starts here</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-[#899487]">
              Your first milestone doesn't have to be something huge. Even the
              smallest progress deserves to be remembered.
            </p>
          </div>
        ) : (
          <div className="relative ml-3 border-l-2 border-[#dce5d6] pl-8 md:pl-10">
            {sortedMilestones.map((milestone) => (
              <div key={milestone.id} className="relative mb-8 last:mb-0">
                <div className="absolute -left-[41px] top-5 h-4 w-4 rounded-full border-4 border-[#f6f7f2] bg-[#80967a] md:-left-[49px]" />

                <div className="rounded-3xl border border-[#e5e9df] bg-white p-6 transition hover:shadow-sm md:p-7">
                  <div className="mb-4 flex items-start justify-between gap-4">
                    <div>
                      <span className="inline-flex rounded-full bg-[#edf2e8] px-3 py-1 text-xs font-medium text-[#72856c]">
                        {milestone.category}
                      </span>

                      <h3 className="mt-3 text-xl font-semibold text-[#34483a]">
                        {milestone.title}
                      </h3>
                    </div>

                    <button
                      onClick={() => deleteMilestone(milestone.id)}
                      className="rounded-xl p-2 text-[#a0aaa0] transition hover:bg-[#f8eceb] hover:text-red-500"
                      title="Delete milestone"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <p className="mb-3 text-sm text-[#849080]">
                    {new Date(
                      milestone.date + "T12:00:00"
                    ).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>

                  {milestone.description && (
                    <p className="whitespace-pre-wrap text-sm leading-6 text-[#687767]">
                      {milestone.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-12 rounded-3xl bg-[#e8ede3] px-6 py-8 text-center">
          <Sparkles className="mx-auto mb-3 text-[#81977d]" size={23} />
          <p className="mx-auto max-w-lg text-sm leading-6 text-[#71816c]">
            You don't need to have everything figured out. Keep showing up,
            keep growing and let your journey unfold.
          </p>
        </div>
      </div>
    </main>
  );
}