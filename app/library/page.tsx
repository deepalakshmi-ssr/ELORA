"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Plus,
  Trash2,
  ExternalLink,
  GraduationCap,
  BookMarked,
  Headphones,
  FileText,
  CheckCircle2,
  Library,
} from "lucide-react";
import Link from "next/link";
import { getEloraData, saveEloraData } from "@/lib/elora-data";

type Resource = {
  id: number;
  title: string;
  creator: string;
  type: string;
  link: string;
  notes: string;
  status: string;
  date: string;
};

const STORAGE_KEY = "elora-library";

const resourceTypes = ["Book", "Course", "Article", "Podcast", "Other"];
const statuses = ["Want to Explore", "In Progress", "Completed"];

const starterResources: Resource[] = [
  {
    id: 10001,
    title: "Meditations",
    creator: "Marcus Aurelius",
    type: "Book",
    link: "https://www.gutenberg.org/ebooks/2680",
    notes:
      "Explore Stoic philosophy, self-discipline, resilience and the importance of controlling your own thoughts.",
    status: "Want to Explore",
    date: "2026-12-01",
  },
  {
    id: 10002,
    title: "The Art of War",
    creator: "Sun Tzu",
    type: "Book",
    link: "https://www.gutenberg.org/ebooks/132",
    notes:
      "A classic on strategy, planning, leadership and decision-making.",
    status: "Want to Explore",
    date: "2026-12-01",
  },
  {
    id: 10003,
    title: "Walden",
    creator: "Henry David Thoreau",
    type: "Book",
    link: "https://www.gutenberg.org/ebooks/205",
    notes:
      "Reflect on simplicity, mindful living, independence and the relationship between life and nature.",
    status: "Want to Explore",
    date: "2026-12-01",
  },
  {
    id: 10004,
    title: "The Republic",
    creator: "Plato",
    type: "Book",
    link: "https://www.gutenberg.org/ebooks/1497",
    notes:
      "Explore justice, leadership, knowledge, education and philosophical thinking.",
    status: "Want to Explore",
    date: "2026-12-01",
  },
  {
    id: 10005,
    title: "The Enchiridion",
    creator: "Epictetus",
    type: "Book",
    link: "https://www.gutenberg.org/ebooks/45109",
    notes:
      "A practical introduction to Stoic principles, emotional resilience and focusing on what is within your control.",
    status: "Want to Explore",
    date: "2026-12-01",
  },
  {
    id: 10006,
    title: "CS50: Introduction to Computer Science",
    creator: "Harvard University",
    type: "Course",
    link: "https://cs50.harvard.edu/x/",
    notes:
      "A free introductory computer science course covering programming, algorithms, problem-solving and computer science fundamentals.",
    status: "Want to Explore",
    date: "2026-12-01",
  },
  {
    id: 10007,
    title: "Python Programming",
    creator: "freeCodeCamp",
    type: "Course",
    link: "https://www.freecodecamp.org/learn/",
    notes:
      "Explore free programming courses and practice developing coding skills.",
    status: "Want to Explore",
    date: "2026-12-01",
  },
];

export default function LibraryPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState("Loading library...");
  const [title, setTitle] = useState("");
  const [creator, setCreator] = useState("");
  const [type, setType] = useState("Book");
  const [link, setLink] = useState("");
  const [notes, setNotes] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    async function loadLibrary() {
      try {
        const cloudData = await getEloraData<Resource[] | null>(
          "library",
          null
        );

        if (cloudData !== null) {
  const mergedData = [
    ...cloudData,
    ...starterResources.filter(
      (starter) =>
        !cloudData.some((existing) => existing.id === starter.id)
    ),
  ];

  setResources(mergedData);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedData));

  if (mergedData.length !== cloudData.length) {
    await saveEloraData("library", mergedData);
    setSyncStatus("Starter resources added and synced");
  } else {
    setSyncStatus("Synced with cloud");
  }
}
        else {
          const localData = localStorage.getItem(STORAGE_KEY);

          if (localData) {
            const parsedData: Resource[] = JSON.parse(localData);

            if (parsedData.length > 0) {
              setResources(parsedData);
              await saveEloraData("library", parsedData);
              setSyncStatus("Local data migrated to cloud");
            } else {
              setResources(starterResources);
              await saveEloraData("library", starterResources);
              localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(starterResources)
              );
              setSyncStatus("Starter library synced");
            }
          } else {
            setResources(starterResources);
            await saveEloraData("library", starterResources);
            localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify(starterResources)
            );
            setSyncStatus("Starter library synced");
          }
        }
      } catch (error) {
        console.error("Library loading error:", error);

        const localData = localStorage.getItem(STORAGE_KEY);

        if (localData) {
          setResources(JSON.parse(localData));
        } else {
          setResources(starterResources);
        }

        setSyncStatus("Offline - using local data");
      } finally {
        setLoaded(true);
      }
    }

    loadLibrary();
  }, []);

  useEffect(() => {
    if (!loaded) return;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(resources));

    async function syncLibrary() {
      try {
        await saveEloraData("library", resources);
        setSyncStatus("Synced with cloud");
      } catch (error) {
        console.error("Library sync error:", error);
        setSyncStatus("Offline - changes saved locally");
      }
    }

    syncLibrary();
  }, [resources, loaded]);

  const addResource = () => {
    if (!title.trim()) return;

    const newResource: Resource = {
      id: Date.now(),
      title: title.trim(),
      creator: creator.trim(),
      type,
      link: link.trim(),
      notes: notes.trim(),
      status: "Want to Explore",
      date: new Date().toISOString().split("T")[0],
    };

    setResources((prev) => [newResource, ...prev]);
    setTitle("");
    setCreator("");
    setType("Book");
    setLink("");
    setNotes("");
  };

  const updateStatus = (id: number, status: string) => {
    setResources((prev) =>
      prev.map((resource) =>
        resource.id === id ? { ...resource, status } : resource
      )
    );
  };

  const deleteResource = (id: number) => {
    setResources((prev) => prev.filter((resource) => resource.id !== id));
  };

  const completed = resources.filter(
    (r) => r.status === "Completed"
  ).length;

  const inProgress = resources.filter(
    (r) => r.status === "In Progress"
  ).length;

  const exploring = resources.filter(
    (r) => r.status === "Want to Explore"
  ).length;

  const filteredResources =
    filter === "All"
      ? resources
      : resources.filter((r) => r.status === filter);

  const getIcon = (type: string) => {
    switch (type) {
      case "Book":
        return BookMarked;
      case "Course":
        return GraduationCap;
      case "Podcast":
        return Headphones;
      case "Article":
        return FileText;
      default:
        return Library;
    }
  };

  return (
    <main className="min-h-screen bg-[#f6f5ef] text-[#28382d]">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#788679] transition hover:text-[#344b39]"
        >
          <ArrowLeft size={16} />
          Back to Your Space
        </Link>

        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <div className="rounded-2xl bg-[#e3e9dd] p-3">
              <BookOpen size={24} className="text-[#526b52]" />
            </div>
            <div>
              <p className="text-sm text-[#899487]">
                Knowledge & Learning
              </p>
              <h1 className="text-3xl font-semibold tracking-tight">
                My Library
              </h1>
            </div>
          </div>

          <p className="max-w-2xl text-sm leading-6 text-[#778477]">
            Collect the books, courses, ideas and resources you want to
            explore. Keep track of what you are learning and what you
            have finished.
          </p>

          <p className="mt-2 text-xs text-[#899487]">
            {syncStatus}
          </p>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e7e8df] bg-white p-5">
            <div className="mb-3 flex items-center gap-2 text-[#778477]">
              <Library size={18} />
              <span className="text-sm">Total Resources</span>
            </div>
            <p className="text-3xl font-semibold">{resources.length}</p>
          </div>

          <div className="rounded-2xl border border-[#e7e8df] bg-white p-5">
            <div className="mb-3 flex items-center gap-2 text-[#778477]">
              <BookOpen size={18} />
              <span className="text-sm">Currently Learning</span>
            </div>
            <p className="text-3xl font-semibold">{inProgress}</p>
          </div>

          <div className="rounded-2xl border border-[#e7e8df] bg-white p-5">
            <div className="mb-3 flex items-center gap-2 text-[#778477]">
              <CheckCircle2 size={18} />
              <span className="text-sm">Completed</span>
            </div>
            <p className="text-3xl font-semibold">{completed}</p>
          </div>
        </div>

        <div className="mb-8 rounded-3xl border border-[#e5e7dd] bg-white p-6 sm:p-8">
          <h2 className="mb-1 text-xl font-semibold">
            Add a resource
          </h2>
          <p className="mb-6 text-sm text-[#879286]">
            Save something you want to read, watch, listen to or learn.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Title *
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Resource title"
                className="w-full rounded-xl border border-[#e3e5db] bg-[#fafaf7] px-4 py-3 text-sm outline-none focus:border-[#8a9c84]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Author / Creator
              </label>
              <input
                value={creator}
                onChange={(e) => setCreator(e.target.value)}
                placeholder="Author, instructor or creator"
                className="w-full rounded-xl border border-[#e3e5db] bg-[#fafaf7] px-4 py-3 text-sm outline-none focus:border-[#8a9c84]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full rounded-xl border border-[#e3e5db] bg-[#fafaf7] px-4 py-3 text-sm outline-none focus:border-[#8a9c84]"
              >
                {resourceTypes.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Resource link
              </label>
              <input
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-[#e3e5db] bg-[#fafaf7] px-4 py-3 text-sm outline-none focus:border-[#8a9c84]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium">
                Personal notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Why do you want to explore this? What do you want to learn?"
                rows={3}
                className="w-full resize-none rounded-xl border border-[#e3e5db] bg-[#fafaf7] px-4 py-3 text-sm outline-none focus:border-[#8a9c84]"
              />
            </div>
          </div>

          <button
            onClick={addResource}
            disabled={!title.trim()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#435b47] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#354a39] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus size={17} />
            Add to Library
          </button>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">
              Your collection
            </h2>
            <p className="mt-1 text-sm text-[#879286]">
              {exploring} to explore · {inProgress} in progress ·{" "}
              {completed} completed
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {["All", ...statuses].map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                  filter === item
                    ? "bg-[#435b47] text-white"
                    : "border border-[#e1e4db] bg-white text-[#768276] hover:bg-[#eef1e9]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {filteredResources.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#d8ddd2] bg-white/70 px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8ede4]">
              <BookOpen size={24} className="text-[#607660]" />
            </div>
            <h3 className="mb-2 font-medium">
              Your library is waiting
            </h3>
            <p className="mx-auto max-w-sm text-sm leading-6 text-[#879286]">
              Add your first book, course, article or podcast and start
              building your personal knowledge collection.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredResources.map((resource) => {
              const Icon = getIcon(resource.type);

              return (
                <div
                  key={resource.id}
                  className="rounded-2xl border border-[#e5e7dd] bg-white p-5 transition hover:border-[#cbd5c5]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex gap-3">
                      <div className="mt-1 rounded-xl bg-[#e9eee5] p-3">
                        <Icon
                          size={20}
                          className="text-[#607660]"
                        />
                      </div>

                      <div>
                        <h3 className="font-semibold leading-6">
                          {resource.title}
                        </h3>

                        {resource.creator && (
                          <p className="mt-1 text-sm text-[#879286]">
                            {resource.creator}
                          </p>
                        )}

                        <span className="mt-2 inline-block rounded-full bg-[#f1f2ec] px-3 py-1 text-xs text-[#778477]">
                          {resource.type}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => deleteResource(resource.id)}
                      className="rounded-lg p-2 text-[#a0a89e] transition hover:bg-red-50 hover:text-red-500"
                      title="Delete resource"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  {resource.notes && (
                    <p className="mt-4 rounded-xl bg-[#fafaf7] p-3 text-sm leading-6 text-[#778477]">
                      {resource.notes}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <select
                      value={resource.status}
                      onChange={(e) =>
                        updateStatus(resource.id, e.target.value)
                      }
                      className="rounded-xl border border-[#e3e5db] bg-[#fafaf7] px-3 py-2 text-xs outline-none focus:border-[#8a9c84]"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>

                    {resource.link && (
                      <a
                        href={resource.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-[#607660] transition hover:text-[#354a39]"
                      >
                        Open resource
                        <ExternalLink size={15} />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}